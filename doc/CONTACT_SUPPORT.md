# RecipeShare — Contact & Support

Route: `/support`

Status: Proposed requirements and draft content; not approved for production.

## Layout and UI
Use the existing public header (authenticated variant when signed in), full public footer, warm white background, Plus Jakarta Sans, paprika accent, responsive content container and accessible controls. Provide page title, breadcrumbs and mobile-friendly spacing. Legal pages should show effective date, version and a table of contents for long content. Support pages should emphasize search or the primary action.

## Page structure
Heading: Contact RecipeShare support. Provide help center links and a support request form.
## Form fields
Name (required), email (required, valid), category (required), subject (required, 5–120 characters), message (required, 20–3000 characters), related URL (optional), attachment (optional; proposed 5 MB limit and safe file types), privacy acknowledgement. Categories: account, recipe, technical issue, report, copyright, privacy, feedback, other.
## Functional requirements
Allow guests and signed-in users; prefill authenticated contact details; validate server-side; rate-limit submissions; scan attachments; show ticket reference on success; send acknowledgement if email delivery is configured. Never request passwords or payment secrets. Avoid promising response times until staffing is confirmed.
## Proposed backend
`POST /api/v1/support/tickets`; admin-only list, detail and status update endpoints. Ticket fields: UUID, optional user ID, contact email, category, subject, message, status, timestamps, assigned moderator, attachment references. Status: open, in progress, awaiting user, resolved, closed. Enforce access controls and retention.
```mermaid
flowchart TD
 A[Support form] --> B{Valid?}
 B -->|No| C[Show errors]
 C --> A
 B -->|Yes| D[Create ticket]
 D --> E[Show reference]
 D --> F[Support queue]
 F --> G[Review and respond]
 G --> H[Resolve or reopen]
```

## Acceptance criteria
- Route works on desktop and mobile and is reachable from relevant footer or account links.
- Keyboard navigation, visible focus, semantic headings and readable contrast are verified.
- All links and implemented actions work; forms show validation, loading, error and success states where applicable.
- Content matches actual product behavior; placeholders and unimplemented promises are removed before launch.
- Legal and privacy text is reviewed by qualified counsel before publication where applicable.
