// Past Papers tab: curated archive of Digital SAT past-paper style mocks
// starting with 2023 March A (Module 1: 31 Qs / 37 min, Module 2: 21 Qs / 25 min).
import { state, save, idbPutMany } from './store.js';
import { addQuestions, bank } from './data.js';
import { startCustomFixedTest, runTest, progressText, timingLabel } from './digital.js';
import { enterExamFullscreen, exitExamFullscreen } from './tools.js';
import { renderReport } from './report.js';
import { mountReview, mountPractice } from './question.js';
import { $, esc, fmtDay, fmtDate, toast, keys, confirmBox, openModal, closeModal } from './util.js';

let view = null;
export const pastPaperRunning = () => !!view?.querySelector('.runner');

let ppData = null;
const TIMING = [[1, 'Standard time'], [1.5, 'Time and a half'], [2, 'Double time'], [0, 'Untimed']];
const PP_TIME_KEY = 'sat-pp-timing';

const getTiming = () => {
  try {
    const v = localStorage.getItem(PP_TIME_KEY);
    return v == null ? 1 : JSON.parse(v);
  } catch { return 1; }
};
const setTiming = v => {
  try { localStorage.setItem(PP_TIME_KEY, JSON.stringify(v)); } catch {}
};

async function loadPastPaperData() {
  if (!ppData || !ppData.questions?.length) {
    try {
      const r = await fetch('data/past_papers.json', { cache: 'no-store' });
      if (r.ok) {
        ppData = await r.json();
        if (ppData?.questions?.length) {
          addQuestions(ppData.questions);
          await idbPutMany('questions', ppData.questions).catch(() => {});
        }
      }
    } catch (e) {
      console.error('Failed to load past_papers.json', e);
    }
  }
  return ppData;
}

