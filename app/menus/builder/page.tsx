import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MenuBuilder } from "@/components/menu-builder"
import { AppHeader } from "@/components/app-header"
import { Suspense } from "react"

interface MenuBuilderPageProps {
  searchParams: Promise<{ menuId?: string }>
}

export default async function MenuBuilderPage({ searchParams }: MenuBuilderPageProps) {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data?.user) {
    redirect("/auth/login")
  }

  const params = await searchParams
  const menuId = params.menuId

  // Fetch existing menu if editing
  let existingMenu = null
  if (menuId) {
    const { data: menu } = await supabase
      .from("menus")
      .select(`
        *,
        menu_recipes (
          *,
          recipe:recipes (*)
        )
      `)
      .eq("id", menuId)
      .eq("user_id", data.user.id)
      .single()

    existingMenu = menu
  }

  // Fetch user's recipes for the builder
  const { data: recipes } = await supabase.from("recipes").select("*").eq("user_id", data.user.id).order("name")

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">{existingMenu ? "Edit Menu" : "Create New Menu"}</h1>
          <p className="text-muted-foreground mt-2">
            {existingMenu
              ? "Update your meal plan"
              : "Build your meal plan by adding recipes to different meal periods"}
          </p>
        </div>
        <Suspense fallback={<div className="text-center py-8">Loading menu builder...</div>}>
          <MenuBuilder existingMenu={existingMenu} availableRecipes={recipes || []} />
        </Suspense>
      </main>
    </div>
  )
}
