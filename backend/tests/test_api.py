from pathlib import Path
import sys
import uuid

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Ensure backend/ is on sys.path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.config import settings
from app.db.session import Base, get_db
from app.main import create_app
from app.models.tables import Profile
from app.services.recipe_service import seed_taxonomies


def make_token(sub: str, username: str) -> str:
    return jwt.encode(
        {"sub": sub, "username": username, "display_name": username.title()},
        settings.supabase_jwt_secret,
        algorithm="HS256",
    )


@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test_recipeshare.db"
    engine = create_engine(f"sqlite:///{db_file}", connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    with TestingSessionLocal() as db:
        seed_taxonomies(db)

    app = create_app()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        c.TestingSessionLocal = TestingSessionLocal
        yield c


def test_health_and_taxonomies(client: TestClient):
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    cuisines = client.get("/api/v1/cuisines")
    assert cuisines.status_code == 200
    assert len(cuisines.json()) >= 4

    categories = client.get("/api/v1/categories")
    assert categories.status_code == 200
    assert len(categories.json()) >= 4


def test_auth_recipe_publish_and_ownership_flow(client: TestClient):
    # Unauthenticated draft creation rejected
    unauth = client.post("/api/v1/recipes", json={"title": "Masala Chai"})
    assert unauth.status_code == 401

    chef_id = str(uuid.uuid4())
    other_id = str(uuid.uuid4())
    chef_headers = {"Authorization": f"Bearer {make_token(chef_id, 'chef_asha')}"}
    other_headers = {"Authorization": f"Bearer {make_token(other_id, 'cook_dev')}"}

    # Update profile
    prof = client.patch("/api/v1/profiles/me", json={"bio": "Home cook"}, headers=chef_headers)
    assert prof.status_code == 200
    assert prof.json()["username"] == "chef_asha"

    # Create incomplete draft
    draft_res = client.post(
        "/api/v1/recipes",
        json={"title": "Spiced Masala Chai", "description": "Cardamom tea"},
        headers=chef_headers,
    )
    assert draft_res.status_code == 201
    recipe = draft_res.json()
    assert recipe["status"] == "draft"

    # Draft hidden from public
    assert client.get(f"/api/v1/recipes/{recipe['slug']}").status_code == 404

    # Publishing incomplete draft fails with 422
    pub_fail = client.post(f"/api/v1/recipes/{recipe['id']}/publish", headers=chef_headers)
    assert pub_fail.status_code == 422

    # Another user cannot edit
    forbidden = client.patch(
        f"/api/v1/recipes/{recipe['id']}",
        json={"title": "Hijacked"},
        headers=other_headers,
    )
    assert forbidden.status_code == 403

    # Owner adds ingredients + steps and publishes
    upd = client.patch(
        f"/api/v1/recipes/{recipe['id']}",
        json={
            "ingredients": [{"name": "Tea leaves", "quantity": 2, "unit": "tsp"}],
            "steps": [{"instruction": "Simmer water, tea, spices, and milk for 5 minutes."}],
            "tags": ["Vegan", "Quick"],
        },
        headers=chef_headers,
    )
    assert upd.status_code == 200

    pub_ok = client.post(f"/api/v1/recipes/{recipe['id']}/publish", headers=chef_headers)
    assert pub_ok.status_code == 200
    assert pub_ok.json()["status"] == "published"

    # Public search finds published recipe
    search = client.get("/api/v1/search/recipes?q=Masala")
    assert search.status_code == 200
    assert len(search.json()["items"]) == 1


def test_social_and_moderation_workflow(client: TestClient):
    author_id = str(uuid.uuid4())
    fan_id = str(uuid.uuid4())
    mod_id = str(uuid.uuid4())

    author_h = {"Authorization": f"Bearer {make_token(author_id, 'chef_rohan')}"}
    fan_h = {"Authorization": f"Bearer {make_token(fan_id, 'fan_meera')}"}
    mod_h = {"Authorization": f"Bearer {make_token(mod_id, 'mod_kira')}"}

    # Provision mod profile & promote in DB
    client.patch("/api/v1/profiles/me", json={"display_name": "Mod Kira"}, headers=mod_h)
    with client.TestingSessionLocal() as db:
        mod_prof = db.get(Profile, mod_id)
        mod_prof.role = "moderator"
        db.commit()

    # Create & publish recipe
    created = client.post(
        "/api/v1/recipes",
        json={
            "title": "Roasted Tomato Soup",
            "ingredients": [{"name": "Tomatoes", "quantity": 500, "unit": "g"}],
            "steps": [{"instruction": "Roast tomatoes and blend smooth."}],
        },
        headers=author_h,
    ).json()
    client.post(f"/api/v1/recipes/{created['id']}/publish", headers=author_h)

    # Like, save, comment, follow
    assert client.put(f"/api/v1/recipes/{created['id']}/like", headers=fan_h).status_code == 204
    assert client.put(f"/api/v1/recipes/{created['id']}/save", headers=fan_h).status_code == 204
    saved = client.get("/api/v1/me/saved-recipes", headers=fan_h).json()
    assert len(saved) == 1

    c_res = client.post(
        f"/api/v1/recipes/{created['id']}/comments",
        json={"body": "Delicious with sourdough!"},
        headers=fan_h,
    )
    assert c_res.status_code == 201

    assert client.put(f"/api/v1/profiles/{author_id}/follow", headers=fan_h).status_code == 204
    assert client.put(f"/api/v1/profiles/{fan_id}/follow", headers=fan_h).status_code == 400
    feed = client.get("/api/v1/feed", headers=fan_h).json()
    assert len(feed["items"]) == 1

    # Reporting & moderation
    rep = client.post(
        "/api/v1/reports",
        json={"target_type": "recipe", "target_id": created["id"], "reason": "Spam"},
        headers=fan_h,
    )
    assert rep.status_code == 201
    report_id = rep.json()["id"]

    # Non-moderator denied
    assert client.get("/api/v1/admin/reports", headers=fan_h).status_code == 403

    # Moderator lists, hides, resolves, and restores
    assert len(client.get("/api/v1/admin/reports", headers=mod_h).json()) == 1
    hide = client.post(
        f"/api/v1/admin/content/recipe/{created['id']}/hide",
        json={"reason": "Policy review"},
        headers=mod_h,
    )
    assert hide.status_code == 200
    assert client.get(f"/api/v1/recipes/{created['slug']}").status_code == 404

    resolved = client.post(
        f"/api/v1/admin/reports/{report_id}/resolve",
        json={"decision": "resolve", "reason": "Hidden during review"},
        headers=mod_h,
    )
    assert resolved.status_code == 200
    assert resolved.json()["status"] == "resolved"

    restore = client.post(
        f"/api/v1/admin/content/recipe/{created['id']}/restore",
        json={"reason": "Issue fixed"},
        headers=mod_h,
    )
    assert restore.status_code == 200
    assert client.get(f"/api/v1/recipes/{created['slug']}").status_code == 200


def test_asymmetric_es256_jwks_verification(client: TestClient, monkeypatch):
    from cryptography.hazmat.primitives.asymmetric import ec
    from types import SimpleNamespace
    import app.core.security as sec

    private_key = ec.generate_private_key(ec.SECP256R1())
    public_key = private_key.public_key()

    user_id = str(uuid.uuid4())
    token = jwt.encode(
        {"sub": user_id, "user_metadata": {"username": "es256_chef", "display_name": "ES256 Chef"}},
        private_key,
        algorithm="ES256",
        headers={"kid": "test-ec-kid"},
    )

    monkeypatch.setattr(settings, "supabase_url", "https://example.supabase.co")
    monkeypatch.setattr(
        sec,
        "_get_jwks_client",
        lambda _url: SimpleNamespace(get_signing_key_from_jwt=lambda _tok: SimpleNamespace(key=public_key)),
    )

    res = client.patch(
        "/api/v1/profiles/me",
        json={"bio": "Verified via ES256 JWKS"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 200
    assert res.json()["username"] == "es256_chef"
    assert res.json()["bio"] == "Verified via ES256 JWKS"


def test_uuid_object_coercion_in_schemas():
    from app.schemas.domain import TaxonomyOut

    raw_id = uuid.uuid4()
    model = TaxonomyOut.model_validate({"id": raw_id, "name": "Indian", "slug": "indian"})
    assert model.id == str(raw_id)


def test_username_availability_and_onboarding_profile_update(client: TestClient):
    user1_id = str(uuid.uuid4())
    user2_id = str(uuid.uuid4())
    h1 = {"Authorization": f"Bearer {make_token(user1_id, 'cook_first')}"}
    h2 = {"Authorization": f"Bearer {make_token(user2_id, 'cook_second')}"}

    # Reserved username rejected
    reserved = client.get("/api/v1/profiles/check-username?username=admin")
    assert reserved.status_code == 200
    assert reserved.json()["available"] is False

    # Valid free username available
    free = client.get("/api/v1/profiles/check-username?username=Chef_Priya")
    assert free.status_code == 200
    assert free.json()["available"] is True
    assert free.json()["username"] == "chef_priya"

    # User1 claims chef_priya via onboarding PATCH /profiles/me
    upd = client.patch(
        "/api/v1/profiles/me",
        json={"username": "chef_priya", "display_name": "Priya Nair"},
        headers=h1,
    )
    assert upd.status_code == 200
    assert upd.json()["username"] == "chef_priya"
    assert upd.json()["display_name"] == "Priya Nair"

    # Now unavailable to others
    taken = client.get("/api/v1/profiles/check-username?username=chef_priya")
    assert taken.status_code == 200
    assert taken.json()["available"] is False

    # User2 cannot steal User1's username
    conflict = client.patch(
        "/api/v1/profiles/me",
        json={"username": "chef_priya", "display_name": "Imposter"},
        headers=h2,
    )
    assert conflict.status_code == 409


def test_support_tickets_guest_auth_and_admin_queue(client: TestClient):
    # Guest submits support ticket
    guest_res = client.post(
        "/api/v1/support/tickets",
        json={
            "name": "Alex Cook",
            "email": "alex@example.com",
            "category": "privacy",
            "subject": "Request copy of my recipe data",
            "message": "Hello RecipeShare team, I would like an export of my stored data under applicable privacy rights.",
            "privacy_acknowledged": True,
        },
    )
    assert guest_res.status_code == 201
    ref = guest_res.json()["reference_code"]
    assert ref.startswith("RS-")
    ticket_id = guest_res.json()["id"]

    # Track ticket with matching reference + email
    track_ok = client.get(f"/api/v1/support/tickets/track?reference={ref}&email=alex@example.com")
    assert track_ok.status_code == 200
    assert track_ok.json()["status"] == "open"

    # Wrong email returns 404
    track_bad = client.get(f"/api/v1/support/tickets/track?reference={ref}&email=other@example.com")
    assert track_bad.status_code == 404

    # Regular user cannot access admin queue
    user_id = str(uuid.uuid4())
    user_headers = {"Authorization": f"Bearer {make_token(user_id, 'plain_cook')}"}
    client.get("/api/v1/me", headers=user_headers)
    assert client.get("/api/v1/admin/support/tickets", headers=user_headers).status_code == 403

    # Promote admin directly in test DB
    admin_id = str(uuid.uuid4())
    admin_headers = {"Authorization": f"Bearer {make_token(admin_id, 'admin_mod')}"}
    client.get("/api/v1/me", headers=admin_headers)
    with client.TestingSessionLocal() as db:
        admin_prof = db.get(Profile, admin_id)
        admin_prof.role = "admin"
        db.commit()

    queue = client.get("/api/v1/admin/support/tickets", headers=admin_headers)
    assert queue.status_code == 200
    assert any(t["id"] == ticket_id for t in queue.json())

    updated = client.patch(
        f"/api/v1/admin/support/tickets/{ticket_id}",
        json={"status": "resolved", "resolution_note": "Export sent to verified email."},
        headers=admin_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["status"] == "resolved"


def test_home_trending_latest_and_featured_profiles(client: TestClient):
    c1 = str(uuid.uuid4())
    c2 = str(uuid.uuid4())
    h1 = {"Authorization": f"Bearer {make_token(c1, 'chef_one')}"}
    h2 = {"Authorization": f"Bearer {make_token(c2, 'chef_two')}"}

    r1 = client.post(
        "/api/v1/recipes",
        json={
            "title": "First Dish",
            "ingredients": [{"name": "Salt", "quantity": 1, "unit": "tsp"}],
            "steps": [{"instruction": "Cook evenly for 10 minutes."}],
        },
        headers=h1,
    ).json()["id"]
    r2 = client.post(
        "/api/v1/recipes",
        json={
            "title": "Popular Dish",
            "ingredients": [{"name": "Pepper", "quantity": 1, "unit": "tsp"}],
            "steps": [{"instruction": "Simmer gently and serve warm."}],
        },
        headers=h2,
    ).json()["id"]
    draft_id = client.post("/api/v1/recipes", json={"title": "Secret Draft"}, headers=h1).json()["id"]

    assert client.post(f"/api/v1/recipes/{r1}/publish", headers=h1).status_code == 200
    assert client.post(f"/api/v1/recipes/{r2}/publish", headers=h2).status_code == 200
    client.put(f"/api/v1/recipes/{r2}/like", headers=h1)
    client.put(f"/api/v1/recipes/{r2}/save", headers=h1)

    trending = client.get("/api/v1/recipes?sort=trending&limit=8")
    assert trending.status_code == 200
    items = trending.json()["items"]
    assert items[0]["id"] == r2
    assert all(item["id"] != draft_id for item in items)

    latest = client.get("/api/v1/recipes?sort=latest&limit=8")
    assert latest.status_code == 200
    assert len(latest.json()["items"]) == 2

    featured = client.get("/api/v1/profiles?featured=true&limit=4")
    assert featured.status_code == 200
    profiles = featured.json()
    assert len(profiles) == 2
    assert all("email" not in p for p in profiles)
    assert all(p["recipe_count"] >= 1 for p in profiles)


def test_explore_collections_categories_filters_and_pagination(client: TestClient):
    from app.models.tables import Category

    with client.TestingSessionLocal() as db:
        snack_cat = Category(name="Snack", slug="snack", description="Snacks")
        drink_cat = Category(name="Beverage", slug="beverage", description="Drinks")
        db.add_all([snack_cat, drink_cat])
        db.commit()
        db.refresh(snack_cat)
        db.refresh(drink_cat)
        snack_id = snack_cat.id
        drink_id = drink_cat.id

    uid = str(uuid.uuid4())
    headers = {"Authorization": f"Bearer {make_token(uid, 'explore_chef')}"}

    # 1: Quick & Easy (easy, 20m total) + healthy tag + snack
    q_id = client.post(
        "/api/v1/recipes",
        json={
            "title": "Roasted Spiced Almonds",
            "category_id": snack_id,
            "difficulty": "easy",
            "prep_time_minutes": 5,
            "cook_time_minutes": 15,
            "ingredients": [{"name": "Almonds", "quantity": 200, "unit": "g"}],
            "steps": [{"instruction": "Roast with smoked paprika until crisp."}],
            "tags": ["Vegan", "High-Protein"],
        },
        headers=headers,
    ).json()["id"]

    # 2: Unknown time (0m) -> excluded from Quick & Easy!
    zero_id = client.post(
        "/api/v1/recipes",
        json={
            "title": "Spiced Iced Masala Chai",
            "category_id": drink_id,
            "difficulty": "easy",
            "prep_time_minutes": 0,
            "cook_time_minutes": 0,
            "ingredients": [{"name": "Tea", "quantity": 2, "unit": "tsp"}],
            "steps": [{"instruction": "Brew tea and chill over ice."}],
            "tags": ["Vegetarian"],
        },
        headers=headers,
    ).json()["id"]

    # 3: >30m -> excluded from Quick & Easy
    slow_id = client.post(
        "/api/v1/recipes",
        json={
            "title": "Slow Braised Chili",
            "difficulty": "easy",
            "prep_time_minutes": 15,
            "cook_time_minutes": 45,
            "ingredients": [{"name": "Beans", "quantity": 400, "unit": "g"}],
            "steps": [{"instruction": "Simmer low and slow."}],
        },
        headers=headers,
    ).json()["id"]

    for rid in (q_id, zero_id, slow_id):
        assert client.post(f"/api/v1/recipes/{rid}/publish", headers=headers).status_code == 200

    # Quick & Easy excludes 0-minute unknown time and >30m slow dish
    qe = client.get("/api/v1/recipes?collection=quick-easy")
    assert qe.status_code == 200
    assert qe.json()["total"] == 1
    assert [i["id"] for i in qe.json()["items"]] == [q_id]

    # Snacks & Drinks combines snack + beverage with no duplicates
    sd = client.get("/api/v1/recipes?category=snacks-drinks")
    assert sd.status_code == 200
    assert sd.json()["total"] == 2
    assert {i["id"] for i in sd.json()["items"]} == {q_id, zero_id}

    # Invalid collection / sort rejected with 422
    assert client.get("/api/v1/recipes?collection=invalid-col").status_code == 422
    assert client.get("/api/v1/recipes?sort=invalid-sort").status_code == 422
