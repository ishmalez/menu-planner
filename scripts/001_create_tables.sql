-- Create recipes table
CREATE TABLE IF NOT EXISTS public.recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  ingredients TEXT[],
  instructions TEXT,
  prep_time INTEGER, -- in minutes
  cook_time INTEGER, -- in minutes
  servings INTEGER,
  category TEXT, -- breakfast, lunch, dinner, snack, dessert
  image_url TEXT,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create menus table
CREATE TABLE IF NOT EXISTS public.menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  date DATE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create menu_recipes junction table for many-to-many relationship
CREATE TABLE IF NOT EXISTS public.menu_recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id UUID NOT NULL REFERENCES public.menus(id) ON DELETE CASCADE,
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  meal_period TEXT NOT NULL, -- breakfast, lunch, dinner, snack
  position INTEGER DEFAULT 0, -- for ordering within meal period
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(menu_id, recipe_id, meal_period)
);

-- Enable Row Level Security
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_recipes ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for recipes
CREATE POLICY "recipes_select_own" ON public.recipes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "recipes_insert_own" ON public.recipes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "recipes_update_own" ON public.recipes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "recipes_delete_own" ON public.recipes FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for menus
CREATE POLICY "menus_select_own" ON public.menus FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "menus_insert_own" ON public.menus FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "menus_update_own" ON public.menus FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "menus_delete_own" ON public.menus FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for menu_recipes (check ownership through menu)
CREATE POLICY "menu_recipes_select_own" ON public.menu_recipes FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.menus WHERE menus.id = menu_recipes.menu_id AND menus.user_id = auth.uid()));
CREATE POLICY "menu_recipes_insert_own" ON public.menu_recipes FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.menus WHERE menus.id = menu_recipes.menu_id AND menus.user_id = auth.uid()));
CREATE POLICY "menu_recipes_update_own" ON public.menu_recipes FOR UPDATE 
  USING (EXISTS (SELECT 1 FROM public.menus WHERE menus.id = menu_recipes.menu_id AND menus.user_id = auth.uid()));
CREATE POLICY "menu_recipes_delete_own" ON public.menu_recipes FOR DELETE 
  USING (EXISTS (SELECT 1 FROM public.menus WHERE menus.id = menu_recipes.menu_id AND menus.user_id = auth.uid()));

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_recipes_user_id ON public.recipes(user_id);
CREATE INDEX IF NOT EXISTS idx_recipes_category ON public.recipes(category);
CREATE INDEX IF NOT EXISTS idx_menus_user_id ON public.menus(user_id);
CREATE INDEX IF NOT EXISTS idx_menus_date ON public.menus(date);
CREATE INDEX IF NOT EXISTS idx_menu_recipes_menu_id ON public.menu_recipes(menu_id);
CREATE INDEX IF NOT EXISTS idx_menu_recipes_recipe_id ON public.menu_recipes(recipe_id);
CREATE INDEX IF NOT EXISTS idx_menu_recipes_meal_period ON public.menu_recipes(meal_period);
