/* =========================================================
   EDUCORE — script.js
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initThemeSwitcher();
  initMobileNav();
  initActiveNavHighlight();
  initLiveClock();
  initCounters();
  initSlider();
  initNotifications();
  initScrollTop();
  initEnrollmentForm();
  initLoginForm();
  initTypingEffect();
});

/* ---------- THEME SWITCHER (#10) ---------- */
function initThemeSwitcher(){
  const root = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');
  let saved = 'light';
  try { saved = localStorage.getItem('ec-theme') || 'light'; } catch(e) {}
  root.setAttribute('data-theme', saved);
  updateToggleIcon(toggle, saved);

  if (!toggle) return;
  toggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    updateToggleIcon(toggle, next);
    try { localStorage.setItem('ec-theme', next); } catch(e) {}
  });
}
function updateToggleIcon(toggle, mode){
  if (!toggle) return;
  toggle.innerHTML = mode === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}

/* ---------- MOBILE NAV ---------- */
function initMobileNav(){
  const btn = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (!btn || !links) return;
  btn.addEventListener('click', () => links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
}

/* ---------- ACTIVE NAV HIGHLIGHT ---------- */
function initActiveNavHighlight(){
  const page = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) a.classList.add('active');
  });
}

/* ---------- LIVE DATE & TIME (#9) ---------- */
function initLiveClock(){
  const el = document.getElementById('liveClock');
  if (!el) return;
  const tick = () => {
    const now = new Date();
    const dateStr = now.toLocaleDateString(undefined, { weekday:'long', year:'numeric', month:'long', day:'numeric' });
    const timeStr = now.toLocaleTimeString(undefined, { hour:'2-digit', minute:'2-digit', second:'2-digit' });
    el.textContent = `${dateStr}  •  ${timeStr}`;
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- ANIMATED COUNTERS (#5) ---------- */
function initCounters(){
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = prefix + (Number.isInteger(target) ? Math.floor(value).toLocaleString() : value.toFixed(1)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(c => observer.observe(c));
}

/* ---------- IMAGE / BANNER SLIDER (#8) ---------- */
function initSlider(){
  const slider = document.querySelector('.slider');
  if (!slider) return;
  const slides = slider.querySelectorAll('.slide');
  const dotsWrap = slider.querySelector('.slider-dots');
  let index = 0;
  let timer;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = dotsWrap.querySelectorAll('button');

  function goTo(i){
    slides[index].classList.remove('active');
    dots[index].classList.remove('active');
    index = (i + slides.length) % slides.length;
    slides[index].classList.add('active');
    dots[index].classList.add('active');
  }
  function next(){ goTo(index + 1); }
  function prev(){ goTo(index - 1); }
  function play(){ timer = setInterval(next, 4200); }
  function pause(){ clearInterval(timer); }

  slider.querySelector('.slider-arrow.next')?.addEventListener('click', () => { next(); pause(); play(); });
  slider.querySelector('.slider-arrow.prev')?.addEventListener('click', () => { prev(); pause(); play(); });
  slider.addEventListener('mouseenter', pause);
  slider.addEventListener('mouseleave', play);

  play();
}

/* ---------- NOTIFICATION PANEL (#11) ---------- */
function initNotifications(){
  const toggle = document.querySelector('.notif-toggle');
  const panel = document.querySelector('.notif-panel');
  if (!toggle || !panel) return;
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target) && !toggle.contains(e.target)) panel.classList.remove('open');
  });
}

/* ---------- SCROLL-TO-TOP (#16) ---------- */
function initScrollTop(){
  const btn = document.querySelector('.scroll-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 420);
  });
  btn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
}

/* ---------- ENROLLMENT FORM VALIDATION (#12, #13) ---------- */
function initEnrollmentForm(){
  const form = document.getElementById('enrollmentForm');
  if (!form) return;

  const showError = (fieldId, msg) => {
    const field = document.getElementById(fieldId).closest('.field');
    field.classList.toggle('error', !!msg);
    field.querySelector('.err-msg').textContent = msg || '';
  };

  const validators = {
    name: v => v.trim().length >= 3 ? '' : 'Enter the student\'s full name (min 3 characters).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.',
    phone: v => /^[0-9+\-\s]{7,15}$/.test(v) ? '' : 'Enter a valid phone number.',
    date: v => v ? (new Date(v) >= new Date(new Date().toDateString()) ? '' : 'Choose a present or future date.') : 'Select a start date.',
    time: v => v ? '' : 'Select a class time.',
    students: v => (v >= 1 && v <= 30) ? '' : 'Number of students must be between 1 and 30.'
  };

  form.addEventListener('input', (e) => {
    if (validators[e.target.name]) {
      showError(e.target.id, validators[e.target.name](e.target.value));
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    Object.entries(validators).forEach(([name, fn]) => {
      const el = form.elements[name];
      const msg = fn(el.value);
      showError(el.id, msg);
      if (msg) valid = false;
    });
    const batch = form.querySelector('input[name="batch"]:checked');
    if (!batch) valid = false;

    if (valid) {
      form.style.display = 'none';
      const success = document.querySelector('.success-ticket');
      success.style.display = 'block';
      const codeEl = success.querySelector('.ticket-code');
      if (codeEl) codeEl.textContent = 'EC-' + Math.floor(100000 + Math.random() * 900000);
    }
  });

  form.addEventListener('reset', () => {
    form.querySelectorAll('.field').forEach(f => f.classList.remove('error'));
    form.querySelectorAll('.err-msg').forEach(m => m.textContent = '');
  });
}

/* ---------- LOGIN FORM VALIDATION ---------- */
function initLoginForm(){
  const form = document.getElementById('loginForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const email = form.elements['email'];
    const pass = form.elements['password'];

    const emailField = email.closest('.field');
    const passField = pass.closest('.field');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      emailField.classList.add('error');
      emailField.querySelector('.err-msg').textContent = 'Enter a valid email address.';
      valid = false;
    } else {
      emailField.classList.remove('error');
      emailField.querySelector('.err-msg').textContent = '';
    }

    if (pass.value.length < 6) {
      passField.classList.add('error');
      passField.querySelector('.err-msg').textContent = 'Password must be at least 6 characters.';
      valid = false;
    } else {
      passField.classList.remove('error');
      passField.querySelector('.err-msg').textContent = '';
    }

    if (valid) {
      window.location.href = 'index.html';
    }
  });
}

/* ---------- TYPING EFFECT ---------- */
function initTypingEffect(){
  const el = document.querySelector('.typing');
  if (!el) return;
  const phrases = ['live classes, every weekday.', 'small batches, real feedback.', 'seats fill by Friday.'];
  let p = 0, i = 0, deleting = false;

  const tick = () => {
    const phrase = phrases[p];
    el.textContent = deleting ? phrase.slice(0, i--) : phrase.slice(0, i++);
    if (!deleting && i === phrase.length + 1) { deleting = true; setTimeout(tick, 1400); return; }
    if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; }
    setTimeout(tick, deleting ? 45 : 85);
  };
  tick();
}

/* ---------- LOGOUT ---------- */
function handleLogout(e){
  e.preventDefault();
  window.location.href = 'first.html';
}