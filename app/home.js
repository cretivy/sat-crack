// Interactive, motion-rich Landing Page & Student Command Center.
import { state } from './store.js';
import { bank } from './data.js';
import { estimateFromPractice } from './scoring.js';
import { getUser } from './firebase.js';
import { esc, pct, n, nav, fmtDate } from './util.js';

const SHOWCASE_TABS = [
  {
    id: 'runner',
    label: 'Bluebook Test Runner',
    tag: 'Exam Simulation',
    title: 'Exact College Board interface down to the pixel',
    desc: 'Split-pane Reading & Writing passages, built-in Desmos graphing calculator, answer choice eliminator, and automatic Module 1 → Module 2 adaptive routing.',
    action: 'tests',
    cta: 'Launch a Mock Test',
    preview: `
      <div class="pv-chrome">
        <div class="pv-topbar">
          <span class="pv-mod">Section 1, Module 1: Reading &amp; Writing</span>
          <span class="pv-timer"><span class="pv-dot"></span> 31:42</span>
          <span class="pv-pill">Fullscreen</span>
        </div>
        <div class="pv-split">
          <div class="pv-passage">
            <div class="pv-line w90"></div>
            <div class="pv-line w100"></div>
            <div class="pv-line w80 hl"></div>
            <div class="pv-line w95"></div>
            <div class="pv-line w60"></div>
          </div>
          <div class="pv-q">
            <div class="pv-qhead">Question 4 of 27</div>
            <div class="pv-opt"><span>A</span><div class="pv-line w70"></div></div>
            <div class="pv-opt active"><span>B</span><div class="pv-line w85"></div></div>
            <div class="pv-opt struck"><span>C</span><div class="pv-line w60"></div></div>
            <div class="pv-opt"><span>D</span><div class="pv-line w75"></div></div>
          </div>
        </div>
      </div>`
  },
  {
    id: 'predictions',
    label: 'December 5 Predictions',
    tag: 'High-Yield Sets',
    title: 'Curated modules built for upcoming test dates',
    desc: 'Practice 54 targeted Reading & Writing prediction questions under official timing, with instant Module 1 & Module 2 diagnostic breakdowns.',
    action: 'predictions',
    cta: 'Open Predictions',
    preview: `
      <div class="pv-chrome">
        <div class="pv-pred-head">
          <div>
            <span class="pv-badge-blue">Dec 5 Set</span>
            <h5>Reading &amp; Writing Full Prediction</h5>
          </div>
          <span class="pv-score-pill">54 Questions</span>
        </div>
        <div class="pv-bars">
          <div class="pv-bar-row"><span>Craft &amp; Structure</span><div class="pv-track"><div class="pv-fill" style="--w:88%"></div></div><b>88%</b></div>
          <div class="pv-bar-row"><span>Information &amp; Ideas</span><div class="pv-track"><div class="pv-fill" style="--w:76%"></div></div><b>76%</b></div>
          <div class="pv-bar-row"><span>Standard English</span><div class="pv-track"><div class="pv-fill" style="--w:94%"></div></div><b>94%</b></div>
          <div class="pv-bar-row"><span>Expression of Ideas</span><div class="pv-track"><div class="pv-fill" style="--w:82%"></div></div><b>82%</b></div>
        </div>
      </div>`
  },
  {
    id: 'scoring',
    label: 'IRT 3PL Score Engine',
    tag: 'Calibrated Analytics',
    title: 'True ability estimation, not naive percent-correct',
    desc: 'Uses 3-parameter Item Response Theory calibrated on official College Board tests 4–11, weighting harder Module 2 questions accurately.',
    action: 'stats',
    cta: 'View Your Analytics',
    preview: `
      <div class="pv-chrome">
        <div class="pv-irt">
          <div class="pv-irt-score">
            <span>Estimated Total</span>
            <strong>1520</strong>
            <small>Range: 1490 – 1550</small>
          </div>
          <div class="pv-irt-split">
            <div><span>R&amp;W</span><b>750</b></div>
            <div><span>Math</span><b>770</b></div>
          </div>
        </div>
        <div class="pv-wave">
          <svg viewBox="0 0 320 72" preserveAspectRatio="none">
            <path class="pv-curve" d="M0,62 C50,60 80,44 130,36 C180,28 220,16 320,10" />
            <circle cx="130" cy="36" r="4.5" class="pv-pt"/>
            <circle cx="220" cy="20" r="4.5" class="pv-pt"/>
            <circle cx="290" cy="12" r="5" class="pv-pt pulse"/>
          </svg>
        </div>
      </div>`
  },
  {
    id: 'review',
    label: 'Mistake & Pacing Review',
    tag: 'Deep Diagnostics',
    title: 'Inspect every wrong answer and second spent',
    desc: 'Compare your answer side-by-side with the correct choice, spot time traps on pacing bar charts, and redo missed questions in one click.',
    action: 'tests',
    cta: 'Check Score History',
    preview: `
      <div class="pv-chrome">
        <div class="pv-rev-list">
          <div class="pv-rev-row ok"><span>#12 · Boundaries</span><span>You: <b>B</b></span><span>Key: <b>B</b></span><span>0:34</span></div>
          <div class="pv-rev-row bad"><span>#15 · Inferences</span><span>You: <b>A</b></span><span>Key: <b>D</b></span><span>1:48</span></div>
          <div class="pv-rev-row ok"><span>#18 · Transitions</span><span>You: <b>C</b></span><span>Key: <b>C</b></span><span>0:29</span></div>
          <div class="pv-rev-row bad"><span>#22 · Cross-Text</span><span>You: <b>C</b></span><span>Key: <b>A</b></span><span>2:12</span></div>
        </div>
      </div>`
  }
];

