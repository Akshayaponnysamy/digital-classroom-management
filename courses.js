/* ══════════════════════════════════════════════════════════════
   EduCore — courses.js
   "Design and Implement Interactive Event-Driven Features for
   Your Chosen Application" — Online E-Course Website

   Covers, per assignment brief:
     1. Course Catalog Page          (click, mouseover/mouseout)
     2. Video Lecture Player         (click, change, timeupdate)
     3. Enrollment / Registration    (submit, blur, input)
     4. Quiz / Assessment Module     (change, click, setInterval)
     5. Search & Filter Bar          (input, change, keydown)
     6. Discussion / Comments        (submit, delegated click, dblclick)
     7. Student Dashboard            (click, mouseover, change)

   Rubric checklist met:
     - addEventListener() used everywhere (no inline onclick/etc. for
       the app logic below; the few onclick handlers left in the HTML
       are only for the shared site chrome — theme toggle / back-to-top)
     - 3+ distinct event types per feature area (see comments)
     - preventDefault() used on every <form> submit
     - Event delegation used for the dynamically-added comment
       "Reply" links and dynamically-added reply/edit controls
   ══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initToast();
  initCatalogAndFilters();   // Q1 + Q5
  initVideoPlayer();         // Q2
  initEnrollmentForm();      // Q3
  initQuiz();                 // Q4
  initDiscussion();          // Q6
  initDashboard();           // Q7
});

/* ══════════════════════════════════════════════════════════════
   SHARED TOAST HELPER
═══════════════════════════════════════════════════════════════ */
function showToast(msg) {
  const toast = document.getElementById('toast');
  const text = document.getElementById('toastMsg');
  if (!toast || !text) return;
  text.textContent = msg;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2400);
}
function initToast(){ /* placeholder for future global toast wiring */ }

/* ══════════════════════════════════════════════════════════════
   QUESTION 1 + 5 — COURSE CATALOG + SEARCH & FILTER BAR
   Events used: click (enroll, wishlist star), mouseover/mouseout
   (preview overlay), input (live search), change (dropdown filters),
   keydown (Enter = explicit search)
═══════════════════════════════════════════════════════════════ */
const COURSES = [
  { id: 'c1', title: 'Python for Beginners', instructor: 'Dr. Ananya Rao', price: 1499, category: 'Programming', difficulty: 'Beginner', icon: 'fa-brands fa-python', color: 'linear-gradient(135deg,#2563eb,#0ea5e9)', desc: 'Learn core Python syntax, loops, functions, and build your first five mini-projects from scratch.' },
  { id: 'c2', title: 'UI/UX Design Foundations', instructor: 'Meera Suresh', price: 1999, category: 'Design', difficulty: 'Beginner', icon: 'fa-solid fa-pen-ruler', color: 'linear-gradient(135deg,#7c3aed,#a78bfa)', desc: 'Wireframing, prototyping, and usability heuristics — go from a blank canvas to a clickable prototype.' },
  { id: 'c3', title: 'Data Analytics with SQL', instructor: 'Karthik Iyer', price: 2299, category: 'Data', difficulty: 'Intermediate', icon: 'fa-solid fa-database', color: 'linear-gradient(135deg,#0ea5e9,#0284c7)', desc: 'Write real analytical queries, joins, and window functions against production-scale datasets.' },
  { id: 'c4', title: 'Digital Marketing Essentials', instructor: 'Priya Nair', price: 1299, category: 'Business', difficulty: 'Beginner', icon: 'fa-solid fa-bullhorn', color: 'linear-gradient(135deg,#f59e0b,#d97706)', desc: 'SEO, social strategy, and campaign analytics condensed into one practical, project-based course.' },
  { id: 'c5', title: 'Advanced React Patterns', instructor: 'Rahul Menon', price: 2799, category: 'Programming', difficulty: 'Advanced', icon: 'fa-brands fa-react', color: 'linear-gradient(135deg,#065f46,#10b981)', desc: 'Compound components, render props, and performance profiling for large-scale React applications.' },
  { id: 'c6', title: 'Machine Learning Foundations', instructor: 'Dr. Sanjay Pillai', price: 3199, category: 'Data', difficulty: 'Advanced', icon: 'fa-solid fa-brain', color: 'linear-gradient(135deg,#be123c,#fb7185)', desc: 'Supervised learning, model evaluation, and your first end-to-end ML pipeline in Python.' },
];

