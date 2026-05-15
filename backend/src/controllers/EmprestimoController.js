const Emprestimo = require('../models/Emprestimo');

/**
 * CONTROLADOR DE EMPRÉSTIMOS
 * Gerencia o cabeçalho (emprestimo) e os itens (emprestimo_itens)
 */

// ==========================================
// 1. LISTAR (GET)
// ==========================================
exports.listarEmprestimos = async (req, res) => {
  try {
    const { id } = req.params;

    // Se houver um ID na URL, buscamos os LIVROS daquele empréstimo específico
    if (id) {
      const itens = await Emprestimo.buscarItens(id);
      return res.status(200).json(itens);
    }

    // Caso contrário, buscamos a lista de todos os empréstimos (Cabeçalhos)
    const emprestimos = await Emprestimo.buscarTodos();
      
    res.status(200).json(emprestimos);
  } catch (erro) {
    console.error('❌ Erro ao listar empréstimos:', erro);
    res.status(500).json({ 
      success: false, 
      mensagem: 'Erro interno ao buscar dados no servidor.' 
    });
  }
};

// ==========================================
// 2. CRIAR NOVO EMPRÉSTIMO (POST)
// ==========================================
exports.criarEmprestimo = async (req, res) => {
  try {
    console.log("📥 Requisição recebida para novo empréstimo:", JSON.stringify(req.body, null, 2));

    const { id_usuario, itens } = req.body;

    if (!id_usuario) {
      return res.status(400).json({ 
        success: false, 
        mensagem: 'O campo Usuário é obrigatório.' 
      });
    }

    if (!itens || !Array.isArray(itens) || itens.length === 0) {
      return res.status(400).json({ 
        success: false, 
        mensagem: 'É necessário adicionar pelo menos um livro ao empréstimo.' 
      });
    }

    const idGerado = await Emprestimo.criar(req.body);
    
    res.status(201).json({ 
      success: true, 
      mensagem: 'Empréstimo registrado com sucesso!',
      id: idGerado 
    });

  } catch (erro) {
    console.error('❌ Erro Crítico na Gravação:', erro.message);
    
    res.status(500).json({ 
      success: false, 
      mensagem: 'Erro ao processar empréstimo no banco de dados.',
      detalhes: erro.message 
    });
  }
};

// ==========================================
// 3. REGISTRAR DEVOLUÇÃO (PATCH)
// ==========================================
exports.registrarDevolucao = async (req, res) => {
  try {
    const { idItem } = req.params; 
    
    if (!idItem) {
      return res.status(400).json({ mensagem: 'ID do item não fornecido.' });
    }

    const sucesso = await Emprestimo.registrarDevolucaoItem(idItem);
    
    if (sucesso) {
      res.status(200).json({ 
        success: true, 
        mensagem: 'Devolução registrada com sucesso!' 
      });
    } else {
      res.status(404).json({ 
        success: false, 
        mensagem: 'Item não encontrado ou já devolvido.' 
      });
    }
  } catch (erro) {
    console.error('❌ Erro na devolução:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao registrar devolução.' });
  }
};

// ==========================================
// 4. ATUALIZAR EMPRÉSTIMO (PUT)
// ==========================================
exports.atualizarEmprestimo = async (req, res) => {
  try {
    console.log("🔄 Dados recebidos para atualização:", req.body);
    const { id } = req.params;
    const { id_usuario, itens } = req.body; 

    if (!itens || itens.length === 0) {
      return res.status(400).json({ mensagem: 'O empréstimo deve ter pelo menos um livro.' });
    }

    // Chama o model para realizar a atualização.
    // Certifique-se de que a função Emprestimo.atualizar existe no seu model.
    await Emprestimo.atualizar(id, id_usuario, itens);

    res.status(200).json({ 
      success: true, 
      mensagem: 'Empréstimo atualizado com sucesso!' 
    });
  } catch (erro) {
    console.error('❌ Erro ao atualizar:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao atualizar empréstimo.' });
  }
};

// ==========================================
// 5. EXCLUIR REGISTRO (DELETE)
// ==========================================
exports.deletarEmprestimo = async (req, res) => {
  try {
    const { id } = req.params;
    
    const sucesso = await Emprestimo.deletar(id);
    
    if (sucesso) {
      res.status(200).json({ 
        success: true, 
        mensagem: 'Registro de empréstimo excluído com sucesso.' 
      });
    } else {
      res.status(404).json({ mensagem: 'Empréstimo não encontrado.' });
    }
  } catch (erro) {
    console.error('❌ Erro ao excluir:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao excluir registro.' });
  }
};