"use client"

import { useState, useEffect } from "react"
import type { Recipe, MenuWithRecipes } from "@/lib/types"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, ArrowLeft, Search } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { DraggableRecipe } from "@/components/draggable-recipe"
import { DroppableMealPeriod } from "@/components/droppable-meal-period"

interface MenuBuilderProps {
  existingMenu?: MenuWithRecipes | null
  availableRecipes: Recipe[]
}

interface MenuRecipeItem {
  recipe: Recipe
  meal_period: "breakfast" | "lunch" | "dinner" | "snack"
  position: number
}

export function MenuBuilder({ existingMenu, availableRecipes }: MenuBuilderProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [menuName, setMenuName] = useState(existingMenu?.name || "")
  const [menuDescription, setMenuDescription] = useState(existingMenu?.description || "")
  const [menuDate, setMenuDate] = useState(existingMenu?.date || "")
  const [menuRecipes, setMenuRecipes] = useState<MenuRecipeItem[]>(
    existingMenu?.menu_recipes.map((mr) => ({
      recipe: mr.recipe!,
      meal_period: mr.meal_period,
      position: mr.position,
    })) || [],
  )
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const dateParam = searchParams.get("date")
    if (dateParam && !existingMenu) {
      setMenuDate(dateParam)
      // Auto-generate menu name based on date
      const date = new Date(dateParam)
      const formattedDate = date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      setMenuName(`Menu for ${formattedDate}`)
    }
  }, [searchParams, existingMenu])

  const mealPeriods = [
    { id: "breakfast", label: "Breakfast" },
    { id: "lunch", label: "Lunch" },
    { id: "dinner", label: "Dinner" },
    { id: "snack", label: "Snack" },
  ] as const

  const filteredRecipes = availableRecipes.filter((recipe) => {
    const matchesSearch =
      recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (recipe.description && recipe.description.toLowerCase().includes(searchTerm.toLowerCase()))

    return matchesSearch
  })

  const addRecipeToMeal = (recipe: Recipe, mealPeriod: "breakfast" | "lunch" | "dinner" | "snack") => {
    const existingRecipeInPeriod = menuRecipes.find((mr) => mr.recipe.id === recipe.id && mr.meal_period === mealPeriod)

    if (existingRecipeInPeriod) return // Recipe already in this meal period

    const newPosition = menuRecipes.filter((mr) => mr.meal_period === mealPeriod).length

    setMenuRecipes([
      ...menuRecipes,
      {
        recipe,
        meal_period: mealPeriod,
        position: newPosition,
      },
    ])
  }

  const removeRecipeFromMeal = (recipeId: string, mealPeriod: string) => {
    setMenuRecipes(menuRecipes.filter((mr) => !(mr.recipe.id === recipeId && mr.meal_period === mealPeriod)))
  }

  const handleRecipeReordered = (mealPeriod: string, reorderedRecipes: MenuRecipeItem[]) => {
    const otherRecipes = menuRecipes.filter((mr) => mr.meal_period !== mealPeriod)
    setMenuRecipes([...otherRecipes, ...reorderedRecipes])
  }

  const getRecipesForMealPeriod = (mealPeriod: string) => {
    return menuRecipes.filter((mr) => mr.meal_period === mealPeriod).sort((a, b) => a.position - b.position)
  }

  const handleSave = async () => {
    if (!menuName.trim()) {
      setError("Menu name is required")
      return
    }

    setIsLoading(true)
    setError(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError("You must be logged in to save menus")
      setIsLoading(false)
      return
    }

    try {
      let menuId: string

      if (existingMenu) {
        // Update existing menu
        const { error: menuError } = await supabase
          .from("menus")
          .update({
            name: menuName,
            description: menuDescription || null,
            date: menuDate || null,
          })
          .eq("id", existingMenu.id)

        if (menuError) throw menuError

        // Delete existing menu_recipes
        const { error: deleteError } = await supabase.from("menu_recipes").delete().eq("menu_id", existingMenu.id)

        if (deleteError) throw deleteError

        menuId = existingMenu.id
      } else {
        // Create new menu
        const { data: newMenu, error: menuError } = await supabase
          .from("menus")
          .insert({
            name: menuName,
            description: menuDescription || null,
            date: menuDate || null,
            user_id: user.id,
          })
          .select()
          .single()

        if (menuError) throw menuError
        menuId = newMenu.id
      }

      // Insert menu_recipes
      if (menuRecipes.length > 0) {
        const menuRecipeData = menuRecipes.map((mr) => ({
          menu_id: menuId,
          recipe_id: mr.recipe.id,
          meal_period: mr.meal_period,
          position: mr.position,
        }))

        const { error: recipesError } = await supabase.from("menu_recipes").insert(menuRecipeData)

        if (recipesError) throw recipesError
      }

      const dateParam = searchParams.get("date")
      if (dateParam && !existingMenu) {
        router.push("/calendar")
      } else {
        router.push("/menus")
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Menu Details Form */}
      <Card>
        <CardHeader>
          <CardTitle>Menu Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="menu-name">Menu Name *</Label>
              <Input
                id="menu-name"
                value={menuName}
                onChange={(e) => setMenuName(e.target.value)}
                placeholder="e.g., Weekly Meal Plan"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="menu-date">Date</Label>
              <Input id="menu-date" type="date" value={menuDate} onChange={(e) => setMenuDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="menu-description">Description</Label>
            <Textarea
              id="menu-description"
              value={menuDescription}
              onChange={(e) => setMenuDescription(e.target.value)}
              placeholder="Optional description for this menu"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recipe Library */}
        <div className="xl:col-span-1">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Recipe Library</CardTitle>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search recipes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredRecipes.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    {searchTerm ? "No recipes found matching your search." : "No recipes available."}
                  </p>
                ) : (
                  filteredRecipes.map((recipe) => (
                    <DraggableRecipe key={recipe.id} recipe={recipe} onAddToMeal={addRecipeToMeal} showAddButtons />
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Meal Periods */}
        <div className="xl:col-span-2">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {mealPeriods.map((period) => {
              const periodRecipes = getRecipesForMealPeriod(period.id)
              return (
                <DroppableMealPeriod
                  key={period.id}
                  period={period}
                  recipes={periodRecipes}
                  onRecipeAdded={addRecipeToMeal}
                  onRecipeRemoved={removeRecipeFromMeal}
                  onRecipeReordered={(reorderedRecipes) => handleRecipeReordered(period.id, reorderedRecipes)}
                />
              )
            })}
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {/* Action Buttons */}
      <div className="flex justify-between">
        <Link href="/menus">
          <Button variant="outline" className="gap-2 bg-transparent">
            <ArrowLeft className="h-4 w-4" />
            Back to Menus
          </Button>
        </Link>
        <Button onClick={handleSave} disabled={isLoading} className="gap-2">
          <Save className="h-4 w-4" />
          {isLoading ? "Saving..." : existingMenu ? "Update Menu" : "Save Menu"}
        </Button>
      </div>
    </div>
  )
}
