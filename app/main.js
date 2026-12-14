import { state, loadState, onSync, onServer, onWebsite, linked, api, detectServer, findLocalApp, setWantsLink, idbGetAll, idbPutMany, metaGet, metaSet, onSave } from './store.js';
import { bank, addQuestions } from './data.js';
import { syncBank } from './bank.js';
import { renderHome } from './home.js';
import { renderPractice, refreshPractice, nextQuestion, settings, wanted } from './practice.js';
import { renderTests, testRunning, refreshTests } from './tests.js';
import { renderPredictions, predictionRunning } from './predictions.js';
import { renderPastPapers, pastPaperRunning } from './pastpapers.js';
import { renderHomework, homeworkRunning, setPendingHomeworkCode, resumeLockedHomeworkIfAny } from './homework.js';
import { renderVocab } from './vocab.js';
import { renderStats } from './stats.js';
import { renderBrowse, bf } from './browse.js';
import { renderPlan } from './plan.js';
import { renderData } from './dataview.js';
import { initFirebase, updateAuthUI, scheduleCloudSync, setupAuthGate, onAuth } from './firebase.js';
import { initMascot, nudgeMascot } from './mascot.js';
import { $, $$, keys, toast, n, nav, closeModal, textScale, install, reportProblemURL } from './util.js';

onSave(scheduleCloudSync);

const VIEWS = ['home', 'practice', 'tests', 'predictions', 'pastpapers', 'homework', 'vocab', 'stats', 'browse', 'plan', 'data'];
let current = null;

