(() => {
  'use strict';
  const QUESTIONS = window.QUESTIONS || [];
  const STORAGE_KEY = 'mindlab-data-mining-progress-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  let state = loadState();
  let currentView = 'home';
  let activeId = nextUnmasteredId();
  let activeFilter = 'Барлығы';
  let searchTerm = '';
  let answerOpen = false;
  let quizQuestions = [];
  let quizChoices = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizSelected = null;
  let quizFinished = false;
  let toastTimer;

  function defaultState() {
    return { mastered: [], again: [], studied: [], xp: 0, quizAttempts: 0, quizCorrect: 0, quizTotal: 0, daily: {}, lastStudyDate: null };
  }
  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return parsed && typeof parsed === 'object' ? { ...defaultState(), ...parsed } : defaultState();
    } catch (_) { return defaultState(); }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { showToast('Прогресті сақтау мүмкін болмады.'); }
    renderStats();
  }
  function todayKey() { return new Date().toISOString().slice(0, 10); }
  function markDaily() {
    const key = todayKey();
    state.daily[key] = [...new Set([...(state.daily[key] || []), activeId])];
    state.lastStudyDate = key;
  }
  function nextUnmasteredId() {
    const found = QUESTIONS.find(q => !state?.mastered?.includes(q.id));
    return found?.id || 1;
  }
  function getQuestion(id) { return QUESTIONS.find(q => q.id === id) || QUESTIONS[0]; }
  function randomize(items) { return [...items].sort(() => Math.random() - .5); }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
  }
  function pct(value, total) { return total ? Math.round(value / total * 100) : 0; }

  function renderStats() {
    const mastered = state.mastered.length;
    const review = QUESTIONS.length - mastered;
    const accuracy = state.quizTotal ? `${pct(state.quizCorrect, state.quizTotal)}%` : '—';
    const percent = pct(mastered, QUESTIONS.length);
    $('#stat-mastered').innerHTML = `${mastered}<span>/60</span>`;
    $('#stat-review').textContent = review;
    $('#stat-accuracy').textContent = accuracy;
    $('#stat-quiz-note').textContent = state.quizAttempts ? `${state.quizAttempts} раунд аяқталды` : 'әзірге тест тапсырылмады';
    $('#side-percent').textContent = `${percent}%`;
    $('#side-progress').style.width = `${percent}%`;
    $('#side-progress-note').textContent = `60 сұрақтың ${mastered}-і бекітілді`;
    $('#top-xp').textContent = `${state.xp} XP`;
    const todayCount = (state.daily[todayKey()] || []).length;
    $('#daily-count').textContent = `${Math.min(todayCount, 5)} / 5`;
    $('#daily-progress').style.width = `${Math.min(todayCount, 5) * 20}%`;
  }

  function switchView(view) {
    currentView = view;
    $$('.view').forEach(el => el.classList.toggle('active', el.id === `view-${view}`));
    $$('[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === view));
    const labels = { home: 'Басты бет', study: 'Оқу карталары', quiz: 'Өзіңді тексер', review: 'Қайталау' };
    $('#page-label').textContent = labels[view] || 'Басты бет';
    if (view === 'study') renderStudy();
    if (view === 'quiz') renderQuiz();
    if (view === 'review') renderReview();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function getVisibleQuestions() {
    return QUESTIONS.filter(q => {
      const filterMatch = activeFilter === 'Барлығы' || q.category === activeFilter;
      const searchBlob = `${q.id} ${q.title} ${q.hint} ${q.answer}`.toLocaleLowerCase('kk');
      return filterMatch && (!searchTerm || searchBlob.includes(searchTerm));
    });
  }
  function renderQuestionList() {
    const list = $('#question-list');
    const visible = getVisibleQuestions();
    $('#study-count').textContent = visible.length;
    list.innerHTML = visible.length ? visible.map(q => `
      <button class="q-list-item ${q.id === activeId ? 'active' : ''}" data-question-id="${q.id}">
        <span class="q-index">${String(q.id).padStart(2,'0')}</span>
        <span class="q-name">${escapeHTML(q.title)}</span>
        ${state.mastered.includes(q.id) ? '<span class="q-check">✓</span>' : ''}
      </button>`).join('') : '<div class="study-empty">Сұрақ табылмады.</div>';
    $$('.q-list-item', list).forEach(btn => btn.addEventListener('click', () => {
      activeId = Number(btn.dataset.questionId); answerOpen = false; renderStudy();
    }));
  }
  function renderStudy() {
    if (!QUESTIONS.length) return;
    renderQuestionList();
    const q = getQuestion(activeId);
    const panel = $('#study-panel');
    const isMastered = state.mastered.includes(q.id);
    panel.innerHTML = `
      <article class="study-card">
        <div class="study-card-head"><span class="category-tag">${escapeHTML(q.category.toUpperCase())} / ${String(q.id).padStart(2,'0')}</span><span class="source-page">PDF · ${q.page}-БЕТ</span></div>
        <div class="study-question">
          <div class="question-meta"><span>ЕМТИХАН СҰРАҒЫ</span><span class="line"></span><span>${String(q.id).padStart(2,'0')} / 60</span></div>
          <h2>${escapeHTML(q.title)}</h2>
        </div>
        <div class="memory-cue"><span>✦ ЕСТЕ САҚТАУ КІЛТІ</span><p>${escapeHTML(q.hint)}</p></div>
        <div class="recall-prompt"><strong>Өзіңді сына:</strong> жауапты ашпай тұрып, осы тақырыпты 30–60 секунд өз сөзіңмен түсіндір. Формуласы немесе кезеңдері болса, қағазға түсір.</div>
        <div class="reveal-row"><button id="reveal-answer" class="btn btn-primary reveal-btn">${answerOpen ? 'Жауапты жасыру' : 'Жауапты ашу'} <span>${answerOpen ? '⌃' : '⌄'}</span></button><span class="source-page">${isMastered ? '✓ БЕКІТІЛГЕН' : 'ЕСКЕ ТҮСІРІП КӨР'}</span></div>
        ${answerOpen ? `<div class="answer-area"><div class="answer-header"><strong>Толық жауап</strong><span>PDF-ТЕГІ МАТЕРИАЛ</span></div><div class="answer-text" tabindex="0">${escapeHTML(q.answer)}</div><div class="answer-controls"><button class="btn btn-small btn-known" id="mark-known">✓ Білдім</button><button class="btn btn-small btn-again" id="mark-again">↻ Қайталау керек</button><button class="btn btn-small btn-ghost" id="copy-question">Көшіру ↗</button></div></div>` : ''}
        <div class="study-footer"><button id="prev-question" ${q.id === 1 ? 'disabled' : ''}>← Алдыңғы</button><span>PDF · ${q.page}-БЕТ</span><button id="next-question" ${q.id === 60 ? 'disabled' : ''}>Келесі →</button></div>
      </article>`;
    $('#reveal-answer').addEventListener('click', () => { answerOpen = !answerOpen; renderStudy(); });
    $('#prev-question').addEventListener('click', () => moveQuestion(-1));
    $('#next-question').addEventListener('click', () => moveQuestion(1));
    if (answerOpen) {
      $('#mark-known').addEventListener('click', () => markQuestion(true));
      $('#mark-again').addEventListener('click', () => markQuestion(false));
      $('#copy-question').addEventListener('click', copyCurrentQuestion);
    }
  }
  function moveQuestion(direction) {
    const q = getQuestion(activeId);
    const target = Math.min(60, Math.max(1, q.id + direction));
    activeId = target; answerOpen = false; renderStudy();
  }
  function markQuestion(known) {
    state.studied = [...new Set([...state.studied, activeId])];
    if (known) {
      state.mastered = [...new Set([...state.mastered, activeId])];
      state.again = state.again.filter(id => id !== activeId);
      state.xp += 10;
      showToast('Керемет! +10 XP · Сұрақ бекітілді');
    } else {
      state.again = [...new Set([...state.again, activeId])];
      state.mastered = state.mastered.filter(id => id !== activeId);
      showToast('Қайталау тізіміне қосылды. Қайта орал!');
    }
    markDaily(); saveState(); answerOpen = false;
    const pool = getVisibleQuestions();
    const next = pool.find(q => q.id > activeId && !state.mastered.includes(q.id)) || pool.find(q => !state.mastered.includes(q.id));
    if (known && next) activeId = next.id;
    renderStudy();
  }
  async function copyCurrentQuestion() {
    const q = getQuestion(activeId);
    const txt = `${q.id}. ${q.title}\n\n${q.answer}`;
    try { await navigator.clipboard.writeText(txt); showToast('Сұрақ пен жауап көшірілді.'); }
    catch (_) { showToast('Көшіру бұл браузерде қолжетімсіз.'); }
  }

  function startQuiz() {
    quizQuestions = randomize(QUESTIONS).slice(0, 10);
    quizChoices = [];
    quizIndex = 0; quizScore = 0; quizSelected = null; quizFinished = false;
    renderQuiz();
  }
  function renderQuiz() {
    const panel = $('#quiz-panel');
    if (!quizQuestions.length || quizFinished) {
      if (quizFinished) { renderQuizResult(); return; }
      panel.innerHTML = `<div class="quiz-start"><div class="start-mark">✳</div><div class="eyebrow muted" style="justify-content:center">10 QUESTIONS · ONE ROUND</div><h2>Біліміңді сынауға дайынсың ба?</h2><p>Саған 10 түрлі тірек ой көрсетіледі. Әрқайсысына сәйкес емтихан сұрағын таңда. Бұл режим терминдер мен тақырыптарды жылдам тануға көмектеседі.</p><button class="btn btn-primary" id="start-quiz">Раундты бастау ↗</button></div>`;
      $('#start-quiz').addEventListener('click', startQuiz);
      return;
    }
    const q = quizQuestions[quizIndex];
    if (!quizChoices.length) {
      const other = randomize(QUESTIONS.filter(item => item.id !== q.id)).slice(0, 3);
      quizChoices = randomize([q, ...other]);
    }
    const choices = quizChoices;
    const progress = Array.from({length:10}, (_,i) => `<i class="${i < quizIndex ? 'done' : ''}"></i>`).join('');
    panel.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-top"><span>СҰРАҚ ${String(quizIndex+1).padStart(2,'0')} / 10</span><div class="quiz-progress">${progress}</div><span>ҰПАЙ: ${quizScore}</span></div>
        <div class="quiz-prompt-label">ТІРЕК ОЙДЫ ТАНЫ</div>
        <h2 class="quiz-hint">${escapeHTML(q.hint)}</h2>
        <div class="quiz-options">${choices.map((choice,i) => {
          let className = 'quiz-option';
          if (quizSelected !== null && choice.id === q.id) className += ' correct';
          else if (quizSelected === choice.id) className += ' wrong';
          return `<button class="${className}" data-choice="${choice.id}" ${quizSelected !== null ? 'disabled' : ''}><span class="option-letter">${String.fromCharCode(65+i)}</span><span>${escapeHTML(choice.title)}</span></button>`;
        }).join('')}</div>
        ${quizSelected !== null ? `<div class="quiz-feedback ${quizSelected === q.id ? 'good' : 'bad'}">${quizSelected === q.id ? 'Дұрыс! Осы байланысты есте сақта.' : `Дұрыс жауап: «${escapeHTML(q.title)}». Тірек ойды осы тақырыппен байланыстырып көр.`}</div>` : ''}
        <div class="quiz-controls"><small>${quizSelected === null ? 'БІР ДҰРЫС ЖАУАП' : 'ЖАУАП ҚАБЫЛДАНДЫ'}</small>${quizSelected === null ? '<span></span>' : `<button class="btn btn-primary btn-small" id="quiz-next">${quizIndex === 9 ? 'Нәтижені көру' : 'Келесі сұрақ'} →</button>`}</div>
      </div>`;
    $$('.quiz-option', panel).forEach(btn => btn.addEventListener('click', () => selectQuizAnswer(Number(btn.dataset.choice), q)));
    if (quizSelected !== null) $('#quiz-next').addEventListener('click', nextQuizQuestion);
  }
  function selectQuizAnswer(choiceId, q) {
    if (quizSelected !== null) return;
    quizSelected = choiceId;
    state.quizTotal += 1;
    if (choiceId === q.id) { quizScore += 1; state.quizCorrect += 1; state.xp += 5; }
    saveState(); renderQuiz();
  }
  function nextQuizQuestion() {
    quizIndex += 1; quizSelected = null; quizChoices = [];
    if (quizIndex >= quizQuestions.length) {
      quizFinished = true; state.quizAttempts += 1; saveState();
      $('#quiz-panel').innerHTML = '';
      renderQuizResult();
    } else renderQuiz();
  }
  function renderQuizResult() {
    const panel = $('#quiz-panel');
    const message = quizScore >= 8 ? 'Өте жақсы! Негізгі тақырыптарды сенімді танып тұрсың.' : quizScore >= 5 ? 'Жақсы бастама. Қате кеткен сұрақтарға қайта орал.' : 'Бұл — бастапқы нүкте. Карточкаларды қарап, тағы бір раунд жаса.';
    panel.innerHTML = `<div class="quiz-result"><div class="result-mark">✦</div><div class="eyebrow muted" style="justify-content:center">RAУND COMPLETE</div><h2>Раунд аяқталды</h2><div class="result-score">${quizScore}<span style="font-size:17px;color:#71809b"> / 10</span></div><p>${message}</p><button class="btn btn-primary" id="retry-quiz">Қайта тапсыру ↗</button><button class="btn btn-ghost btn-small" id="go-study" style="margin-left:7px">Карточкаларға өту</button></div>`;
    $('#retry-quiz').addEventListener('click', startQuiz);
    $('#go-study').addEventListener('click', () => switchView('study'));
  }

  function renderReview() {
    const ids = QUESTIONS.filter(q => !state.mastered.includes(q.id) || state.again.includes(q.id));
    $('#review-total').textContent = ids.length;
    $('#review-subtitle').textContent = `${state.again.length} қайта белгіленген · ${state.mastered.length} бекітілген`;
    const grid = $('#review-grid');
    if (!ids.length) {
      grid.innerHTML = '<div class="empty-review"><strong>✦ Барлығы бекітілді!</strong><p>60 сұрақтың бәрін меңгердің. Білімді ұмытпау үшін тестті ара-тұра қайталап тұр.</p></div>';
      return;
    }
    grid.innerHTML = ids.map(q => `<article class="review-card"><div class="review-card-top"><span>${String(q.id).padStart(2,'0')} / ${q.category.toUpperCase()}</span><span>${state.again.includes(q.id) ? '↻ ҚАЙТАЛАУ' : '○ ӘЛІ БЕКІТПЕДІ'}</span></div><h3>${escapeHTML(q.title)}</h3><div class="review-card-bottom"><span>PDF · ${q.page}-БЕТ</span><button data-review-id="${q.id}">Оқу ↗</button></div></article>`).join('');
    $$('[data-review-id]', grid).forEach(btn => btn.addEventListener('click', () => {
      activeId = Number(btn.dataset.reviewId); answerOpen = false; switchView('study');
    }));
    $('#start-review').disabled = false;
  }

  function setFilter(filter) {
    activeFilter = filter;
    $$('.filter-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.filter === filter));
    const visible = getVisibleQuestions();
    if (visible.length && !visible.some(q => q.id === activeId)) activeId = visible[0].id;
    answerOpen = false; renderStudy();
  }

  // Navigation and interactions
  $$('[data-view]').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));
  $$('[data-category]').forEach(btn => btn.addEventListener('click', () => {
    activeFilter = btn.dataset.category;
    const first = QUESTIONS.find(q => q.category === activeFilter);
    activeId = first?.id || 1;
    switchView('study'); setFilter(activeFilter);
  }));
  $$('.filter-btn').forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));
  $('#hero-continue').addEventListener('click', () => { activeId = nextUnmasteredId(); switchView('study'); });
  $('#hero-quiz').addEventListener('click', () => { switchView('quiz'); startQuiz(); });
  $('#search-input').addEventListener('input', event => { searchTerm = event.target.value.trim().toLocaleLowerCase('kk'); renderStudy(); });
  $('#start-review').addEventListener('click', () => {
    const first = QUESTIONS.find(q => !state.mastered.includes(q.id) || state.again.includes(q.id));
    if (first) { activeId = first.id; switchView('study'); }
  });
  $('#reset-progress').addEventListener('click', () => {
    if (!confirm('Барлық оқу прогресін тазалаймыз ба? Бұл әрекетті қайтару мүмкін емес.')) return;
    state = defaultState(); saveState(); activeId = 1; answerOpen = false; showToast('Прогресс тазартылды. Жаңа бастау!');
    if (currentView === 'study') renderStudy(); else if (currentView === 'review') renderReview();
  });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault(); switchView('study'); $('#search-input').focus();
    }
    if (event.key === 'Escape' && document.activeElement === $('#search-input')) $('#search-input').blur();
  });

  // Initial render
  renderStats();
  renderStudy();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();
