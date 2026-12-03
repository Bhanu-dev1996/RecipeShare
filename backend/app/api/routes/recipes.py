import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import get_current_user, get_optional_user
from app.db.session import get_db
from app.models.tables import (
    Category,
    Cuisine,
    Ingredient,
    Profile,
    Recipe,
    RecipeImage,
    RecipeLike,
    RecipeSave,
    RecipeTag,
)
from app.schemas.domain import (
    RecipeCreate,
    RecipeImageIn,
    RecipeImageOut,
    RecipeOut,
    RecipeUpdate,
)
from app.services.recipe_service import (
    mark_published,
    replace_recipe_children,
    serialize_recipe,
    slugify,
)

router = APIRouter(tags=["recipes"])


def _is_uuid(value: str) -> bool:
    try:
        uuid.UUID(value)
        return True
    except ValueError:
        return False


ALLOWED_COLLECTIONS = {"quick-easy", "healthy"}
ALLOWED_SORTS = {
    "trending",
    "latest",
    "most_liked",
    "most_saved",
    "quickest",
    "most_cooked",
    "newest",
    "relevance",
}
ALLOWED_DIFFICULTIES = {"easy", "medium", "hard"}
HEALTHY_EDITORIAL_TAGS = {
    "vegan",
    "vegetarian",
    "gluten-free",
    "dairy-free",
    "high-protein",
    "mediterranean",
    "healthy",
}
CATEGORY_SLUG_ALIASES = {
    "desserts": ["desserts", "dessert"],
    "dessert": ["desserts", "dessert"],
    "snacks-drinks": ["snack", "snacks", "beverage", "beverages", "drinks", "drink"],
    "snacks": ["snack", "snacks"],
    "drinks": ["beverage", "beverages", "drinks", "drink"],
}


def _split_csv(value: str | None) -> list[str]:
    if not value:
        return []
    return [part.strip().lower() for part in value.split(",") if part.strip()]


