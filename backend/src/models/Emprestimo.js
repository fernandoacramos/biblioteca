const db = require('../config/database');

class Emprestimo {
  
  // ==========================================
  // 1. MÉTODOS DE CONSULTA (READ)
  // ==========================================

  // Busca todos os empréstimos com os nomes (JOIN) para o Frontend
 // 1. Alterar a busca para ignorar os "deletados"
// Busca todos os empréstimos com os nomes (JOIN) para o Frontend
  static async buscarTodos() {
    const [linhas] = await db.query(
      `SELECT e.*, 
              COALESCE(u.nome, 'Utilizador Removido') as usuario_nome, 
              COALESCE(p.titulo, 'Publicação Removida') as publicacao_titulo 
       FROM emprestimo e
       LEFT JOIN usuario u ON e.id_usuario = u.id_usuario
       LEFT JOIN publicacoes p ON e.id_publicacao = p.id_publicacao
       WHERE e.deletado_em IS NULL -- 👈 Garante que só vemos os ativos
       ORDER BY e.data_emprestimo DESC`
    );
    return linhas;
  }

  // Busca um empréstimo específico por ID para validar regras no Controller
  static async findById(id) {
    const [linhas] = await db.query(
      'SELECT * FROM emprestimo WHERE id_emprestimo = ?', 
      [id]
    );
    return linhas[0];
  }


  // ==========================================
  // 2. MÉTODOS DE ESCRITA (CREATE / UPDATE)
  // ==========================================

  // Registra a saída de um livro
  static async criar(dados) {
    const [resultado] = await db.query(
      `INSERT INTO emprestimo 
       (id_usuario, id_publicacao, id_estoque, data_prevista_devolucao, status) 
       VALUES (?, ?, ?, ?, 'ATIVO')`,
      [dados.id_usuario, dados.id_publicacao, dados.id_estoque, dados.data_prevista_devolucao]
    );
    return resultado.insertId;
  }

  // Atualiza o registro para finalizar o empréstimo (Devolução)
  static async registrarDevolucao(id, dados) {
    const [resultado] = await db.query(
      `UPDATE emprestimo 
       SET data_devolucao_real = ?, status = ?, multa_valor = ? 
       WHERE id_emprestimo = ?`,
      [dados.data_devolucao_real, dados.status, dados.multa_valor, id]
    );
    return resultado.affectedRows > 0;
  }

  // Atualiza a data e o contador (Renovação)
  static async renovar(id, novaData) {
    const [resultado] = await db.query(
      `UPDATE emprestimo 
       SET data_prevista_devolucao = ?, num_renovacoes = num_renovacoes + 1 
       WHERE id_emprestimo = ?`,
      [novaData, id]
    );
    return resultado.affectedRows > 0;
  }

  // Remove o registro do banco (Exclusão)
  // 2. Alterar o deletar físico para Soft Delete
static async deletar(id) {
  const [resultado] = await db.query(
    `UPDATE emprestimo 
     SET deletado_em = NOW() 
     WHERE id_emprestimo = ?`, 
    [id]
  );
  return resultado.affectedRows > 0;
}
}

module.exports = Emprestimo;