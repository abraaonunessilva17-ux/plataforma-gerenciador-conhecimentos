# Plataforma Gerenciador de Conhecimentos

Plataforma web full stack para gerenciamento de conhecimentos, permitindo administrar artigos, categorias e usuários através de um painel administrativo.

O projeto foi desenvolvido com **Next.js, React, TypeScript, Node.js, Express, PostgreSQL e Knex.js**, com autenticação e controle de acesso por usuário.

## 🚀 Funcionalidades

* 🔐 Cadastro e login de usuários
* 👤 Gerenciamento de usuários
* 📚 Gerenciamento de artigos
* 🏷️ Gerenciamento de categorias
* ✏️ Criação e edição de artigos
* 🗑️ Exclusão de artigos com confirmação
* 🔎 Busca de artigos por título, descrição ou conteúdo
* 🏷️ Filtro de artigos por categoria
* 📌 Filtro de artigos por status
* 📄 Paginação dos artigos
* 👨‍💼 Controle de acesso para administradores
* 📊 Dashboard com quantidade de usuários, artigos e categorias
* 📱 Interface responsiva para desktop, tablet e celular

## 🛠️ Tecnologias

### Front-end

* Next.js
* React
* TypeScript
* Tailwind CSS
* Axios
* Lucide React

### Back-end

* Node.js
* Express
* Knex.js
* PostgreSQL
* JSON Web Token (JWT)

## 📁 Estrutura do projeto

```text
plataforma-gerenciador-conhecimentos/
├── .gitignore
├── README.md
│
├── backend/
│   ├── api/
│   ├── config/
│   ├── middlewares/
│   ├── migrations/
│   ├── index.js
│   └── package.json
│
└── frontend/
    └── my-app/
        ├── public/
        ├── src/
        │   ├── app/
        │   ├── components/
        │   └── services/
        └── package.json
```

## ⚙️ Como executar o projeto

### 1. Clone o repositório

```bash
git clone https://github.com/SEU-USUARIO/plataforma-gerenciador-conhecimentos.git
```

Entre na pasta:

```bash
cd plataforma-gerenciador-conhecimentos
```

### 2. Configure o Back-end

Entre na pasta:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

### 🔑 Variáveis de ambiente

Crie um arquivo `.env` dentro da pasta `backend/` e configure as variáveis necessárias para a conexão com o PostgreSQL e para a autenticação JWT.

Exemplo:

```env
DB_HOST=localhost
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=nome_do_banco
DB_PORT=5432
JWT_SECRET=sua_chave_secreta
```

> **Importante:** não coloque senhas, chaves secretas ou outras informações sensíveis no GitHub. O arquivo `.env` já está protegido pelo `.gitignore`.

Depois execute as migrations:

```bash
npx knex migrate:latest
```

Inicie o servidor:

```bash
npm start
```

### 3. Configure o Front-end

Em outro terminal, entre em:

```bash
cd frontend/my-app
```

Instale as dependências:

```bash
npm install
```

Inicie o projeto:

```bash
npm run dev
```

A aplicação estará disponível no endereço indicado pelo Next.js no terminal.

## 🔒 Autenticação

A aplicação utiliza **JWT (JSON Web Token)** para autenticação.

O sistema também possui controle de permissões, permitindo diferenciar usuários administradores de usuários comuns.

## 📌 Observações

Este projeto foi desenvolvido como parte do meu processo de aprendizado e evolução como desenvolvedor Front-end, colocando em prática conceitos de **React, Next.js, TypeScript, APIs REST, autenticação, banco de dados e integração entre Front-end e Back-end**.

## 👨‍💻 Autor

**Abraão Nunes da Silva Costa**

Desenvolvedor Front-end em formação, com foco em **React e Next.js**.