export async function run(t) {
  if (!t.finished) enterExamFullscreen();
  await loadPastPaperData();
  const exit = () => {
    exitExamFullscreen();
    keys.ctl = null;
    document.body.classList.remove('testing');
    renderPastPapers(view);
    scrollTo(0, 0);
  };
  const report = () => {
    exitExamFullscreen();
    document.body.classList.remove('testing');
    try {
      renderReport(view, t, { onBack: exit });
    } catch (err) {
      console.error('Failed to render past paper score report:', err);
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

const isPastPaperTest = t => t && t.kind === 'digital' && !t.deleted && (
  t.pastPaperId != null ||
  (t.name || '').startsWith('2023 March') ||
  t.fixedModules?.some(m => m?.ids?.some(id => typeof id === 'string' && id.startsWith('pp-')))
);

export async function renderPastPapers(v) {
  view = v;
  keys.ctl = null;
  try {
    await loadPastPaperData();
  } catch (err) {
    console.warn('Error fetching past paper questions:', err);
  }

  const timing = getTiming();
  const allTests = state.tests || [];
  const inProgress = allTests.filter(t => isPastPaperTest(t) && !t.finished && !t.discarded);
  const done = allTests.filter(t => isPastPaperTest(t) && t.finished).sort((a, b) => b.finished - a.finished);

  const mock = ppData?.mocks?.march2023a;
  const m1 = mock?.modules?.[0];
  const m2 = mock?.modules?.[1];

  const m1Mins = m1?.minutes || 32;
  const m2Mins = m2?.minutes || 32;
  const totalMins = m1Mins + m2Mins;
  const fmtMins = mins => timing === 0 ? 'untimed' : `${Math.round(mins * timing)} min`;

  const fillModuleFromBank = (mod, usedIds, target = 27) => {
    const ids = [...(mod.ids || [])].slice(0, target);
    for (const id of ids) usedIds.add(id);
    if (ids.length < target) {
      const need = target - ids.length;
      const rwPool = (bank.Q || []).filter(q => q.section === 'Reading & Writing' && !usedIds.has(q.id));
      // Prefer Writing domains (Standard English Conventions / Expression of Ideas) for Module 2
      const writingFirst = mod.kind === 'm2'
        ? [
            ...rwPool.filter(q => q.domain === 'Standard English Conventions' || q.domain === 'Expression of Ideas'),
            ...rwPool.filter(q => q.domain !== 'Standard English Conventions' && q.domain !== 'Expression of Ideas')
          ]
        : rwPool;
      for (const q of writingFirst.slice(0, need)) {
        ids.push(q.id);
        usedIds.add(q.id);
      }
    }
    return { ...mod, ids, minutes: mod.minutes || 32 };
  };

  const best2023A = (() => {
    const ms = done.filter(t => (t.name || '').includes('2023 March A') && t.score?.total);
    return ms.length ? Math.max(...ms.map(t => t.score.total)) : null;
  })();

  view.innerHTML = `
    <div class="page-head">
      <div>
        <span class="page-kicker">Exam Archive</span>
        <h2>Past Papers</h2>
        <p>Full-length Digital SAT past-paper style mock exams with authentic module structure and Question Bank integration.</p>
      </div>
    </div>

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

    <div class="pred-banner dark-accent">
      <div class="pred-banner-head">
        <div>
          <span class="pred-banner-tag">2023 March · Reading &amp; Writing</span>
          <h2>2023 March A</h2>
          <p>
            Full Reading &amp; Writing past-paper mock structured with <b>Module 1 (27 questions · 32 min)</b> and <b>Module 2 (27 questions · 32 min)</b>.
            Ordered with Words in Context first (Q1–4), Reading passages through Q16, and Writing &amp; Rhetorical Synthesis in Module 2 (missing slots auto-filled from Question Bank).
          </p>
        </div>
        <button class="btn-lite small" id="pp-view-qs">Browse ${ppData?.questions?.length || 52} Questions</button>
      </div>
      <div class="pred-meta-row">
        <span><b>Format:</b> 54 Questions (M1: 27 Qs · M2: 27 Qs)</span>
        <span><b>Interface:</b> Bluebook Mock + Highlighter</span>
        <span><b>Question Bank:</b> All 52 Qs included</span>
      </div>
    </div>

    <div class="panel">
      <div class="test-cards">
        <button class="test-card primary" data-launch="march2023a">
          <div class="test-card-top"><b>2023 March A (Reading &amp; Writing)</b>${best2023A ? `<span class="score-badge">Best: ${best2023A}</span>` : ''}</div>
          <span class="len">54 questions · ${fmtMins(totalMins)}</span>
          <span class="about">Complete 2-module Reading &amp; Writing mock: Module 1 (27 Qs, ${fmtMins(m1Mins)}) followed by Module 2 (27 Qs, ${fmtMins(m2Mins)}).</span>
        </button>
      </div>

      <h4>Practice Individual Modules</h4>
      <p class="small muted">Take either module separately with its exact section timer:</p>
      <div class="single" style="margin-bottom: 20px;">
        <button class="chip" data-launch="march2023a-m1">Module 1 · Reading &amp; Words in Context (27 Qs · ${fmtMins(m1Mins)})</button>
        <button class="chip" data-launch="march2023a-m2">Module 2 · Writing &amp; Synthesis (27 Qs · ${fmtMins(m2Mins)})</button>
      </div>

      <div class="test-opts">
        <label>Timing
          <select class="timing pp-timing">
            ${TIMING.map(([v, l]) => `<option value="${v}"${v === timing ? ' selected' : ''}>${l}</option>`).join('')}
          </select>
        </label>
      </div>
    </div>

    ${done.length ? `
      <div class="panel" style="margin-top: 24px;">
        <h3>Past Paper History</h3>
        <div class="table-wrap">
          <table class="tbl">
            <thead>
              <tr><th>Exam</th><th>Date</th><th>Score</th><th>Timing</th><th></th></tr>
            </thead>
            <tbody>
              ${done.map(t => `
                <tr>
                  <td><b>${esc(t.name)}</b></td>
                  <td class="muted small">${fmtDate(t.finished)}</td>
                  <td><span class="score-badge">${t.score?.total ?? '—'}</span> <span class="muted small">(${t.score?.rw?.right ?? 0}/${t.score?.rw?.total ?? 0})</span></td>
                  <td class="muted small">${timingLabel(t) || 'Standard'}</td>
                  <td class="right">
                    <button class="btn-lite small" data-report="${t.uid}">Score Report</button>
                    <button class="btn-lite small" data-del="${t.uid}">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : ''}
  `;

  $('.pp-timing', view)?.addEventListener('change', e => {
    setTiming(Number(e.target.value));
    renderPastPapers(view);
  });

  view.querySelectorAll('[data-resume]').forEach(el => {
    el.addEventListener('click', e => {
      if (e.target.closest('[data-discard]')) return;
      const t = (state.tests || []).find(x => x.uid === el.dataset.resume);
      if (t) run(t);
    });
  });

  view.querySelectorAll('[data-discard]').forEach(btn => {
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      const t = (state.tests || []).find(x => x.uid === btn.dataset.discard);
      if (!t) return;
      if (!await confirmBox('Discard this in-progress past paper attempt?')) return;
      t.discarded = true;
      t.deleted = true;
      save();
      renderPastPapers(view);
    });
  });

  view.querySelectorAll('[data-report]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = (state.tests || []).find(x => x.uid === btn.dataset.report);
      if (t) run(t);
    });
  });

  view.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const t = (state.tests || []).find(x => x.uid === btn.dataset.del);
      if (!t) return;
      if (!await confirmBox(`Delete "${t.name}" from your history?`)) return;
      t.deleted = true;
      save();
      renderPastPapers(view);
    });
  });

  view.querySelectorAll('[data-launch]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await loadPastPaperData();
      if (!mock || !m1 || !m2) {
        toast('Past paper data is still loading. Please try again.');
        return;
      }
      const mode = btn.dataset.launch;
      const tVal = getTiming();
      const usedIds = new Set();
      let mods = [];
      let name = mock.name;
      if (mode === 'march2023a') {
        mods = [fillModuleFromBank(m1, usedIds, 27), fillModuleFromBank(m2, usedIds, 27)];
      } else if (mode === 'march2023a-m1') {
        mods = [fillModuleFromBank(m1, usedIds, 27)];
        name = `${mock.name} — Module 1`;
      } else if (mode === 'march2023a-m2') {
        mods = [fillModuleFromBank(m2, usedIds, 27)];
        name = `${mock.name} — Module 2`;
      }
      const test = startCustomFixedTest(name, mods, tVal);
      test.pastPaperId = 'march2023a';
      save();
      run(test);
    });
  });

  $('#pp-view-qs', view)?.addEventListener('click', async () => {
    await loadPastPaperData();
    const qs = ppData?.questions || [];
    if (!qs.length) return toast('No past paper questions loaded.');
    openQuestionBrowser('2023 March A — All 52 Questions', qs);
  });
}

