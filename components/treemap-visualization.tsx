"use client"

import { useEffect, useState } from "react"
import type { Food, ParticipantChoice } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, AlertCircle, CheckCircle2, Info } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface TreemapVisualizationProps {
  foods: Food[]
  choices: ParticipantChoice[]
  participantName: string
  selectedFoods: string[]
  familySize: number
}

interface TreemapData {
  name: string
  value: number
  category: string
  color: string
}

interface AIFeedback {
  message: string
  type: "success" | "warning" | "info"
  suggestions: string[]
}

export function TreemapVisualization({
  foods,
  choices,
  participantName,
  selectedFoods,
  familySize,
}: TreemapVisualizationProps) {
  const [aiFeedback, setAiFeedback] = useState<AIFeedback | null>(null)
  const [isLoadingAI, setIsLoadingAI] = useState(false)

  // Calcular dados para o treemap
  const calculateTreemapData = (): TreemapData[] => {
    const categoryCount: Record<string, number> = {}

    choices.forEach((choice) => {
      const food = foods.find((f) => f.id === choice.food_id)
      if (food) {
        categoryCount[food.category] = (categoryCount[food.category] || 0) + 1
      }
    })

    const colors: Record<string, string> = {
      entrada: "hsl(var(--christmas-green))",
      prato_principal: "hsl(var(--christmas-red))",
      acompanhamento: "hsl(var(--christmas-gold))",
      sobremesa: "hsl(142 76% 36%)",
      bebida: "hsl(346 77% 50%)",
    }

    return Object.entries(categoryCount).map(([category, count]) => ({
      name: category,
      value: count,
      category,
      color: colors[category] || "#888",
    }))
  }

  const treemapData = calculateTreemapData()

  // Buscar feedback da IA
  useEffect(() => {
    const fetchAIFeedback = async () => {
      setIsLoadingAI(true)
      try {
        const selectedFoodItems = foods.filter((f) => selectedFoods.includes(f.id))
        const response = await fetch("/api/ai-feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            selectedFoods: selectedFoodItems,
            allChoices: choices,
            familySize,
            participantName,
          }),
        })

        if (response.ok) {
          const data = await response.json()
          setAiFeedback(data)
        }
      } catch (error) {
        console.error("Erro ao buscar feedback da IA:", error)
      } finally {
        setIsLoadingAI(false)
      }
    }

    if (selectedFoods.length > 0) {
      fetchAIFeedback()
    }
  }, [selectedFoods, foods, choices, familySize, participantName])

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      entrada: "Entradas",
      prato_principal: "Pratos Principais",
      acompanhamento: "Acompanhamentos",
      sobremesa: "Sobremesas",
      bebida: "Bebidas",
    }
    return labels[category] || category
  }

  // Calcular totais por categoria
  const totalsByCategory = foods.reduce(
    (acc, food) => {
      const count = choices.filter((c) => c.food_id === food.id).length
      acc[food.category] = (acc[food.category] || 0) + count
      return acc
    },
    {} as Record<string, number>,
  )

  const maxValue = Math.max(...Object.values(totalsByCategory), 1)

  return (
    <div className="space-y-6">
      {/* Visualização estilo treemap */}
      <Card className="border-christmas-gold/30">
        <CardHeader>
          <CardTitle className="text-2xl text-christmas-green">Distribuição das Comidas</CardTitle>
          <CardDescription className="text-base">Veja o que está sobrando ou faltando na ceia</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(totalsByCategory).map(([category, count]) => {
              const percentage = (count / maxValue) * 100
              const isLow = count < 2
              const isHigh = count > 4

              return (
                <div
                  key={category}
                  className="relative overflow-hidden rounded-lg border-2 transition-all hover:scale-105"
                  style={{
                    borderColor: isHigh
                      ? "hsl(var(--christmas-red))"
                      : isLow
                        ? "hsl(142 76% 36%)"
                        : "hsl(var(--christmas-gold))",
                    minHeight: `${Math.max(percentage, 30)}px`,
                    height: `${Math.max(percentage * 1.5, 100)}px`,
                  }}
                >
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      background:
                        category === "entrada"
                          ? "linear-gradient(135deg, hsl(var(--christmas-green)), hsl(142 76% 36%))"
                          : category === "prato_principal"
                            ? "linear-gradient(135deg, hsl(var(--christmas-red)), hsl(346 77% 50%))"
                            : category === "acompanhamento"
                              ? "linear-gradient(135deg, hsl(var(--christmas-gold)), hsl(43 74% 49%))"
                              : category === "sobremesa"
                                ? "linear-gradient(135deg, hsl(142 76% 36%), hsl(var(--christmas-green)))"
                                : "linear-gradient(135deg, hsl(346 77% 50%), hsl(var(--christmas-red)))",
                    }}
                  />
                  <div className="relative p-4 flex flex-col justify-between h-full">
                    <div>
                      <h3 className="font-bold text-lg leading-tight mb-1">{getCategoryLabel(category)}</h3>
                      <Badge variant={isHigh ? "destructive" : isLow ? "secondary" : "default"}>
                        {count} {count === 1 ? "escolha" : "escolhas"}
                      </Badge>
                    </div>
                    {isLow && <p className="text-sm font-semibold text-christmas-green mt-2">Precisa de mais!</p>}
                    {isHigh && <p className="text-sm font-semibold text-christmas-red mt-2">Muitas escolhas!</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Feedback da IA */}
      <Card className="border-christmas-gold/30">
        <CardHeader>
          <CardTitle className="text-2xl text-christmas-green flex items-center gap-2">
            <span>Sugestão da IA</span>
          </CardTitle>
          <CardDescription className="text-base">
            Análise inteligente das suas escolhas usando Gemini 2.5 Pro Flash
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingAI ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-christmas-gold" />
            </div>
          ) : aiFeedback ? (
            <div className="space-y-4">
              <Alert
                variant={
                  aiFeedback.type === "success" ? "default" : aiFeedback.type === "warning" ? "destructive" : "default"
                }
              >
                {aiFeedback.type === "success" && <CheckCircle2 className="h-5 w-5" />}
                {aiFeedback.type === "warning" && <AlertCircle className="h-5 w-5" />}
                {aiFeedback.type === "info" && <Info className="h-5 w-5" />}
                <AlertTitle className="text-lg font-bold">Feedback sobre suas escolhas</AlertTitle>
                <AlertDescription className="text-base leading-relaxed mt-2">{aiFeedback.message}</AlertDescription>
              </Alert>

              {aiFeedback.suggestions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-lg">Sugestões alternativas:</h4>
                  <ul className="space-y-2">
                    {aiFeedback.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-christmas-gold mt-1">•</span>
                        <span className="text-base leading-relaxed">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Alert>
                <Info className="h-5 w-5" />
                <AlertTitle className="font-bold">Lembrete Importante</AlertTitle>
                <AlertDescription className="text-base leading-relaxed space-y-2">
                  <p>
                    • Lembre-se de trazer as <strong>bebidas que você e sua família vão consumir</strong>!
                  </p>
                  <p>
                    • Prepare comida suficiente para <strong>pelo menos {familySize} pessoas</strong> e considere o{" "}
                    <strong>almoço do dia seguinte</strong>.
                  </p>
                </AlertDescription>
              </Alert>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
