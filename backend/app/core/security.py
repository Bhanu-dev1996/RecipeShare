from functools import lru_cache

from fastapi import Depends, Header
import jwt
from jwt import PyJWKClient
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.errors import ApiError
from app.db.session import get_db
from app.models.tables import Profile


@lru_cache(maxsize=4)
def _get_jwks_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url, cache_keys=True)


def _decode_asymmetric(token: str, alg: str) -> dict:
    if not settings.supabase_url:
        raise ApiError(
            500,
            "AUTH_MISCONFIGURED",
            "SUPABASE_URL is required to verify asymmetric ES256/RS256 JWTs.",
        )
    jwks_url = f"{settings.supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    signing_key = _get_jwks_client(jwks_url).get_signing_key_from_jwt(token)
    return jwt.decode(
        token,
        signing_key.key,
        algorithms=[alg],
        options={"verify_aud": False},
    )


def decode_bearer_token(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise ApiError(401, "UNAUTHORIZED", "Missing or invalid Bearer token.")
    token = authorization.split(" ", 1)[1].strip()
    try:
        header = jwt.get_unverified_header(token)
        alg = header.get("alg", "HS256")
        if alg in {"ES256", "RS256"}:
            return _decode_asymmetric(token, alg)
        if alg == "HS256":
            return jwt.decode(
                token,
                settings.supabase_jwt_secret,
                algorithms=["HS256"],
                options={"verify_aud": False},
            )
        raise ApiError(401, "UNSUPPORTED_TOKEN_ALG", f"Unsupported JWT algorithm: {alg}")
    except ApiError:
        raise
    except jwt.PyJWTError as exc:
        raise ApiError(401, "INVALID_TOKEN", "Access token could not be verified.") from exc


def get_current_user(
    payload: dict = Depends(decode_bearer_token),
    db: Session = Depends(get_db),
) -> Profile:
    user_id = payload.get("sub")
    if not user_id:
        raise ApiError(401, "INVALID_TOKEN", "Token missing subject claim.")

    profile = db.get(Profile, str(user_id))
    if not profile:
        # Auto-provision profile on first verified Supabase Auth token
        user_meta = payload.get("user_metadata") or {}
        raw_username = (
            payload.get("username")
            or user_meta.get("username")
            or f"cook_{str(user_id)[:8]}"
        )
        username = str(raw_username).strip().lower()
        existing = db.query(Profile).filter(Profile.username == username).first()
        if existing:
            username = f"cook_{str(user_id)[:8]}"
        display_name = (
            payload.get("display_name")
            or user_meta.get("display_name")
            or user_meta.get("full_name")
            or user_meta.get("name")
            or username
        )
        avatar_path = user_meta.get("avatar_url") or None
        profile = Profile(
            id=str(user_id),
            username=username,
            display_name=display_name,
            avatar_path=avatar_path,
            role="user",
            status="active",
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    if profile.status == "suspended":
        raise ApiError(403, "ACCOUNT_SUSPENDED", "This account is currently suspended.")
    return profile


def get_optional_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> Profile | None:
    if not authorization:
        return None
    payload = decode_bearer_token(authorization)
    user_id = payload.get("sub")
    if not user_id:
        return None
    return db.get(Profile, str(user_id))


def require_moderator(current_user: Profile = Depends(get_current_user)) -> Profile:
    if current_user.role not in {"moderator", "admin"}:
        raise ApiError(403, "FORBIDDEN", "Moderator or administrator privileges required.")
    return current_user
