const Localizacao = require('../models/Localizacao');


// Listar todas
exports.listarLocalizacao = async (req, res) => {
  try {
    const resultados = await Localizacao.buscarTodas();
    res.json(resultados);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensagem: 'Erro ao buscar localizações.' });
  }
};

// Cadastrar nova
exports.cadastrarLocalizacao = async (req, res) => {
  try {
    const id = await Localizacao.criar(req.body);
    res.status(201).json({ id_localizacao: id, mensagem: 'Localização cadastrada com sucesso!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensagem: 'Erro ao cadastrar localização.' });
  }
};

// Editar existente
exports.editarLocalizacao = async (req, res) => {
  try {
    const { id } = req.params;
    const sucesso = await Localizacao.atualizar(id, req.body);
    if (sucesso) {
      res.json({ mensagem: 'Localização atualizada com sucesso!' });
    } else {
      res.status(404).json({ mensagem: 'Localização não encontrada.' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensagem: 'Erro ao atualizar localização.' });
  }
};

// Deletar
exports.deletarLocalizacao = async (req, res) => {
  try {
    const { id } = req.params;
    const sucesso = await Localizacao.excluir(id);
    if (sucesso) {
      res.json({ mensagem: 'Localização excluída com sucesso!' });
    } else {
      res.status(404).json({ mensagem: 'Localização não encontrada.' });
    }
  } catch (error) {
    // Caso o MySQL impeça a exclusão por ter livros vinculados (Foreign Key)
    console.error(error);
    res.status(500).json({ 
      mensagem: 'Não é possível excluir esta localização pois existem livros vinculados a ela.' 
    });
  }
};