let cartCount = 0;
let wishCount = 0;

function initCatalogAndFilters() {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;

  grid.innerHTML = COURSES.map(courseCardHTML).join('');

  /* --- Q1: click on Enroll Now (event delegation on grid) --- */
  grid.addEventListener('click', (e) => {
    const enrollBtn = e.target.closest('.btn-enroll');
    if (enrollBtn) {
      if (enrollBtn.classList.contains('enrolled')) return;
      enrollBtn.textContent = 'Enrolled ✓';
      enrollBtn.classList.add('enrolled');
      cartCount++;
      const badge = document.getElementById('cartCount');
      badge.textContent = cartCount;
      badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
      showToast(`Enrolled in "${enrollBtn.closest('.course-card').dataset.title}"`);
      return;
    }

    /* --- Q1: click on wishlist star toggles filled/empty --- */
    const star = e.target.closest('.wishlist-btn');
    if (star) {
      const wasActive = star.classList.contains('active');
      star.classList.toggle('active');
      star.innerHTML = wasActive ? '<i class="fa-regular fa-star"></i>' : '<i class="fa-solid fa-star"></i>';
      wishCount += wasActive ? -1 : 1;
      document.getElementById('wishCount').textContent = wishCount;
    }
  });

  /* --- Q1: mouseover / mouseout shows/hides the preview overlay ---
     Uses mouseover/mouseout (which bubble) with a closest() guard
     rather than mouseenter/mouseleave, per the assignment's event list. */
  grid.addEventListener('mouseover', (e) => {
    const card = e.target.closest('.course-card');
    if (card) card.classList.add('preview-active');
  });
  grid.addEventListener('mouseout', (e) => {
    const card = e.target.closest('.course-card');
    if (!card) return;
    // ignore moves between children of the same card
    if (card.contains(e.relatedTarget)) return;
    card.classList.remove('preview-active');
  });

  wireSearchAndFilters();
}

function courseCardHTML(c) {
  return `
  <div class="course-card" data-id="${c.id}" data-title="${c.title}" data-category="${c.category}" data-difficulty="${c.difficulty}">
    <div class="course-thumb" style="background:${c.color}">
      <i class="${c.icon}"></i>
      <button class="wishlist-btn" title="Add to wishlist"><i class="fa-regular fa-star"></i></button>
      <span class="course-diff">${c.difficulty}</span>
    </div>
    <div class="course-body">
      <div class="course-cat">${c.category}</div>
      <h3>${c.title}</h3>
      <div class="course-instructor">by ${c.instructor}</div>
      <div class="course-foot">
        <span class="course-price">₹${c.price.toLocaleString('en-IN')}</span>
        <button class="btn-enroll">Enroll Now</button>
      </div>
    </div>
    <div class="course-preview">
      <h4>${c.title}</h4>
      <p>${c.desc}</p>
      <span>${c.category} · ${c.difficulty}</span>
    </div>
  </div>`;
}

function wireSearchAndFilters() {
  const searchBox = document.getElementById('courseSearch');
  const catSelect = document.getElementById('filterCategory');
  const diffSelect = document.getElementById('filterDifficulty');
  const explicitBtn = document.getElementById('explicitSearchBtn');

  function applyFilters() {
    const term = searchBox.value.trim().toLowerCase();
    const cat = catSelect.value;
    const diff = diffSelect.value;
    let visible = 0;

    document.querySelectorAll('.course-card').forEach(card => {
      const title = card.dataset.title.toLowerCase();
      const matchesTerm = term === '' || title.includes(term);
      const matchesCat = cat === '' || card.dataset.category === cat;
      const matchesDiff = diff === '' || card.dataset.difficulty === diff;
      const show = matchesTerm && matchesCat && matchesDiff;
      card.classList.toggle('hidden-card', !show);
      if (show) visible++;
    });

    document.getElementById('visibleCount').textContent = visible;
    document.getElementById('filterStatus').style.color = visible === 0 ? 'var(--red)' : '';
    if (visible === 0) {
      document.getElementById('filterStatus').innerHTML = `No courses match your search. Try clearing a filter.`;
    } else {
      document.getElementById('filterStatus').innerHTML = `Showing <b>${visible}</b> of <b>${COURSES.length}</b> courses.`;
    }
  }

  /* --- Q5: input on search box filters in real time --- */
  searchBox.addEventListener('input', applyFilters);

  /* --- Q5: change on category / difficulty dropdowns --- */
  catSelect.addEventListener('change', applyFilters);
  diffSelect.addEventListener('change', applyFilters);

  /* --- Q5: keydown (Enter) triggers an explicit search --- */
  searchBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyFilters();
      showToast(`Searched for "${searchBox.value || 'all courses'}"`);
    }
  });
  explicitBtn.addEventListener('click', () => { applyFilters(); showToast('Filters applied'); });
}

