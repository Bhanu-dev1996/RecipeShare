# RecipeShare --- Animated Home Page Requirements

## Product and scope

Public route `/`; responsive web only; Indian and global audiences; free
launch. Authenticated feed remains `/feed`. Premium editorial food
photography, warm white #FFFDF9, paprika #D65B36, olive #58734B,
charcoal #242720; Plus Jakarta Sans with optional editorial display
serif. These are proposed design choices.

## Section specifications

  -----------------------------------------------------------------------
  Section                 Content and interaction Motion
  ----------------------- ----------------------- -----------------------
  Header                  Logo, Home, Explore,    Sticky background
                          Cuisines, Community,    transition, accessible
                          search, login, Join for dropdowns
                          Free                    

  Hero                    Good food. Better       Staggered heading
                          together. Supporting    reveal, floating
                          copy, recipe search,    transparent ingredient
                          Explore Recipes and     images, optional slow
                          Join for Free           plate rotation

  Categories              Breakfast, lunch,       Horizontal native
                          dinner, desserts,       scrolling, subtle hover
                          snacks, quick meals     lift

  Trending                Published recipe cards  Staggered entrance,
                          with image, title,      image zoom within
                          author, time,           clipped card
                          difficulty, save        

  Cuisines                Indian, Italian,        Scroll reveal, subtle
                          Chinese, Japanese,      image parallax
                          Mexican and more        

  Smart Kitchen           Ingredient selection    Animated chips and
                          and matching recipes    result transitions;
                                                  phase 2, hide until
                                                  available

  Latest                  Recent published        Fade and translate
                          recipes                 entrance

  Creators                Avatar, name, recipe    Gentle card hover
                          count, profile link,    
                          follow                  

  How it works            Discover, cook, share   Sequential step reveal

  Community CTA           Join for Free;          Subtle decorative
                          signed-in users see     parallax
                          Create Recipe           

  Newsletter              Consent-based           Phase 2; hide until
                          subscription            functional

  Footer                  Discover, Community,    Static or gentle reveal
                          Company, Support, legal 
                          links                   
  -----------------------------------------------------------------------

## Hero choreography

On initial load, show content immediately if JavaScript fails. Animate
heading lines over 500--700 ms with 80 ms stagger; supporting text and
actions follow within 900 ms total. Ingredient layers move vertically
6--12 px over 5--7 seconds. Optional plate rotation 55 seconds per turn.
Provide a pause control for continuous decorative motion or stop
automatically within five seconds. Keep all decoration away from text
and controls. Do not block interaction with an intro or preloader.

## Navigation and behavior

Explore routes to `/explore`; search submits to `/search?q=...`;
category and cuisine cards link to filtered discovery; recipe cards link
to `/recipes/:slug`; creator cards link to `/profile/:username`. Guest
save/follow prompts sign-in and preserves a validated internal return
path. Authenticated visitors can use the public homepage; primary
account CTA becomes Create Recipe. Do not publish dead links or pretend
future features work.

``` mermaid
flowchart TD
 A[Public Home] --> B[Explore or Search]
 B --> C[Recipe Detail]
 C --> D{Signed in?}
 D -->|Yes| E[Save Recipe]
 D -->|No| F[Login or Register]
 F --> C
 A --> G[Creator Profile]
 A --> H[Join for Free]
 H --> I[Registration]
```

## Motion system

Use GSAP and ScrollTrigger for hero timelines and complex scroll
reveals; CSS transitions for hover and focus; Motion for React is
optional for component transitions, not required. Lenis is optional and
deferred; native scrolling is the default. Use transform and opacity
rather than layout-changing properties. Suggested timings: hover
150--220 ms; reveal 400--650 ms; stagger 60--100 ms. Trigger section
entrances once, not on every scroll. Clean up animations and
ScrollTriggers on React unmount; scope GSAP contexts to component refs.
Never hijack scroll or trap keyboard focus.

## Responsive and accessibility

Desktop: split hero, 3--4 recipe columns. Tablet: 2--3 columns. Mobile:
stacked hero, 1--2 columns, compact navigation, reduced decoration. Keep
touch targets at least 44 px where practical. Respect
prefers-reduced-motion by disabling parallax, rotation, smooth scrolling
and nonessential entrances. Content must remain visible and accessible
without animation. Provide pause controls for persistent movement,
visible focus, semantic headings, accessible names, sufficient contrast
and meaningful image alt text. Decorative assets use empty alt text.
Avoid flashing and autoplay audio.

## Data and states

Fetch published recipes, categories, cuisines and creators through
FastAPI; use paginated endpoints and bounded home section sizes.
Proposed endpoints: GET /api/v1/recipes?sort=trending&limit=8, GET
/api/v1/recipes?sort=latest&limit=8, GET /api/v1/categories, GET
/api/v1/cuisines; featured creators endpoint requires implementation.
Define trending ranking from real engagement, not fabricated popularity.
Provide skeletons with stable dimensions, empty messages and retry
controls. Never show fake engagement counts as production data.

## Performance and SEO

Use responsive AVIF/WebP images, explicit dimensions, lazy loading below
the fold and prioritize the hero image. Avoid heavy background video and
excessive animation layers. Target LCP \<=2.5s, INP \<=200ms and CLS
\<=0.1 at the 75th percentile when measured. Use semantic HTML, unique
title and description, canonical URL and social sharing metadata.
Consider prerendering public pages in the Vite architecture for search
discoverability. Use licensed or original food imagery.

## Component structure

``` text
src/features/home/
  pages/HomePage.jsx
  components/HeroSection.jsx
  components/FloatingIngredients.jsx
  components/CategoryStrip.jsx
  components/TrendingRecipes.jsx
  components/CuisineSection.jsx
  components/SmartKitchenPreview.jsx
  components/LatestRecipes.jsx
  components/FeaturedCreators.jsx
  components/HowItWorks.jsx
  components/CommunityCTA.jsx
  hooks/useHomeMotion.js
  hooks/useReducedMotion.js
  services/homeService.js
```

Reuse PublicHeader, PublicFooter and RecipeCard. Keep data fetching
separate from animation logic.

## Acceptance criteria

-   All MVP sections render with real data or honest empty states.
-   Search, navigation, recipe cards and authentication CTAs work.
-   Hero and scroll animations do not delay interaction or cause layout
    shifts.
-   Reduced-motion users receive a static equivalent; continuous motion
    can be paused.
-   No horizontal page overflow on mobile; keyboard navigation works.
-   Animation cleanup works across route changes.
-   Test on desktop and mobile browsers, slow connections and
    reduced-motion settings.
-   Future features are hidden until implemented.

## Implementation order

1.  Static responsive layout and reusable components.
2.  Real API integration and state handling.
3.  Hero timeline and CSS interactions.
4.  Scroll reveals and responsive motion tuning.
5.  Accessibility, performance and browser testing.

This document specifies proposed behavior; no production website or
animation assets have been implemented or tested.
