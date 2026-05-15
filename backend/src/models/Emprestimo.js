const db = require('../config/database');

class Emprestimo {
  
  // ==========================================
  // 1. MÉTODOS DE CONSULTA (READ)
  // ==========================================

  // Busca o cabeçalho dos empréstimos ativos, dados do usuário e o resumo dos itens
  static async buscarTodos() {
    const [linhas] = await db.query(
      `SELECT 
          e.id_emprestimo, 
          e.data_emprestimo, 
          e.status as status_geral, 
          u.nome as usuario_nome, 
          u.email as usuario_email,
          u.cpf as usuario_cpf,
          COUNT(ei.id_item) as total_itens,
          MAX(ei.data_prevista_devolucao) as data_prevista_devolucao
       FROM emprestimo e
       JOIN usuario u ON e.id_usuario = u.id_usuario
       LEFT JOIN emprestimo_itens ei ON e.id_emprestimo = ei.id_emprestimo
       WHERE e.deletado_em IS NULL
       GROUP BY 
          e.id_emprestimo, 
          e.data_emprestimo, 
          e.status, 
          u.nome, 
          u.email,
          u.cpf
       HAVING 
          -- 🌟 CORREÇÃO AQUI: Esconde da lista se o status do pai for 'CONCLUIDO' 
          -- OU se não houver itens com status diferente de 'DEVOLVIDO'
          SUM(CASE WHEN ei.status != 'DEVOLVIDO' THEN 1 ELSE 0 END) > 0
       ORDER BY e.data_emprestimo DESC`
    );
    
    return linhas;
  }

  // Busca os itens (livros) de um empréstimo específico
  static async buscarItens(idEmprestimo) {
    const [linhas] = await db.query(
      `SELECT 
          ei.*, 
          p.titulo as publicacao_titulo, 
          g.nome as genero,
          e.id_usuario,        
          u.nome as usuario_nome 
       FROM emprestimo_itens ei
       JOIN publicacoes p ON ei.id_publicacao = p.id_publicacao  
       JOIN genero g ON p.id_genero = g.id_genero              
       JOIN emprestimo e ON ei.id_emprestimo = e.id_emprestimo 
       JOIN usuario u ON e.id_usuario = u.id_usuario           
       WHERE ei.id_emprestimo = ?`,
      [idEmprestimo]
    );
    return linhas;
  }

  // ==========================================
  // 2. MÉTODOS DE ESCRITA (CREATE)
  // ==========================================

  // Nova Lógica: Criar Cabeçalho (Mestre) e Livros (Detalhe) juntos
  static async criar(dados) {
    const conexao = await db.getConnection(); 
    
    try {
      await conexao.beginTransaction(); 

      const [resultMestre] = await conexao.query(
        `INSERT INTO emprestimo (id_usuario, data_emprestimo, status) 
         VALUES (?, CURDATE(), 'ATIVO')`,
        [dados.id_usuario]
      );
      
      const idEmprestimoGerado = resultMestre.insertId;

      for (const item of dados.itens) {
        await conexao.query(
          `INSERT INTO emprestimo_itens 
           (id_emprestimo, id_publicacao, id_estoque, data_prevista_devolucao, status) 
           VALUES (?, ?, ?, ?, 'ATIVO')`,
          [
            idEmprestimoGerado, 
            item.id_publicacao, 
            item.id_estoque || 1, 
            item.data_prevista_devolucao
          ]
        );
      }

      await conexao.commit(); 
      return idEmprestimoGerado;

    } catch (erro) {
      await conexao.rollback(); 
      throw erro; 
    } finally {
      conexao.release(); 
    }
  }

  // ==========================================
  // 3. EXCLUSÃO E DEVOLUÇÃO
  // ==========================================

  // Soft Delete do Cabeçalho
  static async deletar(id) {
    const [resultado] = await db.query(
      `UPDATE emprestimo 
       SET deletado_em = NOW(), status = 'CONCLUIDO' 
       WHERE id_emprestimo = ?`, 
      [id]
    );
    return resultado.affectedRows > 0;
  }

  // 🌟 CORREÇÃO: Mantive apenas a versão completa e correta da função de devolução
  static async registrarDevolucaoItem(idItem) {
    const conexao = await db.getConnection();
    try {
      await conexao.beginTransaction();

      const [itemInfo] = await conexao.query(
        `SELECT id_emprestimo FROM emprestimo_itens WHERE id_item = ?`,
        [idItem]
      );

      if (itemInfo.length === 0) {
        throw new Error('Item não encontrado.');
      }

      const idEmprestimo = itemInfo[0].id_emprestimo;

      // Atualizar o status do ITEM para DEVOLVIDO e registrar a data atual
      await conexao.query(
        `UPDATE emprestimo_itens 
         SET status = 'DEVOLVIDO', data_devolucao_real = CURRENT_DATE 
         WHERE id_item = ?`,
        [idItem]
      );

      // Verificar quantos itens ainda estão pendentes neste empréstimo
      const [pendentes] = await conexao.query(
        `SELECT COUNT(*) as qtd 
         FROM emprestimo_itens 
         WHERE id_emprestimo = ? AND status != 'DEVOLVIDO'`,
        [idEmprestimo]
      );

      // Se não houver mais itens pendentes (Devolução Total), encerra o empréstimo pai
      if (pendentes[0].qtd === 0) {
        await conexao.query(
          `UPDATE emprestimo SET status = 'CONCLUIDO' WHERE id_emprestimo = ?`,
          [idEmprestimo]
        );
      }

      await conexao.commit();
      return true;

    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }

  // ==========================================
  // 4. ATUALIZAR EMPRESTIMO (PUT)
  // ==========================================

  static async atualizar(idEmprestimo, idUsuario, itens) {
    const conexao = await db.getConnection();
    try {
      await conexao.beginTransaction();

      await conexao.query(
        `UPDATE emprestimo SET id_usuario = ? WHERE id_emprestimo = ?`,
        [idUsuario, idEmprestimo]
      );

      await conexao.query(
        `DELETE FROM emprestimo_itens WHERE id_emprestimo = ? AND status = 'ATIVO'`,
        [idEmprestimo]
      );

      for (const item of itens) {
        if (item.status === 'ATIVO' || !item.status || item.status === 'PENDENTE') {
          await conexao.query(
            `INSERT INTO emprestimo_itens 
             (id_emprestimo, id_publicacao, id_estoque, data_prevista_devolucao, status) 
             VALUES (?, ?, ?, ?, 'ATIVO')`,
            [
              idEmprestimo, 
              item.id_publicacao, 
              item.id_estoque || 1, 
              item.data_prevista_devolucao
            ]
          );
        }
      }

      await conexao.commit();
      return true;
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }
}

module.exports = Emprestimo;