/* ══════════════════════════════════════════════════════════════
   QUESTION 2 — VIDEO LECTURE PLAYER
   Events used: click (play/pause, seek), change (volume),
   timeupdate (progress bar), loadedmetadata (duration display)
═══════════════════════════════════════════════════════════════ */
function initVideoPlayer() {
  const video = document.getElementById('lectureVideo');
  if (!video) return;

  const playBtn = document.getElementById('playPauseBtn');
  const playIcon = document.getElementById('playIcon');
  const track = document.getElementById('progressTrack');
  const fill = document.getElementById('progressFill');
  const timeLabel = document.getElementById('timeLabel');
  const volumeSlider = document.getElementById('volumeSlider');

  const fmt = (s) => {
    if (!isFinite(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  /* --- click on Play/Pause toggles playback --- */
  playBtn.addEventListener('click', () => {
    if (video.paused) { video.play(); } else { video.pause(); }
  });
  video.addEventListener('play', () => { playIcon.className = 'fa-solid fa-pause'; });
  video.addEventListener('pause', () => { playIcon.className = 'fa-solid fa-play'; });

  /* --- change on volume slider adjusts video volume --- */
  volumeSlider.addEventListener('change', () => { video.volume = parseFloat(volumeSlider.value); });
  // also update live while dragging (input), volume itself stays a "change" concept
  volumeSlider.addEventListener('input', () => { video.volume = parseFloat(volumeSlider.value); });

  /* --- timeupdate updates the progress bar as the video plays --- */
  video.addEventListener('timeupdate', () => {
    if (!video.duration) return;
    const pct = (video.currentTime / video.duration) * 100;
    fill.style.width = pct + '%';
    timeLabel.textContent = `${fmt(video.currentTime)} / ${fmt(video.duration)}`;
  });
  video.addEventListener('loadedmetadata', () => {
    timeLabel.textContent = `0:00 / ${fmt(video.duration)}`;
  });

  /* --- bonus: click on progress bar seeks --- */
  track.addEventListener('click', (e) => {
    if (!video.duration) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    video.currentTime = ratio * video.duration;
  });
}

/* ══════════════════════════════════════════════════════════════
   QUESTION 3 — COURSE ENROLLMENT / REGISTRATION FORM
   Events used: submit (preventDefault + full validation), blur
   (per-field validation), input (live confirm-password match)
═══════════════════════════════════════════════════════════════ */
function initEnrollmentForm() {
  const form = document.getElementById('enrollForm');
  if (!form) return;

  const nameEl = document.getElementById('ecName');
  const emailEl = document.getElementById('ecEmail');
  const courseEl = document.getElementById('ecCourse');
  const passEl = document.getElementById('ecPassword');
  const confirmEl = document.getElementById('ecConfirm');
  const matchHint = document.getElementById('ecMatchHint');

  const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
  const passPattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9]).{8,}$/;

  function setError(input, errId, hasError) {
    input.classList.toggle('error', hasError);
    const errEl = document.getElementById(errId);
    if (errEl) errEl.classList.toggle('show', hasError);
  }

  /* --- blur on Email validates format individually --- */
  emailEl.addEventListener('blur', () => {
    const ok = emailPattern.test(emailEl.value.trim());
    setError(emailEl, 'ecEmailErr', !ok);
    emailEl.classList.toggle('valid', ok);
  });

  /* --- blur on Password validates format individually --- */
  passEl.addEventListener('blur', () => {
    const ok = passPattern.test(passEl.value);
    setError(passEl, 'ecPasswordErr', !ok);
    passEl.classList.toggle('valid', ok);
  });

  /* --- blur on Name --- */
  nameEl.addEventListener('blur', () => {
    setError(nameEl, 'ecNameErr', nameEl.value.trim().length < 2);
  });

  /* --- input on Confirm Password checks live match against Password --- */
  confirmEl.addEventListener('input', () => {
    if (confirmEl.value === '') { matchHint.classList.remove('show'); return; }
    const matches = confirmEl.value === passEl.value;
    matchHint.textContent = matches ? 'Passwords match ✓' : 'Passwords do not match.';
    matchHint.className = 'match-hint show ' + (matches ? 'ok' : 'bad');
    confirmEl.classList.toggle('valid', matches);
    confirmEl.classList.toggle('error', !matches);
  });
  // also re-check confirm whenever the primary password changes
  passEl.addEventListener('input', () => {
    if (confirmEl.value !== '') confirmEl.dispatchEvent(new Event('input'));
  });

  /* --- submit: preventDefault, validate everything, show confirmation --- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const nameOk = nameEl.value.trim().length >= 2;
    setError(nameEl, 'ecNameErr', !nameOk); if (!nameOk) valid = false;

    const emailOk = emailPattern.test(emailEl.value.trim());
    setError(emailEl, 'ecEmailErr', !emailOk); if (!emailOk) valid = false;

    const courseOk = courseEl.value !== '';
    setError(courseEl, 'ecCourseErr', !courseOk); if (!courseOk) valid = false;

    const passOk = passPattern.test(passEl.value);
    setError(passEl, 'ecPasswordErr', !passOk); if (!passOk) valid = false;

    const confirmOk = confirmEl.value !== '' && confirmEl.value === passEl.value;
    setError(confirmEl, 'ecConfirmErr', !confirmOk); if (!confirmOk) valid = false;

    if (!valid) { showToast('Please fix the highlighted fields'); return; }

    const btn = document.getElementById('enrollBtn');
    btn.textContent = 'Confirming…';
    btn.disabled = true;
    setTimeout(() => {
      document.getElementById('enrollSuccess').classList.add('show');
      btn.textContent = 'Confirm enrollment';
      btn.disabled = false;
    }, 700);
  });

  document.getElementById('enrollResetBtn').addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('.field-error').forEach(el => el.classList.remove('show'));
    form.querySelectorAll('.error, .valid').forEach(el => { el.classList.remove('error'); el.classList.remove('valid'); });
    matchHint.classList.remove('show');
    document.getElementById('enrollSuccess').classList.remove('show');
  });
}

/* ══════════════════════════════════════════════════════════════
   QUESTION 4 — QUIZ / ASSESSMENT MODULE
   Events used: change (radio selection), click (start/submit),
   setInterval-driven timer with auto-submit
═══════════════════════════════════════════════════════════════ */
const QUIZ_QUESTIONS = [
  { q: 'Which HTML5 API is used to store data that persists after the browser closes?', options: ['sessionStorage', 'localStorage', 'cookieStorage', 'cacheStorage'], answer: 1 },
  { q: 'Which event fires repeatedly as a <video> element plays?', options: ['ended', 'timeupdate', 'seeking', 'canplay'], answer: 1 },
  { q: 'Which method stops a form from performing its default submission?', options: ['event.stopPropagation()', 'event.cancel()', 'event.preventDefault()', 'return false only'], answer: 2 },
  { q: 'Which technique lets you handle clicks on elements added to the DOM later?', options: ['Inline onclick', 'Event delegation', 'setTimeout polling', 'CSS :hover'], answer: 1 },
];

let quizTimerInterval = null;
let quizSecondsLeft = 60;
let quizSubmitted = false;
let quizStarted = false;
const quizAnswers = {};

function initQuiz() {
  const form = document.getElementById('quizForm');
  if (!form) return;

  form.innerHTML = QUIZ_QUESTIONS.map((q, qi) => `
    <div class="quiz-q" data-qindex="${qi}">
      <h4>${qi + 1}. ${q.q}</h4>
      <div class="quiz-opts">
        ${q.options.map((opt, oi) => `
          <label class="quiz-opt disabled-opt" data-oi="${oi}">
            <input type="radio" name="quizq${qi}" value="${oi}" disabled>
            <span>${opt}</span>
          </label>`).join('')}
      </div>
    </div>`).join('');

  const startBtn = document.getElementById('startQuizBtn');
  const submitBtn = document.getElementById('submitQuizBtn');
  const timerLabel = document.getElementById('quizTimeLeft');
  const timerPill = document.getElementById('quizTimer');
  const lockedMsg = document.getElementById('quizLockedMsg');
  lockedMsg.classList.add('show');

  /* --- change on radio options records the selected answer --- */
  form.addEventListener('change', (e) => {
    if (e.target.type !== 'radio') return;
    const qIndex = e.target.closest('.quiz-q').dataset.qindex;
    quizAnswers[qIndex] = parseInt(e.target.value, 10);
  });

  /* --- bonus: click "Start Quiz" begins the timer & unlocks options --- */
  startBtn.addEventListener('click', () => {
    if (quizStarted) return;
    quizStarted = true;
    lockedMsg.classList.remove('show');
    form.querySelectorAll('input[type="radio"]').forEach(r => r.disabled = false);
    form.querySelectorAll('.quiz-opt').forEach(o => o.classList.remove('disabled-opt'));
    submitBtn.disabled = false;
    startBtn.disabled = true;
    startBtn.textContent = 'Quiz in progress…';

    quizSecondsLeft = 60;
    updateTimerLabel();
    quizTimerInterval = setInterval(() => {
      quizSecondsLeft--;
      updateTimerLabel();
      if (quizSecondsLeft <= 10) timerPill.classList.add('low');
      if (quizSecondsLeft <= 0) {
        clearInterval(quizTimerInterval);
        showToast("Time's up — auto-submitting quiz");
        submitQuiz();
      }
    }, 1000);
  });

  function updateTimerLabel() {
    const m = Math.floor(quizSecondsLeft / 60);
    const s = (quizSecondsLeft % 60).toString().padStart(2, '0');
    timerLabel.textContent = `${m}:${s}`;
  }

  /* --- click "Submit Quiz": calculates score, disables further changes --- */
  submitBtn.addEventListener('click', submitQuiz);

  function submitQuiz() {
    if (quizSubmitted) return;
    quizSubmitted = true;
    clearInterval(quizTimerInterval);
    submitBtn.disabled = true;
    startBtn.disabled = true;

    let score = 0;
    QUIZ_QUESTIONS.forEach((q, qi) => {
      const opts = form.querySelectorAll(`.quiz-q[data-qindex="${qi}"] .quiz-opt`);
      opts.forEach(opt => {
        opt.classList.add('disabled-opt');
        opt.querySelector('input').disabled = true;
        const oi = parseInt(opt.dataset.oi, 10);
        if (oi === q.answer) opt.classList.add('correct-answer');
        else if (quizAnswers[qi] === oi) opt.classList.add('wrong-answer');
      });
      if (quizAnswers[qi] === q.answer) score++;
    });

    document.getElementById('qrScore').textContent = `${score}/${QUIZ_QUESTIONS.length}`;
    document.getElementById('quizResult').classList.add('show');
  }
}

/* ══════════════════════════════════════════════════════════════
   QUESTION 6 — DISCUSSION / COMMENT SECTION
   Events used: submit (new comment, preventDefault), delegated
   click ("Reply" links + dynamically-added "Post reply" buttons),
   dblclick (inline edit for the comment author)
═══════════════════════════════════════════════════════════════ */
let commentSeq = 0;

function initDiscussion() {
  const list = document.getElementById('commentList');
  const form = document.getElementById('commentForm');
  if (!list || !form) return;

  // seed with two starter comments
  appendComment(list, 'Priya S.', 'Does the "seek" behaviour on the progress bar work with keyboard navigation too?');
  appendComment(list, 'Rahul V.', 'Great walkthrough on flexbox vs grid — cleared up a doubt I had for weeks.');

  /* --- submit posts a new top-level comment --- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('commentInput');
    const text = input.value.trim();
    if (!text) return;
    appendComment(list, 'You', text, true);
    input.value = '';
    showToast('Comment posted');
  });

  /* --- event delegation: handles Reply links + Post-reply buttons +
     Edit-save, all of which may be added to the DOM after page load --- */
  list.addEventListener('click', (e) => {
    const replyLink = e.target.closest('.reply-toggle');
    if (replyLink) {
      const box = replyLink.closest('.comment-body').querySelector('.reply-box');
      box.classList.toggle('show');
      if (box.classList.contains('show')) box.querySelector('input').focus();
      return;
    }

    const replySubmit = e.target.closest('.reply-submit');
    if (replySubmit) {
      const box = replySubmit.closest('.reply-box');
      const input = box.querySelector('input');
      const text = input.value.trim();
      if (!text) return;
      const repliesWrap = box.closest('.comment-body').querySelector('.replies');
      appendComment(repliesWrap, 'You', text, true, true);
      input.value = '';
      box.classList.remove('show');
      showToast('Reply posted');
    }
  });

  /* --- dblclick on a comment's text lets the author edit it inline ---
     delegated so it also works on dynamically-added comments/replies */
  list.addEventListener('dblclick', (e) => {
    const textEl = e.target.closest('.comment-text');
    if (!textEl) return;
    if (textEl.dataset.author !== 'You') { showToast('You can only edit your own comments'); return; }
    if (textEl.classList.contains('editing')) return;

    const original = textEl.textContent;
    textEl.classList.add('editing');
    textEl.setAttribute('contenteditable', 'true');
    textEl.focus();
    placeCaretAtEnd(textEl);

    function finishEdit() {
      textEl.classList.remove('editing');
      textEl.removeAttribute('contenteditable');
      textEl.removeEventListener('blur', finishEdit);
      textEl.removeEventListener('keydown', onKey);
      if (textEl.textContent.trim() === '') textEl.textContent = original;
    }
    function onKey(ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); textEl.blur(); }
      if (ev.key === 'Escape') { textEl.textContent = original; textEl.blur(); }
    }
    textEl.addEventListener('blur', finishEdit);
    textEl.addEventListener('keydown', onKey);
  });
}

