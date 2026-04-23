const db = require('../config/database');

class Autor {
  static async buscarTodos() {
    const [linhas] = await db.query('SELECT * FROM autores ORDER BY nome ASC');
    return linhas;
  }

  // Novo: Criar autor
  static async criar(dados) {
    const { nome, nacionalidade } = dados;
    const [resultado] = await db.query(
      'INSERT INTO autores (nome, nacionalidade) VALUES (?, ?)',
      [nome, nacionalidade]
    );
    return resultado.insertId;
  }

  // Novo: Atualizar autor
  static async atualizar(id, dados) {
    const { nome, nacionalidade } = dados;
    await db.query(
      'UPDATE autores SET nome = ?, nacionalidade = ? WHERE id_autor = ?',
      [nome, nacionalidade, id]
    );
  }

  // Novo: Excluir autor
  static async deletar(id) {
    await db.query('DELETE FROM autores WHERE id_autor = ?', [id]);
  }
}
module.exports = Autor;