-- RecipeShare Row Level Security & Storage Policies (Supabase)

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_actions ENABLE ROW LEVEL SECURITY;

-- Public profile reads; self-only updates
CREATE POLICY "Public profiles readable" ON profiles
    FOR SELECT USING (status = 'active');

CREATE POLICY "Users update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Published recipes visible to everyone; drafts visible to author
CREATE POLICY "Published or own recipes readable" ON recipes
    FOR SELECT USING (status = 'published' OR auth.uid() = author_id);

CREATE POLICY "Authors manage own recipes" ON recipes
    FOR ALL USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);

-- Recipe child tables inherit recipe visibility & ownership
CREATE POLICY "Recipe ingredients readable" ON ingredients
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM recipes r WHERE r.id = recipe_id AND (r.status = 'published' OR r.author_id = auth.uid()))
    );

CREATE POLICY "Authors manage own ingredients" ON ingredients
    FOR ALL USING (
        EXISTS (SELECT 1 FROM recipes r WHERE r.id = recipe_id AND r.author_id = auth.uid())
    );

CREATE POLICY "Recipe steps readable" ON recipe_steps
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM recipes r WHERE r.id = recipe_id AND (r.status = 'published' OR r.author_id = auth.uid()))
    );

CREATE POLICY "Authors manage own steps" ON recipe_steps
    FOR ALL USING (
        EXISTS (SELECT 1 FROM recipes r WHERE r.id = recipe_id AND r.author_id = auth.uid())
    );

-- Social interactions
CREATE POLICY "Likes readable" ON recipe_likes FOR SELECT USING (true);
CREATE POLICY "Users manage own likes" ON recipe_likes FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own saves" ON recipe_saves FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Follows readable" ON follows FOR SELECT USING (true);
CREATE POLICY "Users manage own follows" ON follows FOR ALL USING (auth.uid() = follower_id);

CREATE POLICY "Visible comments readable" ON comments FOR SELECT USING (status = 'visible');
CREATE POLICY "Users manage own comments" ON comments FOR ALL USING (auth.uid() = author_id);

-- Reports are private to reporter & server service role
CREATE POLICY "Users insert own reports" ON reports
    FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users read own reports" ON reports
    FOR SELECT USING (auth.uid() = reporter_id);
