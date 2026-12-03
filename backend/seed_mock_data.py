"""Idempotent mock data seeder for RecipeShare Postgres/SQLite database."""

from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
import sys
import uuid

BACKEND_DIR = Path(__file__).resolve().parent
os.chdir(BACKEND_DIR)
sys.path.insert(0, str(BACKEND_DIR))

from sqlalchemy import select
from app.db.session import Base, SessionLocal, engine
from app.models.tables import (
    Category,
    Cuisine,
    Ingredient,
    Profile,
    Recipe,
    RecipeLike,
    RecipeSave,
    RecipeStep,
    RecipeTag,
)
from app.services.recipe_service import seed_taxonomies

EXTRA_CUISINES = [
    ("Chinese", "chinese", "Stir-fries, noodles, and dumplings"),
    ("Japanese", "japanese", "Ramen, donburi, and delicate broths"),
    ("Mexican", "mexican", "Tacos, salsas, and regional classics"),
    ("American", "american", "Comfort bakes and skillet favorites"),
]

EXTRA_CATEGORIES = [
    ("Snack", "snack", "Quick bites and starters"),
    ("Beverage", "beverage", "Chai, smoothies, and infusions"),
]

MOCK_PROFILES = [
    {
        "username": "maya_cooks",
        "display_name": "Maya Lin",
        "bio": "Weeknight home cook obsessed with 30-minute skillet dinners and crisp seasonal salads.",
        "avatar_path": "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=300",
        "role": "admin",
    },
    {
        "username": "chef_mateo",
        "display_name": "Mateo Rivera",
        "bio": "Culinary developer crafting deeply tested sauces, handmade pastas, and vibrant street food.",
        "avatar_path": "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300",
        "role": "moderator",
    },
    {
        "username": "priya_prep",
        "display_name": "Priya Nair",
        "bio": "Sunday batch-cooker sharing plant-forward bowls, spiced stews, and macro-balanced lunches.",
        "avatar_path": "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300",
        "role": "user",
    },
    {
        "username": "dev_kitchen",
        "display_name": "Dev Kapoor",
        "bio": "Regional Indian spices, comforting noodle broths, and cast-iron weeknight favorites.",
        "avatar_path": "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=300",
        "role": "user",
    },
]

