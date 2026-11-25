// Landing page & student overview command center.
import { state } from './store.js';
import { bank } from './data.js';
import { estimateFromPractice } from './scoring.js';
import { getUser } from './firebase.js';
import { esc, pct, n, nav, fmtDate } from './util.js';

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

  view.innerHTML = `
    <section class="landing-hero">
      <div class="hero-glow"></div>
      <div class="hero-grid">
        <div class="hero-copy">
          <span class="hero-eyebrow">
            <span class="eyebrow-dot"></span>
            Digital SAT 2026 · Official Bluebook Format
          </span>
          <h2 class="hero-title">Master the Digital SAT with Official Precision.</h2>
          <p class="hero-sub">
            Full-length adaptive mock tests, ${n(totalBank)}+ College Board questions across 7 difficulty bands,
            curated December 5 predictions, and IRT score analytics.
          </p>
          <div class="hero-actions">
            <button class="hero-btn-primary" data-go="tests">
              Take a Full Mock Test
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
            <button class="hero-btn-secondary" data-go="predictions">December 5 Predictions</button>
            <button class="hero-btn-ghost" data-go="practice">Skill Practice</button>
          </div>
        </div>

        <div class="hero-snapshot">
          <div class="snap-head">
            <div>
              <div class="snap-kicker">${firstName ? `Welcome back, ${esc(firstName)}` : 'Student Snapshot'}</div>
              <div class="snap-title">Readiness Overview</div>
            </div>
            <span class="snap-badge">${lastTest ? 'Active' : 'Ready'}</span>
          </div>

          <div class="snap-score-box">
            <div>
              <div class="snap-label">${lastTest?.score?.total ? 'Latest Mock Score' : 'Estimated Score'}</div>
              <div class="snap-big">${lastTest?.score?.total ?? estTotal ?? '—'}</div>
            </div>
            <div class="snap-sub-scores">
              <div><span>R&amp;W</span><b>${lastTest?.score?.rw?.scaled ?? estRw?.scaled ?? '—'}</b></div>
              <div><span>Math</span><b>${lastTest?.score?.math?.scaled ?? estMath?.scaled ?? '—'}</b></div>
            </div>
          </div>

          <div class="snap-stats">
            <div class="snap-stat">
              <span>Solved</span>
              <b>${n(H.length)}</b>
            </div>
            <div class="snap-stat">
              <span>Accuracy</span>
              <b>${H.length ? acc + '%' : '—'}</b>
            </div>
            <div class="snap-stat">
              <span>Streak</span>
              <b>${streak}</b>
            </div>
            <div class="snap-stat">
              <span>Mocks Done</span>
              <b>${doneTests.length}</b>
            </div>
          </div>

          ${inProgress.length ? `
            <button class="snap-resume" data-go="tests">
              <span class="pulse-dot"></span>
              <span>In-progress test available · Resume</span>
              <span>→</span>
            </button>
          ` : lastTest ? `
            <div class="snap-last">Last completed: ${esc(lastTest.name)} · ${fmtDate(lastTest.finished)}</div>
          ` : `
            <div class="snap-last">Start a mock test or 20+ practice questions to unlock score estimates.</div>
          `}
        </div>
      </div>
    </section>

    <section class="landing-metrics">
      <div class="metric-item">
        <b>${n(totalBank)}+</b>
        <span>Official SAT Questions</span>
      </div>
      <div class="metric-item">
        <b>7 Bands</b>
        <span>Calibrated Difficulty Levels</span>
      </div>
      <div class="metric-item">
        <b>IRT 3PL</b>
        <span>College Board Scoring Model</span>
      </div>
      <div class="metric-item">
        <b>Desmos</b>
        <span>Built-in Graphing Calculator</span>
      </div>
    </section>

    <section class="landing-section">
      <div class="section-head">
        <span class="section-kicker">Platform Capabilities</span>
        <h3>Everything you need to score 1500+</h3>
        <p>Built from the ground up to mirror the exact College Board testing interface and diagnostic depth.</p>
      </div>

      <div class="bento-grid">
        <article class="bento-card" data-go="tests">
          <div class="bento-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
          </div>
          <h4>Authentic Bluebook Runner</h4>
          <p>Section-adaptive Module 1 to Module 2 routing, 10-minute break timer, passage highlighter, answer eliminator, and built-in Desmos.</p>
          <span class="bento-link">Launch Mock Tests →</span>
        </article>

        <article class="bento-card" data-go="predictions">
          <div class="bento-icon accent">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>
          </div>
          <h4>December 5 Predictions</h4>
          <p>High-yield Reading &amp; Writing prediction modules engineered to match upcoming exam patterns and phrasing.</p>
          <span class="bento-link">Open Predictions →</span>
        </article>

        <article class="bento-card" data-go="stats">
          <div class="bento-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
          </div>
          <h4>IRT 3PL Score Analytics</h4>
          <p>Ability-weighted 200–800 scoring with confidence ranges, pacing bar charts, and domain-by-domain accuracy tracking.</p>
          <span class="bento-link">View Analytics →</span>
        </article>

        <article class="bento-card" data-go="browse">
          <div class="bento-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
          </div>
          <h4>7-Band Question Bank</h4>
          <p>Browse and filter every question by section, domain, skill, and difficulty band (1–7) with complete official rationales.</p>
          <span class="bento-link">Browse Bank →</span>
        </article>

        <article class="bento-card" data-go="practice">
          <div class="bento-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </div>
          <h4>Targeted Skill Drills</h4>
          <p>Focus on your weakest domains or hardest Band 6–7 questions with instant feedback, personal notes, and mistake redos.</p>
          <span class="bento-link">Start Practicing →</span>
        </article>

        <article class="bento-card" data-go="plan">
          <div class="bento-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          </div>
          <h4>Personalized Study Plan</h4>
          <p>Set your target score and test date to generate a focused roadmap prioritizing high-impact skills.</p>
          <span class="bento-link">Build Study Plan →</span>
        </article>
      </div>
    </section>

    <section class="landing-section">
      <div class="steps-card">
        <div class="section-head compact">
          <span class="section-kicker">Workflow</span>
          <h3>A proven 3-step loop to raise your score</h3>
        </div>
        <div class="steps-grid">
          <div class="step-box">
            <span class="step-num">01</span>
            <h4>Simulate Real Conditions</h4>
            <p>Take an adaptive full-length mock or a timed December 5 Prediction module with zero distractions.</p>
          </div>
          <div class="step-box">
            <span class="step-num">02</span>
            <h4>Review Every Mistake</h4>
            <p>Inspect your exact answer vs. the correct answer, pacing per question, and official step-by-step rationales.</p>
          </div>
          <div class="step-box">
            <span class="step-num">03</span>
            <h4>Drill Weakest Skills</h4>
            <p>Target the exact skills costing you points and track your estimated score climb in real time.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="cta-banner">
      <div>
        <h3>Ready to test your current SAT score?</h3>
        <p>Your progress, timers, and score reports are automatically saved to your personal account.</p>
      </div>
      <div class="cta-banner-actions">
        <button class="hero-btn-primary" data-go="tests">Start Mock Test</button>
        <button class="btn-lite" data-go="predictions">Try Predictions</button>
      </div>
    </section>
  `;

  view.querySelectorAll('[data-go]').forEach(el => {
    el.onclick = () => nav.go(el.dataset.go);
  });
}
