const express = require('express');
const router = express.Router();
const autorController = require('../controllers/autorController');
const { autenticar } = require('../middleware/auth');

// Rota de listagem (já existia)
router.get('/', autenticar, autorController.listarAutores);

// ADICIONE AS 3 LINHAS ABAIXO PARA LIBERAR O CRUD:
router.post('/', autenticar, autorController.cadastrarAutor); // POST elimina o erro 404
router.put('/:id', autenticar, autorController.editarAutor);
router.delete('/:id', autenticar, autorController.deletarAutor);

module.exports = router;