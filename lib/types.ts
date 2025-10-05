export interface Recipe {
  id: string
  name: string
  description?: string
  ingredients: string[]
  instructions?: string
  prep_time?: number
  cook_time?: number
  servings?: number
  category: "breakfast" | "lunch" | "dinner" | "snack" | "dessert"
  image_url?: string
  user_id: string
  created_at: string
  updated_at: string
}

export interface Menu {
  id: string
  name: string
  description?: string
  date?: string
  user_id: string
  created_at: string
  updated_at: string
}

export interface MenuRecipe {
  id: string
  menu_id: string
  recipe_id: string
  meal_period: "breakfast" | "lunch" | "dinner" | "snack"
  position: number
  created_at: string
  recipe?: Recipe
}

export interface MenuWithRecipes extends Menu {
  menu_recipes: MenuRecipe[]
}
