// Fierce Electric-Blue Leopard mascot: always perches on real headings/cards (never floats in mid-air) and leaps immediately on page switch.

const LEOPARD_SVG = `
<svg viewBox="0 0 72 54" width="52" height="39" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="leoBodyGrad" x1="14" y1="16" x2="58" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="50%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#1e40af"/>
    </linearGradient>
    <linearGradient id="leoHeadGrad" x1="40" y1="8" x2="60" y2="28" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#60a5fa"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
  </defs>
  <!-- Sleek whipped tail -->
  <path class="leo-tail" d="M14 33C6 30 3 21 9 15" stroke="#1d4ed8" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="9" cy="15" r="2.3" fill="#0f172a"/>
  <!-- Back legs -->
  <path class="leo-leg-b" d="M16 34L13 47C13 48.5 17 49 18.5 47.5L22 36Z" fill="#1e3a8a"/>
  <path class="leo-leg-b2" d="M23 35L21 47.5C21 49 25 49 26.5 47.5L29 36Z" fill="#1d4ed8"/>
  <!-- Athletic Body -->
  <path d="M14 31C14 23 23 20 33 21C41 21.5 45 25 45 31C45 36.5 38 39 28 39C19 39 14 36 14 31Z" fill="url(#leoBodyGrad)"/>
  <!-- Leopard Rosette Spots -->
  <circle cx="22" cy="28" r="2.3" fill="#0f172a" opacity="0.82"/>
  <circle cx="29" cy="25" r="2.6" fill="#0f172a" opacity="0.82"/>
  <circle cx="35" cy="30" r="2.1" fill="#0f172a" opacity="0.82"/>
  <circle cx="26" cy="34" r="1.9" fill="#0f172a" opacity="0.82"/>
  <circle cx="19" cy="33" r="1.6" fill="#0f172a" opacity="0.75"/>
  <!-- Front legs -->
  <path class="leo-leg-f" d="M36 33L35 47.5C35 49 39 49 40 47.5L42 34Z" fill="#2563eb"/>
  <path class="leo-leg-f2" d="M41 33L42 47.5C42 49 46 49 46.5 47.5L46 32Z" fill="#1e3a8a"/>
  <!-- Pointed fierce ears -->
  <g class="leo-ears">
    <path d="M39 15L36 6L45 11Z" fill="#1d4ed8"/>
    <path d="M52 11L58 5L57 15Z" fill="#1d4ed8"/>
    <path d="M39.5 13L38 8.5L43 11.5Z" fill="#7dd3fc"/>
    <path d="M53 11.5L56.5 7.8L55.8 13Z" fill="#7dd3fc"/>
  </g>
  <!-- Head -->
  <ellipse cx="49" cy="19" rx="11" ry="9.2" fill="url(#leoHeadGrad)"/>
  <!-- Cheek fur spikes -->
  <path d="M39 20L36 22L40 24Z" fill="#2563eb"/>
  <path d="M59 20L62 22L58 24Z" fill="#1d4ed8"/>
  <!-- Forehead markings -->
  <path d="M45 11.5L47 15M53 11.5L51 15" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>
  <!-- Fierce glowing eyes + angry brows -->
  <g class="leo-eyes">
    <ellipse cx="45" cy="19" rx="2.4" ry="1.8" fill="#fef08a"/>
    <ellipse cx="53.5" cy="19" rx="2.4" ry="1.8" fill="#fef08a"/>
    <ellipse cx="45.4" cy="19" rx="1.1" ry="1.5" fill="#09090b"/>
    <ellipse cx="53.9" cy="19" rx="1.1" ry="1.5" fill="#09090b"/>
  </g>
  <!-- Sharp angry eyebrows -->
  <path d="M41.5 15.6L47.5 17.5" stroke="#0f172a" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M57 15.6L51 17.5" stroke="#0f172a" stroke-width="2.1" stroke-linecap="round"/>
  <!-- Muzzle & fierce snarl -->
  <ellipse cx="49.5" cy="24" rx="4.8" ry="3.2" fill="#bae6fd"/>
  <path d="M48 22.4L51 22.4L49.5 24.2Z" fill="#0f172a"/>
  <path d="M46.5 25.6Q49.5 24.2 52.5 25.6" stroke="#0f172a" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M47.3 25.4L47.9 26.8L48.6 25.3Z" fill="#ffffff"/>
  <path d="M50.4 25.3L51.1 26.8L51.7 25.4Z" fill="#ffffff"/>
</svg>`;

