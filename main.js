/* ─────────────────────────────────────────────────────────────────────
   main.js — Portfolio interactions
───────────────────────────────────────────────────────────────────── */

// ── Scroll to top on refresh ───────────────────────────────────────
history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

// ── Theme toggle ──────────────────────────────────────────────────
const root = document.documentElement;
const savedTheme = localStorage.getItem('theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

if (savedTheme) {
  root.dataset.theme = savedTheme;
} else if (!prefersDark) {
  root.dataset.theme = 'light';
}

document.querySelectorAll('.theme-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
  });
});

// ── Nav scroll state ──────────────────────────────────────────────
const nav = document.getElementById('nav');

const updateNav = () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
};
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

// ── Mobile menu toggle ────────────────────────────────────────────
const menuToggle = document.querySelector('.nav-menu-toggle');
const navLinks   = document.querySelector('.nav-links');

menuToggle?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', isOpen);
});

// Close mobile menu on link click
navLinks?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

// ── Local time display ────────────────────────────────────────────
const timeEl = document.getElementById('local-time');

if (timeEl) {
  const updateTime = () => {
    const now = new Date();
    const str = now.toLocaleTimeString('en-US', {
      timeZone: 'America/Phoenix',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    timeEl.textContent = `${str} MST`;
  };
  updateTime();
  setInterval(updateTime, 30_000);
}

// ── Scroll reveal ─────────────────────────────────────────────────
const revealEls = document.querySelectorAll(
  '.about-grid, .skill-block, .timeline-entry, .project-card, .contact-layout, .resume-cta'
);

revealEls.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings slightly
        const siblings = [...entry.target.parentElement.querySelectorAll('.reveal')];
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 60}ms`;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
);

revealEls.forEach(el => observer.observe(el));

// ── Text scramble ─────────────────────────────────────────────────
const SCRAMBLE_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SCRAMBLE_LOWER = 'abcdefghijklmnopqrstuvwxyz';
const SCRAMBLE_DIGIT = '0123456789';

// Guard so rapid hover events don't stack simultaneous animations
const _scrambling = new WeakSet();

function randomScrambleChar(ch) {
  if (/[A-Z]/.test(ch)) return SCRAMBLE_UPPER[Math.floor(Math.random() * 26)];
  if (/[a-z]/.test(ch)) return SCRAMBLE_LOWER[Math.floor(Math.random() * 26)];
  if (/[0-9]/.test(ch)) return SCRAMBLE_DIGIT[Math.floor(Math.random() * 10)];
  return ch; // punctuation / symbols stay fixed
}

function scrambleText(el, durationMs = 1200) {
  if (_scrambling.has(el)) return;
  _scrambling.add(el);

  const originalHTML = el.innerHTML;
  const original = el.textContent.replace(/\s+/g, ' ').trim();
  const totalFrames = Math.round((durationMs / 1000) * 60);
  let raf;
  let frame = 0;

  // Lock height so layout doesn't shift when <br> and whitespace collapse
  el.style.minHeight = el.offsetHeight + 'px';

  const chars = original.split('').map((ch, i) => ({
    ch,
    delay: Math.floor((i / Math.max(original.length - 1, 1)) * totalFrames * 0.6),
    done: !/[a-zA-Z0-9]/.test(ch), // only alphanumeric characters scramble
  }));

  function resolveChance() {
    return 0.08 + (frame / totalFrames) * 0.7;
  }

  function tick() {
    let output = '';
    let allDone = true;

    for (const c of chars) {
      if (c.done) {
        output += c.ch;
      } else if (frame >= c.delay) {
        if (Math.random() < resolveChance()) c.done = true;
        output += c.done ? c.ch : randomScrambleChar(c.ch);
        if (!c.done) allDone = false;
      } else {
        output += randomScrambleChar(c.ch);
        allDone = false;
      }
    }

    el.textContent = output;
    frame++;

    if (!allDone) {
      raf = requestAnimationFrame(tick);
    } else {
      el.innerHTML = originalHTML; // restore markup (preserves <br> etc.)
      el.style.minHeight = '';     // release height lock
      _scrambling.delete(el);
    }
  }

  tick();
}

// Fire once on page load for hero description
window.addEventListener('load', () => {
  const heroSub = document.querySelector('.hero-sub');
  setTimeout(() => scrambleText(heroSub, 1200), 300);
});

// ── Section heading scramble ───────────────────────────────────────
const sectionHeadings = document.querySelectorAll(
  'section[id]:not(#hero) .section-header h2'
);

// Fire once the first time each heading scrolls into view
const headingRevealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        scrambleText(entry.target, 700);
        headingRevealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.8 }
);

sectionHeadings.forEach(h2 => {
  headingRevealObserver.observe(h2);
  // Re-trigger on every hover
  h2.addEventListener('mouseenter', () => scrambleText(h2, 700));
});

// ── Active nav link highlight ─────────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === `#${entry.target.id}`) {
            a.style.color = 'var(--accent)';
          }
        });
      }
    });
  },
  { rootMargin: '-40% 0px -50% 0px' }
);

sections.forEach(s => sectionObserver.observe(s));
