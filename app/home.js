// Clean Shadcn Dashboard Home: clear hierarchy, 4 balanced KPI cards, 8-day activity chart,
// study plan + recent scores, and 4 quick-start cards.
import { state, save } from './store.js';
import { bank, attemptsById } from './data.js';
import { estimateFromPractice } from './scoring.js';
import { progressText, timingLabel } from './digital.js';
import { getUser } from './firebase.js';
import { getDailyStats, getMockStudyPath, launchDailyHomework } from './plan.js';
import { $, esc, pct, n, nav, fmtDate, openModal, closeModal } from './util.js';

export function renderHome(view) {
  const user = getUser();
  const H = state.history || [];
  const A = attemptsById();
  const right = H.filter(x => x.correct).length;
  const acc = H.length ? pct(right, H.length) : 0;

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
  const daily = getDailyStats();
  const studyPath = getMockStudyPath();
  const targetScore = state.profile?.targetScore || null;
  const examDate = state.profile?.examDate || '';
  const daysLeft = examDate ? Math.max(0, Math.ceil((new Date(examDate + 'T09:00:00').getTime() - Date.now()) / 86400000)) : null;

  // Build 8-day practice activity bar chart data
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

  const destForTest = t => {
    if (t.pastPaperId || (t.name || '').startsWith('2023 March')) return 'pastpapers';
    if ((t.name || '').includes('Prediction')) return 'predictions';
    return 'tests';
  };

  const maxScore = currentScore && currentScore <= 800 ? 800 : 1600;
  const minScore = maxScore === 800 ? 200 : 400;
  const scorePct = currentScore ? Math.max(0.06, Math.min(1, (currentScore - minScore) / (maxScore - minScore))) : 0;
  const ringCirc = 289.03;
  const ringOffset = +(ringCirc * (1 - scorePct)).toFixed(2);

  view.innerHTML = `
    <div class="sh-header">
      <div>
        <h2>${firstName ? `Welcome back, ${esc(firstName)}` : 'Dashboard'}</h2>
        <p class="muted">Your SAT progress, daily practice goal, and quick actions in one place.</p>
      </div>
      <div class="sh-header-actions">
        <button type="button" class="btn-lite small" id="home-set-goal">
          ${targetScore || daysLeft !== null
            ? `Goal: ${targetScore || '—'}${daysLeft !== null ? ` · ${daysLeft}d left` : ''}`
            : 'Set Exam Goal'}
        </button>
        <button class="sh-btn-dark" data-go="tests">Start Mock Test</button>
      </div>
    </div>

    ${inProgress.length ? `
      <div class="sh-resume-list">
        ${inProgress.slice(0, 2).map(t => `
          <div class="panel resume-card">
            <div>
              <b>${esc(t.name)}</b>
              <div class="muted small">Started ${fmtDate(t.started)} · ${progressText(t)}${timingLabel(t) ? ` · ${timingLabel(t)}` : ''}</div>
            </div>
            <button class="sh-btn-dark small" data-go="${destForTest(t)}">Resume</button>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <!-- 4 Balanced KPI Cards -->
    <div class="sh-kpis">
      <div class="sh-card sh-score-card">
        <div class="sh-card-top">
          <span>${latestTest?.score?.total ? 'Latest Score' : 'Estimated Score'}</span>
          <span class="sh-kpi-icon blue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg></span>
        </div>
        <div class="sh-score-gauge-row">
          <div class="sh-score-gauge-wrap">
            <svg class="sh-score-ring" viewBox="0 0 110 110" width="96" height="96" aria-hidden="true">
              <defs>
                <linearGradient id="shScoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#3b82f6"/>
                  <stop offset="100%" stop-color="#1d4ed8"/>
                </linearGradient>
              </defs>
              <circle class="sh-ring-bg" cx="55" cy="55" r="46"/>
              <circle class="sh-ring-fg" cx="55" cy="55" r="46"
                style="--circ:${ringCirc};--target:${ringOffset};"
                stroke="url(#shScoreGrad)"/>
            </svg>
            <div class="sh-score-center">
              <span class="sh-score-num" id="sh-score-num" data-target="${currentScore ?? ''}">${currentScore ? minScore : '—'}</span>
              ${currentScore ? `<span class="sh-score-max">/ ${maxScore}</span>` : ''}
            </div>
          </div>
          <div class="sh-score-breakdown">
            <div class="sh-sb-row"><span>R&amp;W</span><b>${latestTest?.score?.rw?.scaled ?? estRw?.scaled ?? '—'}</b></div>
            <div class="sh-sb-row"><span>Math</span><b>${latestTest?.score?.math?.scaled ?? estMath?.scaled ?? '—'}</b></div>
          </div>
        </div>
      </div>

      <div class="sh-card">
        <div class="sh-card-top">
          <span>Daily Goal</span>
          <span class="sh-kpi-icon amber"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg></span>
        </div>
        <div class="sh-kpi-val">${daily.todayCount}<span class="sh-kpi-den">/${daily.goal}</span></div>
        <div class="sh-mini-bar"><span style="width:${daily.pct}%"></span></div>
        <div class="sh-kpi-sub">${daily.doneToday ? 'Goal completed today' : `${Math.max(0, daily.goal - daily.todayCount)} left today`} · ${daily.streakDays}d streak</div>
      </div>

      <div class="sh-card">
        <div class="sh-card-top">
          <span>Accuracy</span>
          <span class="sh-kpi-icon emerald"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
        </div>
        <div class="sh-kpi-val">${H.length ? acc + '%' : '—'}</div>
        <div class="sh-kpi-sub">${n(right)} correct · ${n(A.size)}/${n(totalBank)} bank seen</div>
      </div>

      <div class="sh-card">
        <div class="sh-card-top">
          <span>Mocks Completed</span>
          <span class="sh-kpi-icon violet"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg></span>
        </div>
        <div class="sh-kpi-val">${doneTests.length}</div>
        <div class="sh-kpi-sub">${doneTests.length ? `Last: ${fmtDate(doneTests[0].finished)}` : 'No mock tests finished yet'}</div>
      </div>
    </div>

    <!-- 2-Column Main Section -->
    <div class="sh-main-grid">
      <div class="sh-card">
        <div class="sh-box-head">
          <div>
            <h3>Activity Overview</h3>
            <span class="muted small">Questions answered over the last 8 days</span>
          </div>
          <button class="linkbtn" data-go="stats">Analytics →</button>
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
                <g>
                  <title>${d.label}: ${d.count} questions</title>
                  <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="5" fill="${d.count > 0 ? '#2563eb' : '#f4f4f5'}"></rect>
                  ${d.count > 0 ? `<text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="600" fill="#18181b">${d.count}</text>` : ''}
                  <text x="${x + barW / 2}" y="176" text-anchor="middle" font-size="11" fill="#71717a">${d.label}</text>
                </g>`;
            }).join('')}
          </svg>
        </div>
      </div>

      <div class="sh-right-col">
        <!-- Today's Focus Action Card -->
        <div class="sh-card sh-focus-card">
          <div class="sh-box-head" style="margin-bottom:10px;">
            <div>
              <h3>Today’s Study Focus</h3>
              <span class="muted small">${studyPath?.weak?.[0] ? `Priority: ${esc(studyPath.weak[0].domain)}` : 'Adaptive daily practice set'}</span>
            </div>
            <button class="linkbtn" data-go="plan">7-Day Path →</button>
          </div>
          <button type="button" class="sh-btn-dark" id="home-daily-hw" style="width:100%;">
            ${daily.doneToday ? 'Practice Bonus Set (15 Qs)' : `Start Daily Homework (${Math.max(5, daily.goal - daily.todayCount)} Qs)`}
          </button>
        </div>

        <!-- Recent Scores Card -->
        <div class="sh-card" style="flex:1;">
          <div class="sh-box-head">
            <div>
              <h3>Recent Scores</h3>
              <span class="muted small">Latest finished mocks</span>
            </div>
            <button class="linkbtn" data-go="tests">All tests →</button>
          </div>
          ${doneTests.length ? `
            <div class="sh-recent-list">
              ${doneTests.slice(0, 4).map(t => {
                const tag = (t.name || '').includes('Math') ? 'M' : (t.name || '').includes('Prediction') ? 'P' : (t.pastPaperId ? 'PP' : 'S');
                return `
                  <div class="sh-recent-item" data-go="${destForTest(t)}">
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
            <div class="empty-state" style="border:0;padding:18px 8px;">
              <b>No completed tests yet</b>
              <p>Take a mock or past paper to see your score history here.</p>
            </div>
          `}
        </div>
      </div>
    </div>

    <!-- Clean 4-Tile Quick Start -->
    <div class="sh-section-head">
      <h3>Quick Start</h3>
      <span class="muted small">Jump straight into a mode</span>
    </div>
    <div class="sh-launch-grid sh-launch-4">
      <button class="sh-launch-card" data-go="practice">
        <div class="sh-lc-top"><b>Practice</b><span class="score-badge neutral">Custom</span></div>
        <p>Drill Reading &amp; Writing or Math by skill and difficulty band.</p>
      </button>
      <button class="sh-launch-card" data-go="tests">
        <div class="sh-lc-top"><b>Mock Tests</b><span class="score-badge neutral">98 Qs</span></div>
        <p>Full adaptive Digital SAT with official Bluebook timer and tools.</p>
      </button>
      <button class="sh-launch-card" data-go="pastpapers">
        <div class="sh-lc-top"><b>Past Papers</b><span class="score-badge">2023 March A</span></div>
        <p>54-question R&amp;W past-paper mock (27 Qs · 32 min per module).</p>
      </button>
      <button class="sh-launch-card" data-go="predictions">
        <div class="sh-lc-top"><b>Predictions</b><span class="score-badge neutral">Dec 5 &amp; 19</span></div>
        <p>Targeted R&amp;W and Math-only prediction exams with Desmos.</p>
      </button>
    </div>
  `;

  const scoreEl = $('#sh-score-num', view);
  if (scoreEl && currentScore) {
    const startVal = minScore;
    const endVal = currentScore;
    const t0 = performance.now();
    const dur = 950;
    const tick = nowTs => {
      const p = Math.min(1, (nowTs - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      scoreEl.textContent = Math.round(startVal + (endVal - startVal) * ease);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  view.querySelectorAll('[data-go]').forEach(el => {
    el.onclick = () => nav.go(el.dataset.go);
  });
  $('#home-daily-hw', view)?.addEventListener('click', () => {
    const remaining = Math.min(15, Math.max(5, daily.goal - daily.todayCount));
    launchDailyHomework({
      domains: studyPath?.weak?.map(w => w.domain) || null,
      count: daily.doneToday ? 15 : remaining,
      bandMin: studyPath?.bandMin || 1,
      bandMax: studyPath?.bandMax || 7,
      onComplete: () => renderHome(view),
    });
  });
  $('#home-set-goal', view)?.addEventListener('click', () => {
    openModal(card => {
      card.innerHTML = `
        <h3 style="margin:0 0 6px;">Set Your SAT Goal</h3>
        <p class="muted small" style="margin:0 0 14px;">Track your target score and countdown to test day on your Dashboard.</p>
        <form id="goal-form" style="display:grid;gap:12px;">
          <label style="display:grid;gap:4px;font-size:13px;font-weight:600;">Target Score (400–1600)
            <input type="number" id="goal-score" min="400" max="1600" step="10" placeholder="e.g. 1520" value="${esc(targetScore ?? '')}">
          </label>
          <label style="display:grid;gap:4px;font-size:13px;font-weight:600;">SAT Exam Date
            <input type="date" id="goal-date" value="${esc(examDate)}">
          </label>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button type="button" class="btn-lite small" id="goal-cancel">Cancel</button>
            <button type="submit" class="sh-btn-dark small">Save Goal</button>
          </div>
        </form>
      `;
      $('#goal-cancel', card).onclick = closeModal;
      $('#goal-form', card).onsubmit = e => {
        e.preventDefault();
        const ts = +$('#goal-score', card).value || null;
        const ed = $('#goal-date', card).value || '';
        state.profile = { ...(state.profile || {}), targetScore: ts, examDate: ed, u: Date.now() };
        save();
        closeModal();
        renderHome(view);
      };
    }, { small: true });
  });
}
