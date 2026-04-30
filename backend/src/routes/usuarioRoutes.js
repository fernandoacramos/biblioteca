/*const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/UsuarioController');
const { autenticar, autorizar } = require('../middleware/auth'); 

// 1. Exige que esteja logado
router.use(autenticar); 

// 2. Exige que seja admin ou bibliotecario para acessar qualquer rota abaixo
router.use(autorizar('admin', 'bibliotecario'));

// Rotas CRUD
router.get('/', usuarioController.listarUsuarios);
router.post('/', usuarioController.criarUsuario);
router.put('/:id', usuarioController.atualizarUsuario);
router.delete('/:id', usuarioController.deletarUsuario);

module.exports = router; */
const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/UsuarioController');
// ADICIONE ESTA LINHA:
const authController = require('../controllers/AuthController');
const { autenticar, autorizar } = require('../middleware/auth');

// 1. ROTA PÚBLICA 
// ALTERE PARA USAR O authController:
router.post('/login', authController.login);

// 2. BLOQUEIO PARA AS PRÓXIMAS ROTAS
router.use(autenticar);

// 3. ROTAS PROTEGIDAS (Exigem login e permissão)
router.use(autorizar('admin', 'bibliotecario'));

router.get('/', usuarioController.listarUsuarios);
router.post('/', usuarioController.criarUsuario);
router.put('/:id', usuarioController.atualizarUsuario);
router.delete('/:id', usuarioController.deletarUsuario);

module.exports = router;