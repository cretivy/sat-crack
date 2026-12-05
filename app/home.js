// Home workspace: real student progress, active tests, quick-start exams, and skill focus.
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

  // Compute weakest skills with >= 3 attempts
  const bySkill = {};
  for (const x of withBand) {
    const k = x.q.skill;
    if (!k) continue;
    const row = (bySkill[k] ||= { skill: k, section: x.q.section, right: 0, n: 0 });
    row.n++;
    if (x.correct) row.right++;
  }
  const weakSkills = Object.values(bySkill)
    .filter(s => s.n >= 3)
    .sort((a, b) => (a.right / a.n) - (b.right / b.n))
    .slice(0, 4);

  const firstName = user?.displayName ? user.displayName.split(' ')[0] : (user?.email ? user.email.split('@')[0] : null);
  const totalBank = bank.Q.length || 2000;

  view.innerHTML = `
    <div class="dash-top">
      <div>
        <h2>${firstName ? `Welcome back, ${esc(firstName)}` : 'SAT Practice Workspace'}</h2>
        <p class="muted">Pick up where you left off or start a timed Bluebook simulation.</p>
      </div>
      <div class="dash-top-actions">
        <button class="btn-lite" data-go="practice">Quick Practice</button>
        <button class="btn" data-go="tests">New Mock Test</button>
      </div>
    </div>

    ${inProgress.length ? `
      <div class="dash-resume-list">
        ${inProgress.slice(0, 2).map(t => `
          <div class="panel resume-card">
            <div>
              <b>${esc(t.name)}</b>
              <div class="muted small">Started ${fmtDate(t.started)} · ${progressText(t)}${timingLabel(t) ? ` · ${timingLabel(t)}` : ''}</div>
            </div>
            <button class="btn small" data-go="${(t.name || '').includes('Prediction') ? 'predictions' : 'tests'}">Resume</button>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <div class="dash-kpis">
      <div class="dash-kpi">
        <span class="dash-kpi-lbl">${latestTest?.score?.total ? 'Latest Mock Score' : 'Estimated Total'}</span>
        <strong class="dash-kpi-val">${latestTest?.score?.total ?? estTotal ?? '—'}</strong>
        <span class="dash-kpi-sub">${latestTest?.score?.rw?.scaled || estRw?.scaled ? `R&W ${latestTest?.score?.rw?.scaled ?? estRw?.scaled ?? '—'} · Math ${latestTest?.score?.math?.scaled ?? estMath?.scaled ?? '—'}` : 'Solve 20+ per section'}</span>
      </div>
      <div class="dash-kpi">
        <span class="dash-kpi-lbl">Questions Solved</span>
        <strong class="dash-kpi-val">${n(H.length)}</strong>
        <span class="dash-kpi-sub">${n(A.size)} of ${n(totalBank)} unique seen</span>
      </div>
      <div class="dash-kpi">
        <span class="dash-kpi-lbl">Overall Accuracy</span>
        <strong class="dash-kpi-val">${H.length ? acc + '%' : '—'}</strong>
        <span class="dash-kpi-sub">${right} correct answers</span>
      </div>
      <div class="dash-kpi">
        <span class="dash-kpi-lbl">Current Streak</span>
        <strong class="dash-kpi-val">${streak}</strong>
        <span class="dash-kpi-sub">${doneTests.length} mock test${doneTests.length === 1 ? '' : 's'} completed</span>
      </div>
    </div>

    <div class="dash-section-head">
      <h3>Recommended Practice &amp; Predictions</h3>
      <span class="muted small">Official Bluebook format · Timed &amp; scored</span>
    </div>
    <div class="dash-exam-grid">
      <button class="test-card primary" data-go="tests">
        <div class="test-card-top">
          <b>Full-Length Digital SAT</b>
          <span class="score-badge neutral">Adaptive</span>
        </div>
        <span class="len">98 questions · 2 h 14 min + 10-min break</span>
        <span class="about">Complete Reading &amp; Writing and Math sections with adaptive Module 2 routing and Desmos.</span>
      </button>

      <button class="test-card" data-go="predictions">
        <div class="test-card-top">
          <b>December 19 Predictions</b>
          <span class="score-badge">Math Only · A &amp; B</span>
        </div>
        <span class="len">2 full mocks · 44 questions each</span>
        <span class="about">Prediction A and Prediction B Math-only exams with Desmos, formula sheet, and 200–800 IRT scoring.</span>
      </button>

      <button class="test-card" data-go="predictions">
        <div class="test-card-top">
          <b>December 5 Predictions</b>
          <span class="score-badge neutral">R&amp;W</span>
        </div>
        <span class="len">54 questions · 64 min</span>
        <span class="about">Curated Reading &amp; Writing Modules 1 &amp; 2 with passage highlighting and official score report.</span>
      </button>
    </div>

    <div class="dash-columns">
      <div class="panel dash-col">
        <div class="dash-col-head">
          <h3>Recent Test Scores</h3>
          <button class="linkbtn" data-go="tests">View all</button>
        </div>
        ${doneTests.length ? `
          <div class="dash-recent-list">
            ${doneTests.slice(0, 5).map(t => `
              <div class="dash-recent-row" data-go="${(t.name || '').includes('Prediction') ? 'predictions' : 'tests'}">
                <div>
                  <b>${esc(t.name)}</b>
                  <div class="muted small">${fmtDate(t.finished || t.started)}</div>
                </div>
                <div class="dash-recent-score">
                  <b>${t.score?.total ?? '—'}</b>
                  <span class="muted small">${t.score?.rw?.scaled ? `R&W ${t.score.rw.scaled}` : ''}${t.score?.rw?.scaled && t.score?.math?.scaled ? ' · ' : ''}${t.score?.math?.scaled ? `Math ${t.score.math.scaled}` : ''}</span>
                </div>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="empty-state" style="border: 0; padding: 18px 8px;">
            <b>No completed mock tests yet</b>
            <p>Finish a practice test or prediction module to see your score history and mistake review here.</p>
            <button class="btn-lite small" data-go="tests">Go to Tests</button>
          </div>
        `}
      </div>

      <div class="panel dash-col">
        <div class="dash-col-head">
          <h3>Focus Skills</h3>
          <button class="linkbtn" data-go="stats">Full stats</button>
        </div>
        ${weakSkills.length ? `
          <div class="dash-skills-list">
            ${weakSkills.map(s => {
              const p = pct(s.right, s.n);
              return `
                <div class="dash-skill-row">
                  <div class="dash-skill-top">
                    <span>${esc(s.skill)}</span>
                    <b>${p}% <span class="muted small">(${s.right}/${s.n})</span></b>
                  </div>
                  <div class="bar"><i style="width:${p}%"></i></div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="empty-state" style="border: 0; padding: 18px 8px;">
            <b>Skill breakdown unlocks soon</b>
            <p>Answer at least 3 questions in a skill during practice or mock tests to identify weak areas.</p>
            <button class="btn-lite small" data-go="practice">Start Practice</button>
          </div>
        `}
      </div>
    </div>
  `;

  view.querySelectorAll('[data-go]').forEach(el => {
    el.onclick = () => nav.go(el.dataset.go);
  });
}
