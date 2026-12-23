// Сравниваем не текст запроса, а результат
const norm = v => {
  if (v === null) return 'NULL';
  if (v instanceof Date) return v.toISOString().slice(0, 19);
  if (typeof v === 'bigint' || typeof v === 'number' || (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v))) return String(Math.round(Number(v) * 1e4) / 1e4);
  return typeof v === 'object' ? JSON.stringify(v) : String(v);
};
const topLevel = sql => { let s = sql, p; do { p = s; s = s.replace(/\([^()]*\)/g, ''); } while (s !== p); return s; };

export function compare(user, expected, expectedSql) {
  if (user.cols.length !== expected.cols.length) return `Столбцов должно быть ${expected.cols.length}, а у тебя ${user.cols.length}.`;
  if (user.rows.length !== expected.rows.length) return `Строк должно быть ${expected.rows.length}, а у тебя ${user.rows.length}. Проверь условия отбора.`;
  const ordered = /order\s+by/i.test(topLevel(expectedSql));
  const key = rows => rows.map(r => JSON.stringify(r.map(norm)));
  const a = key(user.rows), b = key(expected.rows);
  if (!ordered) { a.sort(); b.sort(); }
  if (a.some((row, i) => row !== b[i])) return ordered
    ? 'Значения или порядок строк не совпали. Проверь ORDER BY и порядок столбцов.'
    : 'Значения не совпали. Проверь, какие столбцы ты выбрала и в каком порядке.';
  return null;
}
