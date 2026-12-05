// AstroWind-inspired Editorial Home Page & Student Portal for SAT Crack.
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

  view.innerHTML = `
    <div class="aw-page">
      ${inProgress.length ? `
        <div class="aw-resume-wrap">
          ${inProgress.slice(0, 2).map(t => `
            <div class="panel resume-card">
              <div>
                <b>${esc(t.name)}</b>
                <div class="muted small">Started ${fmtDate(t.started)} · ${progressText(t)}${timingLabel(t) ? ` · ${timingLabel(t)}` : ''}</div>
              </div>
              <button class="aw-btn-primary small" data-go="${(t.name || '').includes('Prediction') ? 'predictions' : 'tests'}">Resume Test</button>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Hero Section (AstroWind Centered Editorial) -->
      <section class="aw-hero">
        <div class="aw-hero-copy">
          <h2 class="aw-hero-title">
            Free Digital SAT practice<br>
            built for <span class="aw-accent">1500+ scores</span>
          </h2>
          <p class="aw-hero-sub">
            <b>SAT Crack</b> gives you the authentic College Board Bluebook experience, ${n(totalBank)}+ official questions,
            December 19 Math &amp; December 5 R&amp;W predictions, and calibrated IRT analytics.
          </p>
          <div class="aw-hero-actions">
            <button class="aw-btn-primary" data-go="tests">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              Start Full Mock Test
            </button>
            <button class="aw-btn-secondary" data-go="predictions">December 19 Predictions</button>
          </div>
        </div>
        <div class="aw-hero-media">
          <img src="icons/hero-sat.jpg" alt="SAT Crack Bluebook Test & Analytics Showcase" loading="eager">
        </div>
      </section>

      <!-- Note Strip -->
      <section class="aw-note-strip">
        <div class="aw-note-inner">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
          <span><b>New Release:</b> December 19 Math Predictions (Mock A &amp; Mock B) are now live with built-in Desmos &amp; 200–800 IRT scoring.</span>
        </div>
      </section>

      ${H.length || doneTests.length ? `
      <!-- Live Student Snapshot Strip -->
      <section class="aw-student-bar">
        <div class="aw-sb-head">
          <span>${firstName ? `${esc(firstName)}'s Progress` : 'Your Progress'}</span>
          <button class="linkbtn" data-go="stats">Detailed Analytics →</button>
        </div>
        <div class="aw-sb-grid">
          <div class="aw-sb-item"><span>Latest / Est. Score</span><b>${currentScore ?? '—'}</b></div>
          <div class="aw-sb-item"><span>Questions Solved</span><b>${n(H.length)}</b></div>
          <div class="aw-sb-item"><span>Accuracy</span><b>${H.length ? acc + '%' : '—'}</b></div>
          <div class="aw-sb-item"><span>Mocks Completed</span><b>${doneTests.length}</b></div>
        </div>
      </section>
      ` : ''}

      <!-- Features Section (2-column AstroWind Icon Grid) -->
      <section class="aw-section">
        <div class="aw-sec-head">
          <span class="aw-tagline">Features</span>
          <h3>What you get with SAT Crack</h3>
          <p>Everything required to simulate real test day, diagnose weak skills, and raise your score efficiently.</p>
        </div>

        <div class="aw-features-grid">
          <div class="aw-feat-item" data-go="tests">
            <div class="aw-feat-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
            </div>
            <div>
              <h4>Authentic Bluebook Interface</h4>
              <p>Split-pane Reading &amp; Writing passages, built-in Desmos graphing calculator, formula reference sheet, and adaptive Module 2 routing.</p>
            </div>
          </div>

          <div class="aw-feat-item" data-go="predictions">
            <div class="aw-feat-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>
            </div>
            <div>
              <h4>December 19 &amp; 5 Predictions</h4>
              <p>Two full-length December 19 Math-only mock exams (A &amp; B) plus December 5 Reading &amp; Writing predictions with step-by-step rationales.</p>
            </div>
          </div>

          <div class="aw-feat-item" data-go="stats">
            <div class="aw-feat-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
            </div>
            <div>
              <h4>Calibrated IRT 3PL Scoring</h4>
              <p>True ability estimation on the 200–800 scale per section, calibrated against official College Board practice tests 4–11.</p>
            </div>
          </div>

          <div class="aw-feat-item" data-go="browse">
            <div class="aw-feat-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
            </div>
            <div>
              <h4>${n(totalBank)}+ Question Bank</h4>
              <p>Filter every question by section, domain, skill, and difficulty band (1–7) with complete official explanations and personal notes.</p>
            </div>
          </div>

          <div class="aw-feat-item" data-go="practice">
            <div class="aw-feat-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
            </div>
            <div>
              <h4>Distraction-Free Exam Mode</h4>
              <p>Automatic Fullscreen mode, gentle Web Audio 5-minute warning chimes, passage highlighting, and answer choice elimination.</p>
            </div>
          </div>

          <div class="aw-feat-item" data-go="plan">
            <div class="aw-feat-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path></svg>
            </div>
            <div>
              <h4>Instant Cloud Sync</h4>
              <p>Every answer, timer state, and score report is saved per account so you can pause anytime and resume from the exact question.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Content Showcase Band (Soft Blue Background + Photo) -->
      <section class="aw-band-soft">
        <div class="aw-content-grid">
          <div class="aw-content-media">
            <img src="icons/feature-prep.jpg" alt="Focused Digital SAT study workspace" loading="lazy">
          </div>
          <div class="aw-content-copy">
            <span class="aw-tagline">Built for Precision</span>
            <h3>Review every mistake, master every band</h3>
            <p class="aw-content-desc">Don't just take tests—understand exactly why you missed a question and how many seconds each problem took.</p>
            <ul class="aw-checklist">
              <li>
                <span class="aw-check"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
                <div><b>Side-by-side Answer Comparison:</b> Inspect your answer vs. the official key with full rationales.</div>
              </li>
              <li>
                <span class="aw-check"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
                <div><b>Question-by-Question Pacing:</b> Spot time sinks across Module 1 and Module 2 with visual timing bars.</div>
              </li>
              <li>
                <span class="aw-check"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
                <div><b>One-Click Mistake Redo:</b> Re-practice only the questions you missed or focus on your 3 weakest skills.</div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Steps Timeline + Visual -->
      <section class="aw-section">
        <div class="aw-steps-grid">
          <div class="aw-steps-list">
            <span class="aw-tagline">How It Works</span>
            <h3>Get your dream SAT score in 3 clear steps</h3>

            <div class="aw-step">
              <div class="aw-step-node">1</div>
              <div class="aw-step-body">
                <h4>Step 1: Simulate Real Exam Day</h4>
                <p>Choose a full-length adaptive mock test or launch December 19 Math Predictions A &amp; B under official timing.</p>
              </div>
            </div>

            <div class="aw-step">
              <div class="aw-step-node">2</div>
              <div class="aw-step-body">
                <h4>Step 2: Diagnose Your Gaps</h4>
                <p>Open your score report to view exact timestamps, IRT ability estimates, and domain-by-domain accuracy.</p>
              </div>
            </div>

            <div class="aw-step last">
              <div class="aw-step-node">✓</div>
              <div class="aw-step-body">
                <h4>Step 3: Drill &amp; Master</h4>
                <p>Target Band 6–7 questions in your weakest skills until your estimated score reaches your goal.</p>
              </div>
            </div>
          </div>

          <div class="aw-steps-media" style="padding: 24px;">
            <svg viewBox="0 0 360 280" width="100%" role="img" aria-label="SAT Score Progression Chart">
              <text x="16" y="24" font-size="13" font-weight="700" fill="#0f172a">Typical Score Progression</text>
              <text x="16" y="42" font-size="11" fill="#64748b">Diagnostic Mock → Mistake Review → Targeted Practice</text>
              <line x1="36" y1="75" x2="340" y2="75" stroke="#e2e8f0" stroke-width="1"/>
              <line x1="36" y1="125" x2="340" y2="125" stroke="#e2e8f0" stroke-width="1"/>
              <line x1="36" y1="175" x2="340" y2="175" stroke="#e2e8f0" stroke-width="1"/>
              <line x1="36" y1="225" x2="340" y2="225" stroke="#e2e8f0" stroke-width="1"/>
              <text x="28" y="79" font-size="10" text-anchor="end" fill="#64748b">1600</text>
              <text x="28" y="129" font-size="10" text-anchor="end" fill="#64748b">1400</text>
              <text x="28" y="179" font-size="10" text-anchor="end" fill="#64748b">1200</text>
              <text x="28" y="229" font-size="10" text-anchor="end" fill="#64748b">1000</text>
              <path d="M 56,190 L 145,152 L 235,112 L 320,86 L 320,225 L 56,225 Z" fill="#eff6ff"/>
              <polyline points="56,190 145,152 235,112 320,86" fill="none" stroke="#0161ef" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="56" cy="190" r="5" fill="#ffffff" stroke="#0161ef" stroke-width="2.5"/>
              <circle cx="145" cy="152" r="5" fill="#ffffff" stroke="#0161ef" stroke-width="2.5"/>
              <circle cx="235" cy="112" r="5" fill="#ffffff" stroke="#0161ef" stroke-width="2.5"/>
              <circle cx="320" cy="86" r="6" fill="#0161ef"/>
              <text x="56" y="178" font-size="11" font-weight="700" text-anchor="middle" fill="#334155">1140</text>
              <text x="145" y="140" font-size="11" font-weight="700" text-anchor="middle" fill="#334155">1290</text>
              <text x="235" y="100" font-size="11" font-weight="700" text-anchor="middle" fill="#334155">1450</text>
              <text x="320" y="72" font-size="12" font-weight="800" text-anchor="middle" fill="#0161ef">1550</text>
              <text x="56" y="248" font-size="10.5" text-anchor="middle" fill="#64748b">Mock 1</text>
              <text x="145" y="248" font-size="10.5" text-anchor="middle" fill="#64748b">Week 2</text>
              <text x="235" y="248" font-size="10.5" text-anchor="middle" fill="#64748b">Week 4</text>
              <text x="320" y="248" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0161ef">Test Day</text>
            </svg>
          </div>
        </div>
      </section>

      <!-- Stats Strip -->
      <section class="aw-stats-band">
        <div class="aw-stat-col"><b>${n(totalBank)}+</b><span>Official Questions</span></div>
        <div class="aw-stat-col"><b>77</b><span>Dec 19 Math Predictions</span></div>
        <div class="aw-stat-col"><b>400–1600</b><span>IRT Calibrated Scale</span></div>
        <div class="aw-stat-col"><b>100%</b><span>Free &amp; Cloud Synced</span></div>
      </section>

      <!-- FAQs -->
      <section class="aw-section">
        <div class="aw-sec-head">
          <span class="aw-tagline">FAQs</span>
          <h3>Frequently Asked Questions</h3>
        </div>
        <div class="aw-faq-grid">
          <div class="aw-faq-item">
            <h4>How accurate are the IRT score estimates?</h4>
            <p>Scores are estimated using 3-parameter Item Response Theory calibrated on official College Board Practice Tests 4–11, typically accurate within a few tens of points.</p>
          </div>
          <div class="aw-faq-item">
            <h4>What is inside December 19 Predictions?</h4>
            <p>Two full 44-question Math-only mock tests (Prediction A and Prediction B) built from 77 hard Module 2 prediction problems with Desmos and full explanations.</p>
          </div>
          <div class="aw-faq-item">
            <h4>Can I pause a test and resume later?</h4>
            <p>Yes. Your current question, selected answers, highlights, and remaining timer are automatically saved to your account so you can resume anytime.</p>
          </div>
          <div class="aw-faq-item">
            <h4>Is my progress isolated to my account?</h4>
            <p>Yes. Every student's tests, scores, and practice history are strictly isolated to their own signed-in account and synced across devices.</p>
          </div>
        </div>
      </section>

      <!-- Call To Action -->
      <section class="aw-cta-wrap">
        <div class="aw-cta-card">
          <h3>Ready to test your SAT score?</h3>
          <p>Start a full adaptive Bluebook mock or try December 19 Math Predictions right now.</p>
          <div class="aw-hero-actions" style="margin-top: 20px;">
            <button class="aw-btn-primary" data-go="tests">Start Mock Test</button>
            <button class="aw-btn-secondary" data-go="predictions">Try Predictions</button>
          </div>
        </div>
      </section>
    </div>
  `;

  view.querySelectorAll('[data-go]').forEach(el => {
    el.onclick = () => nav.go(el.dataset.go);
  });
}
