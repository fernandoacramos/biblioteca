const express = require('express');
const router = express.Router();
const publicacaoController = require('../controllers/PublicacaoController');
const { autenticar } = require('../middleware/auth'); // Importa seu middleware

router.use(autenticar); // Exige login para qualquer operação com livros

router.get   ('/', publicacaoController.listarPublicacoes);
router.post  ('/', publicacaoController.criarPublicacao);
router.put   ('/:id', publicacaoController.atualizarPublicacao);
router.delete('/:id', publicacaoController.deletarPublicacao);

module.exports = router;