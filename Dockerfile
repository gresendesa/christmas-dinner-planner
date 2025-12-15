# Etapa 1: Base - Define a imagem base e configura o pnpm
FROM node:22-alpine AS base
# Instala dependências necessárias para bibliotecas nativas (se houver)
RUN apk add --no-cache libc6-compat
# Ativa o corepack para usar a versão correta do pnpm definida no package.json
RUN corepack enable

# Etapa 2: Deps - Instala as dependências do projeto
FROM base AS deps
WORKDIR /app

# Copia apenas os arquivos de dependência para aproveitar o cache do Docker
COPY package.json pnpm-lock.yaml ./

# Instala as dependências (remove --frozen-lockfile para atualizar o lockfile se necessário)
RUN pnpm install

# Etapa 3: Builder - Compila o projeto
FROM base AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Desabilita telemetria do Next.js durante o build
ENV NEXT_TELEMETRY_DISABLED 1

# Declaração de ARGs para variáveis públicas que precisam estar presentes no Build
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_ADMIN_PASSWORD

# Disponibiliza as variáveis para o comando de build
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_ADMIN_PASSWORD=$NEXT_PUBLIC_ADMIN_PASSWORD

# Executa o build do Next.js
RUN pnpm run build

# Cria pasta public se não existir (para compatibilidade com o Dockerfile)
RUN mkdir -p /app/public

# Etapa 4: Runner - Imagem final de produção
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Cria um usuário não-root para segurança
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copia os arquivos públicos
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Copia as dependências e o build
# Nota: Para otimização máxima, recomenda-se usar output: 'standalone' no next.config.mjs,
# mas esta configuração funciona com o padrão "next start"
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

USER nextjs

EXPOSE 3000

ENV PORT 3000
# Define o hostname para garantir que o servidor ouça fora do container
ENV HOSTNAME "0.0.0.0"

CMD ["pnpm", "start"]