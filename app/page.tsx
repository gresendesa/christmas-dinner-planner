import { createClient } from "@/lib/supabase/server"
import { WelcomeScreen } from "@/components/welcome-screen"

export default async function Home() {
  const supabase = await createClient()

  // Buscar todas as comidas
  const { data: foods } = await supabase
    .from("foods")
    .select("*")
    .order("category", { ascending: true })
    .order("name", { ascending: true })

  // Buscar todas as escolhas
  const { data: choices } = await supabase.from("participant_choices").select("*")

  return <WelcomeScreen foods={foods || []} choices={choices || []} />
}
