"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Lock, LogIn } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "natal2024"

export default function AdminLoginPage() {
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    if (password === ADMIN_PASSWORD) {
      // Definir cookie de autenticação
      document.cookie = "admin-auth=authenticated; path=/; max-age=86400" // 24 horas

      toast({
        title: "Login realizado!",
        description: "Redirecionando para o painel administrativo...",
      })

      setTimeout(() => {
        router.push("/admin")
      }, 500)
    } else {
      toast({
        title: "Senha incorreta",
        description: "Por favor, tente novamente",
        variant: "destructive",
      })
      setPassword("")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-christmas-red/10 via-background to-christmas-green/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-christmas-red/30 shadow-xl">
        <CardHeader className="space-y-1 bg-gradient-to-r from-christmas-red/5 to-christmas-green/5">
          <CardTitle className="text-3xl font-bold text-center flex items-center justify-center gap-2 text-christmas-red">
            <Lock className="h-8 w-8" />
            Acesso Administrativo
          </CardTitle>
          <CardDescription className="text-center text-base">
            Digite a senha para acessar o painel de administração
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-base">
                Senha
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha"
                className="h-12 text-base"
                autoFocus
                disabled={isLoading}
              />
            </div>
            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-christmas-red to-christmas-green hover:from-christmas-red/90 hover:to-christmas-green/90 text-white shadow-lg text-lg font-semibold"
              disabled={isLoading || !password}
            >
              <LogIn className="mr-2 h-5 w-5" />
              {isLoading ? "Entrando..." : "Entrar"}
            </Button>
          </form>
          <div className="mt-6 pt-6 border-t text-center">
            <Button variant="link" onClick={() => router.push("/")} className="text-christmas-green">
              ← Voltar para página inicial
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
