# RecipeShare — Cookie Policy

Route: `/cookies`

Status: Proposed requirements and draft content; not approved for production.

## Layout and UI
Use the existing public header (authenticated variant when signed in), full public footer, warm white background, Plus Jakarta Sans, paprika accent, responsive content container and accessible controls. Provide page title, breadcrumbs and mobile-friendly spacing. Legal pages should show effective date, version and a table of contents for long content. Support pages should emphasize search or the primary action.

## Draft public content
Cookies and similar storage may be used for authentication, preferences and optional analytics. Essential storage supports service operation; optional tracking should be controlled according to applicable law.
## Cookie inventory
Document each actual cookie or local-storage item, provider, purpose, duration and category. Do not publish invented cookie names or expiry periods.
## Functional requirements
- Provide cookie settings link in footer.
- Where required, block optional tracking until consent.
- Offer accept optional, reject optional and manage preferences with comparable prominence.
- Allow withdrawal and record consent version.
- Verify behavior for logged-in and anonymous visitors.
## Flow
```mermaid
flowchart TD
 A[First visit] --> B[Consent options]
 B --> C[Accept optional]
 B --> D[Reject optional]
 B --> E[Manage preferences]
 C --> F[Store choice]
 D --> F
 E --> F
 F --> G[Change settings anytime]
```

## Acceptance criteria
- Route works on desktop and mobile and is reachable from relevant footer or account links.
- Keyboard navigation, visible focus, semantic headings and readable contrast are verified.
- All links and implemented actions work; forms show validation, loading, error and success states where applicable.
- Content matches actual product behavior; placeholders and unimplemented promises are removed before launch.
- Legal and privacy text is reviewed by qualified counsel before publication where applicable.
