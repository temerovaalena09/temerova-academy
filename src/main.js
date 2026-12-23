import './style.css';
import content from './content.json';
import { runSql } from './sql.js';
import { compare } from './check.js';
import * as store from './store.js';
import { mascot, icon, cylinder } from './ui.js';
import '@fontsource-variable/manrope';

const { blocks, lessons, tasks } = content;
const app = document.querySelector('#view');
let S;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const color = id => `c${((id - 1) % 6) + 1}`;
const tasksOf = b => tasks.filter(t => t.block === b);
const lessonsOf = b => lessons.filter(l => l.block === b);
const solvedIn = b => tasksOf(b).filter(t => S.solved[t.id]).length;

function blockStatus(b) {
  const ts = tasksOf(b), done = solvedIn(b), ls = lessonsOf(b);
  const studied = ls.filter(l => S.studied[l.id]).length;
  if (ts.length && done === ts.length && studied === ls.length) return 'Навык подтверждён';
  if (ts.length && done === ts.length) return 'Задания выполнены';
  if (studied === ls.length) return ts.length ? 'Требует практики' : 'Изучено';
  return done || studied || ls.some(l => S.viewed[l.id]) ? 'Изучается' : 'Не изучено';
}
const percent = () => Math.round(100 * (Object.keys(S.studied).length + Object.keys(S.solved).length) / (lessons.length + tasks.length));
const bar = (v, max) => `<div class="bar"><i style="width:${max ? Math.round(100 * v / max) : 0}%"></i></div>`;

const SHORT = ['Основы SQL', 'SELECT', 'Фильтрация данных', 'Сортировка и ограничения', 'Функции и агрегация', 'JOIN и подзапросы'];
const ABOUT = ['База данных, таблицы и типы данных', 'Получение данных из таблиц', 'WHERE, AND, OR…', 'ORDER BY, LIMIT…', 'GROUP BY, COUNT, CASE…', 'Связи таблиц и вложенные запросы'];
const TIPS = ['Используй LIMIT, чтобы ограничить количество строк в результате запроса.', 'Перед UPDATE и DELETE проверь условие обычным SELECT.', 'Пустое значение ищут через IS NULL, а не через = NULL.', 'Текст пишут в одинарных кавычках, названия столбцов — без них.'];
const complete = b => ['Изучено', 'Навык подтверждён'].includes(blockStatus(b));
const share = b => {
  const total = lessonsOf(b).length + tasksOf(b).length;
  const done = lessonsOf(b).filter(l => S.studied[l.id]).length + solvedIn(b);
  return total ? Math.round(done / total * 100) : 0;
};
const earned = () => achievements().filter(a => a[3]).length;

function programCard(b) {
  const done = complete(b.id), v = share(b.id), started = blockStatus(b.id) !== 'Не изучено';
  const state = done ? `<span class="state ok">${icon('check')} Пройдено</span>` : started ? `<span class="state now">В процессе</span>${bar(v, 100)}` : `<span class="state">${icon('lock')} Доступен</span>`;
  return `<a class="module ${color(b.id)}" href="#program/${b.id}"><div class="mhead"><em>${b.id}</em><h3>${SHORT[b.id - 1]}</h3></div><p>${ABOUT[b.id - 1]}</p>${state}</a>`;
}

const achievements = () => [
  ['🐾', 'Первый шаг', 'Изучи один урок', Object.keys(S.studied).length >= 1],
  ['✨', 'Первый запрос', 'Реши одну задачу', Object.keys(S.solved).length >= 1],
  ['🔥', 'Десятка', 'Реши 10 задач', Object.keys(S.solved).length >= 10],
  ['🔗', 'Мастер JOIN', 'Реши все задачи блока 6', solvedIn(6) === tasksOf(6).length],
  ['📅', 'Три дня подряд', 'Занимайся 3 дня без перерыва', store.streak() >= 3],
  ['🏆', 'SQL-старт', 'Реши все задачи', Object.keys(S.solved).length === tasks.length],
];

