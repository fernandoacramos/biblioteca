const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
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

module.exports = router;