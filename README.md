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

## 🚀 Como executar

### 1. Banco de dados

Execute no MySQL:
```bash
mysql -u root -p biblioteca < backend/seed.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edite .env com suas credenciais

npm install
npm run dev       # Porta 3001
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev       # Porta 5173
```

Acesse: **http://localhost:5173**

---

## 🔐 Autenticação

### Endpoints disponíveis

| Método | Rota              | Descrição                        | Auth? |
|--------|-------------------|----------------------------------|-------|
| POST   | `/api/auth/login`   | Login (retorna JWT)             | Não   |
| GET    | `/api/auth/me`      | Dados do usuário logado         | Sim   |
| POST   | `/api/auth/refresh` | Renova o token                  | Sim   |
| POST   | `/api/auth/logout`  | Logout (descarte o token)       | Sim   |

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

### Usando o token

```
Authorization: Bearer <token>
```

### Tipos de usuário

| Tipo           | Permissões                           |
|----------------|--------------------------------------|
| `admin`        | Acesso total                         |
| `bibliotecario`| Livros, estoque, empréstimos         |
| `aluno`        | Consulta e empréstimos próprios      |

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
