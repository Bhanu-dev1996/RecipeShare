export const EXPLORE_MENU_ITEMS = [
  {
    key: "all",
    label: "All Recipes",
    href: "/explore",
    heading: "Discover Your Next Favorite Recipe",
    description: "Browse published recipes shared and tested by home cooks across every cuisine.",
    defaultSort: "latest",
  },
  {
    key: "trending",
    label: "Trending Recipes",
    href: "/explore?sort=trending",
    heading: "What's Cooking Right Now",
    description: "Popular published recipes ranked by recent community likes and saves.",
    defaultSort: "trending",
  },
  {
    key: "latest",
    label: "Latest Recipes",
    href: "/explore?sort=latest",
    heading: "Fresh From the Kitchen",
    description: "The newest recipes published by the RecipeShare community.",
    defaultSort: "latest",
  },
  {
    key: "quick-easy",
    label: "Quick & Easy",
    href: "/explore?collection=quick-easy",
    heading: "Delicious Meals in Minutes",
    description: "Easy-difficulty dishes ready in 30 minutes or less.",
    collectionNote: "Collection rule: Easy difficulty & total time 1–30 minutes",
    defaultSort: "quickest",
  },
  {
    key: "healthy",
    label: "Healthy Recipes",
    href: "/explore?collection=healthy",
    heading: "Feel Good, Eat Well",
    description: "Curated with balanced community dietary tags for wholesome everyday meals.",
    collectionNote: "Curated editorial dietary tags — not medical or clinical nutrition advice.",
    defaultSort: "trending",
  },
  {
    key: "breakfast",
    label: "Breakfast",
    href: "/explore?category=breakfast",
    heading: "Start Your Day Deliciously",
    description: "Warm morning plates, savory tartines, and energizing breakfast bowls.",
    defaultSort: "latest",
  },
  {
    key: "lunch",
    label: "Lunch",
    href: "/explore?category=lunch",
    heading: "Make Lunchtime Delicious",
    description: "Fresh midday bowls, salads, tacos, and packable weekday mains.",
    defaultSort: "latest",
  },
  {
    key: "dinner",
    label: "Dinner",
    href: "/explore?category=dinner",
    heading: "Something Special for Dinner",
    description: "Comforting curries, pastas, skillets, and crowd-pleasing evening dishes.",
    defaultSort: "latest",
  },
  {
    key: "desserts",
    label: "Desserts",
    href: "/explore?category=desserts",
    heading: "Life Is Sweeter With Dessert",
    description: "Baked cookies, tarts, puddings, and sweet kitchen treats.",
    defaultSort: "latest",
  },
  {
    key: "snacks-drinks",
    label: "Snacks & Drinks",
    href: "/explore?category=snacks-drinks",
    heading: "Little Bites, Refreshing Sips",
    description: "Quick snacks, crisp starters, spiced teas, and refreshing homemade drinks.",
    defaultSort: "latest",
  },
];

export const HEALTHY_EDITORIAL_TAGS = [
  "vegan",
  "vegetarian",
  "gluten-free",
  "dairy-free",
  "high-protein",
  "mediterranean",
  "healthy",
];

export const SORT_OPTIONS = [
  { value: "trending", label: "Trending" },
  { value: "latest", label: "Latest" },
  { value: "most_liked", label: "Most Liked" },
  { value: "most_saved", label: "Most Saved" },
  { value: "quickest", label: "Quickest" },
];

export const CUISINE_FILTERS = [
  "Indian",
  "Italian",
  "Chinese",
  "Japanese",
  "Mexican",
  "Mediterranean",
  "American",
  "Thai",
];

export const DIETARY_FILTERS = [
  "Vegan",
  "Vegetarian",
  "Gluten-Free",
  "Dairy-Free",
  "High-Protein",
  "Mediterranean",
];

export const DIFFICULTY_FILTERS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

export const MAX_TIME_FILTERS = [15, 30, 45, 60];

export function resolveActiveExploreItem({ collection = "", category = "", sort = "" }) {
  const col = collection.toLowerCase();
  const cat = category.toLowerCase();
  const srt = sort.toLowerCase();

  if (col === "quick-easy") return EXPLORE_MENU_ITEMS.find((i) => i.key === "quick-easy");
  if (col === "healthy") return EXPLORE_MENU_ITEMS.find((i) => i.key === "healthy");
  if (cat) {
    const normalizedCat = cat === "dessert" ? "desserts" : cat === "snack" || cat === "beverage" ? "snacks-drinks" : cat;
    const found = EXPLORE_MENU_ITEMS.find((i) => i.key === normalizedCat);
    if (found) return found;
  }
  if (srt === "trending" || srt === "most_cooked") {
    return EXPLORE_MENU_ITEMS.find((i) => i.key === "trending");
  }
  if (srt === "latest" || srt === "newest") {
    return EXPLORE_MENU_ITEMS.find((i) => i.key === "latest");
  }
  return EXPLORE_MENU_ITEMS[0];
}
