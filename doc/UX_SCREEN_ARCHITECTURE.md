# RecipeShare UX and Screen Architecture

## Experience principles

-   Food photography should be prominent, but not overwhelm navigation.
-   Keep recipe information structured and scannable.
-   Make the primary action obvious on every screen.
-   Use consistent cards, spacing, typography, and image ratios.
-   Design mobile-responsive web layouts even though the first platform
    is web-only.
-   Provide accessible focus states, contrast, labels, and keyboard
    navigation.

## Public screens

1.  Landing page
2.  Explore recipes
3.  Search results
4.  Recipe detail
5.  Public creator profile
6.  Sign in
7.  Sign up
8.  Password reset

## Authenticated screens

1.  Home feed
2.  Create recipe
3.  Edit recipe
4.  Draft recipes
5.  Saved recipes
6.  Following feed
7.  Notifications (can be deferred)
8.  Edit profile
9.  Account settings

## Admin screens

1.  Admin overview
2.  Report queue
3.  Recipe moderation detail
4.  User management
5.  Category and cuisine management

## Suggested global navigation

-   Home
-   Explore
-   Create Recipe
-   Saved
-   Profile

On smaller screens, use a compact navigation pattern that remains
keyboard- and screen-reader-accessible.

## Recipe detail page hierarchy

1.  Breadcrumbs
2.  Recipe title and creator
3.  Hero image
4.  Short description
5.  Prep time, cook time, servings, difficulty
6.  Save/share actions
7.  Ingredients with serving control
8.  Cooking instructions
9.  Tips and notes
10. Comments
11. Related recipes

## Create recipe flow

1.  Basic information
2.  Images
3.  Recipe metadata
4.  Ingredients
5.  Instructions
6.  Preview
7.  Save draft or publish

Keep drafts recoverable and warn users before navigating away with
unsaved changes.

## Key states

Every data-driven screen should include loading, empty, error, and
success states. Forms should include validation messages next to the
relevant fields.