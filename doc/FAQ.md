# RecipeShare — Frequently Asked Questions

Route: `/faq`

Status: Proposed requirements and draft content; not approved for production.

## Layout and UI
Use the existing public header (authenticated variant when signed in), full public footer, warm white background, Plus Jakarta Sans, paprika accent, responsive content container and accessible controls. Provide page title, breadcrumbs and mobile-friendly spacing. Legal pages should show effective date, version and a table of contents for long content. Support pages should emphasize search or the primary action.

## Suggested questions and answers
### Is RecipeShare free?
Yes, core functionality is free at launch.
### How do I create an account?
Select Join for Free, complete registration and verify your email if required.
### How do I publish a recipe?
Sign in, select Create Recipe, add ingredients, instructions and images, then preview and publish.
### Can I edit or delete my recipe?
Yes, open My Recipes and select the relevant action.
### How do I save recipes?
Select the bookmark icon while signed in; find them under Saved Recipes.
### How do I reset my password?
Use Forgot Password on the login page and follow the emailed recovery link.
### How do I report content?
Use the report action on a recipe, comment or profile.
### Can I delete my account?
Use the account deletion option or contact support; applicable retention exceptions will be explained.
## UI and behavior
Searchable categories and accessible accordion controls; deep links to questions; related help links; empty state; contact support CTA. Keep answers aligned with implemented features.

## Acceptance criteria
- Route works on desktop and mobile and is reachable from relevant footer or account links.
- Keyboard navigation, visible focus, semantic headings and readable contrast are verified.
- All links and implemented actions work; forms show validation, loading, error and success states where applicable.
- Content matches actual product behavior; placeholders and unimplemented promises are removed before launch.
- Legal and privacy text is reviewed by qualified counsel before publication where applicable.
