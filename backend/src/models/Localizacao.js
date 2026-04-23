const db = require('../config/database');

class Localizacao {
  /**
   * Busca todas as localizações ordenadas por descrição
   */
  static async buscarTodas() {
    try {
      const [linhas] = await db.query('SELECT * FROM localizacoes ORDER BY descricao ASC');
      return linhas;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Cria uma nova localização
   */
  static async criar(dados) {
    try {
      const { descricao } = dados;
      const [resultado] = await db.query(
        'INSERT INTO localizacoes (descricao) VALUES (?)',
        [descricao]
      );
      return resultado.insertId;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Atualiza uma localização existente
   */
  static async atualizar(id, dados) {
    try {
      const { descricao } = dados;
      const [resultado] = await db.query(
        'UPDATE localizacoes SET descricao = ? WHERE id_localizacao = ?',
        [descricao, id]
      );
      return resultado.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Exclui uma localização
   */
  static async excluir(id) {
    try {
      const [resultado] = await db.query('DELETE FROM localizacoes WHERE id_localizacao = ?', [id]);
      return resultado.affectedRows > 0;
    } catch (error) {
      // Se houver erro de chave estrangeira (livros vinculados), o Controller tratará
      throw error;
    }
  }
}

module.exports = Localizacao;