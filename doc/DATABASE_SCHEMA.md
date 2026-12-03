# RecipeShare Database Schema

This is a proposed logical schema. Review constraints, indexes, RLS
policies, and deletion behavior before creating production migrations.

## Tables

### profiles

-   id: UUID, primary key; matches auth user ID
-   username: unique, not null
-   display_name: text
-   bio: text, nullable
-   avatar_path: text, nullable
-   country_code: text, nullable
-   created_at: timestamptz
-   updated_at: timestamptz

### recipes

-   id: UUID, primary key
-   author_id: UUID, references profiles
-   slug: unique text
-   title: text, not null
-   description: text
-   cover_image_path: text
-   cuisine_id: UUID, nullable
-   category_id: UUID, nullable
-   difficulty: enum/text
-   prep_time_minutes: integer
-   cook_time_minutes: integer
-   servings: numeric
-   status: draft/published/hidden
-   published_at: timestamptz, nullable
-   created_at: timestamptz
-   updated_at: timestamptz

### recipe_images

-   id: UUID, primary key
-   recipe_id: UUID, references recipes
-   storage_path: text
-   alt_text: text
-   sort_order: integer
-   created_at: timestamptz

### ingredients

-   id: UUID, primary key
-   recipe_id: UUID, references recipes
-   name: text, not null
-   quantity: numeric, nullable
-   unit: text, nullable
-   notes: text, nullable
-   sort_order: integer

### recipe_steps

-   id: UUID, primary key
-   recipe_id: UUID, references recipes
-   instruction: text, not null
-   image_path: text, nullable
-   duration_minutes: integer, nullable
-   sort_order: integer

### cuisines and categories

-   id: UUID, primary key
-   name: unique text
-   slug: unique text
-   description: text, nullable

### recipe_tags

-   id: UUID, primary key
-   recipe_id: UUID, references recipes
-   tag: text
-   unique(recipe_id, tag)

### recipe_likes

-   user_id: UUID, references profiles
-   recipe_id: UUID, references recipes
-   created_at: timestamptz
-   primary key(user_id, recipe_id)

### recipe_saves

-   user_id: UUID, references profiles
-   recipe_id: UUID, references recipes
-   created_at: timestamptz
-   primary key(user_id, recipe_id)

### follows

-   follower_id: UUID, references profiles
-   followed_id: UUID, references profiles
-   created_at: timestamptz
-   primary key(follower_id, followed_id)
-   check follower_id \<\> followed_id

### comments

-   id: UUID, primary key
-   recipe_id: UUID, references recipes
-   author_id: UUID, references profiles
-   body: text, not null
-   status: visible/hidden
-   created_at: timestamptz
-   updated_at: timestamptz

### reports

-   id: UUID, primary key
-   reporter_id: UUID, references profiles
-   target_type: recipe/comment/profile
-   target_id: UUID
-   reason: text
-   details: text, nullable
-   status: open/reviewing/resolved/dismissed
-   created_at: timestamptz
-   resolved_at: timestamptz, nullable

### moderation_actions

-   id: UUID, primary key
-   moderator_id: UUID, references profiles
-   target_type: recipe/comment/profile
-   target_id: UUID
-   action: text
-   reason: text
-   created_at: timestamptz

## Important indexes

-   recipes(status, published_at DESC)
-   recipes(author_id, created_at DESC)
-   recipes(cuisine_id, category_id)
-   comments(recipe_id, created_at)
-   follows(follower_id), follows(followed_id)
-   recipe_saves(user_id, created_at DESC)
-   recipe_likes(recipe_id)
-   Full-text search index over recipe title and description.

## Data integrity and security

-   Use foreign keys and appropriate ON DELETE behavior.
-   Prevent duplicate likes, saves, and follows with composite primary
    keys.
-   Enforce recipe ownership on updates and deletes.
-   Ensure only published recipes are publicly visible.
-   Use RLS policies if browser clients access Supabase tables directly.
-   Never expose the Supabase service-role key to the frontend.
-   Decide how user deletion affects authored recipes and community
    content.