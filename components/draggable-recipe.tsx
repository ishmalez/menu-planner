"use client"

import type React from "react"

import type { Recipe } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { GripVertical, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface DraggableRecipeProps {
  recipe: Recipe
  isDragging?: boolean
  onAddToMeal?: (recipe: Recipe, mealPeriod: "breakfast" | "lunch" | "dinner" | "snack") => void
  showAddButtons?: boolean
}

export function DraggableRecipe({ recipe, isDragging, onAddToMeal, showAddButtons = false }: DraggableRecipeProps) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("application/json", JSON.stringify(recipe))
    e.dataTransfer.effectAllowed = "copy"
  }

  const mealPeriods = [
    { id: "breakfast", label: "Breakfast" },
    { id: "lunch", label: "Lunch" },
    { id: "dinner", label: "Dinner" },
    { id: "snack", label: "Snack" },
  ] as const

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className={cn(
        "group flex items-center gap-3 p-3 bg-card border border-border rounded-lg cursor-grab active:cursor-grabbing transition-all duration-200",
        "hover:shadow-md hover:border-primary/20",
        isDragging && "opacity-50 scale-95",
      )}
    >
      <GripVertical className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <p className="font-medium text-sm break-words">{recipe.name}</p>
          <Badge variant="outline" className="text-xs capitalize flex-shrink-0">
            {recipe.category}
          </Badge>
        </div>
        {recipe.description && <p className="text-xs text-muted-foreground line-clamp-2">{recipe.description}</p>}
      </div>

      {showAddButtons && onAddToMeal && (
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {mealPeriods.map((period) => (
            <Button
              key={period.id}
              size="sm"
              variant="outline"
              className="h-6 px-2 text-xs bg-transparent"
              onClick={(e) => {
                e.stopPropagation()
                onAddToMeal(recipe, period.id)
              }}
            >
              <Plus className="h-3 w-3 mr-1" />
              {period.label.slice(0, 1)}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
