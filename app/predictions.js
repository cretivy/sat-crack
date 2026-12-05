// Predictions tab: exclusive Digital SAT predictions tests (e.g. December 5 Predictions),
// section drills, and score reports matching the official Bluebook format.
import { state, save, idbPutMany } from './store.js';
import { bank, addQuestions } from './data.js';
import { startCustomFixedTest, runTest, progressText, timingLabel } from './digital.js';
import { enterExamFullscreen, exitExamFullscreen } from './tools.js';
import { renderReport } from './report.js';
import { mountReview, mountPractice } from './question.js';
import { $, esc, fmtDay, fmtDate, toast, keys, confirmBox, openModal, closeModal } from './util.js';

let view = null;
export const predictionRunning = () => !!view?.querySelector('.runner');

let predData = null;
let predDec19Data = null;
const TIMING = [[1, 'Standard time'], [1.5, 'Time and a half'], [2, 'Double time'], [0, 'Untimed']];
const PRED_TIME_KEY = 'sat-pred-timing';
const getTiming = () => {
  try {
    const v = localStorage.getItem(PRED_TIME_KEY);
    return v == null ? 1 : JSON.parse(v);
  } catch { return 1; }
};
const setTiming = v => {
  try { localStorage.setItem(PRED_TIME_KEY, JSON.stringify(v)); } catch {}
};

async function loadPredictionData() {
  if (!predData || !predData.questions?.length) {
    try {
      const r = await fetch('data/predictions_dec5.json', { cache: 'no-store' });
      if (r.ok) {
        predData = await r.json();
        if (predData?.questions?.length) {
          addQuestions(predData.questions);
          await idbPutMany('questions', predData.questions).catch(() => {});
        }
      }
    } catch (e) {
      console.error('Failed to load predictions_dec5.json', e);
    }
  }
  if (!predDec19Data || !predDec19Data.questions?.length) {
    try {
      const r = await fetch('data/predictions_dec19_math.json', { cache: 'no-store' });
      if (r.ok) {
        predDec19Data = await r.json();
        if (predDec19Data?.questions?.length) {
          addQuestions(predDec19Data.questions);
          await idbPutMany('questions', predDec19Data.questions).catch(() => {});
        }
      }
    } catch (e) {
      console.error('Failed to load predictions_dec19_math.json', e);
    }
  }
  return { predData, predDec19Data };
}

export async function run(t) {
  if (!t.finished) enterExamFullscreen();
  await loadPredictionData();
  const exit = () => {
    exitExamFullscreen();
    keys.ctl = null;
    document.body.classList.remove('testing');
    renderPredictions(view);
    scrollTo(0, 0);
  };
  const report = () => {
    exitExamFullscreen();
    document.body.classList.remove('testing');
    try {
      renderReport(view, t, { onBack: exit });
    } catch (err) {
      console.error('Failed to render prediction score report:', err);
      toast('Failed to render score report: ' + (err.message || 'error'));
      exit();
    }
    scrollTo(0, 0);
  };
  scrollTo(0, 0);
  if (t.finished) return report();
  document.body.classList.add('testing');
  runTest(view, t, exit, report);
}

const isPredTest = t => t && t.kind === 'digital' && !t.deleted && (
  (t.name || '').includes('Prediction') ||
  t.fixedModules?.some(m => m?.ids?.some(id => typeof id === 'string' && (id.startsWith('dec5-') || id.startsWith('dec19-'))))
);