function table({ cols, rows }) {
  if (!cols.length) return '<p class="muted">Команда выполнена.</p>';
  const cell = v => v === null ? '<i>NULL</i>' : esc(v instanceof Date ? v.toISOString().slice(0, v.getUTCHours() || v.getUTCMinutes() ? 16 : 10).replace('T', ' ') : typeof v === 'object' ? JSON.stringify(v) : v);
  return `<div class="scroll"><table><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${rows.slice(0, 100).map(r => `<tr>${r.map(v => `<td>${cell(v)}</td>`).join('')}</tr>`).join('')}</table></div><p class="muted">Строк: ${rows.length}${rows.length > 100 ? ', показаны первые 100' : ''}</p>`;
}
const highlight = sql => esc(sql).replace(/(--[^\n]*)|('[^'\n]*')|\b(SELECT|FROM|WHERE|AND|OR|NOT|AS|JOIN|LEFT|RIGHT|FULL|CROSS|INNER|ON|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|DISTINCT|IN|BETWEEN|LIKE|ILIKE|IS|NULL|CASE|WHEN|THEN|ELSE|END|UNION|ALL|ANY|EXISTS|EXCEPT|INTERSECT|DESC|ASC|OVER|PARTITION|UPDATE|SET|RETURNING|WITH)\b|\b(\d+(?:\.\d+)?)\b/g,
  (m, com, str, kw, num) => com ? `<span class="com">${com}</span>` : str ? `<span class="str">${str}</span>` : kw ? `<span class="kw">${kw}</span>` : `<span class="num">${num}</span>`);

function editor(value = '') {
  return `<textarea class="sql" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="SQL-запрос" placeholder="Напиши запрос здесь…">${esc(value)}</textarea>`;
}
const schema = `<details class="card"><summary>Таблицы учебной базы</summary><div class="scroll"><table>
<tr><td><code>departments</code></td><td>id, name, city</td></tr>
<tr><td><code>employees</code></td><td>id, name, dept_id, salary, hired, manager_id, email</td></tr>
<tr><td><code>customers</code></td><td>id, name, city</td></tr>
<tr><td><code>products</code></td><td>id, title, category, price</td></tr>
<tr><td><code>orders</code></td><td>id, customer_id, created, status, amount</td></tr>
<tr><td><code>order_items</code></td><td>order_id, product_id, qty</td></tr></table></div></details>`;

