"use client"

import { useState, useEffect } from "react"
import type { Food, ParticipantChoice } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FoodSelection } from "./food-selection"
import { TreemapVisualization } from "./treemap-visualization"
import { Trees, Snowflake } from "lucide-react"

interface WelcomeScreenProps {
  foods: Food[]
  choices: ParticipantChoice[]
}

export function WelcomeScreen({ foods, choices }: WelcomeScreenProps) {
  const [participantName, setParticipantName] = useState("")
  const [familySize, setFamilySize] = useState(4)
  const [hasStarted, setHasStarted] = useState(false)
  const [selectedFoods, setSelectedFoods] = useState<string[]>([])

  // Carregar dados do localStorage
  useEffect(() => {
    const savedName = localStorage.getItem("participant_name")
    const savedFamily = localStorage.getItem("family_size")
    const savedFoods = localStorage.getItem("selected_foods")

    if (savedName) setParticipantName(savedName)
    if (savedFamily) setFamilySize(Number.parseInt(savedFamily))
    if (savedFoods) {
      setSelectedFoods(JSON.parse(savedFoods))
      if (savedName) setHasStarted(true)
    }
  }, [])

  const handleStart = () => {
    if (participantName.trim()) {
      localStorage.setItem("participant_name", participantName)
      localStorage.setItem("family_size", familySize.toString())
      setHasStarted(true)
    }
  }

  if (!hasStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-christmas-red/10 via-background to-christmas-green/10">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <Snowflake className="absolute top-10 left-10 text-christmas-red/30 w-16 h-16 animate-pulse" />
          <Snowflake className="absolute top-20 right-20 text-christmas-green/30 w-12 h-12 animate-pulse delay-150" />
          <Snowflake className="absolute bottom-20 left-1/4 text-christmas-gold/30 w-14 h-14 animate-pulse delay-300" />
          <Snowflake className="absolute bottom-10 right-1/3 text-christmas-red/25 w-10 h-10 animate-pulse delay-500" />
          <Snowflake className="absolute top-1/2 left-1/3 text-christmas-green/20 w-8 h-8 animate-pulse delay-700" />
          <Snowflake className="absolute top-1/3 right-1/4 text-christmas-red/20 w-12 h-12 animate-pulse delay-1000" />
        </div>

        <Card className="w-full max-w-md shadow-2xl border-2 border-christmas-red/40 relative z-10">
          <CardHeader className="text-center space-y-2 pb-4">
            <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-christmas-green via-christmas-green/90 to-christmas-green/80 flex items-center justify-center mb-2 shadow-xl border-4 border-christmas-gold">
              <span className="text-5xl drop-shadow-xl">🎄</span>
            </div>
            <CardTitle className="text-3xl font-bold text-balance bg-gradient-to-r from-christmas-red via-christmas-gold to-christmas-green bg-clip-text text-transparent">
              Natal Família Resende Rocha 2025
            </CardTitle>
            <CardDescription className="text-lg text-pretty">
              Bem-vindo à organização da ceia na casa do Silvio!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-base font-semibold">
                Seu nome
              </Label>
              <Input
                id="name"
                placeholder="Digite seu nome"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                className="text-lg h-12"
                onKeyDown={(e) => e.key === "Enter" && handleStart()}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="family" className="text-base font-semibold">
                Quantas pessoas da sua família virão?
              </Label>
              <Input
                id="family"
                type="number"
                min="1"
                max="20"
                value={familySize}
                onChange={(e) => setFamilySize(Number.parseInt(e.target.value) || 1)}
                className="text-lg h-12"
              />
              <p className="text-sm text-muted-foreground">Isso nos ajuda a calcular as porções necessárias</p>
            </div>

            <Button
              onClick={handleStart}
              disabled={!participantName.trim()}
              className="w-full h-12 text-lg font-semibold shadow-lg"
              style={{ backgroundColor: 'hsl(45, 93%, 47%)', color: '#000' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(45, 93%, 40%)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(45, 93%, 47%)'}
              size="lg"
            >
              Começar
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-christmas-red/10 via-background to-christmas-green/10">
      <div className="container mx-auto py-8 px-4 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold text-christmas-red text-balance">
            Olá, {participantName}!
          </h1>
          <p className="text-xl text-muted-foreground text-pretty">Escolha o que você vai trazer para a ceia</p>
        </div>

        <FoodSelection
          foods={foods}
          choices={choices}
          participantName={participantName}
          familySize={familySize}
          selectedFoods={selectedFoods}
          onSelectedFoodsChange={setSelectedFoods}
        />

        {selectedFoods.length > 0 && (
          <TreemapVisualization
            foods={foods}
            choices={choices}
            participantName={participantName}
            selectedFoods={selectedFoods}
            familySize={familySize}
          />
        )}
      </div>
    </div>
  )
}