function show(v) {
  if (!VIEWS.includes(v)) return;
  if (homeworkRunning() && v !== current) return toast('Locked homework in progress. Submit your test to finish.');
  if ((testRunning() || predictionRunning() || pastPaperRunning()) && v !== current) return toast('Use "Save & exit" to leave the test first.');
  if (!testRunning() && !predictionRunning() && !pastPaperRunning() && !homeworkRunning()) document.body.classList.remove('testing');
  current = v;
  for (const name of VIEWS) {
    const el = $('#v-' + name);
    if (el) el.hidden = name !== v;
  }
  const VIEW_LABELS = {
    home: 'Dashboard', practice: 'Practice', tests: 'Mock Tests', predictions: 'Predictions',
    pastpapers: 'Past Papers', homework: 'Homework', vocab: 'Vocab & Sprint', stats: 'Stats', browse: 'Question Bank', plan: 'Study Plan', data: 'Bank Data'
  };
  const crumb = $('#crumb-view');
  if (crumb) crumb.textContent = VIEW_LABELS[v] || v;
  $$('#app-sidebar button[data-v]').forEach(b => {
    const isTarget = b.dataset.v === v;
    b.classList.toggle('on', isTarget);
    if (isTarget) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  $('#app-sidebar')?.classList.remove('open');
  const bd = $('#sidebar-backdrop');
  if (bd) bd.hidden = true;
  const view = $('#v-' + v);
  if (!view) return;
  try {
    if (v === 'home') renderHome(view);
    else if (v === 'practice') renderPractice(view);
    else if (v === 'tests') renderTests(view);
    else if (v === 'predictions') renderPredictions(view);
    else if (v === 'pastpapers') renderPastPapers(view);
    else if (v === 'homework') renderHomework(view);
    else if (v === 'vocab') renderVocab(view);
    else if (v === 'stats') renderStats(view, { browseSkill });
    else if (v === 'browse') renderBrowse(view);
    else if (v === 'plan') renderPlan(view, { applied: () => { show('practice'); nextQuestion(); } });
    else if (v === 'data') renderData(view, { resync, reload: () => { nextQuestion(); show('data'); } });
  } catch (err) {
    console.error(`Error rendering view ${v}:`, err);
  }
  if (v !== 'tests' && v !== 'predictions' && v !== 'pastpapers') keys.ctl = null;
  view.classList.remove('view-enter');
  void view.offsetWidth;
  view.classList.add('view-enter');
  history.replaceState(null, '', '#' + v);
  scrollTo({ top: 0, behavior: 'smooth' });
  nudgeMascot();
}
function browseSkill(section, domain, skill) { Object.assign(bf, { section, domain, skill, band: '', status: '', text: '' }); show('browse'); }
$$('#app-sidebar button[data-v]').forEach(b => b.onclick = () => show(b.dataset.v));
$('#sidebar-toggle')?.addEventListener('click', () => {
  const sb = $('#app-sidebar'), bd = $('#sidebar-backdrop');
  const open = sb?.classList.toggle('open');
  if (bd) bd.hidden = !open;
});
$('#sidebar-backdrop')?.addEventListener('click', () => {
  $('#app-sidebar')?.classList.remove('open');
  const bd = $('#sidebar-backdrop');
  if (bd) bd.hidden = true;
});
$('#brand-home-btn')?.addEventListener('click', () => show('home'));
nav.go = show;
window.addEventListener('hashchange', () => {
  const raw = location.hash.slice(1);
  if (raw.startsWith('hw=')) {
    setPendingHomeworkCode(raw.slice(3));
    show('homework');
    return;
  }
  if (VIEWS.includes(raw) && raw !== current) show(raw);
});

// ---------- question download ----------
// Only one tab downloads (a Web Lock); it passes each batch of questions to the app's other open tabs.
let syncing = false;
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('sat-practice-bank') : null;
const repaint = () => {
  if (current === 'home') { const v = $('#v-home'); if (v && !v.hidden) renderHome(v); }
  else if (current === 'practice') { refreshPractice(); if (!$('#pcard')?._ctl) nextQuestion(); }
  else if (current === 'tests') refreshTests();
  else if (current === 'predictions') { const v = $('#v-predictions'); if (v && !v.hidden) renderPredictions(v); }
  else if (current === 'pastpapers') { const v = $('#v-pastpapers'); if (v && !v.hidden) renderPastPapers(v); }
  else if (current === 'stats') { const v = $('#v-stats'); if (v && !v.hidden) renderStats(v, { browseSkill }); }
};
onAuth(() => {
  repaint();
});
channel?.addEventListener('message', ({ data }) => {
  if (data.questions) addQuestions(data.questions);
  if (data.expected) bank.expected = data.expected;
  if (data.done) { bank.syncing = false; $('#dl').hidden = true; takeover?.abort(); }
  repaint();
});
async function resync() {
  if (syncing) return toast('Already downloading.');
  if (!navigator.locks) return download();
  return navigator.locks.request('sat-practice-download', { ifAvailable: true }, lock => {
    if (lock) return download();
    bank.syncing = true;               // another tab is on it; its questions arrive over the channel
    $('#dl').hidden = false; $('#dl .dl-text').textContent = 'Questions are downloading in another tab of this app.';
    // if that tab is closed before it finishes, carry on here
    takeover = new AbortController();
    navigator.locks.request('sat-practice-download', { signal: takeover.signal }, () => download()).catch(() => { });
  });
}
let takeover = null;
async function download() {
  syncing = bank.syncing = true; bank.syncError = null;
  const bar = $('#dl'), label = $('#dl .dl-text'), fill = $('#dl .dl-fill');
  bar.hidden = false;
  let arrived = [], lastPaint = 0;
  const paint = () => {
    if (arrived.length) { addQuestions(arrived); channel?.postMessage({ questions: arrived, expected: bank.expected }); arrived = []; }
    repaint();
  };
  try {
    await syncBank({
      // what the practice settings ask for first, then the rest of their sections, then everything else
      priority: item => wanted(item) ? 2 : settings().sections[item.section] > 0 ? 1 : 0,
      version: () => state.settings?.u ?? 0,
      onQuestion: q => { arrived.push(q); if (Date.now() - lastPaint > 1500) { lastPaint = Date.now(); paint(); } },
      onProgress: p => {
        if (p.sections) bank.expected = p.sections;
        const left = p.eta > 90 ? `, about ${Math.round(p.eta / 60)} min left` : p.eta ? ', about a minute left' : '';
        label.textContent = p.total ? `${p.phase}: ${n(p.done)} of ${n(p.total)}${p.failed ? ` (${p.failed} failed)` : ''}${p.phase === 'Downloading questions' ? left : ''}` : p.phase;
        fill.style.width = p.total ? (100 * p.done / p.total) + '%' : '0';
      },
    });
    syncing = bank.syncing = false;
    paint();
    channel?.postMessage({ done: true });
    setTimeout(() => bar.hidden = true, 2500);
    if (onServer) saveSeed();
  } catch (e) {
    syncing = bank.syncing = false; bank.syncError = e.message;
    label.textContent = `Could not reach the College Board question bank (${e.message}). Check your connection, then retry from the Data tab.`;
    paint();
    channel?.postMessage({ done: true });
  }
}

// Local app: the first browser to download the bank leaves a copy with the server for other browsers here.
async function saveSeed() {
  const questions = await idbGetAll('questions');
  await fetch(api('api/seed'), {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind: 'sat-practice-questions', exported: Date.now(), questions })
  }).catch(() => { });
}
async function loadSeed() {
  try {
    let r = await fetch('data/questions.json', { cache: 'no-store' }).catch(() => null);
    if (!r || !r.ok) r = await fetch(api('api/seed'), { cache: 'no-store' }).catch(() => null);
    if (!r || !r.ok) return false;
    const data = await r.json();
    if (data.questions && data.questions.length) {
      await idbPutMany('questions', data.questions);
      addQuestions(data.questions);
      await metaSet('bankSynced', { t: data.exported || Date.now(), total: data.questions.length, failed: 0 });
      return true;
    }
  } catch (err) {
    console.warn('Seed load error:', err);
  }
  return false;
}

