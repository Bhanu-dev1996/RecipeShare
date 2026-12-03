# RecipeShare --- Public Home Page Requirements

## 1. Overview

Route: `/`. Responsive web only; Indian and global audiences; English
initially; free launch. Public landing page is distinct from
authenticated `/feed`. Visitors can browse without signing in. Primary
goal: recipe discovery; secondary goal: registration and creator
onboarding.

## 2. Design system

Use existing RecipeShare tokens: paprika #D65B36, herb green #58734B,
warm white #FFFDF9, charcoal #252525, footer #242720, border #E5E2DD.
Plus Jakarta Sans, Lucide icons, 1280px max content width, 72px desktop
header, 60px mobile header. Use darker paprika for small text and
buttons where needed to meet WCAG AA contrast. Editorial photography,
restrained shadows, consistent card ratios, 8--16px radii. These are
proposed design defaults.

## 3. Page sections

  -----------------------------------------------------------------------
  Section                 Content and             Release
                          interactions            
  ----------------------- ----------------------- -----------------------
  Header                  Logo, Home, Explore,    MVP
                          Cuisines, Community,    
                          search, Log in, Join    
                          for Free; sticky;       
                          mobile menu             

  Hero                    Heading: Good food      MVP
                          starts with             
                          inspiration. Supporting 
                          copy: Discover          
                          delicious recipes,      
                          explore new flavors,    
                          and share your love for 
                          cooking. Search input,  
                          Explore Recipes and     
                          Join for Free CTAs,     
                          food photography        

  Popular categories      Breakfast, Lunch,       MVP
                          Dinner, Snacks,         
                          Desserts, Drinks;       
                          category cards link to  
                          filtered explore        
                          results                 

  Trending recipes        Up to 8 published       MVP
                          recipes; View All;      
                          transparent recent      
                          engagement ranking      

  Explore by cuisine      Indian, Italian,        MVP
                          Chinese, Japanese,      
                          Mexican, Mediterranean, 
                          Thai, American; View    
                          All                     

  What's in your kitchen? Ingredient chips,       Phase 2
                          add/remove ingredients, 
                          Find Recipes; show only 
                          when matching feature   
                          is available            

  Latest recipes          Up to 8 recently        MVP
                          published recipes,      
                          newest first; View All  

  Featured creators       Avatar, name, bio       MVP if sufficient
                          snippet, recipe count,  creators
                          profile link, follow    
                          action                  

  How it works            Discover recipes, cook  MVP
                          with confidence, share  
                          your creations          

  Community CTA           Every recipe has a      MVP
                          story. Share yours.     
                          Join for Free / Share a 
                          Recipe                  

  Newsletter              Email, consent,         Later
                          subscribe, confirmation 
                          and unsubscribe         

  Footer                  Brand, Discover,        MVP
                          Community, Company,     
                          Support, legal links    
  -----------------------------------------------------------------------

## 4. Recipe cards

Cover image (4:3), title, creator avatar/name, cuisine, total time,
difficulty, likes and save control. Entire title/image links to
`/recipes/:slug`; creator links to `/profile/:username`. Avoid nested
interactive controls inside links. Like/save buttons require
authentication; show pending and error states and roll back failed
optimistic updates. Do not fabricate ratings or engagement counts. Use
fallback image and accessible alt text.

## 5. Navigation and interactions

-   Search submits trimmed query to `/explore?q=...`; empty query opens
    Explore. Encode URL parameters.
-   Categories link to `/explore?category=...`; cuisines to
    `/explore?cuisine=...`.
-   Trending and latest links use `/explore?sort=trending` and
    `/explore?sort=latest`.
-   Join for Free goes to `/register`; Log in goes to `/login`.
-   Share a Recipe goes to `/recipes/create` for authenticated users;
    guests sign in first.
-   Guest save, like and follow actions prompt sign-in and preserve a
    safe internal return path; do not silently perform an action after
    login without clear intent.
-   Signed-in visitors may still visit `/`; show authenticated header
    and Go to Feed CTA instead of registration.
-   Hide links to unfinished features or provide an explicit unavailable
    state; no dead links.

