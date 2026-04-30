// ── CONFIGURAÇÕES INICIAIS ──────────────────────────────────────────────────
require('dotenv').config(); // Carrega as variáveis do arquivo .env (DB_HOST, JWT_SECRET, etc)
const express = require('express'); // Importa o framework Express para gerenciar rotas e requisições
const cors    = require('cors');    // Permite que o Frontend (Vite) acesse o Backend de portas diferentes

// ── IMPORTAÇÃO DAS ROTAS ───────────────────────────────────────────────────
// Importamos os arquivos de rotas que distribuem a lógica para os Controllers
const authRoutes        = require('./routes/authRoutes');        // Gerencia Login e Logout
const generoRoutes      = require('./routes/generoRoutes');      // Gerencia Categorias (Gêneros)
const usuarioRoutes     = require('./routes/usuarioRoutes');     // Gerencia Usuários (Leitores/Admin)
const publicacoesRoutes = require('./routes/publicacoesRoutes'); // Gerencia o Acervo (Livros)
const autorRoutes       = require('./routes/autorRoutes');
const localizacaoRoutes = require('./routes/localizacaoRoutes');
const emprestimoRoutes  = require('./routes/emprestimoRoutes');

const app  = express(); // Inicializa a aplicação Express
const PORT = process.env.PORT || 3001; // Define a porta (3001 ou a do ambiente de hospedagem)

// ── MIDDLEWARES GLOBAIS ─────────────────────────────────────────────────────
// CORS: Configurado para permitir credenciais (cookies/tokens) do seu Frontend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Express JSON: Permite que o servidor entenda quando o React envia dados em formato JSON
app.use(express.json());

// Express URL Encoded: Permite entender dados vindos de formulários HTML tradicionais
app.use(express.urlencoded({ extended: true }));

// ── ROTA DE DIAGNÓSTICO (HEALTH CHECK) ──────────────────────────────────────
// Útil para verificar se a API está online e quais módulos estão ativos
app.get('/', (_req, res) => {
  res.json({
    success: true,
    mensagem: '📚 Biblioteca API está no ar!',
    versao: '1.0.0',
    endpoints_ativos: { 
      auth: '/api/auth',
      generos: '/api/generos',
      usuarios: '/api/usuarios',
      publicacoes: '/api/publicacoes'
    },
  });
});

// ── DEFINIÇÃO DAS ROTAS DA API ──────────────────────────────────────────────
// Aqui conectamos os prefixos de URL aos arquivos de rotas específicos
app.use('/api/auth', authRoutes);        // Ex: POST /api/auth/login
app.use('/api/generos', generoRoutes);    // Ex: GET /api/generos
app.use('/api/usuarios', usuarioRoutes);  // Ex: GET /api/usuarios
app.use('/api/publicacoes', publicacoesRoutes); // Ex: POST /api/publicacoes (Novo módulo)
app.use('/api/autores', autorRoutes);
app.use('/api/localizacao', localizacaoRoutes);
app.use('/api/emprestimos', emprestimoRoutes);
// ── TRATAMENTO DE ERROS E ROTAS INEXISTENTES ────────────────────────────────

// Middleware para capturar rotas 404 (Quando o usuário tenta acessar algo que não existe)
app.use((_req, res) => {
  res.status(404).json({ success: false, mensagem: 'Rota não encontrada no servidor.' });
});

// Middleware Global de Erros: Captura qualquer erro disparado nos Controllers (try/catch)
// Evita que o servidor caia (crash) e retorna uma mensagem amigável ao Frontend
app.use((err, _req, res, _next) => {
  console.error('❌ Erro Crítico no Servidor:', err.stack);
  res.status(500).json({ 
    success: false, 
    mensagem: 'Ocorreu um erro interno no servidor.',
    error: process.env.NODE_ENV === 'development' ? err.message : {} // Mostra detalhes só em dev
  });
});

// ── INICIALIZAÇÃO DO SERVIDOR ───────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor rodando em: http://localhost:${PORT}`);
  console.log(`📖 Módulo de Publicações: Ativo e pronto para uso.\n`);
});