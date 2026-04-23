const db = require('../config/database');
const bcrypt = require('bcrypt'); 

class Usuario {
  
  // ==========================================
  // 1. MÉTODOS DE AUTENTICAÇÃO E PERFIL
  // ==========================================

  // Busca o usuário pelo e-mail (usado no Login)
  static async findByEmail(email) {
    const [linhas] = await db.query(
      'SELECT * FROM usuario WHERE email = ? AND ativo = 1', 
      [email]
    );
    return linhas[0];
  }

  // ─── NOVA FUNÇÃO: Busca o usuário pelo ID (usado para manter o usuário logado) ───
  static async findById(id) {
    const [linhas] = await db.query(
      'SELECT * FROM usuario WHERE id_usuario = ? AND ativo = 1', 
      [id]
    );
    return linhas[0];
  }
  // ──────────────────────────────────────────────────────────────────────────────────

  // Compara a senha digitada com a do banco
  static async verificarSenha(senhaDigitada, senhaHash) {
    return await bcrypt.compare(senhaDigitada, senhaHash);
  }

  // Remove a senha antes de enviar para o Frontend
  static toPublic(usuario) {
    if (!usuario) return null;
    const { senha, ...usuarioSemSenha } = usuario;
    return usuarioSemSenha;
  }


  // ==========================================
  // 2. MÉTODOS DO CRUD (GESTÃO DE USUÁRIOS)
  // ==========================================

  // Buscar todos
  static async buscarTodos() {
    // 💡 ATUALIZAÇÃO: Adicionamos cpf, status, data_nascimento e observacoes no SELECT
    const [linhas] = await db.query(
      `SELECT id_usuario, nome, email, telefone, cpf, tipo, matricula, status, data_nascimento, observacoes, ativo, created_at 
       FROM usuario WHERE ativo = 1 ORDER BY nome ASC`
    );
    return linhas;
  }

  // Criar novo usuário
  static async criar(dados) {
    const hashSenha = await bcrypt.hash(dados.senha, 10);
    
    // 💡 ATUALIZAÇÃO: Inserindo as novas colunas no banco
    const [resultado] = await db.query(
      `INSERT INTO usuario (nome, email, telefone, cpf, tipo, matricula, status, data_nascimento, observacoes, senha, ativo) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        dados.nome, 
        dados.email, 
        dados.telefone, 
        dados.cpf,
        dados.tipo, 
        dados.matricula, 
        dados.status,
        dados.data_nascimento,
        dados.observacoes,
        hashSenha
      ]
    );
    return resultado.insertId;
  }

  // Atualizar usuário
  static async atualizar(id_usuario, dados) {
    // 💡 ATUALIZAÇÃO: Atualizando os novos campos na query
    let query = 'UPDATE usuario SET nome = ?, email = ?, telefone = ?, cpf = ?, tipo = ?, matricula = ?, status = ?, data_nascimento = ?, observacoes = ?';
    let valores = [
      dados.nome, 
      dados.email, 
      dados.telefone, 
      dados.cpf, 
      dados.tipo, 
      dados.matricula, 
      dados.status, 
      dados.data_nascimento, 
      dados.observacoes
    ];

    if (dados.senha) {
      const hashSenha = await bcrypt.hash(dados.senha, 10);
      query += ', senha = ?';
      valores.push(hashSenha);
    }

    query += ' WHERE id_usuario = ?';
    valores.push(id_usuario);

    const [resultado] = await db.query(query, valores);
    return resultado.affectedRows > 0;
  }

  // Exclusão lógica
  static async deletar(id_usuario) {
    // 💡 ATUALIZAÇÃO: Além de ativo = 0, agora também muda o status para 'inativo'
    const [resultado] = await db.query(
      "UPDATE usuario SET ativo = 0, status = 'inativo' WHERE id_usuario = ?", 
      [id_usuario]
    );
    return resultado.affectedRows > 0;
  }
}

module.exports = Usuario;