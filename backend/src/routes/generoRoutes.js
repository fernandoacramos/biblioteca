const express = require('express');
const router = express.Router();
const generoController = require('../controllers/GeneroController');

// 1. Correção aqui: extraindo a função 'autenticar' usando chaves { }
const { autenticar } = require('../middleware/auth'); 

// 2. Correção aqui: usando a função extraída
router.use(autenticar); 

// GET /api/generos -> Lista todos os ativos
router.get('/', generoController.listarGeneros);

// POST /api/generos -> Cria um novo
router.post('/', generoController.criarGenero);

// DELETE /api/generos/:id -> Deleta (desativa) um específico
router.delete('/:id', generoController.deletarGenero);

// PUT /api/generos/:id -> Atualiza um específico
router.put('/:id', generoController.atualizarGenero); // ADICIONE ESTA LINHA

module.exports = router;