const QUOTES = ['1600 or nothing!', 'Crush this SAT!', 'No mercy!', 'Lock in!', 'Full focus!'];

let el = null;
let bubble = null;
let curX = 180;
let curY = 120;
let curFlip = false;
let jumping = false;
let rafId = 0;
let crouchTimer = 0;
let landTimer = 0;
let hopTimer = 0;
let started = false;

function isBlocked() {
  if (document.body.classList.contains('testing')) return true;
  const gate = document.getElementById('auth-gate');
  if (gate && !gate.hidden) return true;
  if (document.querySelector('.modal')) return true;
  return false;
}

function cancelActiveJump() {
  if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  clearTimeout(crouchTimer);
  clearTimeout(landTimer);
  jumping = false;
  el?.classList.remove('is-crouching', 'is-jumping');
}

function pickTarget(preferMain = false) {
  const mainSelectors = [
    'main.wrap > section:not([hidden]) h2',
    'main.wrap > section:not([hidden]) .sh-card',
    'main.wrap > section:not([hidden]) .qb-sec-card',
    'main.wrap > section:not([hidden]) .qb-dom-card',
    'main.wrap > section:not([hidden]) .panel h3',
    'main.wrap > section:not([hidden]) .panel',
  ];
  const sideSelectors = [
    '.sb-nav button.on',
    '.sb-nav button[data-v="browse"]',
    '.sb-nav button[data-v="home"]',
  ];
  const selectors = preferMain ? mainSelectors : [...mainSelectors, ...sideSelectors];
  const candidates = [];
  for (const sel of selectors) {
    for (const node of document.querySelectorAll(sel)) {
      const r = node.getBoundingClientRect();
      if (r.width > 40 && r.height > 14 && r.top > 60 && r.top < window.innerHeight - 50 && r.left >= 0 && r.right <= window.innerWidth) {
        candidates.push(r);
      }
    }
  }
  if (!candidates.length && preferMain) return pickTarget(false);
  if (!candidates.length) return null;

  const r = candidates[Math.floor(Math.random() * candidates.length)];
  const maxOff = Math.max(8, Math.min(r.width - 54, 180));
  const offsetX = 6 + Math.random() * maxOff;
  return {
    x: Math.round(Math.max(8, Math.min(window.innerWidth - 58, r.left + offsetX))),
    y: Math.round(Math.max(58, r.top - 34)),
  };
}