// ---------- keyboard ----------
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('.modal')) closeModal(); else if (current === 'tests' || current === 'predictions') keys.ctl?.escape?.(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  const modalCard = $('.modal .card');
  const ctl = modalCard ? modalCard._ctl : current === 'practice' ? $('#pcard')?._ctl : (current === 'tests' || current === 'predictions') ? keys.ctl : null;
  if (!ctl) return;
  if (e.target.tagName === 'BUTTON' && !e.target.closest('.card, .runner')) return;
  if (e.key === 'Enter' && ctl.enter) { e.preventDefault(); ctl.enter(); }
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && ctl.arrow) { e.preventDefault(); ctl.arrow(e.key === 'ArrowRight' ? 1 : -1); }
  else if (e.key.length === 1 && ctl.key) ctl.key(e.key);
});

onSync(({ serverOk }) => {
  const el = $('#sync');
  el.textContent = onServer && !serverOk ? 'Not saved to disk (local app offline), retrying' : linked ? 'Connected to your local app' : '';
  el.classList.toggle('linked', linked && serverOk);
});

// ---------- install button, text size ----------
textScale.apply();
const installBtn = $('#install');
const paintInstall = () => { installBtn.hidden = !install.event || install.standalone(); };
addEventListener('beforeinstallprompt', () => setTimeout(paintInstall));
addEventListener('appinstalled', () => { installBtn.hidden = true; toast('Installed. Open SAT Practice from your home screen or app list.'); });
installBtn.onclick = async () => { await install.prompt(); paintInstall(); };

// ---------- boot ----------
(async () => {
  setupAuthGate();
  initFirebase().then(() => updateAuthUI()).catch(() => { });
  await detectServer();
  if (onWebsite && new URLSearchParams(location.search).has('link')) { setWantsLink(true); history.replaceState(null, '', location.pathname); }
  if (onWebsite) await findLocalApp();
  await loadState();
  addQuestions(await idbGetAll('questions'));
  bank.expected = (await metaGet('bankTotals')) || (await metaGet('bankSynced'))?.sections || {};
  // Automatically seed questions if empty
  if (!bank.Q.length) {
    await loadSeed();
  }
  // Ensure December 5 & December 19 predictions questions are always populated
  for (const url of ['data/predictions_dec5.json', 'data/predictions_dec19_math.json', 'data/past_papers.json']) {
    try {
      const pr = await fetch(url, { cache: 'no-store' });
      if (pr.ok) {
        const pred = await pr.json();
        if (pred?.questions?.length) {
          addQuestions(pred.questions);
          idbPutMany('questions', pred.questions).catch(() => { });
        }
      }
    } catch (err) {
      console.warn('Prediction questions pre-fetch warning:', url, err);
    }
  }
  const rawHash = location.hash.slice(1);
  if (rawHash.startsWith('hw=')) setPendingHomeworkCode(rawHash.slice(3));
  const start = rawHash.startsWith('hw=') ? 'homework' : (VIEWS.includes(rawHash) ? rawHash : 'home');
  show(start);
  initMascot();
  await resumeLockedHomeworkIfAny($('#v-homework'));
  const info = await metaGet('bankSynced');
  if (!info && !bank.Q.length) resync();
  else if (linked) fetch(api('api/seed-info')).then(r => r.json()).then(i => { if (!i.exists) saveSeed(); }).catch(() => { });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
