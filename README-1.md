# 📚 Biblioteca Escolar — Sistema de Gerenciamento

Projeto full-stack com autenticação JWT, backend MVC em Node.js e frontend React + Tailwind CSS.

---

## 🏗️ Estrutura do Projeto

```
biblioteca/
├── backend/               # API REST — Node.js + Express
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js        # Pool MySQL
│   │   ├── controllers/
│   │   │   └── authController.js  # login / me / refresh / logout
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT: autenticar + autorizar
│   │   │   └── validacao.js       # express-validator
│   │   ├── models/
│   │   │   └── Usuario.js         # Model com bcrypt
│   │   ├── routes/
│   │   │   └── authRoutes.js
│   │   └── server.js
│   ├── seed.sql                   # Usuário admin para testes
│   ├── .env.example
│   └── package.json
│
└── frontend/              # React + Vite + Tailwind CSS
    ├── src/
    │   ├── components/
    │   │   ├── PrivateRoute.jsx   # Guarda de rota
    │   │   ├── Sidebar.jsx        # Layout com navegação
    │   │   └── Toast.jsx          # Notificações
    │   ├── context/
    │   │   └── AuthContext.jsx    # Estado global de autenticação
    │   ├── hooks/
    │   │   └── useToast.js
    │   ├── pages/
    │   │   ├── Login.jsx          # Formulário React Hook Form + Yup
    │   │   └── Dashboard.jsx
    │   ├── services/
    │   │   └── api.js             # Axios + interceptors
    │   ├── App.jsx                # Rotas (React Router v6)
    │   ├── main.jsx
    │   └── index.css              # Tailwind + classes customizadas
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

--- 

## ⚙️ Pré-requisitos

Instale os programas abaixo **antes** de qualquer outra etapa.

### 1. Node.js (obrigatório)
Necessário para rodar o backend e o frontend (via Vite). Use a versão LTS 20.x ou superior.

```bash
# Verifique se já está instalado:
node --version
npm --version

# Se não tiver, baixe em: https://nodejs.org
```

### 2. MySQL 8.x (obrigatório)
O banco `biblioteca` deve estar criado com todas as tabelas antes de iniciar.

```bash
# Confirme que o MySQL está rodando:
mysql --version

# Confirme que o banco existe:
mysql -u root -p -e "SHOW DATABASES;"
```

### 3. Git (recomendado)
Para controle de versão do projeto.

```bash
git --version
# Se não tiver: https://git-scm.com
```

### 4. Editor de código (recomendado)
Visual Studio Code com as extensões:
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- ES7+ React Snippets
- REST Client

---

## 🚀 Instalação e execução

### Passo 1 — Backend

> ⚠️ Certifique-se de estar dentro da pasta `biblioteca/backend`.

```bash
# 1. Entre na pasta
cd biblioteca/backend

# 2. Instale todas as dependências
npm install

# 3. Crie o arquivo de variáveis de ambiente
# Windows:
copy .env.example .env
# Linux / Mac:
cp .env.example .env
```

Edite o arquivo `.env` com os dados do seu MySQL:

```env
PORT=3001

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=biblioteca

JWT_SECRET=uma_chave_secreta_longa
JWT_EXPIRES_IN=8h

BCRYPT_ROUNDS=10
```

```bash
# 4. Rode o seed para criar o usuário admin de testes
mysql -u root -p biblioteca < seed.sql
```

---

### Passo 2 — Frontend

> ⚠️ Abra um **novo terminal** e entre na pasta `biblioteca/frontend`.

```bash
# 1. Entre na pasta
cd biblioteca/frontend

# 2. Instale todas as dependências
npm install
```

---

### Passo 3 — Executar o sistema

Você precisará de **dois terminais abertos ao mesmo tempo**.

**Terminal 1 — Backend:**
```bash
cd biblioteca/backend
npm run dev

# Saída esperada:
# ✅  MySQL conectado com sucesso!
# 🚀  Servidor rodando em http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd biblioteca/frontend
npm run dev

# Saída esperada:
# VITE v4.x  ready in Xms
# ➜  Local: http://localhost:5173/
```

Acesse no navegador: **http://localhost:5173**

---

## 🔐 Credenciais de teste

```
E-mail: admin@biblioteca.com
Senha:  Admin@123
```

---

## 📦 Dependências do Backend

| Pacote | Descrição |
|--------|-----------|
| `express` | Servidor HTTP e rotas |
| `mysql2` | Driver MySQL com pool de conexões |
| `dotenv` | Carrega variáveis do arquivo .env |
| `cors` | Libera acesso do frontend |
| `bcryptjs` | Hash seguro de senhas |
| `jsonwebtoken` | Geração e validação de tokens JWT |
| `express-validator` | Validação de inputs nas rotas |
| `nodemon` *(dev)* | Auto-restart durante o desenvolvimento |

---

## 📦 Dependências do Frontend

| Pacote | Descrição |
|--------|-----------|
| `react` + `react-dom` | Biblioteca de UI |
| `vite` *(dev)* | Build ultrarrápido e servidor local |
| `react-router-dom` | Roteamento entre páginas |
| `axios` | Requisições HTTP com interceptors |
| `react-hook-form` | Gerenciamento de formulários |
| `yup` | Schema de validação de dados |
| `@hookform/resolvers` | Integra o Yup com o React Hook Form |
| `lucide-react` | Ícones SVG leves e customizáveis |
| `tailwindcss` *(dev)* | Framework CSS utilitário |
| `autoprefixer` *(dev)* | Compatibilidade CSS entre navegadores |
| `postcss` *(dev)* | Processador CSS (requerido pelo Tailwind) |

---

## 🔐 Endpoints de autenticação

| Método | Rota | Descrição | Auth? |
|--------|------|-----------|-------|
| POST | `/api/auth/login` | Login — retorna token JWT | Não |
| GET | `/api/auth/me` | Dados do usuário logado | Sim |
| POST | `/api/auth/refresh` | Renova o token | Sim |
| POST | `/api/auth/logout` | Logout (descarte o token no cliente) | Sim |

### Exemplo de login

```json
POST /api/auth/login
{
  "email": "admin@biblioteca.com",
  "senha": "Admin@123"
}
```

**Resposta:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR...",
  "usuario": {
    "id_usuario": 1,
    "nome": "Administrador",
    "email": "admin@biblioteca.com",
    "tipo": "admin"
  }
}
```

### Usando o token nas requisições

```
Authorization: Bearer <token>
```

---

## 👤 Tipos de usuário

| Tipo | Permissões |
|------|-----------|
| `admin` | Acesso total ao sistema |
| `bibliotecario` | Livros, estoque e empréstimos |
| `aluno` | Consulta e empréstimos próprios |

---

## 🛠️ Tecnologias

### Backend
- **Node.js** + **Express**
- **MySQL2** (pool de conexões)
- **bcryptjs** (hash de senhas)
- **jsonwebtoken** (JWT)
- **express-validator** (validação)

### Frontend
- **React 18** + **Vite**
- **Tailwind CSS** (estilização)
- **React Router v6** (rotas)
- **React Hook Form** (formulários)
- **Yup** (validação de schema)
- **Axios** (HTTP com interceptors)

---

## 📋 Próximos módulos

- [ ] CRUD de Usuários
- [ ] CRUD de Livros + Gêneros
- [ ] Gestão de Escolas
- [ ] Estoque por escola
- [ ] Empréstimos (com devolução e multas)
