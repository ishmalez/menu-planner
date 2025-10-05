"use client"

import { useState } from "react"
import type { MenuWithRecipes } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, Plus, CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface MenuCalendarProps {
  initialMenus: MenuWithRecipes[]
}

export function MenuCalendar({ initialMenus }: MenuCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [menus] = useState<MenuWithRecipes[]>(initialMenus)

  // Get the first day of the current month
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)

  // Get the first day of the week for the calendar grid
  const firstDayOfWeek = new Date(firstDayOfMonth)
  firstDayOfWeek.setDate(firstDayOfWeek.getDate() - firstDayOfWeek.getDay())

  // Get the last day of the week for the calendar grid
  const lastDayOfWeek = new Date(lastDayOfMonth)
  lastDayOfWeek.setDate(lastDayOfWeek.getDate() + (6 - lastDayOfWeek.getDay()))

  // Generate calendar days
  const calendarDays = []
  const currentDay = new Date(firstDayOfWeek)

  while (currentDay <= lastDayOfWeek) {
    calendarDays.push(new Date(currentDay))
    currentDay.setDate(currentDay.getDate() + 1)
  }

  // Group menus by date
  const menusByDate = menus.reduce(
    (acc, menu) => {
      if (menu.date) {
        const dateKey = menu.date
        if (!acc[dateKey]) {
          acc[dateKey] = []
        }
        acc[dateKey].push(menu)
      }
      return acc
    },
    {} as Record<string, MenuWithRecipes[]>,
  )

  const navigateMonth = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate)
    if (direction === "prev") {
      newDate.setMonth(newDate.getMonth() - 1)
    } else {
      newDate.setMonth(newDate.getMonth() + 1)
    }
    setCurrentDate(newDate)
  }

  const formatDateKey = (date: Date) => {
    return date.toISOString().split("T")[0]
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth()
  }

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => navigateMonth("prev")}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                Today
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigateMonth("next")}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Calendar Grid */}
      <Card>
        <CardContent className="p-0">
          {/* Day Headers */}
          <div className="grid grid-cols-7 border-b">
            {dayNames.map((day) => (
              <div key={day} className="p-4 text-center font-medium text-muted-foreground border-r last:border-r-0">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {calendarDays.map((date, index) => {
              const dateKey = formatDateKey(date)
              const dayMenus = menusByDate[dateKey] || []
              const isCurrentMonthDay = isCurrentMonth(date)
              const isTodayDate = isToday(date)

              return (
                <div
                  key={index}
                  className={cn(
                    "min-h-32 p-2 border-r border-b last:border-r-0",
                    !isCurrentMonthDay && "bg-muted/30",
                    isTodayDate && "bg-primary/5 border-primary/20",
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={cn(
                        "text-sm font-medium",
                        !isCurrentMonthDay && "text-muted-foreground",
                        isTodayDate && "text-primary font-bold",
                      )}
                    >
                      {date.getDate()}
                    </span>
                    {isCurrentMonthDay && (
                      <Link href={`/menus/builder?date=${dateKey}`}>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                          <Plus className="h-3 w-3" />
                        </Button>
                      </Link>
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayMenus.map((menu) => {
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

                      return (
                        <Link key={menu.id} href={`/menus/builder?menuId=${menu.id}`}>
                          <div className="p-2 bg-card border border-border rounded-md hover:shadow-sm transition-shadow cursor-pointer">
                            <p className="text-xs font-medium truncate mb-1">{menu.name}</p>
                            <div className="flex flex-wrap gap-1">
                              {mealPeriods.map((period) => {
                                const periodRecipes = recipesByPeriod[period] || []
                                if (periodRecipes.length === 0) return null

                                return (
                                  <Badge key={period} variant="secondary" className="text-xs px-1 py-0">
                                    {period.charAt(0).toUpperCase()}: {periodRecipes.length}
                                  </Badge>
                                )
                              })}
                            </div>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Link href="/menus/builder">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create New Menu
              </Button>
            </Link>
            <Link href="/menus">
              <Button variant="outline" className="gap-2 bg-transparent">
                <CalendarIcon className="h-4 w-4" />
                View All Menus
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
