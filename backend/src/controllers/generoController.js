const Genero = require('../models/Genero');


// 1. Listar
exports.listarGeneros = async (req, res) => {
  try {
    const generos = await Genero.buscarTodos();
    res.status(200).json(generos);
  } catch (erro) {
    console.error('Erro ao listar gêneros:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao buscar gêneros.' });
  }
};

// 2. Criar
exports.criarGenero = async (req, res) => {
  const { nome, descricao } = req.body;

  if (!nome) {
    return res.status(400).json({ mensagem: 'O nome do gênero é obrigatório.' });
  }

  try {
    const novoId = await Genero.criar(nome, descricao);
    res.status(201).json({ 
      mensagem: 'Gênero criado com sucesso!',
      genero: { id_genero: novoId, nome, descricao, ativo: 1 } 
    });
  } catch (erro) {
    console.error('Erro ao criar gênero:', erro);
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensagem: 'Este gênero já está cadastrado.' });
    }
    res.status(500).json({ mensagem: 'Erro interno ao criar gênero.' });
  }
};

// 3. Deletar
exports.deletarGenero = async (req, res) => {
  const id_genero = req.params.id; 

  try {
    const deletado = await Genero.deletar(id_genero);
    if (!deletado) {
      return res.status(404).json({ mensagem: 'Gênero não encontrado ou já excluído.' });
    }
    res.status(200).json({ mensagem: 'Gênero desativado com sucesso.' });
  } catch (erro) {
    console.error('Erro ao deletar gênero:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao deletar gênero.' });
  }
};

// 4. Atualizar (A função que estava faltando/dando erro!)
exports.atualizarGenero = async (req, res) => {
  const { id } = req.params; 
  const { nome, descricao } = req.body; 

  if (!nome) {
    return res.status(400).json({ mensagem: 'O nome do gênero é obrigatório.' });
  }

  try {
    const atualizado = await Genero.atualizar(id, nome, descricao);
    
    if (!atualizado) {
      return res.status(404).json({ mensagem: 'Gênero não encontrado.' });
    }

    res.status(200).json({ 
      mensagem: 'Gênero atualizado com sucesso!',
      genero: { id_genero: id, nome, descricao }
    });
  } catch (erro) {
    console.error('Erro ao atualizar gênero:', erro);
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensagem: 'Já existe um gênero com este nome.' });
    }
    res.status(500).json({ mensagem: 'Erro interno ao atualizar gênero.' });
  }
};