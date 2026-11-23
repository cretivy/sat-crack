// Predictions tab: exclusive Digital SAT predictions tests (e.g. December 5 Predictions),
// section drills, and score reports matching the official Bluebook format.
import { state, save, idbPutMany } from './store.js';
import { bank, addQuestions } from './data.js';
import { startCustomFixedTest, runTest, progressText, timingLabel } from './digital.js';
import { renderReport } from './report.js';
import { mountQuestion } from './question.js';
import { $, esc, fmtDay, toast, keys, confirmBox, openModal, closeModal } from './util.js';

let view = null;
export const predictionRunning = () => !!view?.querySelector('.runner');

let predData = null;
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
  if (predData && predData.questions?.length === 98) return predData;
  try {
    const r = await fetch('data/predictions_dec5.json');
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
  return predData;
}

export function run(t) {
  runTest(
    view,
    t,
    () => renderPredictions(view),
    () => renderReport(view, t, { onBack: () => renderPredictions(view) })
  );
}

const isPredTest = t => t.kind === 'digital' && !t.deleted && (
  t.name.includes('Prediction') ||
  t.fixedModules?.some(m => m.ids?.some(id => id.startsWith('dec5-')))
);

export async function renderPredictions(v) {
  view = v;
  keys.ctl = null;
  await loadPredictionData();

  const timing = getTiming();
  const allTests = state.tests || [];
  const inProgress = allTests.filter(t => isPredTest(t) && !t.finished && !t.discarded);
  const done = allTests.filter(t => isPredTest(t) && t.finished).sort((a, b) => b.finished - a.finished);

  const rwM1 = predData?.modules?.find(m => m.sec === 'rw' && m.kind === 'm1');
  const rwM2 = predData?.modules?.find(m => m.sec === 'rw' && m.kind === 'm2');
  const mathM1 = predData?.modules?.find(m => m.sec === 'math' && m.kind === 'm1');
  const mathM2 = predData?.modules?.find(m => m.sec === 'math' && m.kind === 'm2');

  const fullTime = timing === 0 ? 'untimed' : `${Math.round(134 * timing)} min + 10-min break`;
  const rwTime = timing === 0 ? 'untimed' : `${Math.round(64 * timing)} min`;
  const mathTime = timing === 0 ? 'untimed' : `${Math.round(70 * timing)} min`;
  const mRwTime = timing === 0 ? 'untimed' : `${Math.round(32 * timing)} min`;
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

    <div class="panel pred-hero" style="border-left: 4px solid #1a73e8; background: #f8fbff; margin-bottom: 24px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px;">
        <div>
          <span class="chip" style="background: #e8f0fe; color: #1a73e8; font-weight: bold; margin-bottom: 8px; display: inline-block;">NEW · EXAM PREDICTIONS</span>
          <h2 style="margin: 4px 0 8px 0; color: #1a202c;">December 5 Predictions</h2>
          <p style="margin: 0 0 12px 0; color: #4a5568; max-width: 680px; line-height: 1.5;">
            Exclusive Digital SAT prediction test prepared for the upcoming December exam. 
            Includes 98 newly compiled questions adhering strictly to College Board specifications, with authentic Bluebook pacing, built-in Desmos graphing calculator, formula sheets, and full IRT scoring.
          </p>
        </div>
        <div style="text-align: right;">
          <button class="btn-lite small" id="pred-view-all-qs" style="margin-top: 4px;">Browse 98 Questions</button>
        </div>
      </div>
      <div style="display: flex; gap: 20px; flex-wrap: wrap; border-top: 1px solid #e2e8f0; padding-top: 12px; margin-top: 8px;">
        <span class="small"><b>Format:</b> 98 Questions (54 RW + 44 Math)</span>
        <span class="small"><b>Interface:</b> Bluebook Mock</span>
        <span class="small"><b>Scoring:</b> 400–1600 Scaled IRT</span>
      </div>
    </div>

    <h3>Take the Prediction Exam</h3>
    <div class="panel">
      <div class="test-cards">
        <button class="test-card primary" data-launch="full">
          <b>December 5 Predictions (Full Test)</b>
          <span class="len">98 questions · ${fullTime}</span>
          <span class="about">Reading & Writing (Modules 1 & 2), 10-minute break, then Math (Modules 1 & 2). Full 400–1600 scaled score report.</span>
        </button>
        <button class="test-card" data-launch="rw">
          <b>Reading & Writing Section</b>
          <span class="len">54 questions · ${rwTime}</span>
          <span class="about">Both Reading and Writing prediction modules back-to-back. 200–800 score report.</span>
        </button>
        <button class="test-card" data-launch="math">
          <b>Math Section</b>
          <span class="len">44 questions · ${mathTime}</span>
          <span class="about">Both Math prediction modules back-to-back with full Desmos calculator. 200–800 score report.</span>
        </button>
      </div>

      <h4>Practice Individual Modules</h4>
      <p class="small muted">Focus on a specific prediction module with official timer and review screen:</p>
      <div class="single" style="margin-bottom: 20px;">
        <button class="chip" data-launch="rwm1">RW Module 1 (27 Qs · ${mRwTime})</button>
        <button class="chip" data-launch="rwm2">RW Module 2 (27 Qs · ${mRwTime})</button>
        <button class="chip" data-launch="mathm1">Math Module 1 (22 Qs · ${mMathTime})</button>
        <button class="chip" data-launch="mathm2">Math Module 2 (22 Qs · ${mMathTime})</button>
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
              <th>Date</th>
              <th>Test</th>
              <th>R&amp;W</th>
              <th>Math</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${done.map(t => `
              <tr data-open="${t.uid}">
                <td>${fmtDay(t.finished)}</td>
                <td>${esc(t.name)}${timingLabel(t) ? ` <span class="muted">(${timingLabel(t)})</span>` : ''}</td>
                <td>${t.score?.rw?.scaled ?? '—'}</td>
                <td>${t.score?.math?.scaled ?? '—'}</td>
                <td><b>${t.score?.total ?? '—'}</b></td>
                <td class="num"><button class="btn-lite small" data-del="${t.uid}" title="Delete this test">Delete</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    ` : '<p class="muted">No completed prediction tests yet. Take a test above to record your score.</p>'}
  `;

  // Timing change handler
  $('.pred-timing', view).onchange = e => {
    const tm = +e.target.value;
    setTiming(tm);
    renderPredictions(view);
  };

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

  // Score report opener
  view.querySelectorAll('[data-open]').forEach(row => {
    row.onclick = e => {
      if (e.target.dataset.del) return;
      const t = allTests.find(x => x.uid === row.dataset.open);
      if (t) renderReport(view, t, { onBack: () => renderPredictions(view) });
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

  // Browse all questions modal
  const viewQsBtn = $('#pred-view-all-qs', view);
  if (viewQsBtn) {
    viewQsBtn.onclick = () => showPredictionQuestionsModal();
  }
}

function launchPrediction(mode, timing) {
  if (!predData || !predData.modules) {
    toast('Prediction questions are loading. Please try again in a moment.');
    return;
  }
  const rwM1 = predData.modules.find(m => m.sec === 'rw' && m.kind === 'm1');
  const rwM2 = predData.modules.find(m => m.sec === 'rw' && m.kind === 'm2');
  const mathM1 = predData.modules.find(m => m.sec === 'math' && m.kind === 'm1');
  const mathM2 = predData.modules.find(m => m.sec === 'math' && m.kind === 'm2');

  let fixedModules = [];
  let testName = 'December 5 Predictions';

  if (mode === 'full') {
    testName = 'December 5 Predictions (Full Test)';
    fixedModules = [rwM1, rwM2, mathM1, mathM2];
  } else if (mode === 'rw') {
    testName = 'December 5 Predictions (Reading & Writing)';
    fixedModules = [rwM1, rwM2];
  } else if (mode === 'math') {
    testName = 'December 5 Predictions (Math)';
    fixedModules = [mathM1, mathM2];
  } else if (mode === 'rwm1') {
    testName = 'December 5 Predictions (RW Module 1)';
    fixedModules = [rwM1];
  } else if (mode === 'rwm2') {
    testName = 'December 5 Predictions (RW Module 2)';
    fixedModules = [rwM2];
  } else if (mode === 'mathm1') {
    testName = 'December 5 Predictions (Math Module 1)';
    fixedModules = [mathM1];
  } else if (mode === 'mathm2') {
    testName = 'December 5 Predictions (Math Module 2)';
    fixedModules = [mathM2];
  }

  const t = startCustomFixedTest(testName, fixedModules, timing);
  run(t);
}

function showPredictionQuestionsModal() {
  if (!predData || !predData.questions) return;
  const qs = predData.questions;
  let currentFilter = 'all';

  const modal = openModal(`
    <div style="max-width: 900px; width: 90vw; max-height: 85vh; display: flex; flex-direction: column;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 12px;">
        <h3 style="margin: 0;">December 5 Predictions · 98 Questions</h3>
        <button class="modal-x close-pred-modal" title="Close">✕</button>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
        <button class="chip pred-filter on" data-f="all">All (98)</button>
        <button class="chip pred-filter" data-f="rw1">RW Module 1 (27)</button>
        <button class="chip pred-filter" data-f="rw2">RW Module 2 (27)</button>
        <button class="chip pred-filter" data-f="m1">Math Module 1 (22)</button>
        <button class="chip pred-filter" data-f="m2">Math Module 2 (22)</button>
      </div>
      <div class="table-wrap" style="flex: 1; overflow-y: auto;">
        <table class="data" style="width: 100%;">
          <thead>
            <tr>
              <th style="width: 50px;">#</th>
              <th>Section</th>
              <th>Domain</th>
              <th>Skill</th>
              <th>Type</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="pred-q-table-body"></tbody>
        </table>
      </div>
    </div>
  `);

  $('.close-pred-modal', modal).onclick = closeModal;

  const renderTable = f => {
    const filtered = qs.filter(q => {
      if (f === 'rw1') return q.id.startsWith('dec5-rw1');
      if (f === 'rw2') return q.id.startsWith('dec5-rw2');
      if (f === 'm1') return q.id.startsWith('dec5-m1');
      if (f === 'm2') return q.id.startsWith('dec5-m2');
      return true;
    });

    const tbody = $('#pred-q-table-body', modal);
    tbody.innerHTML = filtered.map((q, idx) => `
      <tr>
        <td><b>${idx + 1}</b></td>
        <td>${esc(q.section)}</td>
        <td><span class="muted small">${esc(q.domain)}</span></td>
        <td>${esc(q.skill)}</td>
        <td><span class="chip small" style="text-transform: uppercase;">${q.type}</span></td>
        <td><button class="btn-lite small view-q-btn" data-qid="${q.id}">Inspect</button></td>
      </tr>
    `).join('');

    tbody.querySelectorAll('.view-q-btn').forEach(btn => {
      btn.onclick = () => {
        const q = bank.byId.get(btn.dataset.qid);
        if (q) {
          const qModal = openModal(`
            <div style="max-width: 760px; width: 90vw; max-height: 85vh; overflow-y: auto;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">
                <b>${esc(q.section)} · ${esc(q.domain)} · ${esc(q.skill)}</b>
                <button class="modal-x close-inspect-modal">✕</button>
              </div>
              <div id="inspect-mount"></div>
              <div style="margin-top: 16px; padding: 12px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px;">
                <b>Correct Answer:</b> ${q.answer.join(', ')}
                <div style="margin-top: 6px;" class="small">${q.rationale}</div>
              </div>
            </div>
          `);
          $('.close-inspect-modal', qModal).onclick = closeModal;
          mountQuestion($('#inspect-mount', qModal), q, { readOnly: true, showAnswer: true });
        }
      };
    });
  };

  renderTable('all');

  modal.querySelectorAll('.pred-filter').forEach(btn => {
    btn.onclick = () => {
      modal.querySelectorAll('.pred-filter').forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      renderTable(btn.dataset.f);
    };
  });
}