const views = {
  home() {
    const next = lessons.find(l => !S.studied[l.id]);
    const last = lessons.find(l => l.id === S.last) || next || lessons[0];
    const up = next || lessons[0], pct = percent();
    const studied = Object.keys(S.studied).length, solved = Object.keys(S.solved).length;
    app.innerHTML = `
<section class="hello">
  <div class="htext"><h1 class="wide">Temerova Academy</h1><h1 class="narrow">Привет${S.name ? ', ' + esc(S.name) : ''}!</h1>
  <p class="wide">Профессиональное обучение<br>в понятном формате ♡</p><p class="narrow">${S.last ? 'Продолжаем<br>обучение?' : 'Начинаем<br>обучение?'}</p>
  <a class="btn dark" href="#lesson/${last.id}">${icon('play')} ${S.last ? 'Продолжить обучение' : 'Начать обучение'}</a></div>
  ${mascot('laptop', 'wide')}${mascot('wave', 'narrow')}
</section>
<div class="two">
  <section class="panel stats"><h2>Ваш прогресс</h2><div class="sbody">
    <div class="ring" style="--p:${pct}"><b>${pct}%</b></div>
    <ul><li class="g">${icon('check')}<span><b>${studied} / ${lessons.length}</b>уроков</span></li>
    <li class="bl">${icon('check')}<span><b>${solved} / ${tasks.length}</b>заданий</span></li>
    <li class="y">${icon('star')}<span><b>${earned()}</b>достижений</span></li></ul>
    <div class="bars" aria-hidden="true">
  <i class="c1" style="height:40px"></i>
  <i class="c2" style="height:70px"></i>
  <i class="c3" style="height:100px"></i>
  <i class="c4" style="height:60px"></i>
  <i class="c5" style="height:90px"></i>
  <i class="c6" style="height:120px"></i>
</div>
  </div></section>
  <section class="panel next"><small>Ваш следующий урок</small><h2>Урок ${lessons.indexOf(up) + 1}. ${esc(up.title.split(':')[0])}</h2><p>${esc(up.title.split(':')[1] || SHORT[up.block - 1])}</p>
    <a class="btn dark" href="#lesson/${up.id}">Открыть урок ${icon('arrow')}</a>${cylinder}</section>
</div>
<div class="lower">
  <section><header class="shead"><h2>Учебная программа</h2><a href="#program">Все уроки ${icon('arrow')}</a></header>
  <a class="module course-card c1" href="#course">
  <div class="course-copy">
    <span class="course-label">ТВОЯ ОБРАЗОВАТЕЛЬНАЯ ПРОГРАММА</span>

    <h3>SQL</h3>

    <p>
      Освой язык запросов к базам данных.
      От первых SELECT до сложных аналитических запросов.
    </p>

    <span class="course-button">
      Перейти к курсу ${icon('arrow')}
    </span>

    <span class="course-meta">Теория · Практика · Тренажёр</span>
  </div>

  <div class="course-art" aria-hidden="true">
    <div class="db-stack">
      <i></i>
      <i></i>
      <i></i>
    </div>
    <span class="art-dot dot-one"></span>
    <span class="art-dot dot-two"></span>
    <span class="art-dot dot-three"></span>
    <span class="art-ring"></span>
  </div>
</a>
  <div class="advice">${icon('bulb')}<div><b>Полезный совет</b><p>${TIPS[new Date().getDate() % TIPS.length]}</p></div><a href="#lesson/${up.id}">К уроку ${icon('arrow')}</a></div></section>
  <aside>
  <a class="mini" href="#awards">
  <header>
    <div>
      <span class="mini-label">ТВОИ УСПЕХИ</span>
      <b>Ваши достижения</b>
    </div>
    <span class="mini-count">${earned()} / ${achievements().length}</span>
  </header>

  <div class="mini-achievements">
    ${achievements().slice(0, 3).map(([i, n, , got]) => `
      <figure class="${got ? 'unlocked' : 'locked'}">
        <i>${i}</i>
        <figcaption>${n}</figcaption>
        <small>${got ? 'Получено' : 'Впереди'}</small>
      </figure>
    `).join('')}
  </div>

  <span class="mini-all">Все достижения ${icon('arrow')}</span>
</a>
  <div class="cheer">${solved ? '<b>Отличный результат!</b><p>Продолжайте в том же духе ♡</p>' : '<b>Всё получится!</b><p>Начните с первой задачи ♡</p>'}${mascot(solved ? 'portrait' : 'wave')}</div></aside>
</div>`;
  },
  sql() {
    app.innerHTML = `<header class="title">${mascot('laptop')}<div><h1>SQL-редактор</h1><p class="muted">Пробуй любые запросы. Учебная база перед каждым запуском восстанавливается.</p></div></header>${schema}
${editor(S.drafts.sandbox ?? 'SELECT * FROM employees;')}<div class="row"><button class="btn" id="run">${icon('play')} Выполнить</button></div><div id="out" aria-live="polite"></div>`;
    const area = app.querySelector('textarea');
    area.oninput = () => { S.drafts.sandbox = area.value; store.save(); };
    app.querySelector('#run').onclick = () => execute(area.value, app.querySelector('#out'));
  },
  awards() {
    app.innerHTML = `<header class="title">${mascot('joy')}<div><h1>Достижения</h1><p class="muted">Получено ${earned()} из ${achievements().length}</p></div></header>
<div class="grid">${achievements().map(([i, name, how, got], n) => `<div class="card award ${color(n + 1)} ${got ? '' : 'locked'}"><b class="icon">${i}</b><h3>${name}</h3><span class="muted">${how}</span></div>`).join('')}</div>`;
  },
  program() {
  app.innerHTML = `
    <header class="title">
      ${mascot('wave')}
      <div>
        <h1>Учебная программа</h1>
        <p class="muted">Выбирай направление и развивай профессиональные навыки.</p>
      </div>
    </header>

    <section class="program-intro">
      <span>ТВОЯ ТРАЕКТОРИЯ РАЗВИТИЯ</span>
      <h2>Знания, которые превращаются в навыки</h2>
      <p>Изучай новые направления, закрепляй теорию на практике и постепенно переходи к более сложным профессиональным задачам.</p>
    </section>

    <a class="course-card" href="#course">
      <div class="course-copy">
        <span class="course-label">КУРС 01 · ОСНОВНОЕ НАПРАВЛЕНИЕ</span>
        <h3>SQL</h3>
        <h2>Язык запросов к базам данных</h2>
        <p>
          От первых запросов до сложной работы с данными.
          Изучай теорию, разбирай примеры и решай практические задачи.
        </p>

        <span class="program-tags">
          <i>Теория</i>
          <i>Примеры</i>
          <i>Практика</i>
          <i>Тренажёр</i>
        </span>

        <span class="course-button">Открыть курс →</span>
        <span class="course-meta">Курс доступен</span>
      </div>

      <div class="course-art" aria-hidden="true">
        <div class="art-ring"></div>
        <div class="db-stack">
          <i></i><i></i><i></i>
        </div>
        <span class="art-dot dot-one"></span>
        <span class="art-dot dot-two"></span>
        <span class="art-dot dot-three"></span>
      </div>
    </a>
  `;
},

course() {
  app.innerHTML = `
    <header class="title sql-course-hero">
  <div class="sql-course-mascot">
  <img
    class="sql-course-mascot-image"
    src="${import.meta.env.BASE_URL}mascot-success.webp"
    alt="Шнауцер: У тебя всё получится!"
  >
</div>

  <div class="sql-course-hero-copy">
    <a class="course-back" href="#program">
      <span>←</span>
      Учебная программа
    </a>

    <span class="sql-course-label">TEMEROVA ACADEMY · КУРС 01</span>

    <h1>SQL</h1>

    <p class="muted">
      От первых запросов до уверенной работы с базами данных.
      Изучай, практикуйся и развивай аналитическое мышление.
    </p>

    <div class="sql-course-tags">
      <span>Теория</span>
      <span>Примеры</span>
      <span>Практика</span>
      <span>Тренажёр</span>
    </div>
  </div>
</header>

    <div class="section-grid">
      ${blocks.map(b => `
        <a class="card ${color(b.id)} section-card" href="#section/${b.id}">
          <div class="section-card-top">
            <span class="section-number">${String(b.id).padStart(2, '0')}</span>
            ${S.viewedSections?.[b.id]
              ? '<span class="section-status">Просмотрено</span>'
              : ''}
          </div>
          <h2>${SHORT[b.id - 1]}</h2>
          <span class="section-open">Открыть раздел ${icon('arrow')}</span>
        </a>
      `).join('')}
    </div>

    <section class="sql-lab" id="sql-lab">
      <div class="sql-lab-heading">
        <span>СВОБОДНАЯ ПРАКТИКА</span>
        <h2>SQL-редактор</h2>
        <p>Пробуй собственные запросы и экспериментируй с учебными данными.</p>
      </div>
      ${schema}
      ${editor(S.drafts.sandbox ?? 'SELECT * FROM employees;')}
      <div class="row">
        <button class="btn" id="course-run">
          ${icon('play')} Выполнить запрос
        </button>
      </div>
      <div id="course-out" aria-live="polite"></div>
    </section>
  `;

  const area = app.querySelector('#sql-lab textarea');
  const out = app.querySelector('#course-out');

  area.oninput = () => {
    S.drafts.sandbox = area.value;
    store.save();
  };

  app.querySelector('#course-run').onclick = () => {
    execute(area.value, out);
  };
},


section(id) {
  const b = blocks.find(x => x.id === Number(id));

  if (!b) {
    location.hash = '#course';
    return;
  }

  S.viewedSections ||= {};
  S.viewedSections[b.id] = true;
  store.save();

  const ls = lessonsOf(b.id);
  const done = ls.filter(l => S.studied[l.id]).length;

  app.innerHTML = `
    <header class="section-hero ${color(b.id)}">
      <div class="section-hero-copy">
        <a class="section-back" href="#course">
          ← Все разделы SQL
        </a>

        <span class="section-eyebrow">
          РАЗДЕЛ ${String(b.id).padStart(2, '0')} · SQL
        </span>

        <h1>${esc(b.title)}</h1>
        <p>${esc(b.level || ABOUT[b.id - 1] || '')}</p>

        <div class="section-progress">
          <span>${done} из ${ls.length} уроков изучено</span>
          <div class="section-progress-track">
            <i style="width:${ls.length ? Math.round(done / ls.length * 100) : 0}%"></i>
          </div>
        </div>
      </div>

      <div class="section-hero-mascot">
        ${mascot('wave', 'small')}
      </div>
    </header>

    <section class="section-lessons">
      <div class="section-lessons-heading">
        <div>
          <span>ТВОЙ МАРШРУТ ОБУЧЕНИЯ</span>
          <h2>Уроки раздела</h2>
        </div>
        <span class="section-lessons-count">${ls.length} урока</span>
      </div>

      <div class="section-lesson-list">
        ${ls.map((l, i) => `
          <a class="section-lesson-card" href="#lesson/${l.id}">
            <span class="section-lesson-number">
              ${String(i + 1).padStart(2, '0')}
            </span>

            <span class="section-lesson-copy">
              <small>УРОК ${i + 1}</small>
              <b>${esc(l.title)}</b>
            </span>

            <span class="section-lesson-status ${S.studied[l.id] ? 'done' : ''}">
              ${S.studied[l.id] ? '✓ Изучено' : 'Открыть →'}
            </span>
          </a>
        `).join('')}
      </div>
    </section>

    ${tasksOf(b.id).length ? `
      <a class="section-practice-link" href="#practice/${b.id}">
        <span>
          <small>ЗАКРЕПИ ЗНАНИЯ</small>
          <b>Практика по разделу</b>
          <span>Переходи от теории к решению задач</span>
        </span>
        <span class="section-practice-arrow">→</span>
      </a>
    ` : ''}
  `;
},
  lesson(id) {
    const i = lessons.findIndex(l => l.id === id), l = lessons[i] || lessons[0];
    S.viewed[l.id] = true; S.last = l.id; store.save();
    app.innerHTML = `
<article class="lesson ${color(l.block)}">

  <header class="lesson-hero">
    <a class="lesson-back" href="#section/${l.block}">
      ← К урокам раздела
    </a>

    <span class="lesson-eyebrow">
      TEMEROVA ACADEMY · SQL
    </span>

    <h1>${esc(l.title)}</h1>
  </header>
${l.parts.map(p => p.html ?? `<div class="example"><pre>${highlight(p.sql)}</pre>${p.run ? `<button class="btn soft try" data-sql="${esc(p.sql)}">▶ Запустить и попробовать</button>` : ''}<div class="play"></div></div>`).join('')}
<div class="row"><button class="btn" id="done">${S.studied[l.id] ? '✅ Изучено' : 'Я поняла этот урок'}</button>
${lessons[i + 1] ? `<a class="btn soft" href="#lesson/${lessons[i + 1].id}">Следующий урок →</a>` : ''}
${tasksOf(l.block).length ? `<a class="btn soft" href="#practice/${l.block}">Задачи блока</a>` : ''}</div></article>`;
    app.querySelector('#done').onclick = e => { S.studied[l.id] = true; store.touchDay(); store.save(); e.target.textContent = '✅ Изучено'; };
    app.querySelectorAll('.try').forEach(btn => btn.onclick = () => {
      const box = btn.nextElementSibling;
      box.innerHTML = `${editor(btn.dataset.sql)}<button class="btn">Выполнить</button><div class="out" aria-live="polite"></div>`;
      btn.remove();
      const go = () => execute(box.querySelector('textarea').value, box.querySelector('.out'));
      box.querySelector('button').onclick = go; go();
    });
  },
  practice(blockId) {
    const b = blocks.find(x => x.id === Number(blockId));
    app.innerHTML = `<header class="title">${mascot('think')}<h1>Практика</h1></header><div class="chips">${blocks.filter(x => tasksOf(x.id).length).map(x => `<a class="chip ${color(x.id)} ${b?.id === x.id ? 'on' : ''}" href="#practice/${x.id}">${x.title} ${solvedIn(x.id)}/${tasksOf(x.id).length}</a>`).join('')}</div>
${b ? `<ul class="list card">${tasksOf(b.id).map((t, n) => `<li><a href="#task/${t.id}">Задача ${n + 1}. ${esc(t.q.replace(/`/g, ''))}</a><span>${S.solved[t.id] ? '✅' : ''}</span></li>`).join('')}</ul>` : `<div class="empty"><p>Выбери блок, и начнём тренироваться.</p></div>`}`;
  },
  task(id) {
    const t = tasks.find(x => x.id === id) || tasks[0];
    const list = tasksOf(t.block), n = list.indexOf(t), next = list[n + 1];
    const related = lessonsOf(t.block)[0];
    app.innerHTML = `<a href="#practice/${t.block}">← Все задачи блока</a>
