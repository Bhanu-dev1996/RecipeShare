from datetime import datetime
from typing import Annotated, Literal
import uuid

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field


def _coerce_uuid_str(v):
    if isinstance(v, uuid.UUID):
        return str(v)
    return v


StrUUID = Annotated[str, BeforeValidator(_coerce_uuid_str)]


class AuthorSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: StrUUID
    username: str
    display_name: str
    avatar_path: str | None = None


class ProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: StrUUID
    username: str
    display_name: str
    bio: str | None = None
    avatar_path: str | None = None
    country_code: str | None = None
    role: str
    status: str
    created_at: datetime


class ProfileUpdate(BaseModel):
    username: str | None = Field(default=None, min_length=3, max_length=30, pattern=r"^[a-zA-Z0-9_]+$")
    display_name: str | None = Field(default=None, min_length=2, max_length=60)
    bio: str | None = Field(default=None, max_length=500)
    avatar_path: str | None = Field(default=None, max_length=300)
    country_code: str | None = Field(default=None, max_length=10)


class FeaturedProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: StrUUID
    username: str
    display_name: str
    bio: str | None = None
    avatar_path: str | None = None
    recipe_count: int = 0


class UsernameCheckOut(BaseModel):
    username: str
    available: bool
    reason: str | None = None


class IngredientIn(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    quantity: float | None = Field(default=None, ge=0)
    unit: str | None = Field(default=None, max_length=40)
    notes: str | None = Field(default=None, max_length=160)
    sort_order: int = 0


class IngredientOut(IngredientIn):
    model_config = ConfigDict(from_attributes=True)
    id: StrUUID


class StepIn(BaseModel):
    instruction: str = Field(min_length=1, max_length=2000)
    image_path: str | None = Field(default=None, max_length=300)
    duration_minutes: int | None = Field(default=None, ge=0)
    sort_order: int = 0


class StepOut(StepIn):
    model_config = ConfigDict(from_attributes=True)
    id: StrUUID


class RecipeImageIn(BaseModel):
    storage_path: str = Field(min_length=1, max_length=300)
    alt_text: str = Field(default="", max_length=250)
    sort_order: int = 0
    content_type: Literal["image/jpeg", "image/png", "image/webp"] = "image/jpeg"
    size_bytes: int = Field(default=1024, gt=0, le=10 * 1024 * 1024)


class RecipeImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: StrUUID
    storage_path: str
    alt_text: str
    sort_order: int


class RecipeCreate(BaseModel):
    title: str = Field(min_length=3, max_length=160)
    description: str = Field(default="", max_length=1500)
    cover_image_path: str | None = Field(default=None, max_length=300)
    cuisine_id: str | None = None
    category_id: str | None = None
    difficulty: Literal["easy", "medium", "hard"] = "easy"
    prep_time_minutes: int = Field(default=0, ge=0, le=1440)
    cook_time_minutes: int = Field(default=0, ge=0, le=1440)
    servings: float = Field(default=2, gt=0, le=100)
    tags: list[str] = Field(default_factory=list)
    ingredients: list[IngredientIn] = Field(default_factory=list)
    steps: list[StepIn] = Field(default_factory=list)


class RecipeUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=160)
    description: str | None = Field(default=None, max_length=1500)
    cover_image_path: str | None = Field(default=None, max_length=300)
    cuisine_id: str | None = None
    category_id: str | None = None
    difficulty: Literal["easy", "medium", "hard"] | None = None
    prep_time_minutes: int | None = Field(default=None, ge=0, le=1440)
    cook_time_minutes: int | None = Field(default=None, ge=0, le=1440)
    servings: float | None = Field(default=None, gt=0, le=100)
    tags: list[str] | None = None
    ingredients: list[IngredientIn] | None = None
    steps: list[StepIn] | None = None


class RecipeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: StrUUID
    author_id: StrUUID
    slug: str
    title: str
    description: str
    cover_image_path: str | None = None
    cuisine_id: StrUUID | None = None
    category_id: StrUUID | None = None
    difficulty: str
    prep_time_minutes: int
    cook_time_minutes: int
    servings: float
    status: str
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    ingredients: list[IngredientOut] = []
    steps: list[StepOut] = []
    images: list[RecipeImageOut] = []
    tags: list[str] = []
    likes_count: int = 0
    saves_count: int = 0
    author: AuthorSummaryOut | None = None


class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=1000)


class CommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: StrUUID
    recipe_id: StrUUID
    author_id: StrUUID
    body: str
    status: str
    created_at: datetime
    author: AuthorSummaryOut | None = None


class ReportCreate(BaseModel):
    target_type: Literal["recipe", "comment", "profile"]
    target_id: str
    reason: str = Field(min_length=2, max_length=120)
    details: str | None = Field(default=None, max_length=1000)


class ReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: StrUUID
    reporter_id: StrUUID
    target_type: str
    target_id: StrUUID
    reason: str
    details: str | None = None
    status: str
    created_at: datetime
    resolved_at: datetime | None = None


class ReportResolveIn(BaseModel):
    decision: Literal["resolve", "dismiss"]
    reason: str = Field(min_length=2, max_length=500)


class ModerationActionIn(BaseModel):
    reason: str = Field(min_length=2, max_length=500)


SupportCategory = Literal[
    "account",
    "recipe",
    "technical_issue",
    "report",
    "copyright",
    "privacy",
    "feedback",
    "other",
]
SupportStatus = Literal["open", "in_progress", "awaiting_user", "resolved", "closed"]


class SupportTicketCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    category: SupportCategory
    subject: str = Field(min_length=5, max_length=120)
    message: str = Field(min_length=20, max_length=3000)
    related_url: str | None = Field(default=None, max_length=500)
    attachment_name: str | None = Field(default=None, max_length=200)
    attachment_type: str | None = Field(default=None, max_length=100)
    attachment_size: int | None = Field(default=None, ge=1, le=5 * 1024 * 1024)
    privacy_acknowledged: bool = True


class SupportTicketPublicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: StrUUID
    reference_code: str
    category: str
    subject: str
    status: str
    created_at: datetime
    updated_at: datetime


class SupportTicketOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: StrUUID
    reference_code: str
    user_id: StrUUID | None = None
    contact_name: str
    contact_email: str
    category: str
    subject: str
    message: str
    related_url: str | None = None
    attachment_name: str | None = None
    attachment_type: str | None = None
    attachment_size: int | None = None
    status: str
    assigned_moderator_id: StrUUID | None = None
    resolution_note: str | None = None
    created_at: datetime
    updated_at: datetime


class SupportTicketStatusUpdate(BaseModel):
    status: SupportStatus
    resolution_note: str | None = Field(default=None, max_length=1000)


class TaxonomyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: StrUUID
    name: str
    slug: str
    description: str | None = None
