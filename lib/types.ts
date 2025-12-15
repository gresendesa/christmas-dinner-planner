export interface Food {
  id: string
  name: string
  category: "entrada" | "prato_principal" | "acompanhamento" | "sobremesa" | "bebida"
  description: string | null
  serves_people: number
  created_at: string
  updated_at: string
}

export interface ParticipantChoice {
  id: string
  participant_name: string
  food_id: string
  family_size: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface FoodWithChoices extends Food {
  choices: ParticipantChoice[]
  total_servings: number
}

export interface AIResponse {
  suggestion: string
  isGoodChoice: boolean
  alternatives?: string[]
}
