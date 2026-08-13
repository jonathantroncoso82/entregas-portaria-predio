/**
 * Utilitário para exportação de dados em formato CSV.
 * Converte um array de objetos em string CSV com cabeçalho.
 */

/**
 * @param {string[]} headers - Nomes das colunas
 * @param {Object[]} rows    - Array de objetos com os dados
 * @returns {string}         - Conteúdo CSV completo
 */
function buildCsv(headers, rows) {
  const escape = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  };

  const headerLine = headers.map(escape).join(',');
  const dataLines = rows.map((row) =>
    headers.map((h) => escape(row[h])).join(',')
  );

  return [headerLine, ...dataLines].join('\r\n');
}

module.exports = { buildCsv };
