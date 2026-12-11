const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- external links open in a new tab ---- */
document.querySelectorAll('a[href^="http"]').forEach((a) => {
  if (!a.hasAttribute('target')) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
});

/* ---- theme toggle ---- */
const themeToggle = document.querySelector('#themeToggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const THEME_KEY = 'mb-theme';
const DARK_THEME_COLOR = '#17110d';
const LIGHT_THEME_COLOR = '#f4f0e9';

function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    themeToggle?.setAttribute('aria-pressed', 'true');
    if (themeMeta) themeMeta.setAttribute('content', LIGHT_THEME_COLOR);
  } else {
    document.documentElement.removeAttribute('data-theme');
    themeToggle?.setAttribute('aria-pressed', 'false');
    if (themeMeta) themeMeta.setAttribute('content', DARK_THEME_COLOR);
  }
}

const storedTheme = localStorage.getItem(THEME_KEY);
applyTheme(storedTheme === 'light' ? 'light' : 'dark');

themeToggle?.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  applyTheme(next);
  localStorage.setItem(THEME_KEY, next);
});

/* ---- terminal-style role cycle ---- */
const roleEl = document.querySelector('#roleCycle');
if (roleEl) {
  const roles = ['Software Engineer', 'AI / ML Engineer', 'Open-source Contributor'];
  if (reduceMotion) {
    roleEl.textContent = roles[0];
  } else {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = false;

    function tickRole() {
      const current = roles[roleIndex];
      charIndex += deleting ? -1 : 1;
      roleEl.textContent = current.slice(0, charIndex);

      let delay = deleting ? 35 : 65;
      if (!deleting && charIndex === current.length) { delay = 1800; deleting = true; }
      else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 300; }

      setTimeout(tickRole, delay);
    }
    roleEl.textContent = roles[0];
    setTimeout(tickRole, 1800);
  }
}

/* ---- split hero heading into animated letters ---- */
document.querySelectorAll('h1#name .line > span').forEach((wordSpan) => {
  const text = wordSpan.textContent;
  wordSpan.textContent = '';
  wordSpan.setAttribute('aria-label', text);
  [...text].forEach((ch, i) => {
    const charSpan = document.createElement('span');
    charSpan.textContent = ch === ' ' ? ' ' : ch;
    charSpan.style.setProperty('--i', String(i));
    charSpan.setAttribute('aria-hidden', 'true');
    wordSpan.appendChild(charSpan);
  });
});

/* ---- portrait tilt on mouse move ---- */
if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  const portraitFrame = document.querySelector('.portrait-frame');
  if (portraitFrame) {
    portraitFrame.addEventListener('pointermove', (e) => {
      const r = portraitFrame.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      portraitFrame.style.setProperty('--rx', `${px * 10}deg`);
      portraitFrame.style.setProperty('--ry', `${py * -10}deg`);
    });
    portraitFrame.addEventListener('pointerleave', () => {
      portraitFrame.style.setProperty('--rx', '0deg');
      portraitFrame.style.setProperty('--ry', '0deg');
    });
  }
}

/* ---- scroll cue fades once the visitor starts scrolling ---- */
const scrollCue = document.querySelector('#scrollCue');
if (scrollCue) {
  window.addEventListener('scroll', () => {
    scrollCue.classList.toggle('is-hidden', window.scrollY > 80);
  }, { passive: true, once: false });
}

/* ---- button ripple on click ---- */
document.querySelectorAll('.btn').forEach((btn) => {
  btn.addEventListener('pointerdown', (e) => {
    if (reduceMotion) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 1.3;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - r.left}px`;
    ripple.style.top = `${e.clientY - r.top}px`;
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
});

/* ---- scroll reveal ---- */
const revealTargets = document.querySelectorAll('.reveal, h1#name');
if (reduceMotion) {
  revealTargets.forEach((el) => el.classList.add('is-in'));
} else {
  const revealIO = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        revealIO.unobserve(entry.target);
      }
    }
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach((el) => revealIO.observe(el));
}

/* ---- nav: hide on scroll down, active section highlight ---- */
const nav = document.querySelector('#siteNav');
const navLinks = [...document.querySelectorAll('.nav-links a, .nav-mobile a')];
const scrollProgress = document.querySelector('#scrollProgress');
const toTop = document.querySelector('#toTop');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y > lastScrollY && y > 160) {
    nav.classList.add('is-hidden');
  } else {
    nav.classList.remove('is-hidden');
  }
  lastScrollY = y;

  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = docHeight > 0 ? Math.min(1, y / docHeight) : 0;
  if (scrollProgress) scrollProgress.style.transform = `scaleX(${ratio})`;
  if (toTop) toTop.classList.toggle('is-visible', y > 700);
}, { passive: true });

const sections = navLinks
  .map((a) => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);

if (sections.length) {
  const sectionIO = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const id = `#${entry.target.id}`;
      navLinks.forEach((a) => {
        if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => sectionIO.observe(s));
}

/* ---- mobile nav toggle ---- */
const navToggle = document.querySelector('#navToggle');
const navMobile = document.querySelector('#navMobile');
navToggle.addEventListener('click', () => {
  const open = navMobile.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(open));
});
navMobile.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
  navMobile.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
}));

