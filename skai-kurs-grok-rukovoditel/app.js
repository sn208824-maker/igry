(function () {
  'use strict';

  const DATA = window.SKAI_COURSE_DATA;
  const STORAGE_KEY = 'skai_grok_director_course_v1';

  const state = loadState();
  let currentView = 'home';
  let promptCategory = 'Все';
  let promptSearch = '';

  const mainEl = document.getElementById('mainContent');
  const moduleNavEl = document.getElementById('moduleNavList');
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebarBackdrop');
  const menuToggleEl = document.getElementById('menuToggle');
  const toastEl = document.getElementById('toast');

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      completedModules: {},
      checklists: {},
      quizAnswers: {},
      cert: {
        fio: '',
        role: 'Директор / заместитель директора ОСО',
        date: '2027-01-01',
        regNo: 'SKAI-GROK-2027-001'
      }
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    updateProgressUI();
    renderModuleNav();
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg || 'Скопировано в буфер обмена';
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(label || 'Промт скопирован!'),
        () => fallbackCopy(text, label)
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    showToast(label || 'Промт скопирован!');
  }

  function closeMobileMenu() {
    sidebarEl.classList.remove('open');
    backdropEl.classList.remove('open');
  }

  menuToggleEl.addEventListener('click', () => {
    sidebarEl.classList.toggle('open');
    backdropEl.classList.toggle('open');
  });
  backdropEl.addEventListener('click', closeMobileMenu);

  function updateProgressUI() {
    const total = DATA.modules.length;
    const done = DATA.modules.filter((m) => state.completedModules[m.id]).length;
    const pct = Math.round((done / total) * 100);
    document.getElementById('progressPercent').textContent = pct + '%';
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('progressMeta').textContent = `${done} из ${total} модулей завершено`;
  }

  function renderModuleNav() {
    moduleNavEl.innerHTML = DATA.modules
      .map((m) => {
        const isDone = !!state.completedModules[m.id];
        const isActive = currentView === m.id;
        return `
          <li>
            <button class="nav-btn ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}" data-view="${m.id}" type="button">
              <span class="nav-num">${isDone ? '✓' : m.num}</span>
              <span>${esc(m.short_title)}</span>
            </button>
          </li>
        `;
      })
      .join('');
    bindNavButtons();
  }

  function setActiveStaticNav() {
    document.querySelectorAll('.sidebar .nav-btn').forEach((btn) => {
      const v = btn.getAttribute('data-view');
      btn.classList.toggle('active', v === currentView);
    });
  }

  function bindNavButtons() {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        navigate(btn.getAttribute('data-view'));
      });
    });
  }

  function navigate(view) {
    currentView = view;
    closeMobileMenu();
    renderModuleNav();
    setActiveStaticNav();
    if (view === 'home') renderHome();
    else if (view === 'prompts') renderPromptLibrary();
    else if (view === 'comparison') renderComparison();
    else if (view === 'glossary') renderGlossary();
    else if (view === 'faq') renderFaq();
    else if (view === 'certificate') renderCertificate();
    else {
      const mod = DATA.modules.find((m) => m.id === view);
      if (mod) renderModule(mod);
      else renderHome();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function placeholderBadge(type) {
    if (type === 'video') return '🎬 Видео — вставить сюда';
    if (type === 'image') return '🖼 Картинка — вставить сюда';
    if (type === 'slides') return '📊 Презентация — вставить сюда';
    return '🖥 Скриншот — вставить сюда';
  }

  function renderPlaceholdersHTML(placeholders) {
    if (!placeholders || !placeholders.length) return '';
    return placeholders
      .map(
        (ph) => `
      <div class="placeholder-box">
        <div class="placeholder-top">
          <div class="placeholder-badge">
            <span class="placeholder-id">${esc(ph.id)}</span>
            <span>${placeholderBadge(ph.type)}: ${esc(ph.title)}</span>
          </div>
          <button class="btn btn-ghost btn-sm no-print" type="button" data-copy-ph="${esc(ph.id)}">📋 Копировать промт</button>
        </div>
        <div class="placeholder-note">${esc(ph.note_ru)}</div>
        <div class="placeholder-prompt">${esc(ph.prompt_en)}</div>
      </div>
    `
      )
      .join('');
  }

  function renderHome() {
    const m = DATA.meta;
    const totalDone = DATA.modules.filter((x) => state.completedModules[x.id]).length;
    mainEl.innerHTML = `
      <section class="hero-card">
        <div class="hero-eyebrow">✦ ${esc(m.brand)} • ${esc(m.version)}</div>
        <h1>${esc(m.title)}</h1>
        <p class="hero-lead">${esc(m.subtitle)}</p>
        <div class="hero-stats">
          <div class="stat-tile"><div class="stat-val">${DATA.modules.length} модулей</div><div class="stat-lbl">Пошаговая практика ОСО РК</div></div>
          <div class="stat-tile"><div class="stat-val">${DATA.prompts.length} промтов</div><div class="stat-lbl">Готовых к копированию</div></div>
          <div class="stat-tile"><div class="stat-val">ОЗП 2027</div><div class="stat-lbl">Отдельный модуль подготовки</div></div>
          <div class="stat-tile"><div class="stat-val">${totalDone}/${DATA.modules.length}</div><div class="stat-lbl">Ваш прогресс сейчас</div></div>
        </div>
        <div class="btn-row">
          <button class="btn btn-gold" type="button" data-view="m1">▶ Начать с Модуля 1</button>
          <button class="btn btn-outline" type="button" data-view="prompts">📚 Библиотека 48 промтов</button>
          <button class="btn btn-ghost" type="button" data-view="certificate">✦ Шаблон сертификата</button>
        </div>
      </section>

      <div class="sky-callout">
        <div class="sky-avatar">Скай</div>
        <div>
          <div class="sky-label">Ваш проводник по курсу — Скай и робот «ИИ»</div>
          <div style="color:var(--text-muted); font-size:0.93rem;">
            ${esc(m.mascot.description)} На протяжении всех 9 модулей Скай подсказывает короткие управленческие приёмы, напоминает о защите персональных данных и помогает внедрить Grok в работу школы без стресса.
          </div>
        </div>
      </div>

      <section class="card">
        <div class="card-title">Для кого этот курс и какие задачи он решает</div>
        <p style="color:var(--text-muted); margin-bottom:14px; font-size:0.95rem;">
          <strong>Аудитория:</strong> ${esc(m.audience)}. Курс подходит как для самостоятельного обучения управленческой команды школы, так и в качестве практического модуля при подготовке директоров и заместителей к ОЗП и аттестации.
        </p>
        <div class="module-grid">
          ${DATA.modules
            .map((mod) => {
              const done = !!state.completedModules[mod.id];
              return `
                <article class="module-tile" data-view="${mod.id}">
                  <div class="module-tile-num">Модуль ${mod.num} • ${esc(mod.duration)} ${done ? '• ✓ Пройден' : ''}</div>
                  <div class="module-tile-title">${esc(mod.title)}</div>
                  <div class="module-tile-goal">${esc(mod.goal)}</div>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>

      <section class="card">
        <div class="card-title">Главное правило безопасности курса</div>
        <p style="color:var(--text-muted); font-size:0.94rem;">
          Никогда не загружайте в Grok (или любую другую облачную нейросеть) <strong>персональные данные учащихся, родителей и педагогов</strong>: ФИО, ИИН, телефоны, адреса, медицинские справки и личные оценки с фамилиями. В Модуле 2 вы освоите быструю технику обезличивания таблиц и текстов за 2 минуты, а все ссылки на НПА РК всегда проверяйте в первоисточнике <a href="https://adilet.zan.kz" target="_blank" rel="noopener" style="color:var(--cyan);">adilet.zan.kz</a>.
        </p>
      </section>
    `;
    bindNavButtons();
  }

  function renderModule(mod) {
    const isDone = !!state.completedModules[mod.id];
    const idx = DATA.modules.findIndex((x) => x.id === mod.id);
    const prevMod = idx > 0 ? DATA.modules[idx - 1] : null;
    const nextMod = idx < DATA.modules.length - 1 ? DATA.modules[idx + 1] : null;

    mainEl.innerHTML = `
      <section class="card module-header-card">
        <div class="module-meta-row">
          <span class="chip chip-gold">Модуль ${mod.num} из ${DATA.modules.length}</span>
          <span class="chip chip-cyan">⏱ ${esc(mod.duration)}</span>
          ${isDone ? '<span class="chip" style="background:rgba(52,211,153,0.18);color:#6ee7b7;border:1px solid rgba(52,211,153,0.4);">✓ Завершён</span>' : ''}
        </div>
        <h1 style="font-size:clamp(1.4rem,2.4vw,1.95rem); margin-bottom:8px;">${esc(mod.title)}</h1>
        <div class="goal-box"><strong>Цель модуля:</strong> ${esc(mod.goal)}</div>
      </section>

      <div class="sky-callout">
        <div class="sky-avatar">Скай</div>
        <div>
          <div class="sky-label">Совет от Скай</div>
          <div style="color:var(--text-main); font-size:0.94rem;">${esc(mod.sky_tip)}</div>
        </div>
      </div>

      <section class="card">
        <div class="card-title">1. Короткая теория</div>
        ${mod.theory
          .map(
            (t) => `
          <div class="theory-block">
            <h3>${esc(t.heading)}</h3>
            ${(t.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
            ${
              t.bullets && t.bullets.length
                ? `<ul>${t.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
                : ''
            }
          </div>
        `
          )
          .join('')}
      </section>

      ${
        mod.placeholders && mod.placeholders.length
          ? `<section class="card">
              <div class="card-title">2. Медиа-материалы модуля (плейсхолдеры с промтами)</div>
              ${renderPlaceholdersHTML(mod.placeholders)}
            </section>`
          : ''
      }

      <section class="card">
        <div class="card-title">3. Пошаговая практика: ${esc(mod.practice.title)}</div>
        <div class="practice-scenario"><strong>Школьная ситуация:</strong> ${esc(mod.practice.scenario)}</div>
        <ol class="steps-list">
          ${mod.practice.steps.map((s) => `<li><span>${esc(s)}</span></li>`).join('')}
        </ol>
      </section>

      <section class="card">
        <div class="card-title">4. Готовые промты модуля</div>
        ${mod.prompts
          .map(
            (p) => `
          <div class="prompt-card">
            <div class="prompt-head">
              <div class="prompt-title"><span class="prompt-id">[${esc(p.id)}]</span> ${esc(p.title)}</div>
              <button class="btn btn-outline btn-sm no-print" type="button" data-copy-prompt="${esc(p.id)}">📋 Копировать</button>
            </div>
            <div class="prompt-body">${esc(p.text)}</div>
          </div>
        `
          )
          .join('')}
      </section>

      <section class="card">
        <div class="card-title">5. Мини-квиз для самопроверки</div>
        <div id="quizContainer">
          ${mod.quiz
            .map((q, qi) => {
              const qKey = `${mod.id}_q${qi}`;
              const chosen = state.quizAnswers[qKey];
              const answered = chosen !== undefined;
              const isOk = answered && chosen === q.correct;
              return `
                <div class="quiz-item" data-qi="${qi}">
                  <div class="quiz-q">${qi + 1}. ${esc(q.q)}</div>
                  ${q.options
                    .map((opt, oi) => {
                      let cls = 'quiz-opt';
                      if (answered) {
                        if (oi === q.correct) cls += ' correct';
                        else if (oi === chosen) cls += ' wrong';
                      }
                      return `<button class="${cls}" type="button" data-qkey="${qKey}" data-qi="${qi}" data-oi="${oi}">${esc(opt)}</button>`;
                    })
                    .join('')}
                  <div class="quiz-feedback ${answered ? 'show ' + (isOk ? 'ok' : 'err') : ''}">
                    ${answered ? (isOk ? '✓ Верно! ' : '✗ Не совсем. ') + esc(q.explanation) : ''}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <section class="card">
        <div class="card-title">6. Домашнее задание</div>
        <p style="color:var(--text-main); font-size:0.95rem;">${esc(mod.homework)}</p>
      </section>

      <section class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
          <div class="card-title" style="margin-bottom:0;">7. Чек-лист модуля</div>
          <button class="btn btn-ghost btn-sm no-print" type="button" onclick="window.print()">🖨 Распечатать чек-лист</button>
        </div>
        <div>
          ${mod.checklist
            .map((item, ci) => {
              const cKey = `${mod.id}_c${ci}`;
              const checked = !!state.checklists[cKey];
              return `
                <label class="checklist-item ${checked ? 'checked' : ''}">
                  <input type="checkbox" data-ckey="${cKey}" ${checked ? 'checked' : ''} />
                  <span>${esc(item)}</span>
                </label>
              `;
            })
            .join('')}
        </div>
      </section>

      <div class="module-nav-footer no-print">
        <div>
          ${prevMod ? `<button class="btn btn-ghost" type="button" data-view="${prevMod.id}">← Модуль ${prevMod.num}</button>` : `<button class="btn btn-ghost" type="button" data-view="home">← На главную</button>`}
        </div>
        <div class="btn-row">
          <button id="toggleDoneBtn" class="btn ${isDone ? 'btn-outline' : 'btn-gold'}" type="button">
            ${isDone ? '✓ Модуль отмечен пройденным' : '✓ Отметить модуль пройденным'}
          </button>
          ${nextMod ? `<button class="btn btn-gold" type="button" data-view="${nextMod.id}">Модуль ${nextMod.num} →</button>` : `<button class="btn btn-gold" type="button" data-view="certificate">Перейти к сертификату ✦</button>`}
        </div>
      </div>
    `;

    // Bind copy buttons for prompts
    mainEl.querySelectorAll('[data-copy-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-copy-prompt');
        const pr = DATA.prompts.find((x) => x.id === pid);
        if (pr) copyText(pr.text, `Промт ${pid} скопирован!`);
      });
    });

    // Bind copy buttons for placeholders
    mainEl.querySelectorAll('[data-copy-ph]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const phid = btn.getAttribute('data-copy-ph');
        const ph = DATA.placeholders.find((x) => x.id === phid);
        if (ph) copyText(ph.prompt_en, `Медиа-промт ${phid} скопирован!`);
      });
    });

    // Bind quiz options
    mainEl.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qKey = btn.getAttribute('data-qkey');
        const oi = parseInt(btn.getAttribute('data-oi'), 10);
        state.quizAnswers[qKey] = oi;
        saveState();
        renderModule(mod);
      });
    });

    // Bind checklist
    mainEl.querySelectorAll('[data-ckey]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const cKey = cb.getAttribute('data-ckey');
        state.checklists[cKey] = cb.checked;
        cb.closest('.checklist-item').classList.toggle('checked', cb.checked);
        saveState();
      });
    });

    // Bind toggle done
    document.getElementById('toggleDoneBtn').addEventListener('click', () => {
      state.completedModules[mod.id] = !state.completedModules[mod.id];
      saveState();
      showToast(state.completedModules[mod.id] ? `Модуль ${mod.num} отмечен пройденным!` : 'Отметка снята');
      renderModule(mod);
    });

    bindNavButtons();
  }

  function renderPromptLibrary() {
    const categories = ['Все', ...Array.from(new Set(DATA.prompts.map((p) => p.category)))];
    const filtered = DATA.prompts.filter((p) => {
      const catOk = promptCategory === 'Все' || p.category === promptCategory;
      const q = promptSearch.trim().toLowerCase();
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.text.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });

    mainEl.innerHTML = `
      <section class="card module-header-card">
        <div class="module-meta-row">
          <span class="chip chip-gold">📚 ${DATA.prompts.length} готовых промтов</span>
          <span class="chip chip-cyan">Скопировал → Подставил вводные → Готово</span>
        </div>
        <h1 style="font-size:1.75rem; margin-bottom:8px;">Библиотека промтов руководителя школы РК</h1>
        <p style="color:var(--text-muted); font-size:0.94rem;">Все промты адаптированы под задачи директоров и заместителей общеобразовательных школ Казахстана (приказы, ВШК, педсоветы, СОР/СОЧ/МОДО/ЕНТ/PISA, письма, госуслуги, ОЗП, родители). Не забудьте заменять поля в [квадратных скобках] обезличенными данными!</p>
      </section>

      <div class="filter-bar">
        <input id="promptSearchInput" class="search-input" type="search" placeholder="Поиск по теме, слову или коду (например: ВШК, ОЗП, ЕНТ, приказ)..." value="${esc(promptSearch)}" />
      </div>

      <div class="cat-pills">
        ${categories
          .map(
            (c) => `<button class="cat-pill ${c === promptCategory ? 'active' : ''}" type="button" data-cat="${esc(c)}">${esc(c)}</button>`
          )
          .join('')}
      </div>

      <div style="margin-bottom:14px; font-size:0.84rem; color:var(--text-dim);">Найдено промтов: <strong>${filtered.length}</strong> из ${DATA.prompts.length}</div>

      ${filtered
        .map(
          (p) => `
        <div class="prompt-card">
          <div class="prompt-head">
            <div class="prompt-title">
              <span class="prompt-id">[${esc(p.id)}]</span>
              ${esc(p.title)}
              <span class="chip chip-gold" style="margin-left:8px; font-size:0.7rem; padding:2px 8px;">${esc(p.category)}</span>
            </div>
            <button class="btn btn-outline btn-sm" type="button" data-copy-prompt="${esc(p.id)}">📋 Копировать</button>
          </div>
          <div class="prompt-body">${esc(p.text)}</div>
        </div>
      `
        )
        .join('')}
    `;

    const inputEl = document.getElementById('promptSearchInput');
    inputEl.addEventListener('input', (e) => {
      promptSearch = e.target.value;
      renderPromptLibrary();
      const el = document.getElementById('promptSearchInput');
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });

    mainEl.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        promptCategory = btn.getAttribute('data-cat');
        renderPromptLibrary();
      });
    });

    mainEl.querySelectorAll('[data-copy-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-copy-prompt');
        const pr = DATA.prompts.find((x) => x.id === pid);
        if (pr) copyText(pr.text, `Промт ${pid} скопирован!`);
      });
    });
  }

  function renderComparison() {
    mainEl.innerHTML = `
      <section class="card module-header-card">
        <div class="module-meta-row"><span class="chip chip-gold">Честный взгляд SkAi</span></div>
        <h1 style="font-size:1.75rem; margin-bottom:8px;">Когда Grok, а когда другой ИИ?</h1>
        <p style="color:var(--text-muted); font-size:0.94rem;">У каждой современной нейросети есть своя сильная сторона. Грамотный директор не спорит, «какой ИИ лучше вообще», а выбирает лучший инструмент под конкретную школьную задачу.</p>
      </section>

      <section class="card" style="overflow-x:auto;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Управленческая задача</th>
              <th>Grok (xAI)</th>
              <th>Другие ИИ (Claude, ChatGPT, Gemini)</th>
            </tr>
          </thead>
          <tbody>
            ${DATA.comparison
              .map(
                (r) => `
              <tr>
                <td><strong style="color:var(--text-main);">${esc(r.criterion)}</strong></td>
                <td>${esc(r.grok)}</td>
                <td>${esc(r.others)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </section>
    `;
  }

  function renderGlossary() {
    mainEl.innerHTML = `
      <section class="card module-header-card">
        <div class="module-meta-row"><span class="chip chip-cyan">${DATA.glossary.length} терминов</span></div>
        <h1 style="font-size:1.75rem; margin-bottom:8px;">Глоссарий руководителя школы</h1>
        <p style="color:var(--text-muted); font-size:0.94rem;">Простые объяснения всех терминов Grok и ИИ-грамотности без сложного технического жаргона.</p>
      </section>

      <div class="glossary-grid">
        ${DATA.glossary
          .map(
            (g) => `
          <div class="glossary-card">
            <div class="glossary-term">${esc(g.term)}</div>
            <div class="glossary-def">${esc(g.def)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderFaq() {
    mainEl.innerHTML = `
      <section class="card module-header-card">
        <div class="module-meta-row"><span class="chip chip-gold">${DATA.faq.length} ответов</span></div>
        <h1 style="font-size:1.75rem; margin-bottom:8px;">Частые вопросы (FAQ)</h1>
        <p style="color:var(--text-muted); font-size:0.94rem;">Ответы на главные вопросы директоров и заместителей школ Казахстана о работе с Grok, тарифах, безопасности и ОЗП.</p>
      </section>

      <div>
        ${DATA.faq
          .map(
            (f, i) => `
          <div class="faq-item ${i === 0 ? 'open' : ''}">
            <button class="faq-q" type="button">
              <span>${esc(f.q)}</span>
              <span style="color:var(--gold-light);">▾</span>
            </button>
            <div class="faq-a">${esc(f.a)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    mainEl.querySelectorAll('.faq-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.closest('.faq-item').classList.toggle('open');
      });
    });
  }

  function renderCertificate() {
    const c = DATA.certificate;
    const cf = state.cert;
    mainEl.innerHTML = `
      <section class="card module-header-card no-print">
        <div class="module-meta-row"><span class="chip chip-gold">✦ Итоговый сертификат SkAi</span></div>
        <h1 style="font-size:1.75rem; margin-bottom:8px;">Шаблон сертификата о прохождении курса</h1>
        <p style="color:var(--text-muted); font-size:0.94rem;">Заполните поля ниже — сертификат обновится в реальном времени. Нажмите «Распечатать / Сохранить PDF», чтобы получить готовую копию.</p>
      </section>

      <section class="card no-print">
        <div class="cert-form">
          <div>
            <label for="certFio">ФИО слушателя</label>
            <input id="certFio" type="text" placeholder="Например: Ахметова Айгуль Сериковна" value="${esc(cf.fio)}" />
          </div>
          <div>
            <label for="certRole">Должность и организация образования</label>
            <input id="certRole" type="text" placeholder="Директор / заместитель директора ОСО" value="${esc(cf.role)}" />
          </div>
          <div>
            <label for="certDate">Дата выдачи</label>
            <input id="certDate" type="date" value="${esc(cf.date)}" />
          </div>
          <div>
            <label for="certReg">Регистрационный №</label>
            <input id="certReg" type="text" value="${esc(cf.regNo)}" />
          </div>
        </div>
        <div class="btn-row">
          <button class="btn btn-gold" type="button" onclick="window.print()">🖨 Распечатать / Сохранить в PDF</button>
        </div>
      </section>

      <section class="cert-sheet">
        <div class="cert-brand">${esc(c.brand)} • ОБРАЗОВАТЕЛЬНЫЕ РЕШЕНИЯ</div>
        <div class="cert-title">${esc(c.title)}</div>
        <div class="cert-sub">${esc(c.subtitle)}</div>
        <div style="font-size:0.9rem; color:#475569; margin-bottom:6px;">Настоящий сертификат подтверждает, что</div>
        <div id="pvFio" class="cert-name">${esc(cf.fio || '________________________________')}</div>
        <div id="pvRole" class="cert-role">${esc(cf.role || 'Должность и организация образования')}</div>
        <div style="font-size:0.9rem; color:#475569; margin-bottom:6px;">успешно освоил(а) практический курс</div>
        <div class="cert-course">${esc(c.course_name)}</div>
        <div class="cert-hours">Объём программы: ${esc(c.hours)}</div>
        <div class="cert-footer">
          <div>
            <div><strong>Дата выдачи:</strong> <span id="pvDate">${esc(cf.date)}</span></div>
            <div><strong>Рег. номер:</strong> <span id="pvReg">${esc(cf.regNo)}</span></div>
          </div>
          <div style="text-align:right;">
            <div><strong>Руководитель программы SkAi</strong> ___________________</div>
            <div style="font-size:0.78rem; color:#64748b; margin-top:4px;">Instagram: @skaibynadezhda • WhatsApp: +7 776 022 12 92</div>
          </div>
        </div>
      </section>
    `;

    ['certFio', 'certRole', 'certDate', 'certReg'].forEach((id) => {
      document.getElementById(id).addEventListener('input', () => {
        state.cert.fio = document.getElementById('certFio').value;
        state.cert.role = document.getElementById('certRole').value;
        state.cert.date = document.getElementById('certDate').value;
        state.cert.regNo = document.getElementById('certReg').value;
        document.getElementById('pvFio').textContent = state.cert.fio || '________________________________';
        document.getElementById('pvRole').textContent = state.cert.role || 'Должность и организация образования';
        document.getElementById('pvDate').textContent = state.cert.date;
        document.getElementById('pvReg').textContent = state.cert.regNo;
        saveState();
      });
    });
  }

  // Init
  updateProgressUI();
  renderModuleNav();
  bindNavButtons();
  renderHome();
})();
