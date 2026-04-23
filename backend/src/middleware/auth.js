const jwt = require('jsonwebtoken');

// ── Verifica e decodifica o JWT ───────────────
const autenticar = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      mensagem: 'Token de autenticação não fornecido.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuarioId    = payload.id;
    // Já convertemos para minúsculo aqui por garantia!
    req.usuarioTipo  = payload.tipo ? payload.tipo.toLowerCase() : ''; 
    req.usuarioEmail = payload.email;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, mensagem: 'Token expirado. Faça login novamente.' });
    }
    return res.status(401).json({ success: false, mensagem: 'Token inválido.' });
  }
};

// ── Verifica se o usuário tem o tipo exigido ──
const autorizar = (...tipos) => (req, res, next) => {
  // Converte todos os tipos permitidos da rota para minúsculo também
  const tiposPermitidos = tipos.map(tipo => tipo.toLowerCase());

  // Agora a comparação é 100% segura (tudo em minúsculo)
  if (!tiposPermitidos.includes(req.usuarioTipo)) {
    return res.status(403).json({
      success: false,
      mensagem: 'Acesso negado. Permissão insuficiente.',
    });
  }
  next();
};

module.exports = { autenticar, autorizar };