export async function renderPredictions(v) {
  view = v;
  keys.ctl = null;
  try {
    await loadPredictionData();
  } catch (err) {
    console.warn('Error fetching prediction questions:', err);
  }

  const timing = getTiming();
  const allTests = state.tests || [];
  const inProgress = allTests.filter(t => isPredTest(t) && !t.finished && !t.discarded);
  const done = allTests.filter(t => isPredTest(t) && t.finished).sort((a, b) => b.finished - a.finished);

  const rwM1 = predData?.modules?.find(m => m.sec === 'rw' && m.kind === 'm1');
  const rwM2 = predData?.modules?.find(m => m.sec === 'rw' && m.kind === 'm2');

  const rwTime = timing === 0 ? 'untimed' : `${Math.round(64 * timing)} min`;
  const mRwTime = timing === 0 ? 'untimed' : `${Math.round(32 * timing)} min`;
  const mathTime = timing === 0 ? 'untimed' : `${Math.round(70 * timing)} min`;
  const mMathTime = timing === 0 ? 'untimed' : `${Math.round(35 * timing)} min`;

  view.innerHTML = `
    ${inProgress.map(t => `
      <div class="panel resume-card" data-resume="${t.uid}">
        <div>
          <b>${esc(t.name)}</b>
          <div class="muted small">Started ${fmtDay(t.started)} · ${progressText(t)}${timingLabel(t) ? ` · ${timingLabel(t)}` : ''}</div>
        </div>
        <span>
          <button class="btn-lite small" data-discard="${t.uid}">Discard</button>
          <button class="btn">Resume</button>
        </span>
      </div>
    `).join('')}

    <div class="panel pred-hero" style="border-left: 4px solid #0f172a; background: #f8fafc; margin-bottom: 24px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px;">
        <div>
          <span class="chip" style="background: #0f172a; color: #ffffff; font-weight: bold; margin-bottom: 8px; display: inline-block;">NEW · DECEMBER 19 · MATH ONLY</span>
          <h2 style="margin: 4px 0 8px 0; color: #0f172a;">December 19 Predictions (Math Only)</h2>
          <p style="margin: 0 0 12px 0; color: #475569; max-width: 680px; line-height: 1.5;">
            Two full-length Math-only Digital SAT prediction mock exams (<b>Prediction A</b> and <b>Prediction B</b>) built from 77 hard Module 2 prediction questions.
            Includes built-in Desmos graphing calculator, reference sheet, and 200–800 scaled IRT scoring.
          </p>
        </div>
        <div style="text-align: right;">
          <button class="btn-lite small" id="pred-dec19-view-qs" style="margin-top: 4px;">Browse 77 Math Questions</button>
        </div>
      </div>
      <div style="display: flex; gap: 20px; align-items: center; flex-wrap: wrap; border-top: 1px solid #e2e8f0; padding-top: 12px; margin-top: 8px;">
        <span class="small"><b>Format:</b> 2 Math-Only Mocks (44 Qs each · Module 1 &amp; Module 2)</span>
        <span class="small"><b>Tools:</b> Desmos Calculator &amp; Formula Reference</span>
        <span class="small"><b>Scoring:</b> 200–800 Math IRT</span>
      </div>
    </div>

    <h3>Take December 19 Math Predictions</h3>
    <div class="panel" style="margin-bottom: 28px;">
      <div class="test-cards">
        <button class="test-card primary" data-launch="dec19a">
          <b>December 19 Prediction A (Math Only)</b>
          <span class="len">44 questions · ${mathTime}</span>
          <span class="about">Mock Exam A: Module 1 (22 Qs) + Module 2 (22 Qs). Built-in Desmos, reference sheet, and 200–800 Math score report.</span>
        </button>
        <button class="test-card primary" data-launch="dec19b">
          <b>December 19 Prediction B (Math Only)</b>
          <span class="len">44 questions · ${mathTime}</span>
          <span class="about">Mock Exam B: Module 1 (22 Qs) + Module 2 (22 Qs). Fresh set of hard prediction problems with full review &amp; rationales.</span>
        </button>
      </div>

      <h4>Practice Individual Math Modules</h4>
      <p class="small muted">Drill a single 22-question Math module with official timing:</p>
      <div class="single" style="margin-bottom: 12px;">
        <button class="chip" data-launch="dec19am1">Prediction A · Module 1 (22 Qs · ${mMathTime})</button>
        <button class="chip" data-launch="dec19am2">Prediction A · Module 2 (22 Qs · ${mMathTime})</button>
        <button class="chip" data-launch="dec19bm1">Prediction B · Module 1 (22 Qs · ${mMathTime})</button>
        <button class="chip" data-launch="dec19bm2">Prediction B · Module 2 (22 Qs · ${mMathTime})</button>
      </div>
    </div>

    <div class="panel pred-hero" style="border-left: 4px solid #1a73e8; background: #f8fbff; margin-bottom: 24px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px;">
        <div>
          <span class="chip" style="background: #e8f0fe; color: #1a73e8; font-weight: bold; margin-bottom: 8px; display: inline-block;">DECEMBER 5 · READING &amp; WRITING</span>
          <h2 style="margin: 4px 0 8px 0; color: #1a202c;">December 5 Predictions</h2>
          <p style="margin: 0 0 12px 0; color: #4a5568; max-width: 680px; line-height: 1.5;">
            Exclusive Digital SAT prediction exam for December 5. 
            Includes 54 Reading & Writing questions strictly adhering to official College Board specifications, with authentic Bluebook pacing, passage highlighter, and 200–800 scaled IRT scoring.
          </p>
        </div>
        <div style="text-align: right;">
          <button class="btn-lite small" id="pred-view-all-qs" style="margin-top: 4px;">Browse 54 Questions</button>
        </div>
      </div>
      <div style="display: flex; gap: 20px; align-items: center; flex-wrap: wrap; border-top: 1px solid #e2e8f0; padding-top: 12px; margin-top: 8px;">
        <span class="small"><b>Format:</b> 54 Questions (Reading & Writing Modules 1 & 2)</span>
        <span class="small"><b>Interface:</b> Bluebook Mock</span>
        <span class="small"><b>Scoring:</b> 200–800 Scaled IRT</span>
      </div>
    </div>

    <h3>Take December 5 R&amp;W Predictions</h3>
    <div class="panel">
      <div class="test-cards">
        <button class="test-card primary" data-launch="rw">
          <b>December 5 Predictions (Reading & Writing)</b>
          <span class="len">54 questions · ${rwTime}</span>
          <span class="about">Both Reading and Writing prediction modules back-to-back. Official Bluebook timer, tools, and 200–800 scaled score report.</span>
        </button>
      </div>

      <h4>Practice Individual R&amp;W Modules</h4>
      <p class="small muted">Focus on a specific prediction module with official timer and review screen:</p>
      <div class="single" style="margin-bottom: 20px;">
        <button class="chip" data-launch="rwm1">RW Module 1 (27 Qs · ${mRwTime})</button>
        <button class="chip" data-launch="rwm2">RW Module 2 (27 Qs · ${mRwTime})</button>
      </div>

      <div class="test-opts" style="border-top: 1px solid #e2e8f0; padding-top: 16px;">
        <label>Timing 
          <select class="timing pred-timing">
            ${TIMING.map(([v, l]) => `<option value="${v}"${v === timing ? ' selected' : ''}>${l}</option>`).join('')}
          </select>
        </label>
      </div>
    </div>

    <h3>Prediction Test Scores</h3>
    ${done.length ? `
      <div class="table-wrap">
        <table class="data">
          <thead>
            <tr>
              <th>Date &amp; Time</th>
              <th>Test</th>
              <th>R&amp;W</th>
              <th>Math</th>
              <th>Total</th>
              <th>Action</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${done.map(t => `
              <tr data-open="${t.uid}" style="cursor: pointer;" title="Click to view full score report & review questions">
                <td>${fmtDate(t.finished || t.started)}</td>
                <td>${esc(t.name)}${timingLabel(t) ? ` <span class="muted">(${timingLabel(t)})</span>` : ''}</td>
                <td>${t.score?.rw?.scaled ?? '—'}</td>
                <td>${t.score?.math?.scaled ?? '—'}</td>
                <td><b>${t.score?.total ?? '—'}</b></td>
                <td><button class="btn-lite small" data-review="${t.uid}">Review mistakes</button></td>
                <td class="num"><button class="btn-lite small" data-del="${t.uid}" title="Delete this test">Delete</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    ` : '<p class="muted">No completed prediction tests yet. Take a test above to record your score.</p>'}
  `;

  // Timing change handler
  const timingSelect = $('.pred-timing', view);
  if (timingSelect) {
    timingSelect.onchange = e => {
      const tm = +e.target.value;
      setTiming(tm);
      renderPredictions(view);
    };
  }

  // Launch handlers
  view.querySelectorAll('[data-launch]').forEach(btn => {
    btn.onclick = () => {
      const mode = btn.dataset.launch;
      launchPrediction(mode, getTiming());
    };
  });

  // Resume & discard handlers
  view.querySelectorAll('[data-resume]').forEach(card => {
    card.onclick = async e => {
      const t = allTests.find(x => x.uid === card.dataset.resume);
      if (e.target.dataset.discard) {
        e.stopPropagation();
        if (await confirmBox(`Discard this unfinished test (${t.name})? Your answers won't be saved.`, { ok: 'Discard test', cancel: 'Keep test' })) {
          t.discarded = true;
          save();
          renderPredictions(view);
        }
        return;
      }
      run(t);
    };
  });

  // Score report opener & review mistakes
  view.querySelectorAll('[data-open]').forEach(row => {
    row.onclick = async e => {
      if (e.target.dataset.del) return;
      const t = allTests.find(x => x.uid === row.dataset.open);
      if (t) {
        await loadPredictionData();
        renderReport(view, t, { onBack: () => renderPredictions(view) });
      }
    };
  });

  // Score report deletion
  view.querySelectorAll('[data-del]').forEach(btn => {
    btn.onclick = async e => {
      e.stopPropagation();
      const uid = btn.dataset.del;
      const t = allTests.find(x => x.uid === uid);
      if (t && await confirmBox(`Delete this test score (${t.name})?`, { ok: 'Delete', cancel: 'Keep' })) {
        t.deleted = true;
        save();
        renderPredictions(view);
      }
    };
  });

  // Browse all questions modals
  const viewQsBtn = $('#pred-view-all-qs', view);
  if (viewQsBtn) {
    viewQsBtn.onclick = () => showPredictionQuestionsModal();
  }
  const viewDec19Btn = $('#pred-dec19-view-qs', view);
  if (viewDec19Btn) {
    viewDec19Btn.onclick = () => showDec19QuestionsModal();
  }
}