/* ---- hero line-reveal on load ---- */
window.requestAnimationFrame(() => {
  document.querySelector('h1#name')?.classList.add('is-in');
});

/* ---- work: list + pane switching ---- */
const workButtons = [...document.querySelectorAll('.work-list button')];
const panes = [...document.querySelectorAll('.pane')];
const workStatus = document.querySelector('#work-status');
const workIndicator = document.querySelector('#workIndicator');

function positionIndicator(button) {
  if (!workIndicator || !button) return;
  workIndicator.style.transform = `translateY(${button.offsetTop}px)`;
  workIndicator.style.height = `${button.offsetHeight}px`;
}

function activateProject(id) {
  workButtons.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.project === id)));
  const activeButton = workButtons.find((b) => b.dataset.project === id);
  positionIndicator(activeButton);
  panes.forEach((p) => {
    if (p.dataset.pane === id) {
      p.setAttribute('data-active', '');
      if (!reduceMotion) {
        p.classList.remove('pane-enter');
        void p.offsetWidth;
        p.classList.add('pane-enter');
      }
    } else {
      p.removeAttribute('data-active');
    }
  });
  const label = activeButton?.textContent ?? '';
  if (workStatus) workStatus.textContent = `Showing ${label.trim()}`;
  animatePaneFigures(id);
}

workButtons.forEach((b) => b.addEventListener('click', () => activateProject(b.dataset.project)));

document.querySelectorAll('[data-open-role]').forEach((link) => {
  link.addEventListener('click', () => {
    const role = link.dataset.openRole;
    const match = workButtons.find((b) => b.dataset.roles.split(' ').includes(role));
    if (match) activateProject(match.dataset.project);
  });
});

/* ---- animated count-up for stat numbers ---- */
function animateCount(el) {
  if (reduceMotion || el.dataset.counted === 'done') return;
  const text = el.textContent.trim();
  const match = text.match(/^(\D*)([\d,]+)(.*)$/);
  if (!match) return;
  const [, prefix, numStr, suffix] = match;
  const target = parseInt(numStr.replace(/,/g, ''), 10);
  if (Number.isNaN(target)) return;
  const useComma = numStr.includes(',');
  const duration = 900;
  const start = performance.now();
  el.dataset.counted = 'done';

  function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const value = Math.round(target * eased);
    el.textContent = `${prefix}${useComma ? value.toLocaleString('en-US') : value}${suffix}`;
    if (p < 1) requestAnimationFrame(frame);
    else el.textContent = text;
  }
  requestAnimationFrame(frame);
}

document.querySelectorAll('.proof dt, .result-row dd').forEach((dt) => {
  const parent = dt.closest('.reveal');
  if (!parent) return;
  const statIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(dt);
        statIO.disconnect();
      }
    });
  }, { threshold: 0.4 });
  statIO.observe(parent);
});

function animatePaneFigures(id) {
  const pane = panes.find((p) => p.dataset.pane === id);
  pane?.querySelectorAll('.figures dt').forEach((dt) => {
    dt.dataset.counted = '';
    animateCount(dt);
  });
}
animatePaneFigures('sentinel');
positionIndicator(workButtons.find((b) => b.dataset.project === 'sentinel'));
window.addEventListener('resize', () => {
  const current = workButtons.find((b) => b.getAttribute('aria-selected') === 'true');
  positionIndicator(current);
}, { passive: true });

/* ---- magnetic hover for primary buttons ---- */
if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const relX = e.clientX - (r.left + r.width / 2);
      const relY = e.clientY - (r.top + r.height / 2);
      btn.style.transform = `translate(${relX * 0.18}px, ${relY * 0.3}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
}

/* ---- timeline rail fill on view ---- */
const timeline = document.querySelector('.timeline');
if (timeline) {
  if (reduceMotion) {
    timeline.classList.add('is-filled');
  } else {
    const timelineIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          timeline.classList.add('is-filled');
          timelineIO.unobserve(timeline);
        }
      });
    }, { threshold: 0.3 });
    timelineIO.observe(timeline);
  }
}

/* ---- spotlight glow following cursor on glass panels ---- */
if (!reduceMotion) {
  document.querySelectorAll('.spot').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}
