"use client"

import type { Recipe } from "@/lib/types"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, Users, Edit, Trash2 } from "lucide-react"
import Image from "next/image"

interface RecipeCardProps {
  recipe: Recipe
  onEdit: (recipe: Recipe) => void
  onDelete: (recipeId: string) => void
}

export function RecipeCard({ recipe, onEdit, onDelete }: RecipeCardProps) {
  const totalTime = (recipe.prep_time || 0) + (recipe.cook_time || 0)

  return (
    <Card className="group hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
          <Image
            src={
              recipe.image_url ||
              `/placeholder.svg?height=200&width=300&query=${encodeURIComponent(recipe.name + " recipe")}`
            }
            alt={recipe.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-200"
          />
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="flex gap-1">
              <Button size="sm" variant="secondary" onClick={() => onEdit(recipe)}>
                <Edit className="h-3 w-3" />
              </Button>
              <Button size="sm" variant="destructive" onClick={() => onDelete(recipe.id)}>
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg text-foreground line-clamp-1">{recipe.name}</h3>
          <Badge variant="secondary" className="ml-2 capitalize">
            {recipe.category}
          </Badge>
        </div>

        {recipe.description && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{recipe.description}</p>}

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {totalTime > 0 && (
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{totalTime}m</span>
            </div>
          )}
          {recipe.servings && (
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{recipe.servings}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
