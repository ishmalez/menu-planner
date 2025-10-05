"use client"

import type React from "react"

import { useState } from "react"
import type { Recipe } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { X, GripVertical } from "lucide-react"
import { cn } from "@/lib/utils"

interface MenuRecipeItem {
  recipe: Recipe
  meal_period: "breakfast" | "lunch" | "dinner" | "snack"
  position: number
}

interface DroppableMealPeriodProps {
  period: { id: "breakfast" | "lunch" | "dinner" | "snack"; label: string }
  recipes: MenuRecipeItem[]
  onRecipeAdded: (recipe: Recipe, mealPeriod: "breakfast" | "lunch" | "dinner" | "snack") => void
  onRecipeRemoved: (recipeId: string, mealPeriod: string) => void
  onRecipeReordered: (recipes: MenuRecipeItem[]) => void
}

export function DroppableMealPeriod({
  period,
  recipes,
  onRecipeAdded,
  onRecipeRemoved,
  onRecipeReordered,
}: DroppableMealPeriodProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "copy"
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    // Only set isDragOver to false if we're leaving the drop zone entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    try {
      const recipeData = e.dataTransfer.getData("application/json")
      if (recipeData) {
        const recipe: Recipe = JSON.parse(recipeData)
        onRecipeAdded(recipe, period.id)
      }
    } catch (error) {
      console.error("Error parsing dropped recipe data:", error)
    }
  }

  const handleRecipeDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index)
    e.dataTransfer.setData("text/plain", index.toString())
    e.dataTransfer.effectAllowed = "move"
  }

  const handleRecipeDragEnd = () => {
    setDraggedIndex(null)
  }

  const handleRecipeDragOver = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault()

    if (draggedIndex === null || draggedIndex === targetIndex) return

    const newRecipes = [...recipes]
    const draggedRecipe = newRecipes[draggedIndex]

    // Remove dragged item and insert at new position
    newRecipes.splice(draggedIndex, 1)
    newRecipes.splice(targetIndex, 0, draggedRecipe)

    // Update positions
    const updatedRecipes = newRecipes.map((recipe, index) => ({
      ...recipe,
      position: index,
    }))

    onRecipeReordered(updatedRecipes)
    setDraggedIndex(targetIndex)
  }

  return (
    <Card
      className={cn("transition-all duration-200", isDragOver && "ring-2 ring-primary ring-offset-2 bg-primary/5")}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="capitalize">{period.label}</span>
          <Badge variant="secondary">{recipes.length} recipes</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {recipes.length === 0 ? (
          <div
            className={cn(
              "border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center transition-colors",
              isDragOver && "border-primary bg-primary/5",
            )}
          >
            <p className="text-sm text-muted-foreground">
              {isDragOver ? "Drop recipe here" : "Drag recipes here or use the + buttons"}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {recipes.map((menuRecipe, index) => (
              <div
                key={`${menuRecipe.recipe.id}-${period.id}`}
                draggable
                onDragStart={(e) => handleRecipeDragStart(e, index)}
                onDragEnd={handleRecipeDragEnd}
                onDragOver={(e) => handleRecipeDragOver(e, index)}
                className={cn(
                  "group flex items-center gap-2 p-3 bg-muted rounded-lg cursor-grab active:cursor-grabbing transition-all duration-200",
                  "hover:bg-muted/80 hover:shadow-sm",
                  draggedIndex === index && "opacity-50 scale-95",
                )}
              >
                <GripVertical className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm break-words">{menuRecipe.recipe.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{menuRecipe.recipe.category}</p>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                  onClick={() => onRecipeRemoved(menuRecipe.recipe.id, period.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