@router.get("/recipes", response_model=dict)
def list_recipes(
    q: str | None = None,
    cuisine: str | None = None,
    category: str | None = None,
    collection: str | None = None,
    dietary: str | None = None,
    tag: str | None = None,
    difficulty: str | None = None,
    max_time: int | None = Query(default=None, ge=1),
    sort: str | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    if collection and collection.strip().lower() not in ALLOWED_COLLECTIONS:
        raise ApiError(422, "INVALID_COLLECTION", f"Unsupported collection: {collection}")

    norm_sort = sort.strip().lower() if sort else "latest"
    if norm_sort not in ALLOWED_SORTS:
        raise ApiError(422, "INVALID_SORT", f"Unsupported sort option: {sort}")

    diffs = _split_csv(difficulty)
    if any(d not in ALLOWED_DIFFICULTIES for d in diffs):
        raise ApiError(422, "INVALID_DIFFICULTY", "Difficulty must be easy, medium, or hard.")

    stmt = select(Recipe).where(Recipe.status == "published")

    if q and q.strip():
        pattern = f"%{q.strip()}%"
        ing_match = select(Ingredient.recipe_id).where(Ingredient.name.ilike(pattern))
        stmt = stmt.where(
            or_(
                Recipe.title.ilike(pattern),
                Recipe.description.ilike(pattern),
                Recipe.id.in_(ing_match),
            )
        )

    cuisines_in = _split_csv(cuisine)
    if cuisines_in:
        uuid_vals = [v for v in cuisines_in if _is_uuid(v)]
        slug_vals = [v for v in cuisines_in if not _is_uuid(v)]
        conds = []
        if uuid_vals:
            conds.append(Cuisine.id.in_(uuid_vals))
        if slug_vals:
            conds.append(Cuisine.slug.in_(slug_vals))
            conds.append(func.lower(Cuisine.name).in_(slug_vals))
        c_ids = db.scalars(select(Cuisine.id).where(or_(*conds))).all()
        if not c_ids:
            return {"items": [], "total": 0, "limit": limit, "offset": offset, "has_more": False}
        stmt = stmt.where(Recipe.cuisine_id.in_(c_ids))

    categories_in = _split_csv(category)
    if categories_in:
        expanded_slugs = []
        uuid_vals = []
        for item in categories_in:
            if _is_uuid(item):
                uuid_vals.append(item)
            else:
                expanded_slugs.extend(CATEGORY_SLUG_ALIASES.get(item, [item]))
        conds = []
        if uuid_vals:
            conds.append(Category.id.in_(uuid_vals))
        if expanded_slugs:
            conds.append(Category.slug.in_(expanded_slugs))
            conds.append(func.lower(Category.name).in_(expanded_slugs))
        cat_ids = db.scalars(select(Category.id).where(or_(*conds))).all()
        if not cat_ids:
            return {"items": [], "total": 0, "limit": limit, "offset": offset, "has_more": False}
        stmt = stmt.where(Recipe.category_id.in_(cat_ids))

    norm_collection = collection.strip().lower() if collection else None
    total_expr = Recipe.prep_time_minutes + Recipe.cook_time_minutes
    if norm_collection == "quick-easy":
        stmt = stmt.where(Recipe.difficulty == "easy", total_expr > 0, total_expr <= 30)
    elif norm_collection == "healthy":
        healthy_subq = select(RecipeTag.recipe_id).where(RecipeTag.tag.in_(HEALTHY_EDITORIAL_TAGS))
        stmt = stmt.where(Recipe.id.in_(healthy_subq))

    if diffs:
        stmt = stmt.where(Recipe.difficulty.in_(diffs))

    if max_time is not None:
        stmt = stmt.where(total_expr > 0, total_expr <= max_time)

    dietary_tags = _split_csv(dietary) + _split_csv(tag)
    if dietary_tags:
        tag_subq = select(RecipeTag.recipe_id).where(RecipeTag.tag.in_(dietary_tags))
        stmt = stmt.where(Recipe.id.in_(tag_subq))

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0

    likes_subq = (
        select(RecipeLike.recipe_id, func.count(RecipeLike.user_id).label("lc"))
        .group_by(RecipeLike.recipe_id)
        .subquery()
    )
    saves_subq = (
        select(RecipeSave.recipe_id, func.count(RecipeSave.user_id).label("sc"))
        .group_by(RecipeSave.recipe_id)
        .subquery()
    )

    if norm_sort in {"trending", "most_cooked"}:
        engagement = func.coalesce(likes_subq.c.lc, 0) + func.coalesce(saves_subq.c.sc, 0)
        stmt = (
            stmt.outerjoin(likes_subq, Recipe.id == likes_subq.c.recipe_id)
            .outerjoin(saves_subq, Recipe.id == saves_subq.c.recipe_id)
            .order_by(engagement.desc(), Recipe.published_at.desc(), Recipe.id.asc())
        )
    elif norm_sort == "most_liked":
        stmt = stmt.outerjoin(likes_subq, Recipe.id == likes_subq.c.recipe_id).order_by(
            func.coalesce(likes_subq.c.lc, 0).desc(),
            Recipe.published_at.desc(),
            Recipe.id.asc(),
        )
    elif norm_sort == "most_saved":
        stmt = stmt.outerjoin(saves_subq, Recipe.id == saves_subq.c.recipe_id).order_by(
            func.coalesce(saves_subq.c.sc, 0).desc(),
            Recipe.published_at.desc(),
            Recipe.id.asc(),
        )
    elif norm_sort == "quickest":
        unknown_last = case((total_expr <= 0, 1), else_=0)
        stmt = stmt.order_by(unknown_last.asc(), total_expr.asc(), Recipe.id.asc())
    else:
        stmt = stmt.order_by(Recipe.published_at.desc(), Recipe.id.asc())

    rows = db.scalars(stmt.offset(offset).limit(limit)).all()
    return {
        "items": [serialize_recipe(db, r).model_dump() for r in rows],
        "total": total,
        "limit": limit,
        "offset": offset,
        "has_more": (offset + len(rows)) < total,
    }


@router.post("/recipes", response_model=RecipeOut, status_code=201)
def create_recipe_draft(
    body: RecipeCreate,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = Recipe(
        author_id=current_user.id,
        slug=slugify(body.title),
        title=body.title.strip(),
        description=body.description.strip(),
        cover_image_path=body.cover_image_path,
        cuisine_id=body.cuisine_id,
        category_id=body.category_id,
        difficulty=body.difficulty,
        prep_time_minutes=body.prep_time_minutes,
        cook_time_minutes=body.cook_time_minutes,
        servings=body.servings,
        status="draft",
    )
    replace_recipe_children(recipe, body.ingredients, body.steps, body.tags)
    db.add(recipe)
    db.commit()
    db.refresh(recipe)
    return serialize_recipe(db, recipe)


@router.get("/recipes/{slug_or_id}", response_model=RecipeOut)
def get_recipe_detail(
    slug_or_id: str,
    current_user: Profile | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    cond = or_(Recipe.slug == slug_or_id, Recipe.id == slug_or_id) if _is_uuid(slug_or_id) else (Recipe.slug == slug_or_id)
    recipe = db.scalar(select(Recipe).where(cond))
    if not recipe:
        raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
    if recipe.status != "published":
        is_owner = current_user and current_user.id == recipe.author_id
        is_mod = current_user and current_user.role in {"moderator", "admin"}
        if not (is_owner or is_mod):
            raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
    return serialize_recipe(db, recipe)


@router.patch("/recipes/{recipe_id}", response_model=RecipeOut)
def update_own_recipe(
    recipe_id: str,
    body: RecipeUpdate,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = db.get(Recipe, recipe_id)
    if not recipe:
        raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
    if recipe.author_id != current_user.id:
        raise ApiError(403, "FORBIDDEN", "You can only edit your own recipes.")

    scalar_data = body.model_dump(exclude_unset=True, exclude={"ingredients", "steps", "tags"})
    for field, value in scalar_data.items():
        setattr(recipe, field, value)

    replace_recipe_children(recipe, body.ingredients, body.steps, body.tags)
    db.add(recipe)
    db.commit()
    db.refresh(recipe)
    return serialize_recipe(db, recipe)


@router.delete("/recipes/{recipe_id}", status_code=204)
def delete_own_recipe(
    recipe_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = db.get(Recipe, recipe_id)
    if not recipe:
        raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
    if recipe.author_id != current_user.id:
        raise ApiError(403, "FORBIDDEN", "You can only delete your own recipes.")
    db.delete(recipe)
    db.commit()


@router.post("/recipes/{recipe_id}/publish", response_model=RecipeOut)
def publish_recipe(
    recipe_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = db.get(Recipe, recipe_id)
    if not recipe:
        raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
    if recipe.author_id != current_user.id:
        raise ApiError(403, "FORBIDDEN", "You can only publish your own recipes.")

    mark_published(recipe)
    db.add(recipe)
    db.commit()
    db.refresh(recipe)
    return serialize_recipe(db, recipe)


@router.post("/recipes/{recipe_id}/images", response_model=RecipeImageOut, status_code=201)
def register_recipe_image(
    recipe_id: str,
    body: RecipeImageIn,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = db.get(Recipe, recipe_id)
    if not recipe:
        raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
    if recipe.author_id != current_user.id:
        raise ApiError(403, "FORBIDDEN", "You can only attach images to your own recipes.")

    img = RecipeImage(
        recipe_id=recipe.id,
        storage_path=body.storage_path,
        alt_text=body.alt_text,
        sort_order=body.sort_order,
    )
    if not recipe.cover_image_path:
        recipe.cover_image_path = body.storage_path
    db.add(img)
    db.commit()
    db.refresh(img)
    return img


@router.get("/me/recipes", response_model=list[RecipeOut])
def list_my_recipes(
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = db.scalars(
        select(Recipe).where(Recipe.author_id == current_user.id).order_by(Recipe.updated_at.desc())
    ).all()
    return [serialize_recipe(db, r) for r in rows]
