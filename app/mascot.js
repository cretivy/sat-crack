// Lively Blue Leopard mascot with cat-like pounce anticipation, mid-air stretch, landing bounce, and double-hops.

const LEOPARD_SVG = `
<svg viewBox="0 0 64 52" width="46" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Tail -->
  <path class="leo-tail" d="M13 33C6 31 4 23 9 19" stroke="#2563eb" stroke-width="4.5" stroke-linecap="round"/>
  <circle class="leo-tail-tip" cx="9" cy="19" r="2.2" fill="#1e3a8a"/>
  <!-- Back legs -->
  <rect class="leo-leg-b" x="15" y="34" width="6" height="12" rx="3" fill="#1d4ed8"/>
  <rect class="leo-leg-b2" x="23" y="35" width="6" height="11" rx="3" fill="#2563eb"/>
  <!-- Body -->
  <ellipse cx="29" cy="31" rx="15" ry="10" fill="#3b82f6"/>
  <!-- Spots -->
  <circle cx="22" cy="29" r="2.1" fill="#1e3a8a" opacity="0.85"/>
  <circle cx="29" cy="26" r="2.4" fill="#1e3a8a" opacity="0.85"/>
  <circle cx="34" cy="32" r="1.9" fill="#1e3a8a" opacity="0.85"/>
  <circle cx="25" cy="34" r="1.7" fill="#1e3a8a" opacity="0.85"/>
  <!-- Front legs -->
  <rect class="leo-leg-f" x="34" y="34" width="6" height="12" rx="3" fill="#2563eb"/>
  <rect class="leo-leg-f2" x="40" y="34" width="5.5" height="12" rx="3" fill="#1d4ed8"/>
  <!-- Ears -->
  <g class="leo-ears">
    <circle cx="40" cy="12" r="4.2" fill="#2563eb"/>
    <circle cx="51" cy="12" r="4.2" fill="#2563eb"/>
    <circle cx="40" cy="12" r="2" fill="#93c5fd"/>
    <circle cx="51" cy="12" r="2" fill="#93c5fd"/>
  </g>
  <!-- Head -->
  <ellipse cx="46" cy="20" rx="10.5" ry="9" fill="#3b82f6"/>
  <circle cx="43" cy="14.5" r="1.4" fill="#1e3a8a" opacity="0.8"/>
  <circle cx="48.5" cy="14.5" r="1.4" fill="#1e3a8a" opacity="0.8"/>
  <!-- Eyes (blinking) -->
  <g class="leo-eyes">
    <circle cx="43" cy="19.5" r="2.1" fill="#ffffff"/>
    <circle cx="50" cy="19.5" r="2.1" fill="#ffffff"/>
    <circle cx="43.5" cy="19.5" r="1.15" fill="#09090b"/>
    <circle cx="50.5" cy="19.5" r="1.15" fill="#09090b"/>
  </g>
  <!-- Muzzle & Nose -->
  <ellipse cx="47" cy="24" rx="4.5" ry="3" fill="#bfdbfe"/>
  <path d="M45.5 22.8L48.5 22.8L47 24.4Z" fill="#1e3a8a"/>
</svg>`;

const QUOTES = ['1600 mode!', 'Keep going!', 'SAT Crack!', 'Stay sharp!', 'You got this!'];

