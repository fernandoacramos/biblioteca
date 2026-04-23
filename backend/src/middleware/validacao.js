const { body, validationResult } = require('express-validator');

const validar = (req, res, next) => {
  const erros = validationResult(req);
  if (!erros.isEmpty()) {
    return res.status(400).json({
      success: false,
      mensagem: 'Dados inválidos.',
      erros: erros.array().map(e => ({ campo: e.path, mensagem: e.msg })),
    });
  }
  next();
};

const regrasLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('E-mail é obrigatório.')
    .isEmail().withMessage('Formato de e-mail inválido.'),
  body('senha')
    .notEmpty().withMessage('Senha é obrigatória.')
    .isLength({ min: 6 }).withMessage('Senha deve ter no mínimo 6 caracteres.'),
];

module.exports = { validar, regrasLogin };
