// Converte "YYYY-MM" em um intervalo [start, end) de datas.
// Permite filtrar com  date >= start AND date < end, que usa o índice (user_uid, date),
// diferente de to_char(date,'YYYY-MM') = '...', que obriga o banco a ler todas as linhas.
function monthRange(month) {
  const [y, m] = month.split('-').map(Number);
  const pad = (n, size = 2) => String(n).padStart(size, '0');
  const nextY = m === 12 ? y + 1 : y;
  const nextM = m === 12 ? 1 : m + 1;
  return {
    start: `${pad(y, 4)}-${pad(m)}-01`,
    end: `${pad(nextY, 4)}-${pad(nextM)}-01`,
  };
}

module.exports = { monthRange };
