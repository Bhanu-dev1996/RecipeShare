# RecipeShare Technical Architecture

## 1. Proposed stack

-   Frontend: React + Vite + JavaScript.
-   Styling: Tailwind CSS.
-   Backend: Python + FastAPI.
-   Database: Supabase PostgreSQL.
-   Authentication: Supabase Auth.
-   Media: Supabase Storage.
-   Search: PostgreSQL full-text search initially.
-   AI: external model API in a later phase.
-   Deployment: static frontend hosting and a managed Python API host.

## 2. High-level architecture

Browser → React application → FastAPI → PostgreSQL / Supabase services.

The frontend may use Supabase Auth for sign-in, then send a validated
access token to FastAPI. FastAPI must verify tokens and enforce
authorization. Do not trust user IDs, roles, or ownership values
supplied by the browser.

## 3. Suggested frontend structure

``` text
src/
  app/
  components/
    common/
    recipe/
    social/
    layout/
  features/
    auth/
    feed/
    explore/
    recipes/
    profiles/
    saved/
    admin/
  hooks/
  lib/
  pages/
  routes/
  styles/
```

## 4. Suggested backend structure

``` text
app/
  main.py
  core/
    config.py
    security.py
  api/
    routes/
  models/
  schemas/
  services/
  repositories/
  middleware/
  tests/
```

## 5. Backend responsibilities

-   Validate request data.
-   Verify authentication tokens.
-   Enforce ownership and role permissions.
-   Manage recipe publishing rules.
-   Handle feed and search queries.
-   Validate media metadata.
-   Apply rate limits to abuse-prone endpoints.
-   Record moderation actions.
-   Keep secrets server-side.

## 6. Database and storage

Use PostgreSQL for structured records and Supabase Storage for image
objects. Store object paths and metadata in the database, not raw image
binaries.

## 7. Search strategy

Start with PostgreSQL full-text search and indexed metadata filters.
Consider a dedicated search service only when measured scale or
relevance needs justify it.

## 8. Deployment environments

-   Local development
-   Staging
-   Production

Use separate environment variables and credentials for each. Apply
database migrations through a controlled process.

## 9. Observability

Capture API errors, latency, failed uploads, authentication failures,
and moderation events. Avoid logging passwords, tokens, or private user
data.

## 10. Architecture decisions to confirm

-   Whether FastAPI accesses Supabase through a service role or
    user-scoped credentials.
-   Whether Row Level Security is enabled for all exposed tables.
-   Image transformation and CDN approach.
-   Background task mechanism for notifications and moderation
    automation.