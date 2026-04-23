const express = require('express');
const router = express.Router();
const localizacaoController = require('../controllers/localizacaoController');
const { autenticar } = require('../middleware/auth');

// Rotas protegidas por autenticação
// O padrão correto é: router.metodo('caminho', middleware, funcao_controller)

router.get('/', autenticar, localizacaoController.listarLocalizacao);
router.post('/', autenticar, localizacaoController.cadastrarLocalizacao);
router.put('/:id', autenticar, localizacaoController.editarLocalizacao);
router.delete('/:id', autenticar, localizacaoController.deletarLocalizacao);

module.exports = router;