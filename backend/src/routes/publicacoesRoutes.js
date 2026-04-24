const express = require('express');
const router = express.Router();
const publicacaoController = require('../controllers/PublicacaoController');
const { autenticar } = require('../middleware/auth');

router.use(autenticar); 

router.get   ('/',    publicacaoController.listarPublicacoes);
router.post  ('/',    publicacaoController.criarPublicacao);
router.put   ('/:id', publicacaoController.atualizarPublicacao); // Agora a função existe!
router.delete('/:id', publicacaoController.deletarPublicacao);

module.exports = router;