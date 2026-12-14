# Papo

Aplicação social independente, localizada em `/papo` dentro do monorepo Vexora Pins.

## Desenvolvimento

```bash
cd papo
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Estado da implementação

A primeira entrega contém a identidade visual, introdução, telas de cadastro/login e a experiência principal do feed com interações locais de protótipo.

**Autenticação real ainda não está ativada.** O fluxo de usuário/senha precisa ser conectado a um backend antes de aceitar contas reais. Não armazenar senhas no navegador nem usar autenticação simulada em produção.

## Deploy independente na Vercel

Configure o Root Directory do projeto Vercel como `papo`. O framework é Vite; Build Command `npm run build`; Output Directory `dist`.
