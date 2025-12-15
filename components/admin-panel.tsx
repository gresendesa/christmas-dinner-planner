"use client"

import { useState } from "react"
import type { Food, ParticipantChoice } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { Trash2, Plus, Users, Utensils, UserX, Pencil } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface AdminPanelProps {
  initialFoods: Food[]
  initialChoices: ParticipantChoice[]
}

export function AdminPanel({ initialFoods, initialChoices }: AdminPanelProps) {
  const [foods, setFoods] = useState(initialFoods)
  const [choices, setChoices] = useState(initialChoices)
  const [newFood, setNewFood] = useState({
    name: "",
    category: "entrada" as Food["category"],
    description: "",
    serves_people: 6,
  })
  const [editingFood, setEditingFood] = useState<Food | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  const handleAddFood = async () => {
    if (!newFood.name.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Digite o nome da comida",
        variant: "destructive",
      })
      return
    }

    try {
      const { data, error } = await supabase.from("foods").insert([newFood]).select().single()

      if (error) throw error

      setFoods([...foods, data])
      setNewFood({
        name: "",
        category: "entrada",
        description: "",
        serves_people: 6,
      })

      toast({
        title: "Comida adicionada!",
        description: `${data.name} foi adicionado ao cardápio`,
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a comida",
        variant: "destructive",
      })
    }
  }

  const handleEditFood = (food: Food) => {
    setEditingFood(food)
    setIsEditDialogOpen(true)
  }

  const handleUpdateFood = async () => {
    if (!editingFood || !editingFood.name.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Digite o nome da comida",
        variant: "destructive",
      })
      return
    }

    try {
      const { data, error } = await supabase
        .from("foods")
        .update({
          name: editingFood.name,
          category: editingFood.category,
          description: editingFood.description,
          serves_people: editingFood.serves_people,
        })
        .eq("id", editingFood.id)
        .select()
        .single()

      if (error) throw error

      setFoods(foods.map((f) => (f.id === data.id ? data : f)))
      setIsEditDialogOpen(false)
      setEditingFood(null)

      toast({
        title: "Comida atualizada!",
        description: `${data.name} foi atualizado com sucesso`,
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a comida",
        variant: "destructive",
      })
    }
  }

  const handleDeleteFood = async (id: string, name: string) => {
    if (!confirm(`Tem certeza que deseja deletar "${name}"?`)) return

    try {
      const { error } = await supabase.from("foods").delete().eq("id", id)

      if (error) throw error

      setFoods(foods.filter((f) => f.id !== id))

      toast({
        title: "Comida removida",
        description: `${name} foi removido do cardápio`,
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro",
        description: "Não foi possível remover a comida",
        variant: "destructive",
      })
    }
  }

  const handleDeleteParticipant = async (participantName: string) => {
    if (!confirm(`Tem certeza que deseja remover todas as escolhas de "${participantName}"?`)) return

    try {
      const { error } = await supabase.from("participant_choices").delete().eq("participant_name", participantName)

      if (error) throw error

      setChoices(choices.filter((c) => c.participant_name !== participantName))

      toast({
        title: "Participante removido",
        description: `Todas as escolhas de ${participantName} foram removidas`,
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro",
        description: "Não foi possível remover o participante",
        variant: "destructive",
      })
    }
  }

  // Estatísticas
  const totalParticipants = new Set(choices.map((c) => c.participant_name)).size
  const totalFamilyMembers = choices.reduce((sum, c) => sum + c.family_size, 0)

  const getFoodChoiceCount = (foodId: string) => {
    return choices.filter((c) => c.food_id === foodId).length
  }

  const participantData = Array.from(new Set(choices.map((c) => c.participant_name))).map((name) => {
    const participantChoices = choices.filter((c) => c.participant_name === name)
    const familySize = participantChoices[0]?.family_size || 0
    const foodItems = participantChoices
      .map((choice) => {
        const food = foods.find((f) => f.id === choice.food_id)
        return food?.name
      })
      .filter(Boolean)

    return {
      name,
      familySize,
      foodItems,
      choiceCount: participantChoices.length,
    }
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-christmas-red/10 via-background to-christmas-green/10">
      <div className="container mx-auto py-8 px-4 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-christmas-red via-christmas-gold to-christmas-green bg-clip-text text-transparent text-balance">
            Painel Administrativo
          </h1>
          <p className="text-xl text-muted-foreground">Gerencie o cardápio da ceia de Natal</p>
        </div>

        {/* Estatísticas */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-2 border-christmas-red/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-christmas-red/5">
              <CardTitle className="text-sm font-medium">Total de Participantes</CardTitle>
              <Users className="h-4 w-4 text-christmas-red" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-christmas-red">{totalParticipants}</div>
            </CardContent>
          </Card>

          <Card className="border-2 border-christmas-green/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-christmas-green/5">
              <CardTitle className="text-sm font-medium">Total de Pessoas</CardTitle>
              <Users className="h-4 w-4 text-christmas-green" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-christmas-green">{totalFamilyMembers}</div>
            </CardContent>
          </Card>

          <Card className="border-2 border-christmas-gold/30">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-christmas-gold/5">
              <CardTitle className="text-sm font-medium">Comidas Disponíveis</CardTitle>
              <Utensils className="h-4 w-4 text-christmas-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-christmas-gold">{foods.length}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-2 border-christmas-red/30 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-christmas-red/5 to-christmas-green/5">
            <CardTitle className="text-2xl text-christmas-red flex items-center gap-2">
              <Users className="h-6 w-6" />
              Participantes e Suas Escolhas
            </CardTitle>
            <CardDescription>Visualize e gerencie as escolhas dos participantes</CardDescription>
          </CardHeader>
          <CardContent>
            {participantData.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Nenhum participante ainda</p>
            ) : (
              <div className="space-y-3">
                {participantData.map((participant) => (
                  <Card
                    key={participant.name}
                    className="border-2 border-christmas-green/20 hover:border-christmas-green/40 transition-colors"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-lg text-christmas-green">{participant.name}</h3>
                            <Badge
                              variant="outline"
                              className="bg-christmas-red/10 text-christmas-red border-christmas-red/30"
                            >
                              {participant.familySize} {participant.familySize === 1 ? "pessoa" : "pessoas"}
                            </Badge>
                            <Badge variant="secondary">
                              {participant.choiceCount} {participant.choiceCount === 1 ? "comida" : "comidas"}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {participant.foodItems.map((food, idx) => (
                              <Badge key={idx} variant="outline" className="bg-christmas-green/5">
                                {food}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Button
                          variant="destructive"
                          size="icon"
                          onClick={() => handleDeleteParticipant(participant.name)}
                          className="shrink-0"
                        >
                          <UserX className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Adicionar nova comida */}
        <Card className="border-2 border-christmas-green/40 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-christmas-green/5 to-christmas-red/5">
            <CardTitle className="text-2xl text-christmas-green flex items-center gap-2">
              <Plus className="h-6 w-6" />
              Adicionar Nova Comida
            </CardTitle>
            <CardDescription>Cadastre um novo item no cardápio da ceia</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Comida</Label>
                <Input
                  id="name"
                  value={newFood.name}
                  onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
                  placeholder="Ex: Peru Assado"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Categoria</Label>
                <Select
                  value={newFood.category}
                  onValueChange={(value) => setNewFood({ ...newFood, category: value as Food["category"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entrada">Entrada</SelectItem>
                    <SelectItem value="prato_principal">Prato Principal</SelectItem>
                    <SelectItem value="acompanhamento">Acompanhamento</SelectItem>
                    <SelectItem value="sobremesa">Sobremesa</SelectItem>
                    <SelectItem value="bebida">Bebida</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="serves">Serve quantas pessoas</Label>
                <Input
                  id="serves"
                  type="number"
                  min="1"
                  value={newFood.serves_people}
                  onChange={(e) => setNewFood({ ...newFood, serves_people: Number.parseInt(e.target.value) || 1 })}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={newFood.description}
                  onChange={(e) => setNewFood({ ...newFood, description: e.target.value })}
                  placeholder="Descrição do prato"
                />
              </div>
            </div>

            <Button
              onClick={handleAddFood}
              className="w-full h-12 bg-gradient-to-r from-christmas-green to-christmas-dark-green hover:from-christmas-green/90 hover:to-christmas-dark-green/80 text-white shadow-lg text-lg font-semibold"
            >
              <Plus className="mr-2 h-5 w-5" />
              Adicionar Comida
            </Button>
          </CardContent>
        </Card>

        {/* Lista de comidas */}
        <Card className="border-2 border-christmas-gold/40 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-christmas-gold/5 to-christmas-red/5">
            <CardTitle className="text-2xl text-christmas-gold">Comidas Cadastradas</CardTitle>
            <CardDescription>Gerencie o cardápio disponível para escolha</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {foods.map((food) => {
                const choiceCount = getFoodChoiceCount(food.id)

                return (
                  <div
                    key={food.id}
                    className="flex items-center justify-between p-4 rounded-lg border-2 border-christmas-green/20 bg-card hover:bg-christmas-green/5 hover:border-christmas-green/40 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold text-lg text-christmas-green">{food.name}</h3>
                        <Badge variant="outline" className="bg-christmas-gold/10">
                          {food.category.replace("_", " ")}
                        </Badge>
                        <Badge
                          variant={choiceCount > 0 ? "default" : "secondary"}
                          className={choiceCount > 2 ? "bg-christmas-red text-white" : ""}
                        >
                          {choiceCount} {choiceCount === 1 ? "escolha" : "escolhas"}
                        </Badge>
                      </div>
                      {food.description && <p className="text-sm text-muted-foreground">{food.description}</p>}
                      <p className="text-xs text-muted-foreground mt-1">Serve {food.serves_people} pessoas</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleEditFood(food)}
                        className="border-christmas-gold/30 hover:bg-christmas-gold/10"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleDeleteFood(food.id, food.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Modal de edição */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-2xl text-christmas-green flex items-center gap-2">
                <Pencil className="h-6 w-6" />
                Editar Comida
              </DialogTitle>
              <DialogDescription>Atualize as informações da comida no cardápio</DialogDescription>
            </DialogHeader>
            {editingFood && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Nome da Comida</Label>
                  <Input
                    id="edit-name"
                    value={editingFood.name}
                    onChange={(e) => setEditingFood({ ...editingFood, name: e.target.value })}
                    placeholder="Ex: Peru Assado"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-category">Categoria</Label>
                  <Select
                    value={editingFood.category}
                    onValueChange={(value) => setEditingFood({ ...editingFood, category: value as Food["category"] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entrada">Entrada</SelectItem>
                      <SelectItem value="prato_principal">Prato Principal</SelectItem>
                      <SelectItem value="acompanhamento">Acompanhamento</SelectItem>
                      <SelectItem value="sobremesa">Sobremesa</SelectItem>
                      <SelectItem value="bebida">Bebida</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-serves">Serve quantas pessoas</Label>
                  <Input
                    id="edit-serves"
                    type="number"
                    min="1"
                    value={editingFood.serves_people}
                    onChange={(e) =>
                      setEditingFood({ ...editingFood, serves_people: Number.parseInt(e.target.value) || 1 })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-description">Descrição</Label>
                  <Textarea
                    id="edit-description"
                    value={editingFood.description}
                    onChange={(e) => setEditingFood({ ...editingFood, description: e.target.value })}
                    placeholder="Descrição do prato"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditDialogOpen(false)
                      setEditingFood(null)
                    }}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleUpdateFood}
                    className="flex-1 bg-gradient-to-r from-christmas-green to-christmas-dark-green hover:from-christmas-green/90 hover:to-christmas-dark-green/80"
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Atualizar
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
