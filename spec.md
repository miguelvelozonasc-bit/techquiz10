# TechQuiz 10

## 1. Objetivo
O **TechQuiz 10** é um sistema web educacional que apresenta um quiz interativo de 10 perguntas objetivas sobre tecnologia, programação e computação. O sistema atende estudantes e entusiastas da área de informática que desejam testar seus conhecimentos técnicos e acompanhar sua evolução de desempenho ao longo do tempo. Ao concluir cada rodada, a aplicação calcula a pontuação obtida e grava a tentativa no banco de dados vinculada ao usuário autenticado para consultas futuras.

## 2. Usuários
- **Jogador (usuário comum):** pode criar uma conta, realizar login e logout, responder às 10 perguntas do quiz de tecnologia, visualizar sua pontuação imediatamente após concluir a rodada e consultar o histórico completo de suas tentativas anteriores.
- **Administrador:** pode realizar login e logout, cadastrar novas perguntas com quatro alternativas e gabarito, editar perguntas existentes, excluir perguntas do banco de dados e visualizar os registros de tentativas realizadas no sistema.

## 3. Casos de uso principais
- **UC01 — Cadastro e Autenticação de Usuário:** Jogador ou Administrador cria conta com nome, e-mail e senha, realiza login para iniciar sessão autenticada e encerra a sessão (logout) quando desejar.
- **UC02 — Realização do Quiz de 10 Perguntas:** Jogador autenticado inicia uma rodada, responde às 10 perguntas de múltipla escolha sobre tecnologia e submete suas respostas para correção no servidor.
- **UC03 — Registro e Consulta de Histórico de Pontuação:** Sistema calcula os acertos, grava a tentativa no banco de dados associada ao usuário e exibe tanto o resultado imediato quanto a lista de tentativas anteriores.
- **UC04 — Gestão de Perguntas (CRUD Administrativo):** Administrador autenticado cadastra, edita ou exclui perguntas e alternativas de tecnologia no banco de dados.

## 4. Requisitos funcionais
- **RF01 (Cadastro de usuário):** O sistema deve permitir o cadastro de novos usuários informando nome completo, e-mail único e senha (corresponde ao UC01).
- **RF02 (Login e encerramento de sessão):** O sistema deve autenticar usuários cadastrados via e-mail e senha, mantendo sessão segura e permitindo logout (corresponde ao UC01).
- **RF03 (Carregamento do quiz de 10 perguntas):** O sistema deve carregar para o jogador autenticado um questionário composto por 10 perguntas de tecnologia, cada uma com 4 alternativas (A, B, C e D) e 1 resposta correta definida (corresponde ao UC02).
- **RF04 (Cálculo de pontuação e gravação da tentativa):** Ao receber as respostas das 10 perguntas, o servidor deve calcular o total de acertos (de 0 a 10) e gravar o registro da tentativa no banco de dados vinculado ao ID do usuário logado (corresponde ao UC02 e UC03).
- **RF05 (Exibição de resultado e histórico):** O sistema deve exibir a pontuação final logo após o envio do quiz e disponibilizar uma área onde o jogador consulta todas as suas tentativas anteriores com nota e data/hora (corresponde ao UC03).
- **RF06 (Gerenciamento de perguntas pelo administrador):** O sistema deve permitir que usuários com perfil de administrador criem, editem e excluam perguntas do quiz no banco de dados (corresponde ao UC04).

## 5. Requisitos não funcionais
- **Segurança:**
  - Senhas de usuários nunca devem ser armazenadas em texto puro no banco de dados; todo armazenamento deve utilizar hash criptográfico seguro (`bcryptjs`).
  - Todo formulário e entrada de dados (cadastro, login, envio de respostas do quiz e CRUD de perguntas) deve ser validado obrigatoriamente no servidor, independentemente de validações no navegador.
  - Todas as consultas e comandos ao banco de dados devem utilizar parâmetros / *prepared statements* para prevenir *SQL Injection*.
  - Credenciais sensíveis (como string de conexão do banco de dados e segredos de sessão) nunca devem ser versionadas no código-fonte, permanecendo exclusivamente em variáveis de ambiente (`.env` localmente e painel da Vercel em produção).
  - O acesso às funcionalidades administrativas deve ser restringido no servidor pelo perfil do usuário autenticado, impedindo que um jogador comum acesse rotas de administração alterando a URL.
  - Mensagens de erro exibidas na interface não devem expor detalhes internos do banco de dados ou *stack traces*.
- **Desempenho:**
  - O carregamento das 10 perguntas do quiz e o processamento/gravação da tentativa concluída devem responder em até 2 segundos em condições normais de conexão.

## 6. Modelo de dados (DER simples)
O banco de dados relacional (PostgreSQL) é estruturado em três tabelas principais:

1. **`usuarios`**
   - `id` (SERIAL, Chave Primária - PK)
   - `nome` (VARCHAR(120), obrigatório)
   - `email` (VARCHAR(180), obrigatório, único)
   - `senha_hash` (TEXT, obrigatório)
   - `perfil` (VARCHAR(20), obrigatório — valores: `'jogador'` ou `'administrador'`, padrão `'jogador'`)
   - `criado_em` (TIMESTAMP, padrão `CURRENT_TIMESTAMP`)

2. **`perguntas`**
   - `id` (SERIAL, Chave Primária - PK)
   - `enunciado` (TEXT, obrigatório)
   - `opcao_a` (VARCHAR(255), obrigatório)
   - `opcao_b` (VARCHAR(255), obrigatório)
   - `opcao_c` (VARCHAR(255), obrigatório)
   - `opcao_d` (VARCHAR(255), obrigatório)
   - `resposta_correta` (CHAR(1), obrigatório — valores: `'A'`, `'B'`, `'C'` ou `'D'`)
   - `criado_em` (TIMESTAMP, padrão `CURRENT_TIMESTAMP`)

3. **`tentativas`**
   - `id` (SERIAL, Chave Primária - PK)
   - `usuario_id` (INTEGER, obrigatório, Chave Estrangeira - FK referenciando `usuarios(id)` com `ON DELETE CASCADE`)
   - `pontuacao` (INTEGER, obrigatório — valor de 0 a 10)
   - `total_perguntas` (INTEGER, obrigatório, padrão `10`)
   - `criado_em` (TIMESTAMP, padrão `CURRENT_TIMESTAMP`)

**Relacionamentos:**
- `usuarios (1) ----< (N) tentativas`: Um usuário cadastrado pode realizar várias tentativas do quiz ao longo do tempo, e cada tentativa registrada pertence a exatamente um usuário por meio da chave estrangeira `usuario_id`.

## 7. Critérios de aceite
- **CA01 (RF01 — Cadastro):** **Dado que** um visitante está na página de cadastro e preenche nome, e-mail ainda não cadastrado e senha com pelo menos 6 caracteres, **quando** envia o formulário, **então** o servidor valida os dados, salva o usuário no banco com `senha_hash` (nunca em texto puro) e libera o acesso autenticado.
- **CA02 (RF02 — Login):** **Dado que** um usuário já possui cadastro válido, **quando** informa seu e-mail e senha corretos na tela de login, **então** o servidor valida as credenciais, cria a sessão autenticada e redireciona para o painel do quiz.
- **CA03 (RF03 e RF04 — Execução e gravação do quiz):** **Dado que** um jogador autenticado visualiza as 10 perguntas de tecnologia, **quando** marca uma alternativa para cada uma das 10 questões e clica em finalizar, **então** o servidor calcula a pontuação exata, grava um novo registro na tabela `tentativas` vinculado ao `usuario_id` e exibe a nota final.
- **CA04 (RF05 — Consulta de histórico):** **Dado que** um jogador autenticado já concluiu pelo menos uma rodada do quiz, **quando** acessa a seção de histórico, **então** o sistema consulta o banco de dados e exibe suas tentativas anteriores contendo pontuação obtida e data/hora de realização.
- **CA05 (RF06 — Gestão de perguntas pelo administrador):** **Dado que** um usuário autenticado possui perfil `'administrador'`, **quando** cadastra, edita ou exclui uma pergunta no painel administrativo com todos os campos preenchidos, **então** o servidor valida os dados e atualiza a tabela `perguntas` no banco de dados.
- **CA06 (Segurança e validação no servidor):** **Dado que** qualquer usuário envia um formulário com campos obrigatórios vazios, e-mail inválido ou tenta acessar a rota administrativa sem permissão, **quando** a requisição chega ao servidor, **então** o servidor bloqueia a ação e retorna uma mensagem de erro amigável sem expor detalhes internos.

## 8. Decisão de stack e deploy
- **Stack escolhida:** Next.js 14 (App Router) com TypeScript, PostgreSQL gerenciado na nuvem via Neon (`@neondatabase/serverless`) com consultas SQL parametrizadas, `bcryptjs` para hash de senhas e cookies `HttpOnly` assinados com `jose` (JWT) para controle de sessão no servidor.
- **Destino de deploy:** Vercel (integrada ao repositório GitHub e ao banco Neon Postgres).
- **Justificativa:** A stack Next.js + PostgreSQL possui suporte nativo e gratuito na Vercel com deploy automático a cada `git push` na branch `main`. O uso de Route Handlers/Server Actions permite executar todas as validações de formulário, hashing de senha e consultas parametrizadas exclusivamente no servidor, evitando incompatibilidades de infraestrutura que ocorreriam caso fosse escolhido um servidor PHP tradicional na Vercel.