function appendComment(container, author, text, isNew, isReply) {
  commentSeq++;
  const id = 'cm' + commentSeq;
  const initials = author.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const time = isNew ? 'just now' : ['2 hours ago', '5 hours ago', '1 day ago'][commentSeq % 3];

  const wrapper = document.createElement('div');
  wrapper.className = 'comment-item';
  wrapper.id = id;
  wrapper.innerHTML = `
    <div class="comment-avatar">${initials}</div>
    <div class="comment-body">
      <div class="comment-head"><b>${author}</b><span>${time}</span></div>
      <div class="comment-text" data-author="${author}">${escapeHTML(text)}</div>
      <div class="comment-actions">
        <a class="reply-toggle">Reply</a>
        ${author === 'You' ? '<span class="edit-hint">Double-click your comment to edit</span>' : ''}
      </div>
      <div class="reply-box"><input type="text" placeholder="Write a reply..."><button class="reply-submit">Post</button></div>
      ${isReply ? '' : '<div class="replies"></div>'}
    </div>`;
  container.appendChild(wrapper);
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
function placeCaretAtEnd(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

/* ══════════════════════════════════════════════════════════════
   QUESTION 7 — STUDENT DASHBOARD / PROGRESS TRACKER
   Events used: click (expand course), mouseover (progress tooltip),
   change (mark lecture complete → recalculate progress)
═══════════════════════════════════════════════════════════════ */
const DASHBOARD_COURSES = [
  { id: 'd1', title: 'Python for Beginners', icon: 'fa-brands fa-python', color: 'linear-gradient(135deg,#2563eb,#0ea5e9)',
    lectures: [
      { name: 'Introduction & setup', done: true },
      { name: 'Variables & data types', done: true },
      { name: 'Control flow', done: false },
      { name: 'Functions & modules', done: false },
    ] },
  { id: 'd2', title: 'UI/UX Design Foundations', icon: 'fa-solid fa-pen-ruler', color: 'linear-gradient(135deg,#7c3aed,#a78bfa)',
    lectures: [
      { name: 'Design thinking basics', done: true },
      { name: 'Wireframing', done: false },
      { name: 'Prototyping in Figma', done: false },
    ] },
  { id: 'd3', title: 'Data Analytics with SQL', icon: 'fa-solid fa-database', color: 'linear-gradient(135deg,#0ea5e9,#0284c7)',
    lectures: [
      { name: 'SELECT & WHERE basics', done: true },
      { name: 'Joins deep dive', done: true },
      { name: 'Window functions', done: true },
      { name: 'Query optimisation', done: false },
    ] },
  { id: 'd4', title: 'Digital Marketing Essentials', icon: 'fa-solid fa-bullhorn', color: 'linear-gradient(135deg,#f59e0b,#d97706)',
    lectures: [
      { name: 'SEO fundamentals', done: false },
      { name: 'Social media strategy', done: false },
      { name: 'Campaign analytics', done: false },
    ] },
];

function initDashboard() {
  const grid = document.getElementById('dashGrid');
  if (!grid) return;

  grid.innerHTML = DASHBOARD_COURSES.map(dashCourseHTML).join('');

  DASHBOARD_COURSES.forEach(course => {
    const card = grid.querySelector(`[data-dash-id="${course.id}"]`);
    updateCourseProgress(card, course);
  });

  /* --- click on a course card expands its lecture list ---
     (guarded so clicking the checkbox/label itself doesn't also toggle) */
  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.dash-course');
    if (!card) return;
    if (e.target.closest('.lecture-row') || e.target.closest('.dash-progress-track')) return;
    card.classList.toggle('expanded');
  });

  /* --- mouseover a progress bar shows a tooltip with the exact % --- */
  grid.addEventListener('mouseover', (e) => {
    const track = e.target.closest('.dash-progress-track');
    if (!track) return;
    track.querySelector('.progress-tooltip').classList.add('show');
  });
  grid.addEventListener('mouseout', (e) => {
    const track = e.target.closest('.dash-progress-track');
    if (!track) return;
    if (track.contains(e.relatedTarget)) return;
    track.querySelector('.progress-tooltip').classList.remove('show');
  });

  /* --- change on "Mark as Complete" checkbox updates progress and
     recalculates overall course completion --- */
  grid.addEventListener('change', (e) => {
    if (e.target.type !== 'checkbox') return;
    const card = e.target.closest('.dash-course');
    const courseId = card.dataset.dashId;
    const course = DASHBOARD_COURSES.find(c => c.id === courseId);
    const lecIndex = parseInt(e.target.dataset.lecIndex, 10);
    course.lectures[lecIndex].done = e.target.checked;
    e.target.closest('.lecture-row').classList.toggle('done', e.target.checked);
    updateCourseProgress(card, course);
  });
}

