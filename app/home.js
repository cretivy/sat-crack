// Home Dashboard: Royal Navy & Bluebook-inspired SAT student portal.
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
  const rwScore = latestTest?.score?.rw?.scaled ?? estRw?.scaled ?? null;
  const mathScore = latestTest?.score?.math?.scaled ?? estMath?.scaled ?? null;

  // SVG circular score ring (400..1600 scale)
  const ringPct = currentScore ? Math.max(0.08, Math.min(1, (currentScore - 400) / 1200)) : 0;
  const circumference = 2 * Math.PI * 46;
  const dashOffset = circumference * (1 - ringPct);

  // Weakest skills with >= 3 attempts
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
    <section class="portal-hero">
      <div class="portal-hero-left">
        <div class="portal-badge-row">
          <span class="portal-pill gold">DEC 19 PREDICTIONS LIVE</span>
          <span class="portal-pill">${n(totalBank)}+ Official Questions</span>
        </div>
        <h2>${firstName ? `Welcome back, ${esc(firstName)}` : 'Digital SAT Prep Portal'}</h2>
        <p>Full-length adaptive Bluebook mock exams, December 19 Math &amp; December 5 R&amp;W predictions, and official IRT score analytics.</p>
        <div class="portal-hero-btns">
          <button class="portal-btn-primary" data-go="tests">Start Full Mock Test</button>
          <button class="portal-btn-gold" data-go="predictions">December 19 Predictions</button>
          <button class="portal-btn-outline" data-go="practice">Skill Practice</button>
        </div>
      </div>

      <div class="portal-score-card">
        <div class="portal-ring-wrap">
          <svg viewBox="0 0 110 110" class="portal-ring">
            <circle cx="55" cy="55" r="46" class="ring-track"></circle>
            <circle cx="55" cy="55" r="46" class="ring-fill"
              stroke-dasharray="${circumference.toFixed(1)}"
              stroke-dashoffset="${dashOffset.toFixed(1)}"></circle>
          </svg>
          <div class="portal-ring-center">
            <span class="ring-val">${currentScore ?? '—'}</span>
            <span class="ring-max">/ 1600</span>
          </div>
        </div>
        <div class="portal-score-details">
          <div class="psd-title">${latestTest?.score?.total ? 'Latest Mock Score' : 'Estimated SAT Score'}</div>
          <div class="psd-bar-group">
            <div class="psd-bar-row">
              <span>R&amp;W</span>
              <div class="psd-track"><div class="psd-fill rw" style="width:${rwScore ? Math.round(((rwScore - 200) / 600) * 100) : 0}%"></div></div>
              <b>${rwScore ?? '—'}</b>
            </div>
            <div class="psd-bar-row">
              <span>Math</span>
              <div class="psd-track"><div class="psd-fill math" style="width:${mathScore ? Math.round(((mathScore - 200) / 600) * 100) : 0}%"></div></div>
              <b>${mathScore ?? '—'}</b>
            </div>
          </div>
          <div class="psd-meta">${H.length} solved · ${H.length ? acc + '% accuracy' : '0% accuracy'} · ${streak} streak</div>
        </div>
      </div>
    </section>

    ${inProgress.length ? `
      <div class="portal-resume-wrap">
        ${inProgress.slice(0, 2).map(t => `
          <div class="panel resume-card">
            <div>
              <b>${esc(t.name)}</b>
              <div class="muted small">Started ${fmtDate(t.started)} · ${progressText(t)}${timingLabel(t) ? ` · ${timingLabel(t)}` : ''}</div>
            </div>
            <button class="btn small" data-go="${(t.name || '').includes('Prediction') ? 'predictions' : 'tests'}">Resume Test</button>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <div class="portal-stats-row">
      <div class="pstat-card blue">
        <span class="pstat-lbl">Questions Solved</span>
        <strong class="pstat-val">${n(H.length)}</strong>
        <span class="pstat-sub">${n(A.size)} of ${n(totalBank)} unique seen</span>
      </div>
      <div class="pstat-card teal">
        <span class="pstat-lbl">Accuracy Rate</span>
        <strong class="pstat-val">${H.length ? acc + '%' : '—'}</strong>
        <span class="pstat-sub">${right} correct answers</span>
      </div>
      <div class="pstat-card gold">
        <span class="pstat-lbl">Mocks Completed</span>
        <strong class="pstat-val">${doneTests.length}</strong>
        <span class="pstat-sub">${doneTests.length ? `Last: ${fmtDate(doneTests[0].finished)}` : 'No mocks yet'}</span>
      </div>
      <div class="pstat-card navy">
        <span class="pstat-lbl">Current Streak</span>
        <strong class="pstat-val">${streak}</strong>
        <span class="pstat-sub">Consecutive correct</span>
      </div>
    </div>

    <div class="portal-sec-head">
      <div>
        <span class="page-kicker">Exam Center</span>
        <h3>Mock Tests &amp; Predictions</h3>
      </div>
      <button class="linkbtn" data-go="browse">Browse ${n(totalBank)}+ Questions →</button>
    </div>

    <div class="portal-exam-grid">
      <button class="pexam-card tone-gold" data-go="predictions">
        <div class="pexam-top">
          <span class="pexam-tag gold">Dec 19 · Math Only</span>
          <span class="pexam-arrow">→</span>
        </div>
        <h4>December 19 Predictions (A &amp; B)</h4>
        <p>Two full 44-question Math-only mocks built from 77 hard Module 2 prediction problems with Desmos.</p>
        <div class="pexam-foot">
          <span>2 Full Mocks</span>
          <span>70 min each</span>
          <span>200–800 Math IRT</span>
        </div>
      </button>

      <button class="pexam-card tone-blue" data-go="tests">
        <div class="pexam-top">
          <span class="pexam-tag blue">Official Bluebook</span>
          <span class="pexam-arrow">→</span>
        </div>
        <h4>Full-Length Adaptive SAT</h4>
        <p>Complete Reading &amp; Writing + Math test with adaptive Module 2 routing, 10-min break, and Desmos.</p>
        <div class="pexam-foot">
          <span>98 Questions</span>
          <span>2h 14m</span>
          <span>400–1600 Scale</span>
        </div>
      </button>

      <button class="pexam-card tone-teal" data-go="predictions">
        <div class="pexam-top">
          <span class="pexam-tag teal">Dec 5 · R&amp;W</span>
          <span class="pexam-arrow">→</span>
        </div>
        <h4>December 5 Predictions (R&amp;W)</h4>
        <p>54 curated Reading &amp; Writing questions across Modules 1 &amp; 2 with passage highlighting and explanations.</p>
        <div class="pexam-foot">
          <span>54 Questions</span>
          <span>64 min</span>
          <span>200–800 R&amp;W IRT</span>
        </div>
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
          <h3>Skill Accuracy</h3>
          <button class="linkbtn" data-go="stats">Full stats</button>
        </div>
        ${weakSkills.length ? `
          <div class="dash-skills-list">
            ${weakSkills.map(s => {
              const p = pct(s.right, s.n);
              const barCls = p >= 80 ? 'ok' : p >= 60 ? 'warn' : 'bad';
              return `
                <div class="dash-skill-row">
                  <div class="dash-skill-top">
                    <span>${esc(s.skill)}</span>
                    <b>${p}% <span class="muted small">(${s.right}/${s.n})</span></b>
                  </div>
                  <div class="bar"><i class="fill-${barCls}" style="width:${p}%"></i></div>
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
