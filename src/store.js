// Прогресс пользователя хранится отдельно от учебного контента, в IndexedDB
const empty = () => ({ name: '', viewed: {}, studied: {}, solved: {}, attempts: {}, drafts: {}, days: [], last: null });
let db, state = empty();
const open = () => new Promise((res, rej) => {
  const r = indexedDB.open('temerova-academy', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('progress');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
export async function load() {
  try {
    db = await open();
    const saved = await new Promise(res => { const r = db.transaction('progress').objectStore('progress').get('me'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); });
    state = { ...empty(), ...saved };
  } catch { /* приватный режим: работаем без сохранения */ }
  return state;
}
export function save() {
  try { db?.transaction('progress', 'readwrite').objectStore('progress').put(state, 'me'); } catch { /* нет места */ }
}
export function reset() { Object.assign(state, empty()); save(); }
export function touchDay() {
  const d = new Date().toLocaleDateString('sv');
  if (!state.days.includes(d)) { state.days.push(d); save(); }
}
export function streak() {
  const day = new Date(); let n = 0;
  if (!state.days.includes(day.toLocaleDateString('sv'))) day.setDate(day.getDate() - 1);
  while (state.days.includes(day.toLocaleDateString('sv'))) { n++; day.setDate(day.getDate() - 1); }
  return n;
}
