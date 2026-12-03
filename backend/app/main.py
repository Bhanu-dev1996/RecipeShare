from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.api.routes import discovery, health, moderation, profiles, recipes, social, support
from app.core.config import settings
from app.core.errors import register_exception_handlers
from app.db.session import Base, SessionLocal, engine
from app.services.recipe_service import seed_taxonomies

limiter = Limiter(key_func=get_remote_address)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_taxonomies(db)
    finally:
        db.close()
    yield


def create_app() -> FastAPI:
    app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)

    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
    register_exception_handlers(app)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    prefix = settings.api_prefix
    app.include_router(health.router, prefix=prefix)
    app.include_router(profiles.router, prefix=prefix)
    app.include_router(recipes.router, prefix=prefix)
    app.include_router(social.router, prefix=prefix)
    app.include_router(discovery.router, prefix=prefix)
    app.include_router(moderation.router, prefix=prefix)
    app.include_router(support.router, prefix=prefix)
    return app


app = create_app()
