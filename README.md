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