MOCK_RECIPES = [
    {
        "slug": "charred-harissa-chickpea-bowl",
        "author_username": "priya_prep",
        "title": "Charred Harissa Chickpea & Herb Quinoa Bowl",
        "description": "Crisp smoky chickpeas tossed in rose harissa over fluffy lemon-herb quinoa with whipped tahini.",
        "cover": "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "cuisine": "mediterranean",
        "category": "lunch",
        "difficulty": "easy",
        "prep": 12,
        "cook": 18,
        "servings": 4,
        "tags": ["vegan", "gluten-free", "high-protein"],
        "ingredients": [("Chickpeas", 400, "g"), ("Quinoa", 180, "g"), ("Rose harissa", 2, "tbsp"), ("Tahini", 3, "tbsp")],
        "steps": [
            ("Simmer rinsed quinoa in salted water until fluffy.", 12),
            ("Roast chickpeas tossed with harissa and olive oil until crisp.", 18),
            ("Assemble bowls with whipped lemon tahini and fresh parsley.", None),
        ],
        "likes": 3,
        "saves": 3,
    },
    {
        "slug": "20-minute-thai-basil-chili-skillet",
        "author_username": "maya_cooks",
        "title": "20-Minute Thai Crispy Basil & Chili Skillet",
        "description": "Savory-sweet soy glaze, blistered green beans, and fragrant holy basil over steamed jasmine rice.",
        "cover": "https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "cuisine": "thai",
        "category": "dinner",
        "difficulty": "easy",
        "prep": 8,
        "cook": 12,
        "servings": 2,
        "tags": ["high-protein", "quick", "dairy-free"],
        "ingredients": [("Extra-firm tofu", 350, "g"), ("Green beans", 200, "g"), ("Thai chilies", 3, "whole"), ("Thai basil", 1, "cup")],
        "steps": [
            ("Stir-fry garlic and chilies in a blazing-hot wok.", 3),
            ("Sear crumbled tofu with soy sauce and snap in green beans.", 7),
            ("Toss off heat with fresh basil until wilted and glossy.", None),
        ],
        "likes": 2,
        "saves": 2,
    },
    {
        "slug": "brown-butter-sea-salt-cookies",
        "author_username": "chef_mateo",
        "title": "Brown Butter & Flaky Sea Salt Chocolate Cookies",
        "description": "Nutty toasted-butter dough studded with dark chocolate shards and crisp caramel edges.",
        "cover": "https://images.pexels.com/photos/230325/pexels-photo-230325.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "cuisine": "american",
        "category": "desserts",
        "difficulty": "medium",
        "prep": 20,
        "cook": 12,
        "servings": 12,
        "tags": ["vegetarian", "baking"],
        "ingredients": [("Unsalted butter", 170, "g"), ("Dark chocolate", 200, "g"), ("Brown sugar", 165, "g"), ("All-purpose flour", 240, "g")],
        "steps": [
            ("Brown butter over medium heat until deeply amber and nutty.", 6),
            ("Whisk sugars into cooled butter, fold in flour and chocolate, and chill.", 10),
            ("Bake at 180C until edges are crisp and centers remain soft.", 11),
        ],
        "likes": 4,
        "saves": 3,
    },
    {
        "slug": "whipped-avocado-poached-egg-tartine",
        "author_username": "maya_cooks",
        "title": "Whipped Avocado & Poached Egg Sourdough Tartine",
        "description": "Crusty grilled sourdough topped with lemon-whipped avocado, runny poached egg, and chili crisp.",
        "cover": "https://images.pexels.com/photos/704569/pexels-photo-704569.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "cuisine": "american",
        "category": "breakfast",
        "difficulty": "easy",
        "prep": 10,
        "cook": 6,
        "servings": 2,
        "tags": ["vegetarian", "quick"],
        "ingredients": [("Sourdough slices", 2, "thick"), ("Ripe avocado", 1, "whole"), ("Large eggs", 2, "whole"), ("Chili crisp", 1, "tbsp")],
        "steps": [
            ("Poach eggs gently in barely simmering water with vinegar.", 3),
            ("Toast sourdough, spread whipped lemon avocado, and crown with eggs.", None),
        ],
        "likes": 1,
        "saves": 2,
    },
    {
        "slug": "wild-mushroom-parmesan-risotto",
        "author_username": "chef_mateo",
        "title": "Wild Mushroom & Aged Parmesan Risotto",
        "description": "Velvety slow-stirred Arborio rice cooked with roasted cremini and shiitake mushrooms and white wine.",
        "cover": "https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "cuisine": "italian",
        "category": "dinner",
        "difficulty": "medium",
        "prep": 15,
        "cook": 28,
        "servings": 4,
        "tags": ["vegetarian", "gluten-free"],
        "ingredients": [("Arborio rice", 320, "g"), ("Mixed mushrooms", 450, "g"), ("Parmigiano Reggiano", 80, "g"), ("Vegetable stock", 1, "l")],
        "steps": [
            ("Brown sliced mushrooms deeply in olive oil and thyme.", 8),
            ("Toast Arborio rice and ladle warm broth gradually while stirring.", 18),
            ("Finish off heat with cold butter and grated Parmesan.", None),
        ],
        "likes": 2,
        "saves": 1,
    },
    {
        "slug": "smoky-tandoori-paneer-tikka-masala",
        "author_username": "dev_kitchen",
        "title": "Smoky Tandoori Paneer Tikka Masala",
        "description": "Charred spiced paneer cubes simmered in a silky roasted tomato, cashew, and fenugreek gravy.",
        "cover": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80",
        "cuisine": "indian",
        "category": "dinner",
        "difficulty": "medium",
        "prep": 20,
        "cook": 25,
        "servings": 4,
        "tags": ["vegetarian", "gluten-free", "high-protein"],
        "ingredients": [("Paneer", 400, "g"), ("Plum tomatoes", 400, "g"), ("Kashmiri chili", 2, "tsp"), ("Kasuri methi", 1, "tbsp")],
        "steps": [
            ("Char marinated paneer cubes in a hot cast-iron skillet.", 6),
            ("Simmer spiced tomato-cashew gravy, fold in paneer, and garnish.", 12),
        ],
        "likes": 4,
        "saves": 4,
    },
    {
        "slug": "miso-butter-ramen-jammy-eggs",
        "author_username": "dev_kitchen",
        "title": "Miso Butter Ramen with Jammy Eggs",
        "description": "Rich umami white-and-red miso broth swirled with nutty butter, sweet corn, scallions, and 6-minute eggs.",
        "cover": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=80",
        "cuisine": "japanese",
        "category": "dinner",
        "difficulty": "easy",
        "prep": 10,
        "cook": 15,
        "servings": 2,
        "tags": ["vegetarian", "high-protein"],
        "ingredients": [("Fresh ramen noodles", 2, "portions"), ("Miso paste", 3, "tbsp"), ("Large eggs", 2, "whole"), ("Butter", 2, "tbsp")],
        "steps": [
            ("Boil eggs for 6 minutes 30 seconds and chill in an ice bath.", 7),
            ("Whisk miso into hot broth and serve over noodles with butter and egg.", None),
        ],
        "likes": 3,
        "saves": 2,
    },
    {
        "slug": "crispy-street-style-corn-tacos",
        "author_username": "chef_mateo",
        "title": "Charred Street-Style Corn & Black Bean Tacos",
        "description": "Warm corn tortillas piled with lime-charred corn, cumin black beans, pickled red onions, and cotija.",
        "cover": "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=1200&q=80",
        "cuisine": "mexican",
        "category": "lunch",
        "difficulty": "easy",
        "prep": 10,
        "cook": 12,
        "servings": 3,
        "tags": ["vegetarian", "gluten-free", "quick"],
        "ingredients": [("Corn tortillas", 6, "whole"), ("Sweet corn kernels", 250, "g"), ("Black beans", 240, "g"), ("Fresh lime", 1, "whole")],
        "steps": [
            ("Char sweet corn in a dry cast-iron pan until blistered.", 5),
            ("Warm spiced black beans and layer onto charred tortillas with lime and cilantro.", None),
        ],
        "likes": 1,
        "saves": 1,
    },
]


