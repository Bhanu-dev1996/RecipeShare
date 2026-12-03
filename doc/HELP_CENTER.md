# RecipeShare — Help Center

Route: `/help`

Status: Proposed requirements and draft content; not approved for production.

## Layout and UI
Use the existing public header (authenticated variant when signed in), full public footer, warm white background, Plus Jakarta Sans, paprika accent, responsive content container and accessible controls. Provide page title, breadcrumbs and mobile-friendly spacing. Legal pages should show effective date, version and a table of contents for long content. Support pages should emphasize search or the primary action.

## Page structure
Hero: How can we help? Search help articles. Category cards: Getting started, Account and security, Publishing recipes, Discovering and saving, Community and reporting, Privacy and safety. Popular articles, FAQ link and Contact support CTA.
## Article routes
`/help/:category/:slug` with breadcrumbs, title, updated date, article content, related articles and feedback control.
## Functional requirements
Search titles and article content; category filter; no-results suggestions; accessible article navigation; helpful/not helpful feedback; link to support when unresolved. Public access without sign-in. MVP may use static Markdown articles; CMS later.
```mermaid
flowchart TD
 A[Help center] --> B[Search or browse]
 B --> C[Read article]
 C --> D{Resolved?}
 D -->|Yes| E[Optional feedback]
 D -->|No| F[Contact support]
```

## Acceptance criteria
- Route works on desktop and mobile and is reachable from relevant footer or account links.
- Keyboard navigation, visible focus, semantic headings and readable contrast are verified.
- All links and implemented actions work; forms show validation, loading, error and success states where applicable.
- Content matches actual product behavior; placeholders and unimplemented promises are removed before launch.
- Legal and privacy text is reviewed by qualified counsel before publication where applicable.
