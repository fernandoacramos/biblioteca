const jwt      = require('jsonwebtoken');
const Usuario  = require('../models/Usuario');

// ── Gera token JWT ────────────────────────────
function gerarToken(usuario) {
  return jwt.sign(
    {
      id:        usuario.id_usuario,
      email:     usuario.email,
      tipo:      usuario.tipo,
      matricula: usuario.matricula,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

// ─────────────────────────────────────────────
// POST /auth/login
// Body: { email, senha }

// ─────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, senha } = req.body;
    console.log(email, senha)

    // 1. Busca usuário ativo pelo e-mail
    const usuario = await Usuario.findByEmail(email);
    if (!usuario) {
      return res.status(401).json({
        success: false,
        mensagem: 'E-mail ou senha inválidos.',
      });
    }

    // 2. Verifica senha
    const senhaValida = await Usuario.verificarSenha(senha, usuario.senha);
    if (!senhaValida) {
      return res.status(401).json({
        success: false,
        mensagem: 'E-mail ou senha inválidos.',
      });
    }

    // 3. Gera token
    const token = gerarToken(usuario);

    return res.json({
      success: true,
      mensagem: 'Login realizado com sucesso!',
      token,
      usuario: Usuario.toPublic(usuario),
    });
  } catch (err) {
    console.error('[AuthController.login]', err);
    return res.status(500).json({ success: false, mensagem: 'Erro interno do servidor.' });
  }
};

// ─────────────────────────────────────────────
// GET /auth/me  (requer token)
// Retorna os dados do usuário logado
// ─────────────────────────────────────────────
const me = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuarioId);
    if (!usuario) {
      return res.status(404).json({ success: false, mensagem: 'Usuário não encontrado.' });
    }
    return res.json({ success: true, usuario });
  } catch (err) {
    console.error('[AuthController.me]', err);
    return res.status(500).json({ success: false, mensagem: 'Erro interno do servidor.' });
  }
};

// ─────────────────────────────────────────────
// POST /auth/refresh  (requer token válido)
// Renova o token antes de expirar
// ─────────────────────────────────────────────
const refresh = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuarioId);
    if (!usuario) {
      return res.status(404).json({ success: false, mensagem: 'Usuário não encontrado.' });
    }
    const token = gerarToken(usuario);
    return res.json({ success: true, token });
  } catch (err) {
    console.error('[AuthController.refresh]', err);
    return res.status(500).json({ success: false, mensagem: 'Erro interno do servidor.' });
  }
};

// ─────────────────────────────────────────────
// POST /auth/logout  (cliente descarta o token)
// ─────────────────────────────────────────────
const logout = (_req, res) => {
  return res.json({ success: true, mensagem: 'Logout realizado. Descarte o token no cliente.' });
};

module.exports = { login, me, refresh, logout };
