import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Gera um comprovante de empréstimo em PDF
 * @param {string|number} emprestimoId - ID do registro
 * @param {string} nomeUsuario - Nome do leitor
 * @param {Array} itens - Lista de objetos (livros) do carrinho
 */
export const gerarComprovantePDF = (emprestimoId, nomeUsuario, itens) => {
  const doc = new jsPDF();
  const dataEmissao = new Date().toLocaleDateString('pt-BR');

  // --- CABEÇALHO ---
  // Retângulo azul de fundo
  doc.setFillColor(59, 130, 246); 
  doc.rect(0, 0, 210, 35, 'F');
  
  // Texto do Cabeçalho
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("RECIBO DE EMPRÉSTIMO", 105, 18, { align: "center" });
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Sistema de Gestão de Biblioteca Municipal", 105, 26, { align: "center" });

  // --- INFORMAÇÕES DO CLIENTE ---
  doc.setTextColor(40, 40, 40);
  doc.setFontSize(11);
  doc.text(`Comprovante Nº: ${emprestimoId}`, 15, 50);
  doc.text(`Leitor: ${nomeUsuario}`, 15, 57);
  doc.text(`Data de Emissão: ${dataEmissao}`, 15, 64);

  // --- TABELA DE ITENS ---
  // Colunas da tabela
  const colunas = ["Título do Acervo", "Previsão Devolução", "Status"];
  
  // Mapeamento dos dados para as linhas
  const linhas = itens.map(item => {
    // Tratamento simples da data para evitar erros de exibição
    const dataFormatada = item.data_prevista_devolucao 
      ? new Date(item.data_prevista_devolucao).toLocaleDateString('pt-BR') 
      : 'Não definida';

    // Tradução amigável do status para o leitor
    const statusTraduzido = (item.status === 'DEVOLVIDO' || item.status === 'MARCADO_PARA_DEVOLVER') 
      ? 'DEVOLVIDO' 
      : 'PENDENTE';

    return [item.titulo, dataFormatada, statusTraduzido];
  });

  // Chamada da função autoTable passando o 'doc' como primeiro argumento
  autoTable(doc, {
    startY: 75,
    head: [colunas],
    body: linhas,
    theme: 'grid',
    headStyles: { 
      fillColor: [59, 130, 246], 
      textColor: [255, 255, 255],
      fontStyle: 'bold' 
    },
    styles: { 
      fontSize: 10, 
      cellPadding: 5 
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 40, halign: 'center' },
      2: { cellWidth: 40, halign: 'center' }
    }
  });

  // --- RODAPÉ ---
  const finalY = doc.lastAutoTable.finalY + 35;
  
  // Linha de assinatura
  doc.setDrawColor(150);
  doc.line(60, finalY, 150, finalY);
  
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text("Assinatura do Leitor / Responsável", 105, finalY + 7, { align: "center" });
  
  doc.setFontSize(8);
  doc.text("Este documento serve apenas como comprovante de movimentação de acervo.", 105, 285, { align: "center" });

  // --- DOWNLOAD ---
  doc.save(`Comprovante_Emprestimo_${emprestimoId}.pdf`);
};