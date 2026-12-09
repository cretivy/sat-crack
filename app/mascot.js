// Cute Blue Leopard mascot that hops smoothly between headings & cards (hidden during tests & auth gate).

const LEOPARD_SVG = `
<svg viewBox="0 0 64 52" width="44" height="36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Tail -->
  <path class="leo-tail" d="M13 33C6 31 4 23 9 19" stroke="#2563eb" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="9" cy="19" r="2.2" fill="#1e3a8a"/>
  <!-- Back legs -->
  <rect class="leo-leg-b" x="15" y="34" width="6" height="12" rx="3" fill="#1d4ed8"/>
  <rect class="leo-leg-b2" x="23" y="35" width="6" height="11" rx="3" fill="#2563eb"/>
  <!-- Body -->
  <ellipse cx="29" cy="31" rx="15" ry="10" fill="#3b82f6"/>
  <!-- Spots on body -->
  <circle cx="22" cy="29" r="2.1" fill="#1e3a8a" opacity="0.85"/>
  <circle cx="29" cy="26" r="2.4" fill="#1e3a8a" opacity="0.85"/>
  <circle cx="34" cy="32" r="1.9" fill="#1e3a8a" opacity="0.85"/>
  <circle cx="25" cy="34" r="1.7" fill="#1e3a8a" opacity="0.85"/>
  <!-- Front legs -->
  <rect class="leo-leg-f" x="34" y="34" width="6" height="12" rx="3" fill="#2563eb"/>
  <rect class="leo-leg-f2" x="40" y="34" width="5.5" height="12" rx="3" fill="#1d4ed8"/>
  <!-- Ears -->
  <circle cx="40" cy="12" r="4.2" fill="#2563eb"/>
  <circle cx="51" cy="12" r="4.2" fill="#2563eb"/>
  <circle cx="40" cy="12" r="2" fill="#93c5fd"/>
  <circle cx="51" cy="12" r="2" fill="#93c5fd"/>
  <!-- Head -->
  <ellipse cx="46" cy="20" rx="10.5" ry="9" fill="#3b82f6"/>
  <!-- Forehead spots -->
  <circle cx="43" cy="14.5" r="1.4" fill="#1e3a8a" opacity="0.8"/>
  <circle cx="48.5" cy="14.5" r="1.4" fill="#1e3a8a" opacity="0.8"/>
  <!-- Eyes -->
  <circle cx="43" cy="19.5" r="2.1" fill="#ffffff"/>
  <circle cx="50" cy="19.5" r="2.1" fill="#ffffff"/>
  <circle cx="43.5" cy="19.5" r="1.15" fill="#09090b"/>
  <circle cx="50.5" cy="19.5" r="1.15" fill="#09090b"/>
  <!-- Muzzle & Nose -->
  <ellipse cx="47" cy="24" rx="4.5" ry="3" fill="#bfdbfe"/>
  <path d="M45.5 22.8L48.5 22.8L47 24.4Z" fill="#1e3a8a"/>
</svg>`;

const QUOTES = [
  '1600 mode!',
  'Keep going!',
  'SAT Crack!',
  'Stay sharp!',
  'You got this!',
];

let el = null;
let bubble = null;
let curX = 180;
let curY = 120;
let jumping = false;
let hopTimer = null;
let started = false;

function isBlocked() {
  if (document.body.classList.contains('testing')) return true;
  const gate = document.getElementById('auth-gate');
  if (gate && !gate.hidden) return true;
  if (document.querySelector('.modal')) return true;
  return false;
}

