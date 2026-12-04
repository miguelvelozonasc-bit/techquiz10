# TechQuiz 10

Sistema web educacional de quiz com 10 perguntas sobre tecnologia, desenvolvido em **Next.js (App Router)**, **TypeScript** e **PostgreSQL (Neon)** para publicação na **Vercel**.

## Funcionalidades
- Cadastro de usuários e login com senha protegida por hash (`bcryptjs`) e sessão via cookie `HttpOnly`.
- Quiz interativo com 10 perguntas de múltipla escolha sobre tecnologia.
- Correção no servidor, cálculo de pontuação (0 a 10) e gravação do histórico de tentativas no banco de dados vinculado ao usuário.
- Painel administrativo protegido para cadastrar, editar e excluir perguntas.

## Como rodar localmente

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   Copie o arquivo `.env.example` para `.env` e preencha com a URL do seu banco PostgreSQL (Neon) e um segredo JWT:
   ```bash
   cp .env.example .env
   ```

3. **Crie as tabelas e insira as 10 perguntas iniciais:**
   Execute o conteúdo de `db/schema.sql` no SQL Editor do painel do Neon (ou via `psql`).

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:3000`.

## Como criar um usuário Administrador
Após criar sua conta pela tela de cadastro, execute no SQL Editor do banco:
```sql
UPDATE usuarios SET perfil = 'administrador' WHERE email = 'seu-email@exemplo.com';
```
