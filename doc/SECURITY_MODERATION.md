# RecipeShare Security and Moderation

## Security baseline

-   Verify authentication tokens on the server.
-   Enforce authorization for every write operation.
-   Never trust user IDs or roles supplied by the browser.
-   Keep service-role keys and AI API keys server-side.
-   Validate all request bodies and query parameters.
-   Rate-limit abuse-prone endpoints.
-   Validate upload type, size, and ownership.
-   Use secure transport in production.
-   Apply least-privilege database policies.
-   Keep dependencies updated.
-   Back up the database and test restoration.

## Supabase considerations

-   Enable Row Level Security on tables accessible through client APIs.
-   Write explicit policies for public reads and owner-only writes.
-   Never expose service-role credentials in frontend environment
    variables.
-   Review Storage bucket policies separately from database policies.

## Content moderation

Users should be able to report: - Spam. - Harassment or abusive
comments. - Stolen or misattributed content. - Dangerous or misleading
cooking instructions. - Inappropriate imagery. - Other guideline
violations.

## Moderation workflow

1.  User submits a report with a reason.
2.  Report enters a review queue.
3.  Moderator reviews the content and context.
4.  Moderator dismisses, hides, or escalates the report.
5.  Action and reason are recorded.
6.  User receives an appropriate notification where necessary.

## Community guidelines

-   Respect other users.
-   Post content you own or have permission to share.
-   Credit sources when adapting recipes.
-   Do not post spam or deceptive promotions.
-   Avoid presenting medical or nutrition claims as professional advice.
-   Clearly identify sponsored content.

## Privacy

-   Collect only information needed for the service.
-   Explain public profile and recipe visibility.
-   Provide account deletion and data export processes as appropriate.
-   Establish retention rules for reports and moderation records.
-   Obtain appropriate consent for optional communications and
    analytics.