let el = null;
let bubble = null;
let curX = 180;
let curY = 120;
let curFlip = false;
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
    'main.wrap > section:not([hidden]) .qb-dom-head b',
    'main.wrap > section:not([hidden]) .panel h3',
    '.sb-nav button.on',
    '.sb-nav button[data-v="browse"]',
    '.sb-nav button[data-v="home"]',
  ];
  const candidates = [];
  for (const sel of selectors) {
    for (const node of document.querySelectorAll(sel)) {
      const r = node.getBoundingClientRect();
      if (r.width > 30 && r.height > 12 && r.top > 62 && r.bottom < window.innerHeight - 34 && r.left > 0 && r.right < window.innerWidth) {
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
  const offsetX = Math.min(r.width - 48, Math.max(6, Math.random() * Math.min(r.width * 0.7, 160)));
  return {
    x: Math.round(r.left + offsetX),
    y: Math.round(r.top - 32),
  };
}

function setTransform(x, y, rot = 0, flip = false, sx = 1, sy = 1) {
  if (!el) return;
  el.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(${flip ? -sx : sx}) scaleY(${sy}) rotate(${rot}deg)`;
}

function jumpTo(tx, ty, onDone) {
  if (!el || jumping) return;
  jumping = true;
  const sx = curX;
  const sy = curY;
  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy);
  const flip = Math.abs(dx) > 6 ? dx < 0 : curFlip;
  curFlip = flip;

  // 1. Brief cat-like crouch anticipation before pouncing
  el.classList.add('is-crouching');
  setTransform(sx, sy + 2, 0, flip, 1.12, 0.82);

  setTimeout(() => {
    if (!el || isBlocked()) {
      jumping = false;
      el?.classList.remove('is-crouching', 'is-jumping');
      return;
    }
    el.classList.remove('is-crouching');
    el.classList.add('is-jumping');

    const dur = Math.min(540, Math.max(290, dist * 0.72));
    const arcH = Math.min(115, Math.max(36, dist * 0.25));
    const t0 = performance.now();

    function frame(now) {
      if (!el || isBlocked()) {
        jumping = false;
        el?.classList.remove('is-jumping');
        return;
      }
      const p = Math.min(1, (now - t0) / dur);
      // Smooth horizontal momentum + lively parabolic arc
      const easeX = 1 - Math.pow(1 - p, 1.75);
      const x = sx + dx * easeX;
      const arc = 4 * arcH * p * (1 - p);
      const y = sy + dy * p - arc;

      // Tilt upward on takeoff, level at peak, nose down on landing
      const tilt = (0.5 - p) * -28;
      const stretch = 1 + Math.sin(p * Math.PI) * 0.14;
      const squash = 1 - Math.sin(p * Math.PI) * 0.1;
      setTransform(x, y, tilt, flip, stretch, squash);

      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        curX = tx;
        curY = ty;
        el.classList.remove('is-jumping');
        // 2. Soft landing squish + spring back
        setTransform(curX, curY + 2, 0, flip, 1.15, 0.82);
        setTimeout(() => {
          if (el) setTransform(curX, curY, 0, flip, 1, 1);
          jumping = false;
          onDone?.();
        }, 110);
      }
    }
    requestAnimationFrame(frame);
  }, 95);
}

function doPlayfulHop() {
  if (!el || isBlocked()) return;
  const target = pickTarget();
  const doubleHop = Math.random() < 0.35;
  jumpTo(target.x, target.y, () => {
    if (doubleHop && !isBlocked()) {
      setTimeout(() => {
        const next = pickTarget();
        jumpTo(next.x, next.y);
      }, 120);
    }
  });
}

function scheduleHop(delay = 1400) {
  clearTimeout(hopTimer);
  hopTimer = setTimeout(() => {
    if (!el) return;
    if (isBlocked()) {
      el.hidden = true;
    } else {
      el.hidden = false;
      doPlayfulHop();
    }
    // Lively fast rhythm: 1.1s to 2.2s between leaps
    scheduleHop(1100 + Math.random() * 1100);
  }, delay);
}

export function nudgeMascot() {
  if (!el) return;
  if (isBlocked()) { el.hidden = true; return; }
  el.hidden = false;
  clearTimeout(hopTimer);
  setTimeout(() => {
    if (!isBlocked()) doPlayfulHop();
    scheduleHop(1300 + Math.random() * 900);
  }, 180);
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
  setTransform(curX, curY, 0, false, 1, 1);

  el.onclick = () => {
    if (bubble) {
      bubble.textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      bubble.hidden = false;
      clearTimeout(bubble._t);
      bubble._t = setTimeout(() => { if (bubble) bubble.hidden = true; }, 1400);
    }
    doPlayfulHop();
  };

  const obs = new MutationObserver(() => {
    if (!el) return;
    el.hidden = isBlocked();
  });
  obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const gate = document.getElementById('auth-gate');
  if (gate) obs.observe(gate, { attributes: true, attributeFilter: ['hidden'] });

  scheduleHop(900);
}
