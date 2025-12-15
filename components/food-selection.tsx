"use client"

import { useState } from "react"
import type { Food, ParticipantChoice } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface FoodSelectionProps {
  foods: Food[]
  choices: ParticipantChoice[]
  participantName: string
  familySize: number
  selectedFoods: string[]
  onSelectedFoodsChange: (foods: string[]) => void
}

const categoryLabels = {
  entrada: "Entradas",
  prato_principal: "Pratos Principais",
  acompanhamento: "Acompanhamentos",
  sobremesa: "Sobremesas",
  bebida: "Bebidas",
}

export function FoodSelection({
  foods,
  choices: initialChoices,
  participantName,
  familySize,
  selectedFoods,
  onSelectedFoodsChange,
}: FoodSelectionProps) {
  const [choices, setChoices] = useState(initialChoices)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  // Agrupar comidas por categoria
  const foodsByCategory = foods.reduce(
    (acc, food) => {
      if (!acc[food.category]) acc[food.category] = []
      acc[food.category].push(food)
      return acc
    },
    {} as Record<string, Food[]>,
  )

  // Contar quantas pessoas escolheram cada comida
  const getChoiceCount = (foodId: string) => {
    return choices.filter((c) => c.food_id === foodId).length
  }

  const toggleFood = (foodId: string) => {
    const newSelected = selectedFoods.includes(foodId)
      ? selectedFoods.filter((id) => id !== foodId)
      : [...selectedFoods, foodId]

    onSelectedFoodsChange(newSelected)
    localStorage.setItem("selected_foods", JSON.stringify(newSelected))
  }

  const handleSaveChoices = async () => {
    if (selectedFoods.length === 0) {
      toast({
        title: "Selecione pelo menos uma comida",
        description: "Escolha o que você vai trazer para a ceia",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      // Deletar escolhas antigas do participante
      await supabase.from("participant_choices").delete().eq("participant_name", participantName)

      // Inserir novas escolhas
      const newChoices = selectedFoods.map((foodId) => ({
        participant_name: participantName,
        food_id: foodId,
        family_size: familySize,
      }))

      const { error } = await supabase.from("participant_choices").insert(newChoices)

      if (error) throw error

      // Atualizar lista de escolhas
      const { data: updatedChoices } = await supabase.from("participant_choices").select("*")
      if (updatedChoices) setChoices(updatedChoices)

      toast({
        title: "Escolhas salvas!",
        description: "Suas escolhas foram registradas com sucesso",
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar suas escolhas. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-2 border-christmas-green/40 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-christmas-green/5 to-christmas-red/5">
          <CardTitle className="text-2xl text-christmas-green">Escolha suas comidas</CardTitle>
          <CardDescription className="text-base">
            Selecione o que você vai trazer. Você verá quantas pessoas já escolheram cada item.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {Object.entries(foodsByCategory).map(([category, categoryFoods]) => (
            <div key={category} className="space-y-3">
              <h3 className="text-xl font-bold bg-gradient-to-r from-christmas-red to-christmas-red/80 bg-clip-text text-transparent">
                {categoryLabels[category as keyof typeof categoryLabels]}
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                {categoryFoods.map((food) => {
                  const count = getChoiceCount(food.id)
                  const isSelected = selectedFoods.includes(food.id)

                  return (
                    <Card
                      key={food.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        isSelected
                          ? "border-christmas-red border-2 bg-christmas-red/10 shadow-md"
                          : "hover:border-christmas-green/30"
                      }`}
                      onClick={() => toggleFood(food.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Checkbox checked={isSelected} className="mt-1" />
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-semibold text-base leading-tight">{food.name}</h4>
                              <Badge variant={count > 2 ? "destructive" : count > 0 ? "secondary" : "outline"}>
                                {count} {count === 1 ? "pessoa" : "pessoas"}
                              </Badge>
                            </div>
                            {food.description && (
                              <p className="text-sm text-muted-foreground leading-relaxed">{food.description}</p>
                            )}
                            <p className="text-xs text-muted-foreground">Serve {food.serves_people} pessoas</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          ))}

          <Button
            onClick={handleSaveChoices}
            disabled={isLoading || selectedFoods.length === 0}
            size="lg"
            className="w-full h-12 text-lg font-semibold shadow-lg"
            style={{ backgroundColor: 'hsl(45, 93%, 47%)', color: '#000' }}
            onMouseEnter={(e) => !isLoading && (e.currentTarget.style.backgroundColor = 'hsl(45, 93%, 40%)')}
            onMouseLeave={(e) => !isLoading && (e.currentTarget.style.backgroundColor = 'hsl(45, 93%, 47%)')}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Salvando...
              </>
            ) : (
              "Salvar Minhas Escolhas"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
