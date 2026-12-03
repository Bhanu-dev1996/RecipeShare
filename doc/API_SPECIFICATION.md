# RecipeShare API Specification

Proposed REST API. Exact schemas and response envelopes should be
formalized in OpenAPI during implementation.

Base path: `/api/v1`

## Authentication

Authentication is handled by Supabase Auth. The client sends a bearer
access token to protected FastAPI endpoints. The API verifies the token
and derives the user identity from it.

## Profiles

-   `GET /profiles/{username}` -- public profile
-   `PATCH /profiles/me` -- update current user's profile
-   `GET /profiles/{username}/recipes` -- published recipes by creator
-   `GET /profiles/{username}/followers` -- follower list
-   `GET /profiles/{username}/following` -- following list

## Recipes

-   `GET /recipes` -- list/search published recipes
-   `POST /recipes` -- create draft
-   `GET /recipes/{slug}` -- recipe detail
-   `PATCH /recipes/{id}` -- update own recipe
-   `DELETE /recipes/{id}` -- delete own recipe
-   `POST /recipes/{id}/publish` -- publish own recipe
-   `POST /recipes/{id}/images` -- register uploaded image metadata
-   `GET /me/recipes` -- current user's recipes and drafts

## Social

-   `PUT /recipes/{id}/like` -- like
-   `DELETE /recipes/{id}/like` -- unlike
-   `PUT /recipes/{id}/save` -- save
-   `DELETE /recipes/{id}/save` -- unsave
-   `GET /me/saved-recipes` -- saved recipes
-   `POST /recipes/{id}/comments` -- create comment
-   `GET /recipes/{id}/comments` -- list comments
-   `DELETE /comments/{id}` -- delete own comment or authorized
    moderation action
-   `PUT /profiles/{id}/follow` -- follow
-   `DELETE /profiles/{id}/follow` -- unfollow

## Discovery

-   `GET /cuisines`
-   `GET /categories`
-   `GET /search/recipes?q=...`
-   `GET /feed`
-   `GET /recipes?cuisine=...&category=...&max_time=...&difficulty=...`

## Reports and moderation

-   `POST /reports` -- submit report
-   `GET /admin/reports` -- moderator queue
-   `POST /admin/reports/{id}/resolve` -- resolve report
-   `POST /admin/content/{type}/{id}/hide` -- hide content
-   `POST /admin/content/{type}/{id}/restore` -- restore content

## API conventions

-   Use pagination (`limit` and cursor or page).
-   Validate and constrain all user-provided input.
-   Return consistent error formats.
-   Use appropriate HTTP status codes.
-   Apply rate limits to authentication-adjacent, comment, report, and
    upload endpoints.
-   Verify ownership and role authorization on the server.
-   Avoid exposing private profile or moderation data through public
    endpoints.

## Upload flow

Prefer signed upload URLs or a controlled Supabase Storage upload flow.
Validate content type, size, ownership, and storage path. Do not trust
file extensions alone.