const express = require('express');
const router = express.Router();
const EmprestimoController = require('../controllers/EmprestimoController');

// Importamos a função de autenticação do middleware
const { autenticar } = require('../middleware/auth'); 

// ── ROTAS GERAIS DO EMPRÉSTIMO (Mestre/Cabeçalho) ──
router.get('/', autenticar, EmprestimoController.listarEmprestimos);

// Dica: Geralmente para buscar um ID específico usamos um método como 'buscarPorId'
// Se o seu 'listarEmprestimos' já trata o ID internamente, pode manter.
router.get('/:id', autenticar, EmprestimoController.listarEmprestimos); 

router.post('/', autenticar, EmprestimoController.criarEmprestimo);

// 🔴 AQUI ESTAVA O ERRO: Adicionamos a rota PUT para salvar as edições
// Sem esta linha, o botão "SALVAR ALTERAÇÕES" do front-end dá erro 404.
router.put('/:id', autenticar, EmprestimoController.atualizarEmprestimo); 

router.delete('/:id', autenticar, EmprestimoController.deletarEmprestimo);

// ── ROTAS ESPECÍFICAS DE ITENS (Detalhe/Acervo) ──
// Esta rota é usada quando você clica no botão verde "DEVOLVER" de um livro específico
router.patch('/item/:idItem/devolucao', autenticar, EmprestimoController.registrarDevolucao);

module.exports = router;