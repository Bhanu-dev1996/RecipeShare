# RecipeShare --- Explore Dropdown Requirements

## Scope

Support all ten existing dropdown entries with a reusable responsive
ExplorePage. Guests can browse; authenticated users can like and save.
Use the existing public/authenticated header and footer.

## Routes and configuration

  -----------------------------------------------------------------------------------------
  Menu              Route                               Heading           Default rule
  ----------------- ----------------------------------- ----------------- -----------------
  All Recipes       `/explore`                          Discover Your     Published recipes
                                                        Next Favorite     
                                                        Recipe            

  Trending Recipes  `/explore?sort=trending`            What's Cooking    Recent engagement
                                                        Right Now         

  Latest Recipes    `/explore?sort=latest`              Fresh From the    Published date
                                                        Kitchen           descending

  Quick & Easy      `/explore?collection=quick-easy`    Delicious Meals   Easy and total
                                                        in Minutes        time \<= 30
                                                                          minutes

  Healthy Recipes   `/explore?collection=healthy`       Feel Good, Eat    Curated editorial
                                                        Well              tags, not medical
                                                                          claims

  Breakfast         `/explore?category=breakfast`       Start Your Day    Breakfast
                                                        Deliciously       

  Lunch             `/explore?category=lunch`           Make Lunchtime    Lunch
                                                        Delicious         

  Dinner            `/explore?category=dinner`          Something Special Dinner
                                                        for Dinner        

  Desserts          `/explore?category=desserts`        Life Is Sweeter   Desserts
                                                        With Dessert      

  Snacks & Drinks   `/explore?category=snacks-drinks`   Little Bites,     Snacks OR drinks
                                                        Refreshing Sips   
  -----------------------------------------------------------------------------------------

## Layout

Breadcrumbs, contextual heading and description, search, category chips,
filter sidebar, active filter chips, result count, sort selector, recipe
grid, pagination and footer. Desktop: three or four cards per row
depending on available width; tablet: two; mobile: one or two with
filter drawer. Preserve the warm neutral palette and existing
typography.

## Interactions

-   Dropdown supports mouse, keyboard, touch, Escape, outside click and
    visible focus. Close on navigation. Highlight the current item.
-   Search within the selected collection; debounce suggestions and
    cancel stale requests. Enter submits search.
-   Filters: cuisine, dietary labels, difficulty and total cooking time.
    OR within a filter group, AND across groups. Keep collection
    constraints when clearing optional filters.
-   Sorting: trending, latest, most liked, most saved, quickest. Stable
    tie-break by recipe ID. Changing search, filters or sort resets
    pagination.
-   Persist query, filters, sort and page in URL; browser back/forward
    restores state.
-   Cards show image, title, author, cuisine, difficulty, total time,
    likes and save action. Clicking title/image opens `/recipes/:slug`.
    Like/save requires login; preserve a safe return route. Do not nest
    interactive controls inside links.

## Flow

``` mermaid
flowchart TD
 A[Open Explore dropdown] --> B[Select menu item]
 B --> C[Resolve route and defaults]
 C --> D[Fetch published recipes]
 D --> E{Results available?}
 E -->|Yes| F[Render recipe grid]
 E -->|No| G[Empty state and clear filters]
 F --> H[Search or filter]
 H --> D
 F --> I[Open recipe details]
```

## Technical requirements

Use React Router search params, a shared configuration map, reusable
ExploreHero, ExploreFilters, RecipeGrid, RecipeCard and Pagination
components. Use CSS transitions for hover and optional Motion for
entrance; respect reduced motion. No heavy animation on filtering.

API: `GET /api/v1/recipes` with q, category, collection, cuisine,
dietary, difficulty, max_time, sort and pagination parameters. Validate
allowed values server-side; map collection keys to server-owned
predicates. Return items, total or next cursor. Only published,
non-hidden recipes are visible. Use indexed metadata and full-text
search. Total time is prep plus cook time; unknown time is excluded from
time-constrained results. Trending ranking should use a configurable
recent engagement window and stable ordering; do not fabricate
engagement.

## States and quality

Skeletons on initial load; preserve existing results during refresh
where possible; retry on error; empty state offers clear optional
filters and alternative categories. Missing images use a neutral
fallback. Lazy-load below-fold images, reserve aspect ratio, use
accessible labels and keyboard controls. Use canonical URLs and avoid
indexing arbitrary filter combinations. Track menu selection, search,
filter usage, recipe opens and saves without recording sensitive search
data unnecessarily.

## Acceptance criteria

-   All ten dropdown entries resolve to correct content and defaults.
-   Snacks & Drinks includes both categories without duplicates.
-   Quick & Easy excludes unknown or excessive cooking times.
-   Healthy Recipes does not make unsupported nutrition claims.
-   Search and filters respect the selected collection.
-   Back/forward and refresh preserve state.
-   Guest and authenticated actions work as specified.
-   Loading, empty, error and mobile states are tested.

## Proposed decisions

Query-based routes, 30-minute quick threshold, curated healthy tags and
shared page layout are proposed defaults. Confirm taxonomy and trending
formula before implementation. Ingredient matching and AI remain Phase
2. This is a specification, not implemented or tested code.
