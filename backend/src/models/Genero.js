const db = require('../config/database');

class Genero {
  // Buscar todos os gêneros (apenas os ativos = 1)
  static async buscarTodos() {
    const [linhas] = await db.query(
      'SELECT id_genero, nome, descricao, ativo, created_at FROM genero WHERE ativo = 1 ORDER BY nome ASC'
    );
    return linhas;
  }

  // Criar um novo gênero
  static async criar(nome, descricao) {
    // Por padrão, inserimos ativo = 1 (verdadeiro)
    const [resultado] = await db.query(
      'INSERT INTO genero (nome, descricao, ativo) VALUES (?, ?, 1)',
      [nome, descricao]
    );
    return resultado.insertId; // Retorna o id_genero gerado
  }

  // Exclusão Lógica (Soft Delete)
  static async deletar(id_genero) {
    // Em vez de DELETE FROM, usamos UPDATE para mudar o ativo para 0
    const [resultado] = await db.query(
      'UPDATE genero SET ativo = 0 WHERE id_genero = ?', 
      [id_genero]
    );
    return resultado.affectedRows > 0;
  }

  static async atualizar(id_genero, nome, descricao) {
    const [resultado] = await db.query(
      'UPDATE genero SET nome = ?, descricao = ? WHERE id_genero = ?',
      [nome, descricao, id_genero]
    );
    return resultado.affectedRows > 0;
  }

}

module.exports = Genero;