function pickTarget() {
  const selectors = [
    'main.wrap > section:not([hidden]) h2',
    'main.wrap > section:not([hidden]) .sh-card',
    'main.wrap > section:not([hidden]) .qb-sec-card h3',
    'main.wrap > section:not([hidden]) .panel h3',
    '.sb-nav button.on',
    '.sb-nav button[data-v="browse"]',
    '.sb-nav button[data-v="home"]',
  ];
  const candidates = [];
  for (const sel of selectors) {
    for (const node of document.querySelectorAll(sel)) {
      const r = node.getBoundingClientRect();
      if (r.width > 30 && r.height > 12 && r.top > 64 && r.bottom < window.innerHeight - 30 && r.left > 0 && r.right < window.innerWidth) {
        candidates.push(r);
      }
    }
  }
  if (!candidates.length) {
    return {
      x: Math.max(40, Math.min(window.innerWidth - 70, 120 + Math.random() * (window.innerWidth - 220))),
      y: Math.max(80, Math.min(window.innerHeight - 70, 110 + Math.random() * (window.innerHeight - 240))),
    };
  }
  const r = candidates[Math.floor(Math.random() * candidates.length)];
  const offsetX = Math.min(r.width - 48, Math.max(8, Math.random() * Math.min(r.width * 0.6, 140)));
  return {
    x: Math.round(r.left + offsetX),
    y: Math.round(r.top - 31),
  };
}

function place(x, y, rot = 0, flip = false) {
  if (!el) return;
  el.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(${flip ? -1 : 1}) rotate(${rot}deg)`;
}

function jumpTo(tx, ty) {
  if (!el || jumping) return;
  jumping = true;
  el.classList.add('is-jumping');
  const sx = curX;
  const sy = curY;
  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy);
  const dur = Math.min(820, Math.max(420, dist * 1.15));
  const arcH = Math.min(130, Math.max(42, dist * 0.28));
  const flip = dx < -8;
  const t0 = performance.now();

  function frame(now) {
    if (!el || isBlocked()) {
      jumping = false;
      el?.classList.remove('is-jumping');
      return;
    }
    const p = Math.min(1, (now - t0) / dur);
    const ease = 1 - Math.pow(1 - p, 2.2);
    const x = sx + dx * ease;
    const arc = 4 * arcH * p * (1 - p);
    const y = sy + dy * ease - arc;
    const tilt = Math.sin(p * Math.PI) * (flip ? 10 : -10);
    place(x, y, tilt, flip);

    if (p < 1) {
      requestAnimationFrame(frame);
    } else {
      curX = tx;
      curY = ty;
      place(curX, curY, 0, flip);
      el.classList.remove('is-jumping');
      jumping = false;
    }
  }
  requestAnimationFrame(frame);
}

function scheduleHop(delay = 4200) {
  clearTimeout(hopTimer);
  hopTimer = setTimeout(() => {
    if (!el) return;
    if (isBlocked()) {
      el.hidden = true;
    } else {
      el.hidden = false;
      const target = pickTarget();
      jumpTo(target.x, target.y);
    }
    scheduleHop(3800 + Math.random() * 2800);
  }, delay);
}

export function nudgeMascot() {
  if (!el) return;
  if (isBlocked()) { el.hidden = true; return; }
  el.hidden = false;
  clearTimeout(hopTimer);
  setTimeout(() => {
    if (!isBlocked()) {
      const target = pickTarget();
      jumpTo(target.x, target.y);
    }
    scheduleHop(4200);
  }, 260);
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

  const initPos = pickTarget();
  curX = initPos.x;
  curY = initPos.y;
  el.hidden = isBlocked();
  place(curX, curY, 0, false);

  el.onclick = () => {
    if (bubble) {
      bubble.textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      bubble.hidden = false;
      clearTimeout(bubble._t);
      bubble._t = setTimeout(() => { if (bubble) bubble.hidden = true; }, 1800);
    }
    const target = pickTarget();
    jumpTo(target.x, target.y);
  };

  // Watch for test mode / auth gate changes so the leopard never appears during tests
  const obs = new MutationObserver(() => {
    if (!el) return;
    el.hidden = isBlocked();
  });
  obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const gate = document.getElementById('auth-gate');
  if (gate) obs.observe(gate, { attributes: true, attributeFilter: ['hidden'] });

  scheduleHop(2500);
}
