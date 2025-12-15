import { createClient } from "@/lib/supabase/server"
import { AdminPanel } from "@/components/admin-panel"

export default async function AdminPage() {
  const supabase = await createClient()

  // Buscar todas as comidas
  const { data: foods } = await supabase
    .from("foods")
    .select("*")
    .order("category", { ascending: true })
    .order("name", { ascending: true })

  // Buscar todas as escolhas com informações
  const { data: choices } = await supabase
    .from("participant_choices")
    .select("*")
    .order("participant_name", { ascending: true })

  return <AdminPanel initialFoods={foods || []} initialChoices={choices || []} />
}
