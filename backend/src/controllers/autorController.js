const Autor = require('../models/Autor');

exports.listarAutores = async (req, res) => {
  try {
    const autores = await Autor.buscarTodos();
    res.status(200).json(autores);
  } catch (erro) {
    res.status(500).json({ mensagem: 'Erro ao buscar autores.' });
  }
};

// ADICIONE ESTAS TRÊS FUNÇÕES ABAIXO:

exports.cadastrarAutor = async (req, res) => {
  try {
    const id = await Autor.criar(req.body);
    res.status(201).json({ mensagem: 'Autor cadastrado!', id_autor: id });
  } catch (erro) {
    res.status(500).json({ mensagem: 'Erro ao cadastrar autor.' });
  }
};

exports.editarAutor = async (req, res) => {
  try {
    await Autor.atualizar(req.params.id, req.body);
    res.status(200).json({ mensagem: 'Autor atualizado com sucesso!' });
  } catch (erro) {
    res.status(500).json({ mensagem: 'Erro ao atualizar autor.' });
  }
};

exports.deletarAutor = async (req, res) => {
  try {
    await Autor.deletar(req.params.id);
    res.status(200).json({ mensagem: 'Autor removido com sucesso!' });
  } catch (erro) {
    res.status(500).json({ mensagem: 'Erro ao deletar autor. Verifique vínculos.' });
  }
};