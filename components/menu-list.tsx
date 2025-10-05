"use client"

import { useState } from "react"
import type { MenuWithRecipes } from "@/lib/types"
import { MenuCard } from "@/components/menu-card"
import { Button } from "@/components/ui/button"
import { Plus, Calendar } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"

interface MenuListProps {
  initialMenus: MenuWithRecipes[]
}

export function MenuList({ initialMenus }: MenuListProps) {
  const [menus, setMenus] = useState<MenuWithRecipes[]>(initialMenus)

  const handleMenuDeleted = async (menuId: string) => {
    const supabase = createClient()
    const { error } = await supabase.from("menus").delete().eq("id", menuId)

    if (!error) {
      setMenus(menus.filter((menu) => menu.id !== menuId))
    }
  }

  return (
    <div>
      <div className="flex justify-end mb-6">
        <Link href="/menus/builder">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create Menu
          </Button>
        </Link>
      </div>

      {menus.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No menus yet</h3>
          <p className="text-muted-foreground mb-4">Start planning your meals</p>
          <Link href="/menus/builder">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Your First Menu
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menus.map((menu) => (
            <MenuCard key={menu.id} menu={menu} onDelete={handleMenuDeleted} />
          ))}
        </div>
      )}
    </div>
  )
}