function launchPrediction(mode, timing) {
  if (mode.startsWith('dec19')) {
    if (!predDec19Data || !predDec19Data.mocks) {
      toast('December 19 Math questions are loading. Please try again in a moment.');
      return;
    }
    const mockA = predDec19Data.mocks.a;
    const mockB = predDec19Data.mocks.b;
    let fixedModules = mockA.modules;
    let testName = mockA.name;

    if (mode === 'dec19b') {
      fixedModules = mockB.modules;
      testName = mockB.name;
    } else if (mode === 'dec19am1') {
      fixedModules = [mockA.modules[0]];
      testName = 'December 19 Prediction A (Math Module 1)';
    } else if (mode === 'dec19am2') {
      fixedModules = [mockA.modules[1]];
      testName = 'December 19 Prediction A (Math Module 2)';
    } else if (mode === 'dec19bm1') {
      fixedModules = [mockB.modules[0]];
      testName = 'December 19 Prediction B (Math Module 1)';
    } else if (mode === 'dec19bm2') {
      fixedModules = [mockB.modules[1]];
      testName = 'December 19 Prediction B (Math Module 2)';
    }

    const t = startCustomFixedTest(testName, fixedModules, timing);
    run(t);
    return;
  }

  if (!predData || !predData.modules) {
    toast('Prediction questions are loading. Please try again in a moment.');
    return;
  }
  const rwM1 = predData.modules.find(m => m.sec === 'rw' && m.kind === 'm1');
  const rwM2 = predData.modules.find(m => m.sec === 'rw' && m.kind === 'm2');

  let fixedModules = [rwM1, rwM2];
  let testName = 'December 5 Predictions (Reading & Writing)';

  if (mode === 'rwm1') {
    testName = 'December 5 Predictions (RW Module 1)';
    fixedModules = [rwM1];
  } else if (mode === 'rwm2') {
    testName = 'December 5 Predictions (RW Module 2)';
    fixedModules = [rwM2];
  }

  const t = startCustomFixedTest(testName, fixedModules, timing);
  run(t);
}

