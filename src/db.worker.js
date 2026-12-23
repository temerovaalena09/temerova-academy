// SQL выполняется в отдельном потоке, чтобы интерфейс не зависал
import { PGlite } from '@electric-sql/pglite';
import seed from './seed.sql?raw';

const ready = PGlite.create();
let queue = Promise.resolve();

// Перед каждым запуском учебная база создаётся заново: испортить эталонные данные нельзя
async function run(sql) {
  const db = await ready;
  await db.exec('ROLLBACK').catch(() => {});
  await db.exec('DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; SET search_path TO public;');
  await db.exec(seed);
  const res = await db.exec(sql, { rowMode: 'array' });
  const last = [...res].reverse().find(r => r.fields.length);
  return last ? { cols: last.fields.map(f => f.name), rows: last.rows } : { cols: [], rows: [] };
}

onmessage = ({ data: { id, sql } }) => {
  queue = queue.then(async () => {
    try { postMessage({ id, ...(await run(sql)) }); }
    catch (e) { postMessage({ id, error: e.message }); }
  });
};
ready.then(() => postMessage({ ready: true }), e => postMessage({ fatal: e.message }));
