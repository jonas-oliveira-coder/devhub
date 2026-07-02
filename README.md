# DevHub

Este é um projeto básico de banco de dados para gerenciar desenvolvedores e seus projetos associados, utilizando **Prisma ORM** e **SQLite**.

## 🚀 Tecnologias Utilizadas

- **Runtime**: Node.js (com suporte a ES Modules)
- **Banco de Dados**: SQLite (arquivo local `prisma/dev.db`)
- **ORM**: Prisma ORM v6+

---

## 📋 Modelagem do Banco de Dados (Schema)

O esquema do banco de dados está localizado em `prisma/schema.prisma` e define dois modelos principais com um relacionamento de **um-para-muitos (1:N)**:

### 1. `Developer` (Desenvolvedor)
Representa um desenvolvedor na plataforma.
- `id` (Int): Identificador único auto-incrementado (Chave Primária).
- `nome` (String): Nome do desenvolvedor.
- `githubUrl` (String): URL do perfil no GitHub (Único).
- `projects` (Project[]): Lista de projetos associados ao desenvolvedor.

### 2. `Project` (Projeto)
Representa um projeto desenvolvido por um desenvolvedor.
- `id` (Int): Identificador único auto-incrementado (Chave Primária).
- `titulo` (String): Título do projeto.
- `descricao` (String): Descrição detalhada do projeto.
- `tecnologiaPrincipal` (String): A tecnologia principal utilizada no projeto.
- `developerId` (Int): Chave estrangeira que referencia o `Developer`.

---

## 💡 Exemplos de Projetos no Banco de Dados

Aqui estão exemplos práticos de como os dados de projetos se estruturam no banco usando a relação com o `Developer`:

### Exemplo 1: **CryptoPulse**
* **Título (`titulo`):** CryptoPulse
* **Tecnologia Principal (`tecnologiaPrincipal`):** React / Next.js
* **Descrição (`descricao`):** Um dashboard interativo em tempo real para monitoramento de preços e tendências de criptomoedas, integrado com APIs de mercado financeiro.

### Exemplo 2: **DevFinder**
* **Título (`titulo`):** DevFinder
* **Tecnologia Principal (`tecnologiaPrincipal`):** Node.js / Express
* **Descrição (`descricao`):** Uma plataforma de busca e recrutamento de desenvolvedores baseada em localização, habilidades técnicas e disponibilidade de trabalho.

---

## 🛠️ Como Configurar e Executar

### 1. Instalar as Dependências
Instale as dependências do projeto definidas no `package.json`:
```bash
npm install
```

### 2. Configurar as Variáveis de Ambiente
O projeto já conta com um arquivo `.env` configurado com a URL do banco SQLite:
```env
DATABASE_URL="file:./dev.db"
```

### 3. Executar as Migrações do Banco de Dados
Para criar as tabelas no banco de dados SQLite a partir do esquema do Prisma, execute:
```bash
npx prisma migrate dev --name init
```

### 4. Gerar o Cliente do Prisma
Caso queira gerar ou atualizar o cliente Prisma gerado em `/generated/prisma`:
```bash
npx prisma generate
```

### 5. Visualizar o Banco de Dados (Prisma Studio)
Você pode abrir o painel visual do Prisma para visualizar e editar os dados inseridos de forma simples:
```bash
npx prisma studio
```

---

## 🔒 Endpoints e Autenticação (JWT)

A API possui rotas públicas e rotas protegidas por autenticação baseada em tokens JWT.

### Como funciona a captura do ID do desenvolvedor?
1. **Login/Geração do Token**: Quando um desenvolvedor se autentica (ou se cadastra), o servidor gera um token JWT que contém o ID do desenvolvedor criptografado (`userId`) em seu corpo (*payload*).
2. **Middleware de Autenticação (`authMiddleware`)**: Ao enviar uma requisição para a rota protegida, o token deve ser passado no cabeçalho `Authorization` como `Bearer <token>`. O middleware decodifica e verifica a assinatura do token e injeta o ID no objeto da requisição como `req.userId`.
3. **Persistência Segura**: O endpoint de cadastro de projetos não aceita o ID do desenvolvedor via corpo JSON. Ele lê `req.userId` diretamente da requisição autenticada, garantindo que um usuário não possa criar projetos em nome de terceiros.

### Rotas Disponíveis

#### 1. Cadastrar Desenvolvedor (Pública / Testes)
- **POST** `/desenvolvedores`
- **Corpo da requisição:**
  ```json
  {
    "nome": "Jonas Oliveira",
    "githubUrl": "https://github.com/jonas-oliveira"
  }
  ```
- **Resposta (201 Created):** Retorna o desenvolvedor criado e o respectivo token JWT para ser utilizado nas próximas requisições.

#### 2. Efetuar Login (Pública)
- **POST** `/login`
- **Corpo da requisição:**
  ```json
  {
    "githubUrl": "https://github.com/jonas-oliveira"
  }
  ```
- **Resposta (200 OK):** Valida a existência do desenvolvedor e gera um novo token JWT de acesso.

#### 3. Cadastrar Projeto (Protegida)
- **POST** `/projetos`
- **Cabeçalho Requerido:** `Authorization: Bearer <seu_token_jwt>`
- **Corpo da requisição:**
  ```json
  {
    "titulo": "CryptoPulse",
    "descricao": "Um dashboard interativo em tempo real para monitoramento de preços.",
    "tecnologiaPrincipal": "React / Next.js"
  }
  ```
- **Resposta (201 Created):** Retorna o projeto cadastrado e vinculado ao `developerId` correspondente ao token enviado.

#### 4. Listar Projetos (Pública)
- **GET** `/projetos`
- **Resposta (200 OK):** Retorna a lista completa de projetos salvos no banco de dados, incluindo as informações básicas de seus desenvolvedores.
  ```json
  [
    {
      "id": 1,
      "titulo": "CryptoPulse",
      "descricao": "Dashboard em tempo real para monitoramento de criptomoedas.",
      "tecnologiaPrincipal": "tailwind css",
      "developerId": 1,
      "developer": {
        "nome": "Jonas Oliveira",
        "githubUrl": "https://github.com/jonas-oliveira-coder"
      }
    }
  ]
  ```

---

## 💻 Frontend em React

O projeto conta com um frontend desenvolvido em **React** + **Vite** para exibir dinamicamente os dados do banco de dados na tela. Os arquivos estão localizados no diretório `/frontend`.

### Como Executar a Aplicação Completa

#### 1. Iniciar o Backend
Na raiz do projeto (`devhub`), certifique-se de que instalou as dependências e inicie o backend:
```bash
npm install
npm run start
```
*O servidor backend rodará por padrão na porta `3333` (http://localhost:3333).*

#### 2. Iniciar o Frontend
Navegue até a pasta `frontend`, instale as dependências e inicie o servidor do React:
```bash
cd frontend
npm install
npm run dev
```
*O frontend Vite rodará em http://localhost:5173.*

Abra o endereço http://localhost:5173 no seu navegador para visualizar a listagem dos projetos vindos diretamente do banco de dados SQLite!