## 6. User flows

``` mermaid
flowchart TD
 A[Public home] --> B[Search or browse category]
 B --> C[Explore results]
 C --> D[Recipe detail]
 D --> E{Save or follow?}
 E -->|Guest| F[Sign in or register]
 F --> G[Return to recipe]
 E -->|Authenticated| H[Perform action]
 G --> H
 A --> I[Join for Free]
 I --> J[Registration and verification]
 J --> K[Profile setup]
 K --> L[Home feed]
```

## 7. Responsive layout

Desktop: two-column hero, four-column recipe grid, horizontal
category/cuisine cards. Tablet: two or three recipe columns. Mobile:
stacked hero, full-width search, one or two recipe columns depending on
available width, accessible menu and no horizontal page overflow. Footer
columns stack. Ensure 44px touch targets where practical, keyboard
navigation, visible focus, reduced-motion support and logical heading
order.

## 8. Data and API integration

Use existing FastAPI endpoints: `GET /recipes?sort=trending&limit=8`,
`GET /recipes?sort=latest&limit=8`, `GET /categories`, `GET /cuisines`.
Proposed addition: `GET /profiles?featured=true&limit=4` with public
fields only. Optional aggregate `GET /home` can reduce requests if
measured necessary. Trending ranking should use recent legitimate
likes/saves with a recency window and stable tie-breaker; exact weights
remain open. Only published, non-hidden content may appear. No private
profile data. Cache public responses appropriately; never cache
personalized save/follow state across users.

## 9. Loading, empty and error states

Use skeleton cards with reserved image space. Empty trending falls back
to latest published recipes with accurate heading. Empty creator section
is hidden. Failed section shows retry without breaking the rest of the
page. Search no-results belongs on Explore with reset filters and
suggestions. No mock content presented as real production activity.

## 10. SEO and performance

Unique title and description, canonical URL, Open Graph image, semantic
HTML, descriptive links, sitemap and robots configuration. Public pages
should be crawlable; evaluate prerendering or SSR for React/Vite if
indexing is inadequate. Use responsive compressed images, lazy load
below-fold media, prioritize hero image, avoid layout shifts. Target LCP
\<= 2.5s, INP \<= 200ms, CLS \<= 0.1 at the 75th percentile when field
data is available.

## 11. Suggested React structure

``` text
src/features/home/
  pages/HomePage.jsx
  components/HeroSection.jsx
  components/CategorySection.jsx
  components/TrendingRecipes.jsx
  components/CuisineSection.jsx
  components/LatestRecipes.jsx
  components/FeaturedCreators.jsx
  components/HowItWorks.jsx
  components/CommunityCTA.jsx
  components/IngredientDiscovery.jsx
  components/NewsletterSection.jsx
  hooks/useHomeData.js
  services/homeService.js
src/components/recipe/RecipeCard.jsx
src/layouts/PublicLayout.jsx
```

Use shared PublicHeader, PublicFooter and authenticated header variants.
Keep API calls out of presentational components. TanStack Query is an
optional proposed data-fetching choice.

## 12. Analytics

Track hero search, category/cuisine clicks, recipe opens, registration
CTA clicks and completed registration. Do not include raw personal data
in events; apply consent requirements. Measure visitor-to-recipe-open
and visitor-to-registration conversion.

## 13. Acceptance criteria

-   Guest can open home, search, browse categories and open a published
    recipe.
-   Registration and login CTAs navigate correctly.
-   Authenticated visitors see correct navigation and can save/follow
    with server authorization.
-   Hidden and draft recipes never appear publicly.
-   Sections handle loading, empty and failed requests independently.
-   Layout works at 320px, 768px and 1440px without horizontal overflow.
-   Keyboard users can operate all controls; contrast and labels pass
    accessibility checks.
-   Deferred features are not presented as working features.
-   Public footer links connect to implemented legal and support pages.

## 14. Open decisions

Final imagery, exact hero composition, ranking weights, creator
selection, and SEO rendering strategy require validation. Ingredient
matching and newsletter are deferred to avoid increasing MVP scope. This
is a proposed implementation specification, not completed code or tested
UI.
