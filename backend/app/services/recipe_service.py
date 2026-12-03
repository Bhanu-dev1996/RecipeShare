import re
import uuid
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models.tables import (
    Category,
    Cuisine,
    Ingredient,
    Profile,
    Recipe,
    RecipeLike,
    RecipeSave,
    RecipeStep,
    RecipeTag,
)
from app.schemas.domain import AuthorSummaryOut, RecipeOut


def slugify(text: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return f"{base or 'recipe'}-{uuid.uuid4().hex[:6]}"


def serialize_recipe(db: Session, recipe: Recipe) -> RecipeOut:
    likes_count = db.scalar(
        select(func.count()).select_from(RecipeLike).where(RecipeLike.recipe_id == recipe.id)
    ) or 0
    saves_count = db.scalar(
        select(func.count()).select_from(RecipeSave).where(RecipeSave.recipe_id == recipe.id)
    ) or 0
    author_obj = recipe.author or db.get(Profile, recipe.author_id)
    author_summary = AuthorSummaryOut.model_validate(author_obj) if author_obj else None

    return RecipeOut(
        id=recipe.id,
        author_id=recipe.author_id,
        slug=recipe.slug,
        title=recipe.title,
        description=recipe.description,
        cover_image_path=recipe.cover_image_path,
        cuisine_id=recipe.cuisine_id,
        category_id=recipe.category_id,
        difficulty=recipe.difficulty,
        prep_time_minutes=recipe.prep_time_minutes,
        cook_time_minutes=recipe.cook_time_minutes,
        servings=float(recipe.servings),
        status=recipe.status,
        published_at=recipe.published_at,
        created_at=recipe.created_at,
        updated_at=recipe.updated_at,
        ingredients=recipe.ingredients,
        steps=recipe.steps,
        images=recipe.images,
        tags=[t.tag for t in recipe.tags],
        likes_count=likes_count,
        saves_count=saves_count,
        author=author_summary,
    )


def replace_recipe_children(
    recipe: Recipe,
    ingredients_in: list | None,
    steps_in: list | None,
    tags_in: list[str] | None,
) -> None:
    if ingredients_in is not None:
        recipe.ingredients = [
            Ingredient(
                name=item.name,
                quantity=item.quantity,
                unit=item.unit,
                notes=item.notes,
                sort_order=idx if item.sort_order == 0 else item.sort_order,
            )
            for idx, item in enumerate(ingredients_in)
        ]
    if steps_in is not None:
        recipe.steps = [
            RecipeStep(
                instruction=step.instruction,
                image_path=step.image_path,
                duration_minutes=step.duration_minutes,
                sort_order=idx if step.sort_order == 0 else step.sort_order,
            )
            for idx, step in enumerate(steps_in)
        ]
    if tags_in is not None:
        seen = set()
        unique_tags = []
        for raw in tags_in:
            clean = raw.strip().lower()
            if clean and clean not in seen:
                seen.add(clean)
                unique_tags.append(RecipeTag(tag=clean))
        recipe.tags = unique_tags


def ensure_recipe_publishable(recipe: Recipe) -> None:
    errors = []
    if not recipe.title or len(recipe.title.strip()) < 3:
        errors.append({"field": "title", "reason": "Title must be at least 3 characters."})
    if not recipe.ingredients:
        errors.append({"field": "ingredients", "reason": "At least one ingredient is required to publish."})
    if not recipe.steps:
        errors.append({"field": "steps", "reason": "At least one instruction step is required to publish."})
    if errors:
        raise ApiError(422, "PUBLISH_VALIDATION_FAILED", "Recipe is incomplete for publishing.", errors)


def mark_published(recipe: Recipe) -> None:
    ensure_recipe_publishable(recipe)
    recipe.status = "published"
    if recipe.published_at is None:
        recipe.published_at = datetime.now(timezone.utc)


def seed_taxonomies(db: Session) -> None:
    if db.scalar(select(func.count()).select_from(Cuisine)) == 0:
        db.add_all(
            [
                Cuisine(name="Indian", slug="indian", description="Regional Indian dishes"),
                Cuisine(name="Italian", slug="italian", description="Pastas and regional Italian classics"),
                Cuisine(name="Thai", slug="thai", description="Thai curries and stir-fries"),
                Cuisine(name="Mediterranean", slug="mediterranean", description="Grain bowls and mezze"),
            ]
        )
    if db.scalar(select(func.count()).select_from(Category)) == 0:
        db.add_all(
            [
                Category(name="Breakfast", slug="breakfast", description="Morning meals"),
                Category(name="Lunch", slug="lunch", description="Midday bowls and plates"),
                Category(name="Dinner", slug="dinner", description="Evening mains"),
                Category(name="Desserts", slug="desserts", description="Sweets and bakes"),
            ]
        )
    db.commit()
