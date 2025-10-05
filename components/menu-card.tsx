"use client"

import type { MenuWithRecipes } from "@/lib/types"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Edit, Trash2, Clock } from "lucide-react"
import Link from "next/link"

interface MenuCardProps {
  menu: MenuWithRecipes
  onDelete: (menuId: string) => void
}

export function MenuCard({ menu, onDelete }: MenuCardProps) {
  const mealPeriods = ["breakfast", "lunch", "dinner", "snack"] as const
  const recipesByPeriod = menu.menu_recipes.reduce(
    (acc, menuRecipe) => {
      if (!acc[menuRecipe.meal_period]) {
        acc[menuRecipe.meal_period] = []
      }
      acc[menuRecipe.meal_period].push(menuRecipe)
      return acc
    },
    {} as Record<string, typeof menu.menu_recipes>,
  )

  const totalRecipes = menu.menu_recipes.length

  return (
    <Card className="group hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-foreground line-clamp-1">{menu.name}</h3>
            {menu.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{menu.description}</p>}
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <Link href={`/menus/builder?menuId=${menu.id}`}>
              <Button size="sm" variant="secondary">
                <Edit className="h-3 w-3" />
              </Button>
            </Link>
            <Button size="sm" variant="destructive" onClick={() => onDelete(menu.id)}>
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          {menu.date && (
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>{new Date(menu.date).toLocaleDateString()}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{totalRecipes} recipes</span>
          </div>
        </div>

        <div className="space-y-2">
          {mealPeriods.map((period) => {
            const periodRecipes = recipesByPeriod[period] || []
            if (periodRecipes.length === 0) return null

            return (
              <div key={period} className="flex items-center gap-2">
                <Badge variant="outline" className="capitalize text-xs">
                  {period}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {periodRecipes.length} recipe{periodRecipes.length !== 1 ? "s" : ""}
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
