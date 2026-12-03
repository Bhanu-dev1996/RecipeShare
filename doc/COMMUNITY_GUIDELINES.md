# RecipeShare — Community Guidelines

Route: `/community-guidelines`

Status: Proposed requirements and draft content; not approved for production.

## Layout and UI
Use the existing public header (authenticated variant when signed in), full public footer, warm white background, Plus Jakarta Sans, paprika accent, responsive content container and accessible controls. Provide page title, breadcrumbs and mobile-friendly spacing. Legal pages should show effective date, version and a table of contents for long content. Support pages should emphasize search or the primary action.

## Draft public content
Share original recipes, credit sources, respect other cooks and disclose sponsorships. Do not post harassment, hate, spam, impersonation, stolen media or dangerously misleading cooking instructions. Do not expose private information. Label material AI-generated content where relevant and avoid misleading health claims.
## Enforcement
Reports are reviewed in context. Actions may include warnings, content removal or account restrictions. Provide reasons and an appeal channel where appropriate.
## Functional requirements
Report recipe, comment or profile; select reason; optionally add context; prevent duplicate abuse; send report to moderator queue; record decision and audit trail. Keep reporter identity private from reported users.
```mermaid
flowchart TD
 A[Report content] --> B[Moderation queue]
 B --> C{Violation found?}
 C -->|Yes| D[Proportionate action]
 C -->|No| E[Dismiss report]
 D --> F[Notify and allow appeal]
```

## Acceptance criteria
- Route works on desktop and mobile and is reachable from relevant footer or account links.
- Keyboard navigation, visible focus, semantic headings and readable contrast are verified.
- All links and implemented actions work; forms show validation, loading, error and success states where applicable.
- Content matches actual product behavior; placeholders and unimplemented promises are removed before launch.
- Legal and privacy text is reviewed by qualified counsel before publication where applicable.
