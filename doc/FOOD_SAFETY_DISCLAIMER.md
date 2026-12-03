# RecipeShare — Food Safety Disclaimer

Route: `/disclaimer`

Status: Proposed requirements and draft content; not approved for production.

## Layout and UI
Use the existing public header (authenticated variant when signed in), full public footer, warm white background, Plus Jakarta Sans, paprika accent, responsive content container and accessible controls. Provide page title, breadcrumbs and mobile-friendly spacing. Legal pages should show effective date, version and a table of contents for long content. Support pages should emphasize search or the primary action.

## Draft public content
Recipes are contributed by community members and are not individually verified by RecipeShare. Follow appropriate food hygiene, storage and cooking guidance from qualified authorities. Check ingredient labels and cross-contact risks if you have allergies. Dietary tags and nutrition estimates may be inaccurate and are not medical advice. AI suggestions, when introduced, may contain errors and must be checked. Do not rely on RecipeShare for emergency medical advice.
## Functional requirements
Link disclaimer from recipe detail and footer. Clearly label estimated nutrition and AI content. Allow reporting unsafe recipes. Do not imply that dietary labels guarantee allergen safety.

## Acceptance criteria
- Route works on desktop and mobile and is reachable from relevant footer or account links.
- Keyboard navigation, visible focus, semantic headings and readable contrast are verified.
- All links and implemented actions work; forms show validation, loading, error and success states where applicable.
- Content matches actual product behavior; placeholders and unimplemented promises are removed before launch.
- Legal and privacy text is reviewed by qualified counsel before publication where applicable.
