import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MenuCalendar } from "@/components/menu-calendar"
import { AppHeader } from "@/components/app-header"

export default async function CalendarPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Fetch user's menus with recipes for the calendar
  const { data: menus } = await supabase
    .from("menus")
    .select(`
      *,
      menu_recipes (
        *,
        recipe:recipes (*)
      )
    `)
    .eq("user_id", data.user.id)
    .not("date", "is", null)
    .order("date", { ascending: true })

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Menu Calendar</h1>
            <p className="text-muted-foreground mt-2">Plan your meals across the month</p>
          </div>
        </div>
        <MenuCalendar initialMenus={menus || []} />
      </main>
    </div>
  )
}
