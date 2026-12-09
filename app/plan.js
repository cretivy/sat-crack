// Study Plan & Daily Homework Habit Engine:
// - Analyzes the student's latest completed mock test to identify weak domains & build a 7-day study path.
// - Tracks daily question goals & consecutive day streaks to build a daily study habit.
import { state, save } from './store.js';
import { bank, attemptsById } from './data.js';
import { defaultSettings } from './practice.js';
import { mountPractice } from './question.js';
import { $, esc, toast, nav, openModal, closeModal, pct, isCorrect, fmtDate } from './util.js';

const DOMAINS = {
  'Reading & Writing': ['Information and Ideas', 'Craft and Structure', 'Expression of Ideas', 'Standard English Conventions'],
  'Math': ['Algebra', 'Advanced Math', 'Problem-Solving and Data Analysis', 'Geometry and Trigonometry'],
};

export const levelFor = s => s >= 750 ? 7 : s >= 690 ? 6 : s >= 620 ? 5 : s >= 550 ? 4 : s >= 480 ? 3 : s >= 410 ? 2 : 1;

function dayKey(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDailyStats() {
  const goal = state.profile?.dailyGoal || 20;
  const H = state.history || [];
  const byDay = new Map();
  for (const h of H) {
    if (!h?.t) continue;
    const k = dayKey(h.t);
    byDay.set(k, (byDay.get(k) || 0) + 1);
  }
  const today = dayKey();
  const todayCount = byDay.get(today) || 0;
  const doneToday = todayCount >= goal;

  // Consecutive days with activity (including today if >0, or up to yesterday)
  let streakDays = 0;
  const now = new Date();
  let offset = todayCount > 0 ? 0 : 1;
  for (let i = offset; i < 365; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    if ((byDay.get(dayKey(d.getTime())) || 0) > 0) streakDays++;
    else break;
  }
  return { goal, todayCount, doneToday, streakDays, pct: Math.min(100, pct(todayCount, goal)) };
}

export function getMockStudyPath() {
  const done = (state.tests || []).filter(t => t.finished && !t.deleted).sort((a, b) => b.finished - a.finished);
  const latest = done[0] || null;
  if (!latest) return null;

  const domStats = new Map();
  for (const m of latest.modules || []) {
    for (const id of m.ids || []) {
      const q = bank.byId.get(id);
      if (!q?.domain) continue;
      const entry = domStats.get(q.domain) || { domain: q.domain, section: q.section, total: 0, right: 0 };
      entry.total++;
      if (isCorrect(q, m.ans?.[id])) entry.right++;
      domStats.set(q.domain, entry);
    }
  }

  const domains = [...domStats.values()]
    .map(d => ({ ...d, acc: d.total ? pct(d.right, d.total) : 0 }))
    .sort((a, b) => a.acc - b.acc || b.total - a.total);

  const weak = domains.slice(0, 3);
  const rwScore = latest.score?.rw?.scaled || 500;
  const mathScore = latest.score?.math?.scaled || 500;
  const bandMin = Math.max(1, Math.min(levelFor(rwScore), levelFor(mathScore)) - 1);
  const bandMax = Math.min(7, Math.max(levelFor(rwScore), levelFor(mathScore)) + 1);

  const days = [
    { day: 1, title: weak[0]?.domain || 'Algebra', focus: 'Weakest Domain Drill', sec: weak[0]?.section || 'Math', count: 15, bands: [bandMin, bandMax] },
    { day: 2, title: weak[1]?.domain || 'Craft and Structure', focus: '2nd Weakest Domain', sec: weak[1]?.section || 'Reading & Writing', count: 15, bands: [bandMin, bandMax] },
    { day: 3, title: weak[2]?.domain || 'Advanced Math', focus: '3rd Weakest Domain', sec: weak[2]?.section || 'Math', count: 15, bands: [bandMin, bandMax] },
    { day: 4, title: weak[0]?.domain || 'Algebra', focus: 'Harder Band Push', sec: weak[0]?.section || 'Math', count: 15, bands: [Math.min(7, bandMin + 1), 7] },
    { day: 5, title: weak[1]?.domain || 'Information and Ideas', focus: 'Speed & Accuracy', sec: weak[1]?.section || 'Reading & Writing', count: 15, bands: [bandMin, bandMax] },
    { day: 6, title: 'Mixed Weak Domains', focus: 'Cross-Section Review', sec: '', count: 20, bands: [bandMin, bandMax], domains: weak.map(w => w.domain) },
    { day: 7, title: 'Checkpoint Mock Test', focus: 'Measure Score Gain', sec: '', count: 0, isMock: true },
  ];

  return { latest, domains, weak, days, bandMin, bandMax };
}

export function launchDailyHomework({ domain = null, domains = null, count = 15, bandMin = 1, bandMax = 7, onComplete = null } = {}) {
  const A = attemptsById();
  let pool = bank.Q.filter(q => {
    if (domain && q.domain !== domain) return false;
    if (domains?.length && !domains.includes(q.domain)) return false;
    if (q.band < bandMin || q.band > bandMax) return false;
    return true;
  });
  if (pool.length < 5) {
    pool = bank.Q.filter(q => (domain ? q.domain === domain : domains?.length ? domains.includes(q.domain) : true));
  }
  if (!pool.length) pool = bank.Q.slice();

  // Prioritize unseen or previously missed questions
  pool.sort((a, b) => {
    const aa = A.get(a.id) || [], bb = A.get(b.id) || [];
    const scoreA = !aa.length ? 0 : !aa.at(-1).correct ? 1 : 2 + aa.length;
    const scoreB = !bb.length ? 0 : !bb.at(-1).correct ? 1 : 2 + bb.length;
    return scoreA - scoreB || Math.random() - 0.5;
  });

  const picked = pool.slice(0, count);
  if (!picked.length) return toast('Question bank is still loading.');

  const openAt = i => {
    const q = picked[i];
    if (!q) { closeModal(); onComplete?.(); return; }
    const a = attemptsById().get(q.id) || [];
    const hasMore = i + 1 < picked.length;
    openModal(card => mountPractice(card, q, {
      entry: a.at(-1) || null,
      prior: a.slice(0, -1),
      nextLabel: hasMore ? `Next (${i + 2}/${picked.length})` : 'Finish Homework',
      onNext: () => {
        if (hasMore) openAt(i + 1);
        else { closeModal(); toast('Daily homework session complete!'); onComplete?.(); }
      },
    }), { onClose: () => onComplete?.() });
  };
  openAt(0);
}

export function suggest(r) {
  const notes = [], s = defaultSettings();
  const lv = { 'Reading & Writing': levelFor(r.rw), 'Math': levelFor(r.math) };
  const bandWeights = L => Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(b =>
    [b, b < L - 2 ? 0 : b === L - 2 ? 1 : b === L - 1 ? 2 : b === L ? 4 : b === L + 1 ? 2 : 1]));
  const bw = [bandWeights(lv['Reading & Writing']), bandWeights(lv['Math'])];
  s.bands = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(b => [b, Math.max(bw[0][b], bw[1][b])]));
  const on = Object.entries(s.bands).filter(([, w]) => w > 0).map(([b]) => b);
  notes.push(`Bands ${on[0]}–${on.at(-1)}, weighted toward band ${lv['Reading & Writing']} for R&W (${r.rw}) and band ${lv['Math']} for Math (${r.math}).`);
  const gap = r.math - r.rw;
  if (Math.abs(gap) >= 40) {
    const weak = gap > 0 ? 'Reading & Writing' : 'Math';
    s.sections[weak] = 2;
    notes.push(`${weak} is ${Math.abs(gap)} points lower, so it appears twice as often.`);
  } else notes.push('Your sections are balanced, so both get equal weight.');
  const bars = Object.entries(r.domains || {}).filter(([, v]) => v >= 1);
  if (bars.length) {
    const min = Math.min(...bars.map(([, v]) => v));
    const focus = [];
    for (const [d, v] of bars) {
      s.domains[d] = v === min ? 4 : v <= min + 1 ? 2 : 1;
      if (v <= min + 1) focus.push(`${d} (${v}/7)`);
    }
    notes.push(`Extra focus on lowest domains: ${focus.join(', ')}.`);
  }
  if (r.target) {
    const need = r.target - (r.rw + r.math);
    notes.push(need > 0 ? `Target ${r.target}: ${need} points to gain.` : `At or above target ${r.target}.`);
  }
  return { settings: s, notes };
}