function openQuestionBrowser(title, qs) {
  const modal = openModal(`
    <div class="modal-head">
      <div>
        <h3>${esc(title)}</h3>
        <p class="muted small">Click any question to practice or review its rationale.</p>
      </div>
      <button class="btn-lite small" id="pp-modal-close">Close</button>
    </div>
    <div id="pp-q-list" style="max-height:60vh;overflow:auto;display:grid;gap:8px;margin-top:12px;">
      ${qs.map((q, i) => `
        <button class="chip" data-qid="${esc(q.id)}" style="text-align:left;display:flex;justify-content:space-between;align-items:center;padding:10px 12px;">
          <span><b>Q${i + 1}</b> · ${esc(q.skill)}</span>
          <span class="muted small">${esc(q.domain)} · ${esc(q.difficulty || 'Medium')}</span>
        </button>
      `).join('')}
    </div>
    <div id="pp-q-stage" hidden style="margin-top:12px;"></div>
  `);
  $('#pp-modal-close', modal)?.addEventListener('click', closeModal);
  const listEl = $('#pp-q-list', modal);
  const stageEl = $('#pp-q-stage', modal);

  listEl?.querySelectorAll('[data-qid]').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = qs.find(x => x.id === btn.dataset.qid);
      if (!q) return;
      listEl.hidden = true;
      stageEl.hidden = false;
      stageEl.innerHTML = `
        <div style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
          <button class="btn-lite small" id="pp-q-back">← Back to list</button>
          <button class="btn-lite small" id="pp-q-mode">Show Rationale</button>
        </div>
        <div id="pp-q-mount"></div>
      `;
      const mount = $('#pp-q-mount', stageEl);
      let reviewMode = false;
      const draw = () => {
        if (reviewMode) mountReview(mount, q);
        else mountPractice(mount, q, () => {});
        $('#pp-q-mode', stageEl).textContent = reviewMode ? 'Practice Mode' : 'Show Rationale';
      };
      draw();
      $('#pp-q-back', stageEl)?.addEventListener('click', () => {
        stageEl.hidden = true;
        listEl.hidden = false;
      });
      $('#pp-q-mode', stageEl)?.addEventListener('click', () => {
        reviewMode = !reviewMode;
        draw();
      });
    });
  });
}
