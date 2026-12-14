# Papo

Aplicação social independente em `/papo` dentro do monorepo Vexora Pins.

## Desenvolvimento

```bash
cd papo
npm install
cp .env.example .env
npm run dev
```

Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com a URL e a chave publicável do projeto Supabase Evolv.

## Build

```bash
npm run build
```

## Autenticação

- Cadastro e login com nome de usuário e senha.
- O nome de usuário é normalizado para minúsculas e convertido internamente em um endereço `@papo.invalid` para usar o Supabase Auth.
- Senhas são gerenciadas e armazenadas com hash pelo Supabase Auth; nunca são salvas pela aplicação.
- Não existe fluxo de recuperação de senha.
- O cadastro é criado pela Edge Function `papo-register`, que usa a chave de serviço apenas no servidor e limita cadastros por IP.
- Nunca exponha a chave `service_role` no frontend.

## Banco

As tabelas usam o prefixo `papo_` e políticas RLS próprias. O schema é aplicado no projeto Supabase Evolv. Não reutilize tabelas do BioX ou Vexora Pins.

## Deploy independente na Vercel

O projeto Vercel `papo-social` deve usar Root Directory `papo`, framework Vite, Build Command `npm run build` e Output Directory `dist`. As variáveis do Supabase devem ficar restritas ao Preview da branch `feat/papo-social-platform` até aprovação da versão.