def run_seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_taxonomies(db)

        for name, slug, desc in EXTRA_CUISINES:
            if not db.scalar(select(Cuisine).where(Cuisine.slug == slug)):
                db.add(Cuisine(name=name, slug=slug, description=desc))
        for name, slug, desc in EXTRA_CATEGORIES:
            if not db.scalar(select(Category).where(Category.slug == slug)):
                db.add(Category(name=name, slug=slug, description=desc))
        db.commit()

        cuisines = {c.slug: c.id for c in db.scalars(select(Cuisine)).all()}
        categories = {c.slug: c.id for c in db.scalars(select(Category)).all()}

        profiles_by_username = {}
        for pdata in MOCK_PROFILES:
            prof = db.scalar(select(Profile).where(Profile.username == pdata["username"]))
            if not prof:
                prof = Profile(
                    id=str(uuid.uuid4()),
                    username=pdata["username"],
                    display_name=pdata["display_name"],
                    bio=pdata["bio"],
                    avatar_path=pdata["avatar_path"],
                    role=pdata["role"],
                    status="active",
                )
                db.add(prof)
                db.commit()
                db.refresh(prof)
            profiles_by_username[prof.username] = prof

        all_profile_ids = [p.id for p in profiles_by_username.values()]
        now = datetime.now(timezone.utc)

        created_count = 0
        for idx, rdata in enumerate(MOCK_RECIPES):
            existing = db.scalar(select(Recipe).where(Recipe.slug == rdata["slug"]))
            if existing:
                continue

            author = profiles_by_username[rdata["author_username"]]
            published_time = now - timedelta(hours=(len(MOCK_RECIPES) - idx) * 6)
            rec = Recipe(
                id=str(uuid.uuid4()),
                author_id=author.id,
                slug=rdata["slug"],
                title=rdata["title"],
                description=rdata["description"],
                cover_image_path=rdata["cover"],
                cuisine_id=cuisines.get(rdata["cuisine"]),
                category_id=categories.get(rdata["category"]),
                difficulty=rdata["difficulty"],
                prep_time_minutes=rdata["prep"],
                cook_time_minutes=rdata["cook"],
                servings=rdata["servings"],
                status="published",
                published_at=published_time,
                ingredients=[
                    Ingredient(name=n, quantity=q, unit=u, sort_order=i)
                    for i, (n, q, u) in enumerate(rdata["ingredients"])
                ],
                steps=[
                    RecipeStep(instruction=inst, duration_minutes=dur, sort_order=i)
                    for i, (inst, dur) in enumerate(rdata["steps"])
                ],
                tags=[RecipeTag(tag=t) for t in rdata["tags"]],
            )
            db.add(rec)
            db.flush()

            for liker_id in all_profile_ids[: rdata["likes"]]:
                db.add(RecipeLike(user_id=liker_id, recipe_id=rec.id))
            for saver_id in all_profile_ids[: rdata["saves"]]:
                db.add(RecipeSave(user_id=saver_id, recipe_id=rec.id))
            created_count += 1

        db.commit()
        print(f"Seed complete: {created_count} new mock recipes added ({len(MOCK_PROFILES)} creators available).")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