export function renderHome(view) {
  const user = getUser();
  const H = state.history || [];
  const right = H.filter(x => x.correct).length;
  const acc = H.length ? pct(right, H.length) : 0;

  let streak = 0;
  for (let i = H.length - 1; i >= 0 && H[i].correct; i--) streak++;

  const withBand = H.map(x => ({ ...x, q: bank.byId.get(x.id) })).filter(x => x.q);
  const estRw = estimateFromPractice('rw', withBand.filter(x => x.q.section === 'Reading & Writing'), bank.Q);
  const estMath = estimateFromPractice('math', withBand.filter(x => x.q.section === 'Math'), bank.Q);
  const estTotal = estRw && estMath ? estRw.scaled + estMath.scaled : null;

  const doneTests = (state.tests || []).filter(t => t.finished && !t.deleted).sort((a, b) => b.finished - a.finished);
  const lastTest = doneTests[0] || null;
  const inProgress = (state.tests || []).filter(t => t.kind === 'digital' && !t.finished && !t.discarded && !t.deleted);

  const firstName = user?.displayName ? user.displayName.split(' ')[0] : (user?.email ? user.email.split('@')[0] : null);
  const totalBank = bank.Q.length || 2000;
  const displayScore = lastTest?.score?.total ?? estTotal;

  view.innerHTML = `
    <section class="lp-hero reveal">
      <div class="lp-grid-bg" aria-hidden="true"></div>
      <div class="lp-hero-inner">
        <div class="lp-hero-left">
          <div class="lp-status-pill">
            <span class="lp-live-dot"></span>
            <span>Digital SAT Practice · ${n(totalBank)}+ Official Questions</span>
          </div>
          <h2 class="lp-title">
            Train like test day.<br>
            <span class="lp-title-accent">Score like your target.</span>
          </h2>
          <p class="lp-subtitle">
            An authentic College Board Bluebook simulator with adaptive modules, Desmos graphing calculator,
            December 5 predictions, and calibrated IRT analytics.
          </p>
          <div class="lp-cta-row">
            <button class="lp-btn-main" data-go="tests">
              <span>Start Full Mock Test</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
            <button class="lp-btn-alt" data-go="predictions">December 5 Predictions</button>
            <button class="lp-btn-text" data-go="practice">Skill Drills →</button>
          </div>
        </div>

        <div class="lp-hero-right">
          <div class="lp-deck">
            <div class="lp-deck-top">
              <div>
                <span class="lp-deck-kicker">${firstName ? `Welcome back, ${esc(firstName)}` : 'Live Readiness'}</span>
                <div class="lp-deck-name">Your SAT Command Deck</div>
              </div>
              <span class="lp-deck-tag">${lastTest ? 'Active' : 'Ready'}</span>
            </div>

            <div class="lp-score-display">
              <div>
                <span class="lp-score-lbl">${lastTest?.score?.total ? 'Latest Mock Score' : 'Estimated Score'}</span>
                <div class="lp-score-num" data-count="${displayScore ?? ''}">${displayScore ?? '—'}</div>
              </div>
              <div class="lp-sec-split">
                <div class="lp-sec-row"><span>R&amp;W</span><b>${lastTest?.score?.rw?.scaled ?? estRw?.scaled ?? '—'}</b></div>
                <div class="lp-sec-row"><span>Math</span><b>${lastTest?.score?.math?.scaled ?? estMath?.scaled ?? '—'}</b></div>
              </div>
            </div>

            <div class="lp-mini-grid">
              <div class="lp-mini-cell">
                <span>Solved</span>
                <b data-count="${H.length}">${n(H.length)}</b>
              </div>
              <div class="lp-mini-cell">
                <span>Accuracy</span>
                <b>${H.length ? acc + '%' : '—'}</b>
              </div>
              <div class="lp-mini-cell">
                <span>Streak</span>
                <b>${streak}</b>
              </div>
              <div class="lp-mini-cell">
                <span>Mocks</span>
                <b>${doneTests.length}</b>
              </div>
            </div>

            ${inProgress.length ? `
              <button class="lp-resume-bar" data-go="tests">
                <span class="lp-live-dot"></span>
                <span>Unfinished test waiting · Resume now</span>
                <span>→</span>
              </button>
            ` : lastTest ? `
              <div class="lp-deck-foot">Last test: <b>${esc(lastTest.name)}</b> · ${fmtDate(lastTest.finished)}</div>
            ` : `
              <div class="lp-deck-foot">Solve 20+ questions or finish a mock to unlock IRT score projections.</div>
            `}
          </div>
        </div>
      </div>
    </section>

    <section class="lp-marquee-strip reveal">
      <div class="lp-strip-item"><b>${n(totalBank)}+</b><span>Bank Questions</span></div>
      <div class="lp-strip-sep"></div>
      <div class="lp-strip-item"><b>7 Bands</b><span>Difficulty Calibration</span></div>
      <div class="lp-strip-sep"></div>
      <div class="lp-strip-item"><b>IRT 3PL</b><span>College Board Model</span></div>
      <div class="lp-strip-sep"></div>
      <div class="lp-strip-item"><b>Fullscreen</b><span>Audio &amp; Desmos Tools</span></div>
    </section>

    <section class="lp-showcase reveal">
      <div class="lp-sec-head">
        <span>Interactive Workspace</span>
        <h3>Explore how SAT Crack works</h3>
      </div>

      <div class="lp-showcase-box">
        <div class="lp-tab-list" role="tablist">
          ${SHOWCASE_TABS.map((t, i) => `
            <button class="lp-tab-btn${i === 0 ? ' active' : ''}" data-tab="${t.id}" role="tab" aria-selected="${i === 0}">
              <span class="lp-tab-num">0${i + 1}</span>
              <div>
                <b>${t.label}</b>
                <small>${t.tag}</small>
              </div>
            </button>
          `).join('')}
        </div>

        <div class="lp-tab-stage" id="lp-tab-stage"></div>
      </div>
    </section>

    <section class="lp-quick-grid reveal">
      <button class="lp-quick-card" data-go="browse">
        <div class="lp-q-top"><span>Question Bank</span><span>→</span></div>
        <h4>Filter by Band 1–7 &amp; Skill</h4>
        <p>Search every official question with instant rationale previews.</p>
      </button>
      <button class="lp-quick-card" data-go="plan">
        <div class="lp-q-top"><span>Study Planner</span><span>→</span></div>
        <h4>Target Score Roadmap</h4>
        <p>Build a focused daily plan tuned to your upcoming test date.</p>
      </button>
      <button class="lp-quick-card" data-go="stats">
        <div class="lp-q-top"><span>Deep Analytics</span><span>→</span></div>
        <h4>Track Accuracy &amp; Pacing</h4>
        <p>Spot time sinks and weak domains across every practice session.</p>
      </button>
    </section>
  `;

  // Wire navigation actions
  view.querySelectorAll('[data-go]').forEach(el => {
    el.onclick = () => nav.go(el.dataset.go);
  });

  // Interactive Showcase Switcher
  const stage = view.querySelector('#lp-tab-stage');
  const renderTab = id => {
    const tab = SHOWCASE_TABS.find(x => x.id === id) || SHOWCASE_TABS[0];
    view.querySelectorAll('.lp-tab-btn').forEach(b => {
      const on = b.dataset.tab === tab.id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on);
    });
    stage.classList.remove('morph-in');
    void stage.offsetWidth; // trigger smooth CSS entrance
    stage.innerHTML = `
      <div class="lp-stage-copy">
        <span class="lp-stage-tag">${tab.tag}</span>
        <h4>${tab.title}</h4>
        <p>${tab.desc}</p>
        <button class="lp-stage-cta" data-stage-go="${tab.action}">${tab.cta} →</button>
      </div>
      <div class="lp-stage-preview">${tab.preview}</div>
    `;
    stage.classList.add('morph-in');
    stage.querySelector('[data-stage-go]').onclick = () => nav.go(tab.action);
  };
  renderTab(SHOWCASE_TABS[0].id);
  view.querySelectorAll('.lp-tab-btn').forEach(b => {
    b.onclick = () => renderTab(b.dataset.tab);
  });

  // Animated count-up for numeric stats
  view.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    if (!target || isNaN(target) || target <= 0) return;
    const start = Math.max(0, Math.floor(target * 0.7));
    const dur = 520;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = n(Math.round(start + (target - start) * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  // Scroll-reveal observer
  const reveals = view.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el, idx) => {
      el.style.transitionDelay = `${idx * 60}ms`;
      io.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }
}
