"use client"

import { useState } from "react"
import type { Recipe } from "@/lib/types"
import { RecipeCard } from "@/components/recipe-card"
import { RecipeForm } from "@/components/recipe-form"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { ChefHat } from "lucide-react" // Declared ChefHat variable

interface RecipeListProps {
  initialRecipes: Recipe[]
}

export function RecipeList({ initialRecipes }: RecipeListProps) {
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null)

  const handleRecipeCreated = (newRecipe: Recipe) => {
    setRecipes([newRecipe, ...recipes])
    setIsFormOpen(false)
  }

  const handleRecipeUpdated = (updatedRecipe: Recipe) => {
    setRecipes(recipes.map((recipe) => (recipe.id === updatedRecipe.id ? updatedRecipe : recipe)))
    setEditingRecipe(null)
  }

  const handleRecipeDeleted = async (recipeId: string) => {
    const supabase = createClient()
    const { error } = await supabase.from("recipes").delete().eq("id", recipeId)

    if (!error) {
      setRecipes(recipes.filter((recipe) => recipe.id !== recipeId))
    }
  }

  const handleEditRecipe = (recipe: Recipe) => {
    setEditingRecipe(recipe)
  }

  return (
    <div>
      <div className="flex justify-end mb-6">
        <Button onClick={() => setIsFormOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Recipe
        </Button>
      </div>

      {recipes.length === 0 ? (
        <div className="text-center py-12">
          <ChefHat className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No recipes yet</h3>
          <p className="text-muted-foreground mb-4">Start building your recipe collection</p>
          <Button onClick={() => setIsFormOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Your First Recipe
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onEdit={handleEditRecipe} onDelete={handleRecipeDeleted} />
          ))}
        </div>
      )}

      {isFormOpen && <RecipeForm onRecipeCreated={handleRecipeCreated} onClose={() => setIsFormOpen(false)} />}

      {editingRecipe && (
        <RecipeForm
          recipe={editingRecipe}
          onRecipeUpdated={handleRecipeUpdated}
          onClose={() => setEditingRecipe(null)}
        />
      )}
    </div>
  )
}
