# Product Requirements Document (PRD)

## 1. Summary

RecipeShare is a responsive web platform where users publish recipes,
discover food, follow creators, and interact with a cooking community.

## 2. Goals

-   Let a user create an account and profile.
-   Let a user publish a structured recipe with images.
-   Make public recipes easy to discover and share.
-   Support social interactions around recipes.
-   Provide practical cooking functionality.
-   Give administrators basic content moderation tools.

## 3. Non-goals for the first release

-   Native iOS or Android applications.
-   Complex meal-planning subscriptions.
-   Automated nutrition or medical advice.
-   Real-time video streaming.
-   Creator payouts.
-   Advanced AI-generated recipes.
-   Multi-language interface translation.

## 4. Roles

-   Visitor: browse public pages and recipes.
-   Registered user: publish recipes and use social features.
-   Moderator: review reports and moderate content.
-   Administrator: manage users, content, categories, and platform
    settings.

## 5. Functional requirements

### Authentication

-   Sign up, sign in, sign out.
-   Password reset.
-   Protected account actions.
-   Profile setup and editing.

### Profiles

-   Username, display name, avatar, bio, and optional location.
-   Public recipe list.
-   Followers and following.
-   Profile visibility and account controls.

### Recipes

-   Title, description, cover image, optional additional images.
-   Cuisine, category, meal type, dietary labels, difficulty.
-   Prep time, cook time, servings.
-   Structured ingredients with quantity and unit.
-   Ordered cooking instructions.
-   Draft, publish, edit, and delete.
-   Recipe ownership and publication status.

### Discovery

-   Search recipe titles and descriptions.
-   Filter by cuisine, category, dietary label, difficulty, and time.
-   Browse popular and recent recipes.
-   Paginated results.

### Social

-   Like and unlike recipes.
-   Comment and delete own comments.
-   Follow and unfollow users.
-   Save and unsave recipes.
-   Share public recipe URLs.

### Cooking

-   Ingredient checklist.
-   Serving-size adjustment.
-   Step-by-step cooking mode.
-   Optional browser-based timer.

### Administration

-   View reported recipes and comments.
-   Hide or restore content.
-   Suspend or restrict accounts when justified.
-   Manage cuisine and category metadata.
-   Record moderation actions.

## 6. Non-functional requirements

-   Responsive desktop, tablet, and mobile web layouts.
-   Accessible controls and semantic markup.
-   Secure authorization on every protected API operation.
-   Pagination for feeds and search.
-   Image type and size validation.
-   Useful empty, loading, and error states.
-   Backups and basic operational monitoring.
-   SEO metadata for public recipe pages.

## 7. Acceptance criteria

A first-time user can register, complete a profile, publish a recipe,
find it through search, open its public detail page, save it, and
interact with its author. An administrator can review a report and take
a moderation action.

## 8. Open decisions

-   Exact upload limits and supported media formats.
-   Whether comments support replies in MVP.
-   Whether public browsing is available without login.
-   Moderation escalation and appeal process.
-   Analytics provider and cookie/consent approach.