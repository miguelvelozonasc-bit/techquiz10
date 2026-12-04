-- Estrutura do banco de dados PostgreSQL para o TechQuiz 10

CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  perfil VARCHAR(20) NOT NULL DEFAULT 'jogador' CHECK (perfil IN ('jogador', 'administrador')),
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS perguntas (
  id SERIAL PRIMARY KEY,
  enunciado TEXT NOT NULL,
  opcao_a VARCHAR(255) NOT NULL,
  opcao_b VARCHAR(255) NOT NULL,
  opcao_c VARCHAR(255) NOT NULL,
  opcao_d VARCHAR(255) NOT NULL,
  resposta_correta CHAR(1) NOT NULL CHECK (resposta_correta IN ('A', 'B', 'C', 'D')),
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tentativas (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  pontuacao INTEGER NOT NULL CHECK (pontuacao >= 0 AND pontuacao <= 10),
  total_perguntas INTEGER NOT NULL DEFAULT 10,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Carga inicial das 10 perguntas sobre tecnologia
INSERT INTO perguntas (enunciado, opcao_a, opcao_b, opcao_c, opcao_d, resposta_correta)
SELECT * FROM (VALUES
  (
    'Qual protocolo é responsável por traduzir nomes de domínio (como exemplo.com) em endereços IP?',
    'FTP',
    'DNS',
    'SSH',
    'SMTP',
    'B'
  ),
  (
    'No Git, qual comando envia os commits salvos localmente para um repositório remoto, como o GitHub?',
    'git clone',
    'git status',
    'git push',
    'git pull',
    'C'
  ),
  (
    'Em bancos de dados relacionais, o que é uma chave estrangeira (Foreign Key)?',
    'Um campo que criptografa automaticamente todas as senhas da tabela',
    'Uma coluna ou conjunto de colunas que referencia a chave primária de outra tabela',
    'Um comando usado apenas para apagar registros duplicados',
    'Um tipo de índice exclusivo para arquivos de imagem',
    'B'
  ),
  (
    'Qual código de status HTTP indica que uma requisição foi concluída com sucesso (OK)?',
    '200',
    '301',
    '404',
    '500',
    'A'
  ),
  (
    'Por que senhas de usuários não devem ser salvas em texto puro no banco de dados?',
    'Porque ocupam mais espaço em disco do que números',
    'Porque impedem a criação de índices nas tabelas',
    'Porque, se houver vazamento ou acesso indevido ao banco, as senhas ficam expostas',
    'Porque o navegador bloqueia qualquer consulta com texto puro',
    'C'
  ),
  (
    'Qual estrutura de dados segue a lógica LIFO (Last In, First Out — o último a entrar é o primeiro a sair)?',
    'Fila (Queue)',
    'Pilha (Stack)',
    'Árvore binária',
    'Tabela hash',
    'B'
  ),
  (
    'No desenvolvimento web, qual é o papel principal do CSS?',
    'Definir a estrutura semântica dos elementos da página',
    'Executar consultas SQL diretamente no navegador',
    'Controlar a apresentação visual, layout e estilos da página',
    'Gerenciar variáveis de ambiente no servidor',
    'C'
  ),
  (
    'O que significa a sigla API no contexto de desenvolvimento de software?',
    'Application Programming Interface',
    'Automated Protocol Integration',
    'Advanced Program Instruction',
    'Application Process Index',
    'A'
  ),
  (
    'Em segurança de aplicações web, o uso de consultas parametrizadas (prepared statements) ajuda principalmente a prevenir qual ataque?',
    'SQL Injection',
    'Phishing por SMS',
    'Queima física de hardware',
    'Perda de conexão Wi-Fi',
    'A'
  ),
  (
    'Qual é a função de uma variável de ambiente (como as configuradas no .env ou na Vercel)?',
    'Substituir o banco de dados por arquivos de texto estáticos',
    'Armazenar configurações e dados sensíveis fora do código-fonte',
    'Compilar código TypeScript em linguagem de máquina',
    'Reduzir a latência de rede sem necessidade de servidor',
    'B'
  )
) AS v(enunciado, opcao_a, opcao_b, opcao_c, opcao_d, resposta_correta)
WHERE NOT EXISTS (SELECT 1 FROM perguntas);
