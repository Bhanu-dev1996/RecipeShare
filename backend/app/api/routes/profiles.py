import re

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.tables import Follow, Profile, Recipe
from app.schemas.domain import FeaturedProfileOut, ProfileOut, ProfileUpdate, RecipeOut, UsernameCheckOut
from app.services.recipe_service import serialize_recipe

router = APIRouter(tags=["profiles"])

USERNAME_RE = re.compile(r"^[a-z0-9_]{3,30}$")
RESERVED_USERNAMES = {
    "admin",
    "root",
    "support",
    "recipeshare",
    "mod",
    "moderator",
    "system",
    "api",
    "login",
    "register",
    "forgot_password",
    "reset_password",
    "feed",
    "explore",
    "cuisines",
    "community",
    "settings",
    "onboarding",
    "auth",
}


@router.get("/profiles/check-username", response_model=UsernameCheckOut)
def check_username_availability(
    username: str = Query(min_length=1, max_length=40),
    db: Session = Depends(get_db),
):
    normalized = username.strip().lower()
    if not USERNAME_RE.match(normalized):
        return UsernameCheckOut(
            username=normalized,
            available=False,
            reason="Use 3–30 lowercase letters, numbers, or underscores.",
        )
    if normalized in RESERVED_USERNAMES:
        return UsernameCheckOut(
            username=normalized,
            available=False,
            reason="This username is reserved.",
        )
    existing = db.scalar(select(Profile).where(Profile.username == normalized))
    if existing:
        return UsernameCheckOut(
            username=normalized,
            available=False,
            reason="This username is already taken.",
        )
    return UsernameCheckOut(username=normalized, available=True, reason=None)


@router.get("/profiles", response_model=list[FeaturedProfileOut])
def list_public_profiles(
    featured: bool = Query(default=False),
    limit: int = Query(default=4, ge=1, le=20),
    db: Session = Depends(get_db),
):
    counts_subq = (
        select(Recipe.author_id, func.count(Recipe.id).label("recipe_count"))
        .where(Recipe.status == "published")
        .group_by(Recipe.author_id)
        .subquery()
    )
    stmt = (
        select(Profile, func.coalesce(counts_subq.c.recipe_count, 0).label("recipe_count"))
        .outerjoin(counts_subq, Profile.id == counts_subq.c.author_id)
        .where(Profile.status == "active")
    )
    if featured:
        stmt = stmt.where(func.coalesce(counts_subq.c.recipe_count, 0) > 0)
    stmt = stmt.order_by(
        func.coalesce(counts_subq.c.recipe_count, 0).desc(),
        Profile.created_at.desc(),
    ).limit(limit)

    rows = db.execute(stmt).all()
    return [
        FeaturedProfileOut(
            id=prof.id,
            username=prof.username,
            display_name=prof.display_name,
            bio=prof.bio,
            avatar_path=prof.avatar_path,
            recipe_count=int(rc or 0),
        )
        for prof, rc in rows
    ]


@router.get("/me", response_model=ProfileOut)
def get_my_profile(current_user: Profile = Depends(get_current_user)):
    return current_user


@router.get("/profiles/{username}", response_model=ProfileOut)
def get_public_profile(username: str, db: Session = Depends(get_db)):
    profile = db.scalar(select(Profile).where(Profile.username == username))
    if not profile or profile.status == "suspended":
        raise ApiError(404, "PROFILE_NOT_FOUND", f"Profile '{username}' was not found.")
    return profile


@router.patch("/profiles/me", response_model=ProfileOut)
def update_my_profile(
    body: ProfileUpdate,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    updates = body.model_dump(exclude_unset=True)
    if "username" in updates and updates["username"] is not None:
        normalized = updates["username"].strip().lower()
        if not USERNAME_RE.match(normalized) or normalized in RESERVED_USERNAMES:
            raise ApiError(422, "INVALID_USERNAME", "Username is invalid or reserved.")
        existing = db.scalar(
            select(Profile).where(Profile.username == normalized, Profile.id != current_user.id)
        )
        if existing:
            raise ApiError(409, "USERNAME_TAKEN", "This username is already taken.")
        updates["username"] = normalized

    for field, value in updates.items():
        setattr(current_user, field, value)
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/profiles/{username}/recipes", response_model=list[RecipeOut])
def list_profile_recipes(
    username: str,
    limit: int = Query(default=20, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    profile = db.scalar(select(Profile).where(Profile.username == username))
    if not profile or profile.status == "suspended":
        raise ApiError(404, "PROFILE_NOT_FOUND", f"Profile '{username}' was not found.")

    rows = db.scalars(
        select(Recipe)
        .where(Recipe.author_id == profile.id, Recipe.status == "published")
        .order_by(Recipe.published_at.desc())
        .offset(offset)
        .limit(limit)
    ).all()
    return [serialize_recipe(db, r) for r in rows]


@router.get("/profiles/{username}/followers", response_model=list[ProfileOut])
def list_followers(username: str, db: Session = Depends(get_db)):
    profile = db.scalar(select(Profile).where(Profile.username == username))
    if not profile:
        raise ApiError(404, "PROFILE_NOT_FOUND", f"Profile '{username}' was not found.")
    rows = db.scalars(
        select(Profile)
        .join(Follow, Follow.follower_id == Profile.id)
        .where(Follow.followed_id == profile.id)
    ).all()
    return rows


@router.get("/profiles/{username}/following", response_model=list[ProfileOut])
def list_following(username: str, db: Session = Depends(get_db)):
    profile = db.scalar(select(Profile).where(Profile.username == username))
    if not profile:
        raise ApiError(404, "PROFILE_NOT_FOUND", f"Profile '{username}' was not found.")
    rows = db.scalars(
        select(Profile)
        .join(Follow, Follow.followed_id == Profile.id)
        .where(Follow.follower_id == profile.id)
    ).all()
    return rows
