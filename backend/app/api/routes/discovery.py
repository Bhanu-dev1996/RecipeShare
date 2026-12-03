from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.security import get_optional_user
from app.db.session import get_db
from app.models.tables import Category, Cuisine, Follow, Profile, Recipe
from app.schemas.domain import TaxonomyOut
from app.services.recipe_service import serialize_recipe

router = APIRouter(tags=["discovery"])


@router.get("/cuisines", response_model=list[TaxonomyOut])
def list_cuisines(db: Session = Depends(get_db)):
    return db.scalars(select(Cuisine).order_by(Cuisine.name.asc())).all()


@router.get("/categories", response_model=list[TaxonomyOut])
def list_categories(db: Session = Depends(get_db)):
    return db.scalars(select(Category).order_by(Category.name.asc())).all()


@router.get("/search/recipes", response_model=dict)
def search_recipes(
    q: str = Query(default=""),
    limit: int = Query(default=20, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    stmt = select(Recipe).where(Recipe.status == "published")
    if q.strip():
        pattern = f"%{q.strip()}%"
        stmt = stmt.where(or_(Recipe.title.ilike(pattern), Recipe.description.ilike(pattern)))
    rows = db.scalars(stmt.order_by(Recipe.published_at.desc()).offset(offset).limit(limit)).all()
    return {
        "items": [serialize_recipe(db, r).model_dump() for r in rows],
        "limit": limit,
        "offset": offset,
    }


@router.get("/feed", response_model=dict)
def get_feed(
    limit: int = Query(default=20, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    current_user: Profile | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    stmt = select(Recipe).where(Recipe.status == "published")
    if current_user:
        followed_ids = db.scalars(
            select(Follow.followed_id).where(Follow.follower_id == current_user.id)
        ).all()
        if followed_ids:
            stmt = stmt.where(Recipe.author_id.in_(followed_ids))
    rows = db.scalars(stmt.order_by(Recipe.published_at.desc()).offset(offset).limit(limit)).all()
    return {
        "items": [serialize_recipe(db, r).model_dump() for r in rows],
        "limit": limit,
        "offset": offset,
    }
