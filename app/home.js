// Animated, interactive White-Canvas Landing & Dashboard Home for SAT Crack.
import { state } from './store.js';
import { bank, attemptsById } from './data.js';
import { estimateFromPractice } from './scoring.js';
import { progressText, timingLabel } from './digital.js';
import { getUser } from './firebase.js';
import { esc, pct, n, nav, fmtDate } from './util.js';

export function renderHome(view) {
  const user = getUser();
  const H = state.history || [];
  const A = attemptsById();
  const right = H.filter(x => x.correct).length;
  const acc = H.length ? pct(right, H.length) : 0;

  let streak = 0;
  for (let i = H.length - 1; i >= 0 && H[i].correct; i--) streak++;

  const withBand = H.map(x => ({ ...x, q: bank.byId.get(x.id) })).filter(x => x.q);
  const estRw = estimateFromPractice('rw', withBand.filter(x => x.q.section === 'Reading & Writing'), bank.Q);
  const estMath = estimateFromPractice('math', withBand.filter(x => x.q.section === 'Math'), bank.Q);
  const estTotal = estRw && estMath ? estRw.scaled + estMath.scaled : null;

  const allTests = state.tests || [];
  const inProgress = allTests.filter(t => t.kind === 'digital' && !t.finished && !t.discarded && !t.deleted);
  const doneTests = allTests.filter(t => t.finished && !t.deleted).sort((a, b) => b.finished - a.finished);
  const latestTest = doneTests[0] || null;
  const currentScore = latestTest?.score?.total ?? estTotal;
  const firstName = user?.displayName ? user.displayName.split(' ')[0] : (user?.email ? user.email.split('@')[0] : null);
  const totalBank = bank.Q.length || 2000;

  // 8-day activity bar chart data
  const days = [];
  const now = new Date();
  for (let i = 7; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const start = d.getTime();
    const end = start + 86400000;
    const count = H.filter(x => x.t >= start && x.t < end).length;
    const label = d.toLocaleDateString(undefined, { weekday: 'short' });
    days.push({ label, count });
  }
  const maxDay = Math.max(10, ...days.map(d => d.count));

  view.innerHTML = `
    <div class="pt-home">
      ${inProgress.length ? `
        <div class="sh-resume-list pt-reveal">
          ${inProgress.slice(0, 2).map(t => `
            <div class="panel resume-card">
              <div>
                <b>${esc(t.name)}</b>
                <div class="muted small">Started ${fmtDate(t.started)} · ${progressText(t)}${timingLabel(t) ? ` · ${timingLabel(t)}` : ''}</div>
              </div>
              <button class="sh-btn-dark small" data-go="${(t.name || '').includes('Prediction') ? 'predictions' : 'tests'}">Resume Test</button>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Animated Hero Section (Pure White + Interactive Demo Widget) -->
      <section class="pt-hero pt-reveal">
        <div class="pt-hero-left">
          <div class="pt-pill-row">
            <span class="pt-pill"><span class="pt-dot"></span> Dec 19 Math Predictions Live</span>
            <span class="pt-pill soft">${n(totalBank)}+ Questions</span>
          </div>
          <h2 class="pt-title">
            ${firstName ? `Welcome back, ${esc(firstName)}.` : 'Master the Digital SAT'}<br>
            <span class="pt-title-blue">Practice smarter, score higher.</span>
          </h2>
          <p class="pt-sub">
            Authentic College Board Bluebook mock exams, December 19 Math A &amp; B predictions,
            built-in Desmos calculator, and IRT 3PL score analytics — all in one clean workspace.
          </p>
          <div class="pt-actions">
            <button class="pt-btn-primary" data-go="tests">
              Start Full Mock Test
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
            <button class="pt-btn-outline" data-go="predictions">December 19 Predictions</button>
            <button class="pt-btn-ghost" data-go="homework">Homework Mode</button>
          </div>
        </div>

        <!-- Live Interactive Mini-Question Card -->
        <div class="pt-hero-right">
          <div class="pt-demo-card">
            <div class="pt-demo-head">
              <span class="pt-demo-badge">Try Interactive Sample</span>
              <span class="pt-demo-timer">Math · Band 6</span>
            </div>
            <p class="pt-demo-q">
              If <b>|12 − 2x| = 48</b>, what is one possible value of <b>6 − x</b>?
            </p>
            <div class="pt-demo-opts" id="pt-demo-opts">
              <button type="button" class="pt-opt" data-ans="wrong"><span>A</span> 6</button>
              <button type="button" class="pt-opt" data-ans="wrong"><span>B</span> 12</button>
              <button type="button" class="pt-opt" data-ans="right"><span>C</span> 24</button>
              <button type="button" class="pt-opt" data-ans="wrong"><span>D</span> 36</button>
            </div>
            <div class="pt-demo-foot" id="pt-demo-foot">
              Click a choice to test instant feedback
            </div>
          </div>
        </div>
      </section>

      <!-- Smooth Infinite Marquee Ticker -->
      <div class="pt-marquee pt-reveal" aria-hidden="true">
        <div class="pt-marquee-track">
          <span>Bluebook Adaptive Runner</span><i>•</i>
          <span>Built-in Desmos Calculator</span><i>•</i>
          <span>December 19 Math A &amp; B</span><i>•</i>
          <span>December 5 R&amp;W Predictions</span><i>•</i>
          <span>IRT 3PL 400–1600 Scoring</span><i>•</i>
          <span>Proctored Homework Mode</span><i>•</i>
          <span>Bluebook Adaptive Runner</span><i>•</i>
          <span>Built-in Desmos Calculator</span><i>•</i>
          <span>December 19 Math A &amp; B</span><i>•</i>
          <span>December 5 R&amp;W Predictions</span><i>•</i>
          <span>IRT 3PL 400–1600 Scoring</span><i>•</i>
          <span>Proctored Homework Mode</span>
        </div>
      </div>

      <!-- 4 Animated KPI Cards -->
      <div class="sh-kpis pt-reveal">
        <div class="sh-card pt-lift">
          <div class="sh-card-top">
            <span>${latestTest?.score?.total ? 'Latest Mock Score' : 'Estimated Score'}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
          </div>
          <div class="sh-kpi-val" data-count="${currentScore ?? ''}">${currentScore ?? '—'}</div>
          <div class="sh-kpi-sub">${latestTest?.score?.rw?.scaled || estRw?.scaled ? `R&W ${latestTest?.score?.rw?.scaled ?? estRw?.scaled ?? '—'} · Math ${latestTest?.score?.math?.scaled ?? estMath?.scaled ?? '—'}` : 'Solve 20+ per section'}</div>
        </div>

        <div class="sh-card pt-lift">
          <div class="sh-card-top">
            <span>Questions Solved</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </div>
          <div class="sh-kpi-val" data-count="${H.length}">${n(H.length)}</div>
          <div class="sh-kpi-sub">${n(A.size)} of ${n(totalBank)} unique seen</div>
        </div>

        <div class="sh-card pt-lift">
          <div class="sh-card-top">
            <span>Accuracy</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <div class="sh-kpi-val">${H.length ? acc + '%' : '—'}</div>
          <div class="sh-kpi-sub">${right} correct · ${streak} streak</div>
        </div>

        <div class="sh-card pt-lift">
          <div class="sh-card-top">
            <span>Mocks Completed</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
          </div>
          <div class="sh-kpi-val" data-count="${doneTests.length}">${doneTests.length}</div>
          <div class="sh-kpi-sub">${doneTests.length ? `Last: ${fmtDate(doneTests[0].finished)}` : 'No mocks finished yet'}</div>
        </div>
      </div>

      <!-- 2-Column Activity Chart + Recent Scores -->
      <div class="sh-main-grid pt-reveal">
        <div class="sh-card">
          <div class="sh-box-head">
            <div>
              <h3>Activity Overview</h3>
              <span class="muted small">Questions answered over the last 8 days</span>
            </div>
            <button class="linkbtn" data-go="stats">Full Analytics →</button>
          </div>
          <div class="sh-chart-wrap">
            <svg viewBox="0 0 480 190" width="100%" role="img" aria-label="8-day practice activity">
              ${[0, 0.25, 0.5, 0.75, 1].map(f => {
                const y = 155 - f * 130;
                return `<line x1="28" x2="470" y1="${y}" y2="${y}" stroke="#f4f4f5" stroke-width="1"/>`;
              }).join('')}
              ${days.map((d, i) => {
                const barW = 36;
                const x = 40 + i * 54;
                const h = Math.max(4, Math.round((d.count / maxDay) * 130));
                const y = 155 - h;
                return `
                  <g class="pt-bar-g">
                    <title>${d.label}: ${d.count} questions</title>
                    <rect class="pt-bar-rect" x="${x}" y="${y}" width="${barW}" height="${h}" rx="6" fill="${d.count > 0 ? '#0052cc' : '#f4f4f5'}"></rect>
                    ${d.count > 0 ? `<text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="#09090b">${d.count}</text>` : ''}
                    <text x="${x + barW / 2}" y="176" text-anchor="middle" font-size="11" fill="#71717a">${d.label}</text>
                  </g>`;
              }).join('')}
            </svg>
          </div>
        </div>

        <div class="sh-card">
          <div class="sh-box-head">
            <div>
              <h3>Recent Scores</h3>
              <span class="muted small">Your latest completed mock exams</span>
            </div>
            <button class="linkbtn" data-go="tests">All tests →</button>
          </div>
          ${doneTests.length ? `
            <div class="sh-recent-list">
              ${doneTests.slice(0, 5).map(t => {
                const tag = (t.name || '').includes('Math') ? 'M' : (t.name || '').includes('Prediction') ? 'P' : 'S';
                return `
                  <div class="sh-recent-item" data-go="${(t.name || '').includes('Prediction') ? 'predictions' : 'tests'}">
                    <div class="sh-avatar">${tag}</div>
                    <div class="sh-recent-info">
                      <b>${esc(t.name)}</b>
                      <span>${fmtDate(t.finished || t.started)}</span>
                    </div>
                    <div class="sh-recent-val">${t.score?.total ?? '—'}</div>
                  </div>`;
              }).join('')}
            </div>
          ` : `
            <div class="empty-state" style="border:0;padding:24px 8px;">
              <b>No completed tests yet</b>
              <p>Take a mock test or prediction exam to see your score history here.</p>
              <button class="btn-lite small" data-go="tests">Start First Test</button>
            </div>
          `}
        </div>
      </div>

      <!-- Quick Launch Cards -->
      <div class="sh-section-head pt-reveal">
        <h3>Quick Launch</h3>
        <span class="muted small">Official Bluebook format · Timed &amp; scored</span>
      </div>
      <div class="sh-launch-grid pt-reveal">
        <button class="sh-launch-card pt-lift" data-go="predictions">
          <div class="sh-lc-top"><b>December 19 Predictions</b><span class="score-badge">Math A &amp; B</span></div>
          <p>Two full 44-question Math-only mocks with Desmos and 200–800 IRT scoring.</p>
        </button>
        <button class="sh-launch-card pt-lift" data-go="tests">
          <div class="sh-lc-top"><b>Full-Length Digital SAT</b><span class="score-badge neutral">98 Qs</span></div>
          <p>Adaptive Reading &amp; Writing + Math modules with 10-minute break.</p>
        </button>
        <button class="sh-launch-card pt-lift" data-go="homework">
          <div class="sh-lc-top"><b>Homework &amp; Proctoring</b><span class="score-badge neutral">Locked</span></div>
          <p>Join teacher-assigned timed exams or manage your class results.</p>
        </button>
      </div>
    </div>
  `;

  // Navigation clicks
  view.querySelectorAll('[data-go]').forEach(el => {
    el.onclick = () => nav.go(el.dataset.go);
  });

  // Interactive Hero Sample Question
  const demoOpts = view.querySelectorAll('#pt-demo-opts .pt-opt');
  const demoFoot = $('#pt-demo-foot', view);
  demoOpts.forEach(btn => {
    btn.onclick = () => {
      demoOpts.forEach(b => b.classList.remove('is-right', 'is-wrong'));
      if (btn.dataset.ans === 'right') {
        btn.classList.add('is-right');
        demoFoot.innerHTML = '<span style="color:var(--ok);font-weight:700;">Correct!</span> Factor 2 out: 2|6 − x| = 48 → |6 − x| = 24.';
      } else {
        btn.classList.add('is-wrong');
        demoFoot.innerHTML = '<span style="color:var(--bad);font-weight:700;">Try again:</span> Divide |12 − 2x| = 48 by 2 to get |6 − x|.';
      }
    };
  });

  // Smooth number count-up
  view.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    if (!target || isNaN(target) || target <= 0) return;
    const start = Math.max(0, Math.floor(target * 0.65));
    const dur = 500;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = n(Math.round(start + (target - start) * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  // Scroll-reveal animation
  const reveals = view.querySelectorAll('.pt-reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.06 });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${i * 55}ms`;
      io.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }
}
