// Importa o Model 'Usuario', que contém as regras de negócio e as queries 
// que conversam diretamente com o banco de dados MySQL.
const Usuario = require('../models/Usuario');


// ==========================================
// 1. LISTAR USUÁRIOS (GET)
// ==========================================
// Exporta a função que é chamada quando o Frontend acessa a rota GET /usuarios
exports.listarUsuarios = async (req, res) => {
  try {
    // Pede ao Model para buscar todos os usuários ativos no banco de dados e espera a resposta.
    const usuarios = await Usuario.buscarTodos();
    
    // O .map() percorre a lista de usuários do banco e cria uma lista nova formatada.
    const usuariosFormatados = usuarios.map(u => ({
      ...u, // Copia todos os dados originais do usuário (nome, email, matricula, cpf, etc.)
      tipo: u.tipo ? u.tipo.toLowerCase() : u.tipo 
    }));

    // Devolve a lista já formatada para o Frontend com o status 200 (OK - Sucesso).
    res.status(200).json(usuariosFormatados);
  } catch (erro) {
    console.error('Erro ao listar usuários:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao buscar usuários.' });
  }
};

// ==========================================
// 2. CRIAR USUÁRIO (POST)
// ==========================================
// Exporta a função que é chamada quando o Frontend envia dados via POST /usuarios
exports.criarUsuario = async (req, res) => {
  // 💡 ATUALIZAÇÃO: Adicionamos os novos campos do banco aqui no req.body
  const { nome, email, telefone, cpf, tipo, matricula, status, data_nascimento, observacoes, senha } = req.body;

  if (!nome || !email || !senha || !tipo) {
    return res.status(400).json({ mensagem: 'Nome, e-mail, tipo e senha são obrigatórios.' });
  }

  try {
    // Força o e-mail a ficar TODO em minúsculo
    const emailFormatado = email.toLowerCase();
    
    // Converte para MAIÚSCULO para o banco de dados aceitar (ENUM)
    const tipoMaiusculo = tipo.toUpperCase();
    
    // Formata o status para minúsculo, definindo 'ativo' como padrão se vier vazio
    const statusFormatado = status ? status.toLowerCase() : 'ativo';

    // 💡 ATUALIZAÇÃO: Passando os novos campos para o Model
    const novoId = await Usuario.criar({ 
      nome, 
      email: emailFormatado, 
      telefone, 
      cpf,
      tipo: tipoMaiusculo, 
      matricula, 
      status: statusFormatado,
      data_nascimento,
      observacoes,
      senha 
    });
    
    res.status(201).json({ 
      mensagem: 'Usuário criado com sucesso!',
      usuario: { 
        id_usuario: novoId, 
        nome, 
        email: emailFormatado, 
        telefone, 
        cpf,
        tipo: tipo.toLowerCase(), 
        matricula, 
        status: statusFormatado,
        ativo: 1 
      } 
    });
  } catch (erro) {
    console.error('Erro ao criar usuário:', erro);
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensagem: 'Este e-mail, CPF ou matrícula já está em uso.' });
    }
    res.status(500).json({ mensagem: 'Erro interno ao criar usuário.' });
  }
};

// ==========================================
// 3. ATUALIZAR USUÁRIO (PUT)
// ==========================================
exports.atualizarUsuario = async (req, res) => {
  const { id } = req.params;
  // 💡 ATUALIZAÇÃO: Adicionamos os novos campos aqui também
  const { nome, email, telefone, cpf, tipo, matricula, status, data_nascimento, observacoes, senha } = req.body;

  if (!nome || !email || !tipo) {
    return res.status(400).json({ mensagem: 'Nome, e-mail e tipo são obrigatórios.' });
  }

  try {
    const emailFormatado = email.toLowerCase();
    const tipoMaiusculo = tipo.toUpperCase();
    const statusFormatado = status ? status.toLowerCase() : 'ativo';

    // 💡 ATUALIZAÇÃO: Passando os novos campos para o Model de atualização
    const atualizado = await Usuario.atualizar(id, { 
      nome, 
      email: emailFormatado, 
      telefone, 
      cpf,
      tipo: tipoMaiusculo, 
      matricula, 
      status: statusFormatado,
      data_nascimento,
      observacoes,
      senha 
    });
    
    if (!atualizado) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    }

    res.status(200).json({ mensagem: 'Usuário atualizado com sucesso!' });
  } catch (erro) {
    console.error('Erro ao atualizar usuário:', erro);
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensagem: 'Este e-mail, CPF ou matrícula já está em uso por outro usuário.' });
    }
    res.status(500).json({ mensagem: 'Erro interno ao atualizar usuário.' });
  }
};

// ==========================================
// 4. DELETAR USUÁRIO (DELETE)
// ==========================================
// Exporta a função chamada quando o Frontend clica na lixeira: DELETE /usuarios/:id
exports.deletarUsuario = async (req, res) => {
  const { id } = req.params;

  if (parseInt(id) === req.usuarioId) {
    return res.status(400).json({ mensagem: 'Você não pode desativar sua própria conta.' });
  }

  try {
    const deletado = await Usuario.deletar(id);
    
    if (!deletado) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado ou já excluído.' });
    }
    
    res.status(200).json({ mensagem: 'Usuário desativado com sucesso.' });
  } catch (erro) {
    console.error('Erro ao deletar usuário:', erro);
    res.status(500).json({ mensagem: 'Erro interno ao deletar usuário.' });
  }
};