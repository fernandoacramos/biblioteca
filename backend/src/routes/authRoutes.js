const express    = require('express');
const router     = express.Router();
const authCtrl   = require('../controllers/AuthController');
const { autenticar } = require('../middleware/auth');
const { validar, regrasLogin } = require('../middleware/validacao');

// POST /api/auth/login
router.post('/login', regrasLogin, validar, authCtrl.login);

// GET  /api/auth/me  — dados do usuário logado
router.get('/me', autenticar, authCtrl.me);

// POST /api/auth/refresh — renova o token
router.post('/refresh', autenticar, authCtrl.refresh);

// POST /api/auth/logout
router.post('/logout', autenticar, authCtrl.logout);

module.exports = router;