function showDec19QuestionsModal() {
  if (!predDec19Data || !predDec19Data.questions) return;
  const qs = predDec19Data.questions;
  const aIds = new Set([...predDec19Data.mocks.a.modules[0].ids, ...predDec19Data.mocks.a.modules[1].ids]);
  const bIds = new Set([...predDec19Data.mocks.b.modules[0].ids, ...predDec19Data.mocks.b.modules[1].ids]);

  openModal(card => {
    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--line); padding-bottom: 12px; margin-bottom: 12px;">
        <h3 style="margin: 0;">December 19 Math Predictions · 77 Questions</h3>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
        <button class="chip pred-filter on" data-f="all">All (77)</button>
        <button class="chip pred-filter" data-f="a">Prediction A (44)</button>
        <button class="chip pred-filter" data-f="b">Prediction B (44)</button>
      </div>
      <div class="table-wrap" style="max-height: 60vh; overflow-y: auto;">
        <table class="data" style="width: 100%;">
          <thead>
            <tr>
              <th style="width: 50px;">#</th>
              <th>Domain</th>
              <th>Skill</th>
              <th>Type</th>
              <th></th>
            </tr>
          </thead>
          <tbody id="pred-q-table-body"></tbody>
        </table>
      </div>
    `;

    const renderTable = f => {
      const filtered = qs.filter(q => {
        if (f === 'a') return aIds.has(q.id);
        if (f === 'b') return bIds.has(q.id);
        return true;
      });
      const tbody = $('#pred-q-table-body', card);
      tbody.innerHTML = filtered.map((q, idx) => `
        <tr>
          <td><b>${idx + 1}</b></td>
          <td><span class="muted small">${esc(q.domain)}</span></td>
          <td>${esc(q.skill)}</td>
          <td><span class="chip small" style="text-transform: uppercase;">${q.type}</span></td>
          <td><button class="btn-lite small view-q-btn" data-qid="${q.id}">View</button></td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.view-q-btn').forEach(btn => {
        btn.onclick = () => {
          const q = bank.byId.get(btn.dataset.qid);
          if (q) {
            openModal(qCard => {
              mountReview(qCard, q, { answer: q.answer[0] });
            });
          }
        };
      });
    };

    renderTable('all');

    card.querySelectorAll('.pred-filter').forEach(btn => {
      btn.onclick = () => {
        card.querySelectorAll('.pred-filter').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        renderTable(btn.dataset.f);
      };
    });
  });
}

