# Changelog — TechQuiz 10

Registro de decisões e alterações técnicas realizadas ao longo do desenvolvimento, conforme a metodologia da disciplina.

## [1.0.0] - 2026-12-04
### Criado
- Elaboração da especificação inicial (`spec.md`) com as 8 seções obrigatórias.
- Criação da estrutura base em Next.js 14 (App Router) + TypeScript.
- Modelagem e script SQL (`db/schema.sql`) com as tabelas `usuarios`, `perguntas` e `tentativas` (relacionadas por chave estrangeira `usuario_id`) e carga inicial das 10 perguntas sobre tecnologia.
- Implementação de autenticação segura no servidor (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`) utilizando `bcryptjs` para hash de senha e cookie `HttpOnly` com JWT (`jose`).
- Implementação do fluxo principal do quiz de 10 perguntas (`/api/quiz`, `/api/quiz/submit`) com correção no servidor, gravação da tentativa no banco e listagem do histórico do jogador.
- Implementação do painel administrativo (`/admin` e `/api/admin/questions`) com restrição de acesso por perfil `'administrador'` no servidor.
