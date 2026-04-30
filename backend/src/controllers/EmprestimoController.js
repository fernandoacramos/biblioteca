// Importa o Model 'Emprestimo', que contém as queries SQL
const Emprestimo = require('../models/Emprestimo');

// ==========================================
// 1. LISTAR EMPRÉSTIMOS (GET)
// ==========================================
exports.listarEmprestimos = async (req, res) => {
  try {
    // Busca registros com JOIN (usuario e publicacao) definidos no Model
    const emprestimos = await Emprestimo.buscarTodos();
    res.status(200).json(emprestimos);
  } catch (erro) {
    console.error('Erro ao listar empréstimos:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao buscar empréstimos.' });
  }
};

// ==========================================
// 2. CRIAR EMPRÉSTIMO (POST)
// ==========================================
exports.criarEmprestimo = async (req, res) => {
  const { id_usuario, id_publicacao, id_estoque } = req.body;

  if (!id_usuario || !id_publicacao || !id_estoque) {
    return res.status(400).json({ mensagem: 'Usuário, publicação e estoque são obrigatórios.' });
  }

  try {
    // Define devolução padrão para daqui a 7 dias
    const dataEntrega = new Date();
    dataEntrega.setDate(dataEntrega.getDate() + 7);
    const dataPrevistaFormatada = dataEntrega.toISOString().split('T')[0];

    const novoId = await Emprestimo.criar({ 
      id_usuario, 
      id_publicacao, 
      id_estoque, 
      data_prevista_devolucao: dataPrevistaFormatada 
    });
    
    res.status(201).json({ 
      mensagem: 'Empréstimo registrado com sucesso!',
      id_emprestimo: novoId,
      data_prevista_devolucao: dataPrevistaFormatada
    });
  } catch (erro) {
    console.error('Erro ao criar empréstimo:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao registrar empréstimo.' });
  }
};

// ==========================================
// 3. REGISTRAR DEVOLUÇÃO (PATCH)
// ==========================================
exports.registrarDevolucao = async (req, res) => {
  const { id } = req.params;

  try {
    const emprestimo = await Emprestimo.findById(id);
    if (!emprestimo) return res.status(404).json({ mensagem: 'Empréstimo não encontrado.' });

    const dataHoje = new Date();
    const dataDevolucaoReal = dataHoje.toISOString().split('T')[0];
    const dataPrevista = new Date(emprestimo.data_prevista_devolucao);

    // Cálculo da multa: 2.00 por cada dia de atraso
    let multa = 0.00;
    if (dataHoje > dataPrevista) {
      const diffDias = Math.ceil(Math.abs(dataHoje - dataPrevista) / (1000 * 60 * 60 * 24));
      multa = diffDias * 2.00;
    }

    await Emprestimo.registrarDevolucao(id, {
      data_devolucao_real: dataDevolucaoReal,
      status: 'DEVOLVIDO',
      multa_valor: multa
    });

    res.status(200).json({ mensagem: 'Devolução realizada!', multa_aplicada: multa });
  } catch (erro) {
    console.error('Erro na devolução:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao processar devolução.' });
  }
};
// ==========================================
// 4. RENOVAR EMPRÉSTIMO (PATCH)
// ==========================================
exports.renovarEmprestimo = async (req, res) => {
  const { id } = req.params;
  try {
    const emprestimo = await Emprestimo.findById(id);
    if (!emprestimo) return res.status(404).json({ mensagem: 'Empréstimo não encontrado.' });

    if (emprestimo.num_renovacoes >= 2) {
      return res.status(400).json({ mensagem: 'Limite de renovações atingido.' });
    }

    if (new Date() > new Date(emprestimo.data_prevista_devolucao)) {
      return res.status(400).json({ mensagem: 'Não é possível renovar um empréstimo atrasado.' });
    }

    const novaData = new Date(emprestimo.data_prevista_devolucao);
    novaData.setDate(novaData.getDate() + 7);
    const dataFormatada = novaData.toISOString().split('T')[0];

    // ✅ CORREÇÃO: Usa o método do Model em vez de db.query
    await Emprestimo.renovar(id, dataFormatada);

    res.status(200).json({ mensagem: 'Empréstimo renovado!', nova_data: dataFormatada });
  } catch (erro) {
    console.error('Erro ao renovar:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao renovar.' });
  }
};

// ==========================================
// 5. DELETAR EMPRÉSTIMO (DELETE)
// ==========================================
exports.deletarEmprestimo = async (req, res) => {
  const { id } = req.params;
  try {
    // ✅ CORREÇÃO: Usa o método do Model em vez de db.query
    const sucesso = await Emprestimo.deletar(id);
    if (!sucesso) return res.status(404).json({ mensagem: 'Registro não encontrado.' });
    res.status(200).json({ mensagem: 'Registro de empréstimo excluído com sucesso.' });
  } catch (erro) {
    console.error('Erro ao deletar:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao deletar.' });
  }
};