function showPredictionQuestionsModal() {
  if (!predData || !predData.questions) return;
  const qs = predData.questions.filter(q => q.section === 'Reading & Writing');

  openModal(card => {
    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--line); padding-bottom: 12px; margin-bottom: 12px;">
        <h3 style="margin: 0;">December 5 Predictions · 54 Reading & Writing Questions</h3>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
        <button class="chip pred-filter on" data-f="all">All (54)</button>
        <button class="chip pred-filter" data-f="rw1">RW Module 1 (27)</button>
        <button class="chip pred-filter" data-f="rw2">RW Module 2 (27)</button>
      </div>
      <div class="table-wrap" style="max-height: 60vh; overflow-y: auto;">
        <table class="data" style="width: 100%;">
          <thead>
            <tr>
              <th style="width: 50px;">#</th>
              <th>Section</th>
              <th>Domain</th>
              <th>Skill</th>
              <th>Type</th>
              <th></th>
            </tr>
          </thead>
          <tbody id="pred-q-table-body"></tbody>
        </table>
      </div>
    `;

    const renderTable = f => {
      const filtered = qs.filter(q => {
        if (f === 'rw1') return q.id.startsWith('dec5-rw1');
        if (f === 'rw2') return q.id.startsWith('dec5-rw2');
        return true;
      });

      const tbody = $('#pred-q-table-body', card);
      tbody.innerHTML = filtered.map((q, idx) => `
        <tr>
          <td><b>${idx + 1}</b></td>
          <td>${esc(q.section)}</td>
          <td><span class="muted small">${esc(q.domain)}</span></td>
          <td>${esc(q.skill)}</td>
          <td><span class="chip small" style="text-transform: uppercase;">${q.type}</span></td>
          <td><button class="btn-lite small view-q-btn" data-qid="${q.id}">View</button></td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.view-q-btn').forEach(btn => {
        btn.onclick = () => {
          const q = bank.byId.get(btn.dataset.qid);
          if (q) {
            openModal(qCard => {
              mountReview(qCard, q, { answer: q.answer[0] });
            });
          }
        };
      });
    };

    renderTable('all');

    card.querySelectorAll('.pred-filter').forEach(btn => {
      btn.onclick = () => {
        card.querySelectorAll('.pred-filter').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        renderTable(btn.dataset.f);
      };
    });
  });
}
