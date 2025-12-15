import { generateText } from "ai"
import type { Food, ParticipantChoice } from "@/lib/types"

export const maxDuration = 30

interface RequestBody {
  selectedFoods: Food[]
  allChoices: ParticipantChoice[]
  familySize: number
  participantName: string
}

export async function POST(req: Request) {
  try {
    const { selectedFoods, allChoices, familySize, participantName }: RequestBody = await req.json()

    // Contar quantas pessoas escolheram cada categoria
    const categoryCount: Record<string, number> = {}
    allChoices.forEach((choice: ParticipantChoice) => {
      const category = selectedFoods.find((f: Food) => f.id === choice.food_id)?.category
      if (category) {
        categoryCount[category] = (categoryCount[category] || 0) + 1
      }
    })

    // Preparar contexto para a IA
    const selectedCategories = selectedFoods.map((f) => f.category)
    const selectedNames = selectedFoods.map((f) => f.name).join(", ")

    const prompt = `Você é um assistente familiar e caloroso ajudando a organizar uma ceia de Natal da família Resende Rocha na casa do Silvio.

${participantName} escolheu trazer: ${selectedNames}

Estatísticas atuais da ceia:
${Object.entries(categoryCount)
  .map(([cat, count]) => `- ${cat}: ${count} pessoas escolheram`)
  .join("\n")}

Família do participante: ${familySize} pessoas

Analise as escolhas e:
1. Diga se foi uma boa escolha ou se há algo sobrando/faltando
2. Se houver problema, sugira alternativas gentilmente
3. Seja familiar, caloroso e use linguagem brasileira informal
4. Lembre sobre a importância de trazer bebidas próprias
5. Seja direto e sucinto (máximo 3-4 frases)

Responda em formato JSON:
{
  "message": "sua análise aqui",
  "type": "success" | "warning" | "info",
  "suggestions": ["sugestão 1", "sugestão 2"] ou []
}`

    const { text } = await generateText({
      model: "google/gemini-2.5-flash-image",
      prompt,
      maxOutputTokens: 500,
      temperature: 0.7,
    })

    // Tentar parsear a resposta como JSON
    let response
    try {
      // Tentar extrair JSON do texto se estiver envolto em markdown ou texto extra
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      const jsonText = jsonMatch ? jsonMatch[0] : text
      response = JSON.parse(jsonText)

      // Validar estrutura da resposta
      if (!response.message || !response.type) {
        throw new Error("Resposta inválida")
      }
    } catch (error) {
      console.error("[v0] Erro ao parsear JSON da IA:", error, "Texto original:", text)
      // Se não conseguir parsear, criar resposta formatada do texto
      response = {
        message: text.replace(/```json|```/g, "").trim(),
        type: "info",
        suggestions: [],
      }
    }

    return Response.json(response)
  } catch (error) {
    console.error("Erro na API de feedback:", error)
    return Response.json(
      {
        message: "Não foi possível gerar feedback no momento. Mas suas escolhas foram salvas!",
        type: "info",
        suggestions: [],
      },
      { status: 200 },
    )
  }
}
