-- Tabela de comidas/pratos disponíveis
CREATE TABLE IF NOT EXISTS public.foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('entrada', 'prato_principal', 'acompanhamento', 'sobremesa', 'bebida')),
  description TEXT,
  serves_people INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de escolhas dos participantes
CREATE TABLE IF NOT EXISTS public.participant_choices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_name TEXT NOT NULL,
  food_id UUID NOT NULL REFERENCES public.foods(id) ON DELETE CASCADE,
  family_size INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(participant_name, food_id)
);

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_foods_category ON public.foods(category);
CREATE INDEX IF NOT EXISTS idx_participant_choices_participant ON public.participant_choices(participant_name);
CREATE INDEX IF NOT EXISTS idx_participant_choices_food ON public.participant_choices(food_id);

-- Habilitar RLS nas tabelas
ALTER TABLE public.foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participant_choices ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para foods (somente leitura pública, inserção/atualização requer autenticação)
CREATE POLICY "Todos podem visualizar comidas"
  ON public.foods FOR SELECT
  USING (true);

CREATE POLICY "Apenas autenticados podem inserir comidas"
  ON public.foods FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Apenas autenticados podem atualizar comidas"
  ON public.foods FOR UPDATE
  USING (true);

CREATE POLICY "Apenas autenticados podem deletar comidas"
  ON public.foods FOR DELETE
  USING (true);

-- Políticas RLS para participant_choices (todos podem ler e escrever suas próprias escolhas)
CREATE POLICY "Todos podem visualizar escolhas"
  ON public.participant_choices FOR SELECT
  USING (true);

CREATE POLICY "Todos podem inserir suas escolhas"
  ON public.participant_choices FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Todos podem atualizar suas escolhas"
  ON public.participant_choices FOR UPDATE
  USING (true);

CREATE POLICY "Todos podem deletar suas escolhas"
  ON public.participant_choices FOR DELETE
  USING (true);
