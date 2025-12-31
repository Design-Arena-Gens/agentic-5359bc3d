## Agentic Studio · Plataforma de criação de conteúdo com IA

Aplicação web desenvolvida em Next.js para geração rápida de textos criativos, mensagens personalizadas, descrições de produtos e respostas de atendimento. A interface permite configurar tom de voz, idioma, formato, público-alvo e nível de criatividade, entregando conteúdos prontos para publicação.

### ✨ Principais recursos

- Biblioteca de templates (social media, descrição de produto, atendimento, estudos)
- Ajustes avançados de briefing em tempo real com pré-visualização
- Controle de originalidade com slider de criatividade
- Histórico das últimas gerações para reutilização rápida
- Integração com OpenAI para textos em múltiplos idiomas

### 🧱 Stack

- Next.js (App Router) + React
- Tailwind CSS
- OpenAI SDK oficial
- TypeScript + ESLint

### 🔑 Configuração

1. Crie o arquivo `.env.local` com:
   ```bash
   cp .env.example .env.local
   ```
2. Informe sua chave da OpenAI:
   ```env
   OPENAI_API_KEY=sk-...
   # (opcional) OPENAI_MODEL=gpt-4o-mini
   ```

### 🚀 Executando localmente

```bash
npm install
npm run dev
```

Acesse http://localhost:3000.

### 🧪 Scripts úteis

- `npm run dev` – ambiente de desenvolvimento
- `npm run lint` – análise estática
- `npm run build` / `npm start` – build e execução em produção

### 📦 Deploy

O projeto está pronto para deploy na Vercel. Garanta que as variáveis de ambiente (`OPENAI_API_KEY` e `OPENAI_MODEL`, se aplicável) estejam configuradas no painel antes de publicar.
