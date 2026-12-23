let worker, booted, seq = 0;
const waiting = new Map();

function boot() {
  worker = new Worker(new URL('./db.worker.js', import.meta.url), { type: 'module' });
  booted = new Promise((resolve, reject) => {
    worker.onmessage = ({ data }) => {
      if (data.ready) return resolve();
      if (data.fatal) return reject(new Error(data.fatal));
      waiting.get(data.id)?.(data);
      waiting.delete(data.id);
    };
    worker.onerror = () => reject(new Error('Не удалось запустить базу. Обнови страницу.'));
  });
  booted.catch(() => { worker = null; });
}

export async function runSql(sql, limitMs = 8000) {
  if (!worker) boot();
  await booted;
  return new Promise(resolve => {
    const id = ++seq;
    const timer = setTimeout(() => {
      worker.terminate(); worker = null; waiting.clear();
      resolve({ error: 'Запрос выполнялся слишком долго и был остановлен.' });
    }, limitMs);
    waiting.set(id, data => { clearTimeout(timer); resolve(data); });
    worker.postMessage({ id, sql });
  });
}
