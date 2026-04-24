const Publicacao = require('../models/Publicacao');


exports.listarPublicacoes = async (req, res) => {
  try {
    const dados = await Publicacao.buscarTodas();
    res.json(dados);
  } catch (e) { res.status(500).send(); }
};

exports.criarPublicacao = async (req, res) => {
  try {
    const { titulo, id_autor, id_genero, id_localizacao } = req.body;
    if (!titulo || !id_autor || !id_genero || !id_localizacao) {
      return res.status(400).json({ mensagem: 'Preencha Título, Autor, Gênero e Localização!' });
    }
    const id = await Publicacao.criar(req.body);
    res.status(201).json({ mensagem: 'Cadastrado!', id });
  } catch (e) { res.status(500).json({ mensagem: 'Erro no servidor.' }); }
};

exports.atualizarPublicacao = async (req, res) => {
  try {
    await Publicacao.atualizar(req.params.id, req.body);
    res.json({ mensagem: 'Atualizado!' });
  } catch (e) { res.status(500).send(); }
};

exports.deletarPublicacao = async (req, res) => {
  try {
    const excluido = await Publicacao.excluir(req.params.id);

    if (!excluido) {
      return res.status(404).json({ mensagem: 'Publicação não encontrada' });
    }

    res.json({ mensagem: 'Excluído com sucesso!' });

  } catch (e) {
    console.error('ERRO AO EXCLUIR:', e); // 🔥 ESSENCIAL
    res.status(500).json({ mensagem: 'Erro no servidor' });
  }
};