function dashCourseHTML(course) {
  const total = course.lectures.length;
  const done = course.lectures.filter(l => l.done).length;
  const pct = Math.round((done / total) * 100);
  return `
  <div class="dash-course" data-dash-id="${course.id}">
    <div class="dash-course-top">
      <div class="dash-icon" style="background:${course.color}"><i class="${course.icon}"></i></div>
      <div><h4>${course.title}</h4><span>${done} of ${total} lectures complete</span></div>
    </div>
    <div class="dash-progress-wrap">
      <div class="dash-progress-label"><span>Course progress</span><span class="pct-label">${pct}%</span></div>
      <div class="dash-progress-track">
        <div class="dash-progress-fill" style="width:${pct}%"></div>
        <div class="progress-tooltip">${pct}% complete</div>
      </div>
    </div>
    <div class="expand-hint"><i class="fa-solid fa-chevron-down"></i> Click to view lectures</div>
    <div class="dash-lectures">
      ${course.lectures.map((l, i) => `
        <div class="lecture-row ${l.done ? 'done' : ''}">
          <input type="checkbox" id="${course.id}-lec${i}" data-lec-index="${i}" ${l.done ? 'checked' : ''}>
          <label for="${course.id}-lec${i}">${l.name}</label>
        </div>`).join('')}
    </div>
  </div>`;
}

function updateCourseProgress(card, course) {
  const total = course.lectures.length;
  const done = course.lectures.filter(l => l.done).length;
  const pct = Math.round((done / total) * 100);
  card.querySelector('.dash-progress-fill').style.width = pct + '%';
  card.querySelector('.progress-tooltip').textContent = pct + '% complete';
  card.querySelector('.pct-label').textContent = pct + '%';
  card.querySelector('.dash-course-top span').textContent = `${done} of ${total} lectures complete`;
}