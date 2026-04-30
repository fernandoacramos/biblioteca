const db = require('../config/database');

class Publicacao {
  
  static async buscarTodas() {
    const sql = `
      SELECT p.*, g.nome as genero_nome, a.nome as autor_nome, l.descricao as localizacao_nome
      FROM publicacoes p
      LEFT JOIN genero g ON p.id_genero = g.id_genero
      LEFT JOIN autores a ON p.id_autor = a.id_autor
      LEFT JOIN localizacoes l ON p.id_localizacao = l.id_localizacao
      WHERE p.deletado_em IS NULL -- 👈 Filtro para ignorar deletados
      ORDER BY p.id_publicacao DESC
    `;
    const [linhas] = await db.query(sql);
    return linhas;
  }

  static async criar(dados) {
    const { 
      titulo, id_autor, id_genero, id_localizacao, isbn, editora, 
      ano_publicacao, num_paginas, tipo_documento, qtd_total, status, observacoes 
    } = dados;

    const sql = `
      INSERT INTO publicacoes 
      (titulo, id_autor, id_genero, id_localizacao, isbn, editora, 
       ano_publicacao, num_paginas, tipo_documento, qtd_total, 
       qtd_disponivel, status, observacoes) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [resultado] = await db.query(sql, [
      titulo, id_autor, id_genero, id_localizacao, isbn || null, editora || null, 
      ano_publicacao || null, num_paginas || 0, tipo_documento || 'Livro', 
      qtd_total || 1, qtd_total || 1, status || 'Disponível', observacoes || null
    ]);
    return resultado.insertId;
  }

  static async atualizar(id, dados) {
    const { 
      titulo, id_autor, id_genero, id_localizacao, isbn, editora, 
      ano_publicacao, num_paginas, tipo_documento, status, qtd_total, observacoes 
    } = dados;

    const sql = `
      UPDATE publicacoes SET 
        titulo=?, id_autor=?, id_genero=?, id_localizacao=?, isbn=?, editora=?, 
        ano_publicacao=?, num_paginas=?, tipo_documento=?, status=?, qtd_total=?, observacoes=?
      WHERE id_publicacao = ?
    `;

    const [resultado] = await db.query(sql, [
      titulo, id_autor, id_genero, id_localizacao, isbn || null, editora || null, 
      ano_publicacao || null, num_paginas || 0, tipo_documento, status, 
      qtd_total, observacoes || null, id
    ]);
    return resultado.affectedRows > 0;
  }

    static async excluir(id) {
    // 👈 Alterado de DELETE para UPDATE para manter o histórico
    const sql = 'UPDATE publicacoes SET deletado_em = NOW() WHERE id_publicacao = ?';
    const [resultado] = await db.query(sql, [id]);
    return resultado.affectedRows > 0;
  }
}
module.exports = Publicacao;