export function renderPlan(view, { applied }) {
  const daily = getDailyStats();
  const path = getMockStudyPath();
  const r = state.profile?.report || {};
  const sel = (name, v) => `<select name="${esc(name)}"><option value="">—</option>${[1, 2, 3, 4, 5, 6, 7].map(n => `<option${+v === n ? ' selected' : ''}>${n}</option>`).join('')}</select>`;

  view.innerHTML = `
    <div class="sh-header">
      <div>
        <h2>Study Plan &amp; Daily Homework</h2>
        <p class="muted">Personalized 7-day path built from your mock test performance + daily question habit.</p>
      </div>
      <div class="sh-header-actions">
        <label class="sp-goal-pick">
          <span class="small muted">Daily Goal:</span>
          <select id="sp-goal">
            ${[10, 20, 30, 40].map(g => `<option value="${g}"${daily.goal === g ? ' selected' : ''}>${g} Qs / day</option>`).join('')}
          </select>
        </label>
      </div>
    </div>

    <div class="panel sp-daily-card${daily.doneToday ? ' done' : ''}">
      <div class="sp-daily-top">
        <div>
          <span class="pexam-tag ${daily.doneToday ? 'blue' : 'gold'}">${daily.doneToday ? 'Completed Today ✓' : 'Today’s Daily Homework'}</span>
          <h3>${daily.todayCount} / ${daily.goal} questions solved today</h3>
          <p class="muted small">
            ${daily.doneToday
              ? `Great job! You hit your daily goal. Keep your ${daily.streakDays}-day streak alive tomorrow.`
              : `Solve ${daily.goal - daily.todayCount} more question${daily.goal - daily.todayCount === 1 ? '' : 's'} today${path?.weak?.[0] ? ` (focus: ${path.weak[0].domain})` : ''}.`}
          </p>
        </div>
        <div class="sp-streak-box">
          <b>🔥 ${daily.streakDays}</b>
          <span>day streak</span>
        </div>
      </div>
      <div class="qb-prog-bar" style="height:8px;"><span style="width:${daily.pct}%"></span></div>
      <div class="sp-daily-actions">
        <button type="button" class="sh-btn-dark" id="sp-start-daily">
          ${daily.doneToday ? 'Do Bonus Practice (15 Qs)' : `Start Today’s Homework (${Math.min(15, Math.max(5, daily.goal - daily.todayCount))} Qs)`}
        </button>
      </div>
    </div>

    ${path ? `
      <div class="panel">
        <div class="dash-col-head">
          <div>
            <h3>7-Day Path from Your Latest Mock</h3>
            <span class="muted small">Based on <b>${esc(path.latest.name)}</b> (${path.latest.score?.total ?? '—'} pts · ${fmtDate(path.latest.finished)})</span>
          </div>
          <button type="button" class="btn-lite small" id="sp-apply-weak">Apply Weak Domains to Practice</button>
        </div>

        <div class="sp-weak-grid">
          ${path.domains.slice(0, 4).map(d => `
            <div class="sp-dom-stat">
              <div class="sp-dom-row">
                <b>${esc(d.domain)}</b>
                <span class="${d.acc < 60 ? 'bad' : d.acc < 80 ? 'muted' : 'ok'}" style="font-weight:700;">${d.acc}%</span>
              </div>
              <div class="qb-prog-bar"><span style="width:${d.acc}%;background:${d.acc < 60 ? 'var(--bad)' : d.acc < 80 ? 'var(--warn)' : 'var(--ok)'}"></span></div>
              <span class="small muted">${d.right}/${d.total} correct · ${esc(d.section)}</span>
            </div>
          `).join('')}
        </div>

        <div class="sp-days-grid">
          ${path.days.map(d => `
            <div class="sp-day-card">
              <div class="sp-day-num">Day ${d.day}</div>
              <b>${esc(d.title)}</b>
              <span class="small muted">${esc(d.focus)}${d.count ? ` · ${d.count} Qs` : ''}</span>
              ${d.isMock
                ? `<button type="button" class="btn-lite small" id="sp-go-mock">Take Mock Test</button>`
                : `<button type="button" class="btn-lite small" data-day="${d.day}">Practice Now</button>`}
            </div>
          `).join('')}
        </div>
      </div>
    ` : `
      <div class="panel sp-empty-mock">
        <h3>Unlock Your Automatic 7-Day Study Path</h3>
        <p class="muted">Take your first Mock Test so we can analyze your exact strengths and weaknesses across all 8 SAT domains and build your daily path.</p>
        <button type="button" class="sh-btn-dark" id="sp-first-mock">Take First Mock Test</button>
      </div>
    `}

    <div class="panel">
      <details>
        <summary style="cursor:pointer;font-weight:600;">Manual Score Report (Optional — if you have an official College Board score)</summary>
        <form class="plan" style="margin-top:14px;">
          <div class="plan-scores">
            <label>Reading and Writing<input name="rw" type="number" min="200" max="800" step="10" required value="${r.rw ?? ''}"></label>
            <label>Math<input name="math" type="number" min="200" max="800" step="10" required value="${r.math ?? ''}"></label>
            <label>Target total <span class="muted">(optional)</span><input name="target" type="number" min="400" max="1600" step="10" value="${r.target ?? ''}"></label>
            <label>Test date <span class="muted">(optional)</span><input name="date" type="date" value="${r.date ?? ''}"></label>
          </div>
          <div class="grid2">${Object.entries(DOMAINS).map(([sec, ds]) => `<fieldset><legend>${sec} domain bars</legend>
            ${ds.map(d => `<label class="row">${esc(d)}${sel('d:' + d, r.domains?.[d])}</label>`).join('')}</fieldset>`).join('')}</div>
          <p><button class="btn">Suggest Practice Plan</button></p>
        </form>
        <div class="suggestion"></div>
      </details>
    </div>
  `;

  $('#sp-goal', view).onchange = e => {
    state.profile = { ...(state.profile || {}), dailyGoal: +e.target.value, u: Date.now() };
    save();
    renderPlan(view, { applied });
  };

  $('#sp-start-daily', view).onclick = () => {
    const remaining = Math.min(15, Math.max(5, daily.goal - daily.todayCount));
    launchDailyHomework({
      domains: path?.weak?.map(w => w.domain) || null,
      count: daily.doneToday ? 15 : remaining,
      bandMin: path?.bandMin || 1,
      bandMax: path?.bandMax || 7,
      onComplete: () => renderPlan(view, { applied }),
    });
  };

  $('#sp-first-mock', view)?.addEventListener('click', () => nav.go('tests'));
  $('#sp-go-mock', view)?.addEventListener('click', () => nav.go('tests'));

  $('#sp-apply-weak', view)?.addEventListener('click', () => {
    if (!path) return;
    const s = defaultSettings();
    for (const d of path.domains) s.domains[d.domain] = d.acc < 60 ? 4 : d.acc < 80 ? 2 : 1;
    state.settings = { ...s, u: Date.now() };
    save();
    toast('Weak domains applied to Practice!');
    applied();
  });

  view.querySelectorAll('[data-day]').forEach(btn => {
    btn.onclick = () => {
      const d = path?.days.find(x => x.day === +btn.dataset.day);
      if (!d) return;
      launchDailyHomework({
        domain: d.domains ? null : d.title,
        domains: d.domains || null,
        count: d.count || 15,
        bandMin: d.bands?.[0] || 1,
        bandMax: d.bands?.[1] || 7,
        onComplete: () => renderPlan(view, { applied }),
      });
    };
  });

  const out = $('.suggestion', view);
  const show = sug => {
    out.innerHTML = `<h3>Suggested practice</h3><ul>${sug.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
      <p><button class="btn apply">Apply to Practice</button></p>`;
    $('.apply', out).onclick = () => { state.settings = { ...defaultSettings(), ...sug.settings, u: Date.now() }; save(); toast('Practice settings updated.'); applied(); };
  };
  if (state.profile?.suggestion) show(state.profile.suggestion);
  $('form.plan', view).onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target), report = { rw: +f.get('rw'), math: +f.get('math'), target: +f.get('target') || null, date: f.get('date') || null, domains: {} };
    for (const [k, v] of f.entries()) if (k.startsWith('d:') && v) report.domains[k.slice(2)] = +v;
    const sug = suggest(report);
    state.profile = { ...(state.profile || {}), report, suggestion: sug, u: Date.now() }; save();
    show(sug);
  };
}