function setTransform(x, y, rot = 0, flip = false, sx = 1, sy = 1) {
  if (!el) return;
  curX = x;
  curY = y;
  el.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(${flip ? -sx : sx}) scaleY(${sy}) rotate(${rot}deg)`;
}

function jumpTo(tx, ty, { immediate = false, onDone = null } = {}) {
  if (!el) return;
  cancelActiveJump();
  jumping = true;
  const sx = curX;
  const sy = curY;
  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy);
  const flip = Math.abs(dx) > 6 ? dx < 0 : curFlip;
  curFlip = flip;

  const startFlight = () => {
    if (!el || isBlocked()) { cancelActiveJump(); return; }
    el.classList.remove('is-crouching');
    el.classList.add('is-jumping');

    const dur = Math.min(500, Math.max(260, dist * 0.65));
    const arcH = Math.min(115, Math.max(36, dist * 0.24));
    const t0 = performance.now();

    function frame(now) {
      if (!el || isBlocked()) { cancelActiveJump(); return; }
      const p = Math.min(1, (now - t0) / dur);
      const easeX = 1 - Math.pow(1 - p, 1.75);
      const x = sx + dx * easeX;
      const arc = 4 * arcH * p * (1 - p);
      const y = sy + dy * p - arc;
      const tilt = (0.5 - p) * -28;
      const stretch = 1 + Math.sin(p * Math.PI) * 0.14;
      const squash = 1 - Math.sin(p * Math.PI) * 0.1;
      setTransform(x, y, tilt, flip, stretch, squash);

      if (p < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = 0;
        el.classList.remove('is-jumping');
        setTransform(tx, ty + 2, 0, flip, 1.15, 0.82);
        landTimer = setTimeout(() => {
          if (el) setTransform(tx, ty, 0, flip, 1, 1);
          jumping = false;
          onDone?.();
        }, 95);
      }
    }
    rafId = requestAnimationFrame(frame);
  };

  if (immediate) {
    startFlight();
  } else {
    el.classList.add('is-crouching');
    setTransform(sx, sy + 2, 0, flip, 1.12, 0.82);
    crouchTimer = setTimeout(startFlight, 80);
  }
}

function doPlayfulHop(preferMain = false, immediate = false) {
  if (!el || isBlocked()) return;
  const target = pickTarget(preferMain);
  if (!target) { el.hidden = true; return; }
  el.hidden = false;
  const doubleHop = !immediate && Math.random() < 0.35;
  jumpTo(target.x, target.y, {
    immediate,
    onDone: () => {
      if (doubleHop && !isBlocked()) {
        setTimeout(() => {
          const next = pickTarget(preferMain);
          if (next) jumpTo(next.x, next.y);
        }, 100);
      }
    },
  });
}

function scheduleHop(delay = 1400) {
  clearTimeout(hopTimer);
  hopTimer = setTimeout(() => {
    if (!el) return;
    if (isBlocked()) {
      cancelActiveJump();
      el.hidden = true;
    } else {
      doPlayfulHop(false, false);
    }
    scheduleHop(1200 + Math.random() * 1100);
  }, delay);
}

export function nudgeMascot() {
  if (!el) return;
  if (isBlocked()) { cancelActiveJump(); el.hidden = true; return; }
  el.hidden = false;
  clearTimeout(hopTimer);
  // Wait 1 frame for the newly switched page DOM to lay out, then leap immediately to it
  requestAnimationFrame(() => {
    if (!isBlocked()) doPlayfulHop(true, true);
    scheduleHop(1400 + Math.random() * 900);
  });
}

export function initMascot() {
  if (started || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  started = true;

  el = document.createElement('div');
  el.id = 'blue-leopard-mascot';
  el.className = 'leo-mascot';
  el.title = 'Click me!';
  el.innerHTML = `<div class="leo-bubble" hidden></div>${LEOPARD_SVG}`;
  document.body.appendChild(el);
  bubble = el.querySelector('.leo-bubble');

  const initPos = pickTarget(true);
  if (initPos) {
    el.hidden = isBlocked();
    setTransform(initPos.x, initPos.y, 0, false, 1, 1);
  } else {
    el.hidden = true;
  }

  el.onclick = () => {
    if (bubble) {
      bubble.textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      bubble.hidden = false;
      clearTimeout(bubble._t);
      bubble._t = setTimeout(() => { if (bubble) bubble.hidden = true; }, 1400);
    }
    doPlayfulHop(true, true);
  };

  // Re-anchor smoothly if user scrolls so it never floats in mid-air
  let scrollT = 0;
  window.addEventListener('scroll', () => {
    if (!el || isBlocked() || jumping) return;
    clearTimeout(scrollT);
    scrollT = setTimeout(() => {
      if (!isBlocked() && !jumping) doPlayfulHop(true, true);
    }, 180);
  }, { passive: true });

  const obs = new MutationObserver(() => {
    if (!el) return;
    if (isBlocked()) { cancelActiveJump(); el.hidden = true; }
    else if (el.hidden) { el.hidden = false; nudgeMascot(); }
  });
  obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const gate = document.getElementById('auth-gate');
  if (gate) obs.observe(gate, { attributes: true, attributeFilter: ['hidden'] });

  scheduleHop(900);
}
