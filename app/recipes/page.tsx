import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { RecipeList } from "@/components/recipe-list"
import { AppHeader } from "@/components/app-header"

export default async function RecipesPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Fetch user's recipes
  const { data: recipes } = await supabase
    .from("recipes")
    .select("*")
    .eq("user_id", data.user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Recipes</h1>
            <p className="text-muted-foreground mt-2">Manage your recipe collection</p>
          </div>
        </div>
        <RecipeList initialRecipes={recipes || []} />
      </main>
    </div>
  )
}
