from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.tables import Comment, Follow, Profile, Recipe, RecipeLike, RecipeSave
from app.schemas.domain import AuthorSummaryOut, CommentCreate, CommentOut, RecipeOut
from app.services.recipe_service import serialize_recipe

router = APIRouter(tags=["social"])


@router.put("/recipes/{recipe_id}/like", status_code=204)
def like_recipe(
    recipe_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = db.get(Recipe, recipe_id)
    if not recipe or recipe.status != "published":
        raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
    if not db.get(RecipeLike, (current_user.id, recipe_id)):
        db.add(RecipeLike(user_id=current_user.id, recipe_id=recipe_id))
        db.commit()


@router.delete("/recipes/{recipe_id}/like", status_code=204)
def unlike_recipe(
    recipe_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = db.get(RecipeLike, (current_user.id, recipe_id))
    if existing:
        db.delete(existing)
        db.commit()


@router.put("/recipes/{recipe_id}/save", status_code=204)
def save_recipe(
    recipe_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = db.get(Recipe, recipe_id)
    if not recipe or recipe.status != "published":
        raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
    if not db.get(RecipeSave, (current_user.id, recipe_id)):
        db.add(RecipeSave(user_id=current_user.id, recipe_id=recipe_id))
        db.commit()


@router.delete("/recipes/{recipe_id}/save", status_code=204)
def unsave_recipe(
    recipe_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = db.get(RecipeSave, (current_user.id, recipe_id))
    if existing:
        db.delete(existing)
        db.commit()


@router.get("/me/saved-recipes", response_model=list[RecipeOut])
def get_saved_recipes(
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = db.scalars(
        select(Recipe)
        .join(RecipeSave, RecipeSave.recipe_id == Recipe.id)
        .where(RecipeSave.user_id == current_user.id, Recipe.status == "published")
        .order_by(RecipeSave.created_at.desc())
    ).all()
    return [serialize_recipe(db, r) for r in rows]


@router.post("/recipes/{recipe_id}/comments", response_model=CommentOut, status_code=201)
def create_comment(
    recipe_id: str,
    body: CommentCreate,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = db.get(Recipe, recipe_id)
    if not recipe or recipe.status != "published":
        raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
    comment = Comment(recipe_id=recipe_id, author_id=current_user.id, body=body.body.strip())
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return CommentOut(
        id=comment.id,
        recipe_id=comment.recipe_id,
        author_id=comment.author_id,
        body=comment.body,
        status=comment.status,
        created_at=comment.created_at,
        author=AuthorSummaryOut.model_validate(current_user),
    )


@router.get("/recipes/{recipe_id}/comments", response_model=list[CommentOut])
def list_comments(recipe_id: str, db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Comment)
        .where(Comment.recipe_id == recipe_id, Comment.status == "visible")
        .order_by(Comment.created_at.asc())
    ).all()
    results = []
    for c in rows:
        author = db.get(Profile, c.author_id)
        results.append(
            CommentOut(
                id=c.id,
                recipe_id=c.recipe_id,
                author_id=c.author_id,
                body=c.body,
                status=c.status,
                created_at=c.created_at,
                author=AuthorSummaryOut.model_validate(author) if author else None,
            )
        )
    return results


@router.delete("/comments/{comment_id}", status_code=204)
def delete_comment(
    comment_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    comment = db.get(Comment, comment_id)
    if not comment:
        raise ApiError(404, "COMMENT_NOT_FOUND", "Comment not found.")
    is_owner = comment.author_id == current_user.id
    is_mod = current_user.role in {"moderator", "admin"}
    if not (is_owner or is_mod):
        raise ApiError(403, "FORBIDDEN", "Not permitted to delete this comment.")
    db.delete(comment)
    db.commit()


@router.put("/profiles/{profile_id}/follow", status_code=204)
def follow_profile(
    profile_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if profile_id == current_user.id:
        raise ApiError(400, "SELF_FOLLOW_FORBIDDEN", "Users cannot follow themselves.")
    target = db.get(Profile, profile_id)
    if not target:
        raise ApiError(404, "PROFILE_NOT_FOUND", "Target profile not found.")
    if not db.get(Follow, (current_user.id, profile_id)):
        db.add(Follow(follower_id=current_user.id, followed_id=profile_id))
        db.commit()


@router.delete("/profiles/{profile_id}/follow", status_code=204)
def unfollow_profile(
    profile_id: str,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = db.get(Follow, (current_user.id, profile_id))
    if existing:
        db.delete(existing)
        db.commit()