<section class="card ${color(t.block)}"><small>Задача ${n + 1} из ${list.length}</small><h2>${esc(t.q.replace(/`/g, ''))}</h2></section>${schema}
${editor(S.drafts[t.id])}
<div class="row"><button class="btn" id="check">Проверить</button><button class="btn soft" id="run">Только выполнить</button><button class="btn soft" id="hint">Подсказка</button></div>
<div id="feedback" aria-live="polite"></div><div id="out"></div>`;
    const area = app.querySelector('textarea'), out = app.querySelector('#out'), fb = app.querySelector('#feedback');
    area.oninput = () => { S.drafts[t.id] = area.value; store.save(); };
    app.querySelector('#run').onclick = () => { fb.innerHTML = ''; execute(area.value, out); };
    let hints = 0;
    app.querySelector('#hint').onclick = () => {
      hints++;
      const words = [...new Set(t.sql.toUpperCase().replace(/'[^']*'/g, '').match(/\b(SELECT|DISTINCT|WHERE|LIKE|BETWEEN|IS NULL|ORDER BY|LIMIT|GROUP BY|HAVING|COUNT|SUM|AVG|MIN|MAX|CASE|LEFT JOIN|JOIN|NOT EXISTS|OVER|UPDATE)\b/g))];
      fb.innerHTML = `<div class="tip hint">${mascot('think')}<div>${hints === 1 ? `Пригодится: <code>${words.join('</code>, <code>')}</code>. Теория: <a href="#lesson/${related.id}">уроки блока</a>. Нажми ещё раз, чтобы увидеть решение.` : `Одно из решений:<pre>${highlight(t.sql)}</pre>Разбери его и напиши сама.`}</div></div>`;
    };
    app.querySelector('#check').onclick = async () => {
      const sql = area.value.trim();
      if (!sql) { fb.innerHTML = '<div class="tip">Сначала напиши запрос.</div>'; return; }
      fb.innerHTML = '<p class="muted">Проверяю…</p>';
      try {
        const user = await execute(sql, out);
        const expected = await runSql(t.sql);
        S.attempts[t.id] = (S.attempts[t.id] || 0) + 1; store.touchDay();
        const problem = user.error ? 'В запросе ошибка, она показана ниже. Проверь запятые, кавычки и названия.' : expected.error || compare(user, expected, t.sql);
        if (!problem) S.solved[t.id] = true;
        store.save();
        fb.innerHTML = problem
          ? `<div class="verdict bad">${mascot('support')}<div><b>Пока не то, но ты близко.</b><p>${esc(problem)}</p></div></div>`
          : `<div class="verdict good">${mascot('joy')}<div><b>Верно! Отличная работа.</b><p>${next ? `<a class="btn" href="#task/${next.id}">Следующая задача →</a>` : '<a class="btn" href="#results">Посмотреть результаты</a>'}</p></div></div>`;
      } catch (e) { fb.innerHTML = `<div class="tip">${esc(e.message)}</div>`; }
    };
  },
  results() {
    app.innerHTML = `<header class="title">${mascot('portrait')}<h1>Мои результаты</h1></header><div class="card"><div class="scroll"><table><tr><th>Блок</th><th>Задачи</th><th>Попыток</th><th>Статус</th></tr>
${blocks.map(b => `<tr><td>${b.title}</td><td>${solvedIn(b.id)}/${tasksOf(b.id).length}</td><td>${tasksOf(b.id).reduce((s, t) => s + (S.attempts[t.id] || 0), 0)}</td><td>${blockStatus(b.id)}</td></tr>`).join('')}</table></div></div>`;
  },
  settings() {
    app.innerHTML = `<h1>Настройки</h1><div class="card"><label for="name">Как тебя зовут?</label><input id="name" value="${esc(S.name)}" maxlength="30"></div>
<div class="card"><h3>Сброс прогресса</h3><p>Прогресс хранится только на этом устройстве.</p><button class="btn soft" id="reset">Сбросить прогресс</button></div>
<div class="card">${mascot('portrait', 'small')}<p><b>Temerova Academy</b>, версия 0.1<br>Learn. Analyze. Build.<br>Создатель: Темерова Алёна Алексеевна</p></div>`;
    app.querySelector('#name').oninput = e => { S.name = e.target.value.trim(); store.save(); };
    app.querySelector('#reset').onclick = () => { if (confirm('Точно стереть весь прогресс? Вернуть его будет нельзя.')) { store.reset(); location.hash = '#home'; } };
  },
};

async function execute(sql, out) {
  out.innerHTML = '<p class="muted">Выполняю… (первый запуск дольше)</p>';
  try {
    const r = await runSql(sql);
    out.innerHTML = r.error ? `<div class="error">Ошибка: ${esc(r.error)}</div>` : table(r);
    return r;
  } catch (e) { out.innerHTML = `<div class="error">${esc(e.message)}</div>`; return { error: e.message }; }
}

function route() {
  const [name, arg] = location.hash.slice(1).split('/');
  const view = views[name] ? name : 'home';
  views[view](arg);
  const tab = { lesson: 'program', task: 'practice' }[view] || view;
  document.body.classList.remove('open');
  document.querySelector('#who').textContent = S.name || 'Профиль';
  document.querySelector('#initial').textContent = (S.name || 'A')[0].toUpperCase();
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + tab));
  scrollTo(0, 0);
  if (view === 'program' && arg) document.querySelector('#b' + arg)?.scrollIntoView();
}

document.querySelectorAll('[data-icon]').forEach(e => e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon)));
document.querySelectorAll('[data-dog]').forEach(e => e.insertAdjacentHTML('afterbegin', mascot(e.dataset.dog)));
document.querySelector('#burger').onclick = () => document.body.classList.toggle('open');

store.load().then(s => { S = s; addEventListener('hashchange', route); route(); });
