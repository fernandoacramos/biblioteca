const express = require('express');
const router = express.Router();
const EmprestimoController = require('../controllers/EmprestimoController');

// CORREÇÃO AQUI: Importamos as funções específicas do objeto exportado
const { autenticar } = require('../middleware/auth'); 

// Agora usamos 'autenticar' em vez de 'auth'
router.get('/', autenticar, EmprestimoController.listarEmprestimos);

router.get('/:id', autenticar, EmprestimoController.listarEmprestimos); // ou buscarPorId se você criou

router.post('/', autenticar, EmprestimoController.criarEmprestimo);

router.patch('/:id/devolucao', autenticar, EmprestimoController.registrarDevolucao);

router.patch('/:id/renovacao', autenticar, EmprestimoController.renovarEmprestimo);

router.delete('/:id', autenticar, EmprestimoController.deletarEmprestimo);

module.exports = router;