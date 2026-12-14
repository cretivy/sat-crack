// Score report for a finished test: Score Details view, question-by-question table, scaled scores, knowledge & skills, and pacing.
import { state, save } from './store.js';
import { bank, structure } from './data.js';
import { mountReview, mountPractice } from './question.js';
import { defaultSettings } from './practice.js';
import { SPEC, MODULE_NAME, scoredIds, timingLabel } from './digital.js';
import { $, esc, fmtDate, fmtSec, pct, isCorrect, answerText, openModal, closeModal, toast, confirmBox, nav, keys } from './util.js';

const SECS = ['rw', 'math'];
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const moduleTitle = m => {
  const secName = SPEC[m.sec]?.name || (m.sec === 'rw' ? 'Reading and Writing' : 'Math');
  const modLabel = MODULE_NAME[m.kind] || (m.kind === 'm2' ? 'Module 2' : (m.kind === 'm1' ? 'Module 1' : m.kind));
  return `${secName}, ${modLabel.replace('Module', 'module')}`;
};

const stripHtml = html => {
  if (!html) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
};

const choiceDisplay = (q, val) => {
  if (val == null || val === '') return '—';
  if (!q || q.type !== 'mcq') return String(val);
  const idx = LETTERS.indexOf(String(val).trim().toUpperCase());
  if (Array.isArray(q.choices) && idx >= 0 && q.choices[idx] != null) {
    return stripHtml(q.choices[idx]);
  }
  if (q.choices && typeof q.choices === 'object' && q.choices[val] != null) {
    return stripHtml(q.choices[val]);
  }
  return String(val);
};

const fmtHMS = totalSec => {
  const s = Math.max(0, Math.round(totalSec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map(v => String(v).padStart(2, '0')).join(':');
};

const fmtTimestamp = ts => {
  if (!ts) return '—';
  const d = new Date(ts);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

function launchConfetti() {
  const colors = ['#2563eb', '#16a34a', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
  const wrap = document.createElement('div');
  wrap.className = 'sd-confetti-wrap';
  for (let i = 0; i < 65; i++) {
    const p = document.createElement('span');
    p.className = 'sd-confetti-piece';
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = `${Math.random() * 0.45}s`;
    p.style.animationDuration = `${1.6 + Math.random() * 1.1}s`;
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    wrap.appendChild(p);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 3000);
}

// Every question of the test with its outcome.
function rows(t) {
  let seq = 0;
  return (t.modules || []).flatMap((m, mi) => (m.ids || []).map((id, i) => {
    seq++;
    const q = bank.byId.get(id), answer = m.ans?.[id] ?? null;
    return {
      q, m, mi, n: i + 1, seq, id, answer,
      ok: isCorrect(q, answer),
      pre: (m.pretest || []).includes(id),
      marked: !!(m.marks && m.marks[id]),
      secs: m.secs?.[id] || 0,
      extreme: (m.extreme || []).includes(id)
    };
  }));
}

export function renderReport(view, t, { onBack }) {
  keys.ctl = null;
  const all = rows(t), scored = all.filter(r => !r.pre), sc = t.score || {}, secs = SECS.filter(s => sc[s]);
  const missed = scored.filter(r => !r.ok);
  const totalQs = scored.length || all.length;
  const correctCount = scored.filter(r => r.ok).length;
  const incorrectCount = totalQs - correctCount;
  const totalSecs = all.reduce((sum, r) => sum + (r.secs || 0), 0);
  const missedNums = missed.map(r => (t.modules?.length > 1 ? r.seq : r.n));
  const sectionLabel = secs.map(s => SPEC[s]?.name || s).join(' & ') || 'Reading and Writing';

  const notes = secs.map(s => {
    const x = sc[s], name = SPEC[s].name;
    if (x.assumed === 'perfect') return `${name}: module 1 wasn't taken and is counted as all correct.`;
    if (x.assumed === 'cut') return `${name}: module 1 wasn't taken and is counted as just below the cutoff for the harder module 2.`;
    if (x.wouldRoute) return `${name}: module 1 only. This module 1 leads to the ${x.wouldRoute === 'hard' ? 'harder' : 'easier'} module 2.`;
    return '';
  }).filter(Boolean);

  view.innerHTML = `<div class="report score-details">
    <div class="sd-header">
      <div class="sd-meta">
        <h2 class="sd-title">Score Details</h2>
        <div class="sd-meta-list">
          <div class="sd-meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            <span>${esc(t.name)}${timingLabel(t) ? ` · ${esc(timingLabel(t))}` : ''}</span>
          </div>
          <div class="sd-meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            <span>${esc(sectionLabel)}</span>
          </div>
          <div class="sd-meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span>${fmtTimestamp(t.finished || t.started)}</span>
          </div>
          <div class="sd-meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>${fmtHMS(totalSecs)}</span>
          </div>
          <div class="sd-meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <span>${missedNums.length ? missedNums.join(', ') : 'None — Perfect!'}</span>
          </div>
        </div>
      </div>
      <div class="sd-top-actions">
        <button class="sd-btn-blue" id="sd-celebrate">CELEBRATE</button>
        <button class="sd-btn-blue back">BACK TO HOME</button>
        <button class="sd-eye-btn" id="sd-eye" title="Show/hide answers" aria-label="Toggle answer visibility">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
      </div>
    </div>

    <div class="sd-summary-bar">
      <div class="sd-stat">
        <div class="sd-stat-val">${totalQs}</div>
        <div class="sd-stat-lbl">Total Questions</div>
      </div>
      <div class="sd-stat">
        <div class="sd-stat-val">${correctCount}</div>
        <div class="sd-stat-lbl">Correct Answers</div>
      </div>
      <div class="sd-stat">
        <div class="sd-stat-val">${incorrectCount}</div>
        <div class="sd-stat-lbl">Incorrect Answers</div>
      </div>
    </div>

    <div class="sd-controls">
      ${t.modules.length > 1 ? `
        <div class="filters mfilter">
          <button class="chip on" data-m="all">All Modules <span class="muted">${all.length}</span></button>
          ${t.modules.map((m, i) => `<button class="chip" data-m="${i}">${esc(MODULE_NAME[m.kind] || `Module ${i + 1}`)} <span class="muted">${m.ids.length}</span></button>`).join('')}
        </div>
      ` : ''}
      <div class="filters qfilter">
        ${[['all', 'All', all], ['wrong', 'Incorrect', scored.filter(r => !r.ok && r.answer != null)],
          ['blank', 'Unanswered', all.filter(r => r.answer == null)], ['marked', 'Starred', all.filter(r => r.marked)]]
          .map(([k, l, xs], i) => `<button class="chip${i ? '' : ' on'}" data-f="${k}">${l} <span class="muted">${xs.length}</span></button>`).join('')}
      </div>
    </div>

    <div class="qtable"></div>

    <div class="sd-analytics">
      <div class="score-row">
        ${sc?.total ? `<div class="score-card hero"><div class="k">Total score</div><div class="v">${sc.total}</div>
          <div class="k">likely ${sc.rw && sc.math && sc.rw.range && sc.math.range ? `${sc.rw.range[0] + sc.math.range[0]}–${sc.rw.range[1] + sc.math.range[1]}` : (sc.rw?.range ? `${sc.rw.range[0]}–${sc.rw.range[1]}` : (sc.math?.range ? `${sc.math.range[0]}–${sc.math.range[1]}` : sc.total))}</div></div>` : ''}
        ${secs.map(s => `<div class="score-card"><div class="k">${SPEC[s]?.name || s}</div><div class="v">${sc[s]?.scaled ?? '—'}</div>
          <div class="k">likely ${sc[s]?.range ? `${sc[s].range[0]}–${sc[s].range[1]}` : (sc[s]?.scaled ?? '—')}</div>
          <ul class="mods">${t.modules.filter(m => m.sec === s).map(m => `<li>${MODULE_NAME[m.kind] || (m.kind === 'm2' ? 'Module 2' : 'Module 1')}${m.routed ? ' <span class="muted">(routed)</span>' : ''}:
            <b>${m.right ?? 0}/${scoredIds(m).length}</b></li>`).join('')}</ul></div>`).join('')}
      </div>
      ${notes.map(n => `<p class="small">${esc(n)}</p>`).join('')}
      <div class="report-actions">
        ${missed.length ? `<button class="btn redo">Redo the ${missed.length} question${missed.length === 1 ? '' : 's'} I missed</button>` : ''}
        <button class="btn-lite focus">Practice my weakest skills</button>
        <button class="btn-lite del">Delete this test</button>
      </div>
      <details class="how"><summary>How this score is estimated</summary>
        <p class="small">Like the College Board, this uses item response theory: your score is the ability that best explains which
          questions you got right, given how hard they are, so right answers on the harder module 2 count for more.</p></details>
      <h3>Knowledge and skills</h3>
      <div class="ks">${secs.map(s => skillsTable(s, scored.filter(r => r.m.sec === s))).join('')}</div>
      <h3>Pacing</h3>
      ${t.modules.map(m => pacing(t, m, all.filter(r => r.m === m))).join('')}
    </div>
  </div>`;

  $('.back', view).onclick = onBack;
  $('#sd-celebrate', view).onclick = () => launchConfetti();

  let hideAnswers = false;
  $('#sd-eye', view).onclick = () => {
    hideAnswers = !hideAnswers;
    $('#sd-eye', view).classList.toggle('is-hidden', hideAnswers);
    table();
  };

  let filter = 'all';
  let modFilter = 'all';
  const pick = () => all.filter(r => {
    if (modFilter !== 'all' && r.mi !== Number(modFilter)) return false;
    return filter === 'all' || (filter === 'wrong' && !r.pre && !r.ok && r.answer != null)
      || (filter === 'blank' && r.answer == null) || (filter === 'marked' && r.marked);
  });

  const table = () => {
    const xs = pick();
    $('.qtable', view).innerHTML = xs.length ? `
      <div class="sd-table-wrap">
        <table class="sd-table">
          <thead>
            <tr>
              <th style="width:64px">No.</th>
              <th>Questions</th>
              <th style="width:22%">Correct Answers</th>
              <th style="width:22%">Your Answers</th>
              <th style="width:140px;text-align:center">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${xs.map(r => {
              const stemText = stripHtml(r.q?.stem) || stripHtml(r.q?.stimulus) || r.q?.skill || 'Question';
              const corrText = choiceDisplay(r.q, answerText(r.q));
              const userText = r.answer == null ? '—' : choiceDisplay(r.q, r.answer);
              const numLabel = modFilter === 'all' && t.modules.length > 1 ? r.seq : r.n;
              return `
                <tr data-i="${all.indexOf(r)}">
                  <td class="sd-no">${numLabel}</td>
                  <td class="sd-q-cell">${esc(stemText)}</td>
                  <td class="sd-ans-cell">${hideAnswers ? '<span class="muted">•••••</span>' : esc(corrText)}</td>
                  <td class="sd-your-cell ${r.answer == null ? 'muted' : r.ok ? 'is-ok' : 'is-bad'}">${hideAnswers ? '<span class="muted">•••••</span>' : esc(userText)}</td>
                  <td class="sd-act-cell">
                    <button class="sd-review-btn" data-review="${all.indexOf(r)}">Review</button>
                    <button class="sd-star-btn${r.marked ? ' is-starred' : ''}" data-star="${all.indexOf(r)}" title="Star question" aria-label="Star question">
                      ${r.marked ? '★' : '☆'}
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    ` : '<p class="muted" style="padding:16px 0">No questions match this filter.</p>';

    view.querySelectorAll('[data-review]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        openReview(t, all, xs, +btn.dataset.review);
      };
    });
    view.querySelectorAll('[data-star]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const r = all[+btn.dataset.star];
        if (!r || !r.m) return;
        r.m.marks ||= {};
        r.marked = !r.marked;
        if (r.marked) r.m.marks[r.id] = true;
        else delete r.m.marks[r.id];
        save();
        table();
      };
    });
    view.querySelectorAll('.sd-table tbody tr[data-i]').forEach(tr => {
      tr.onclick = () => openReview(t, all, xs, +tr.dataset.i);
    });
  };

  view.querySelectorAll('.qfilter .chip').forEach(b => b.onclick = () => {
    filter = b.dataset.f;
    view.querySelectorAll('.qfilter .chip').forEach(x => x.classList.toggle('on', x === b));
    table();
  });
  view.querySelectorAll('.mfilter .chip').forEach(b => b.onclick = () => {
    modFilter = b.dataset.m;
    view.querySelectorAll('.mfilter .chip').forEach(x => x.classList.toggle('on', x === b));
    table();
  });
  table();

  $('.redo', view)?.addEventListener('click', () => redo(missed.map(r => r.q)));
  $('.focus', view).onclick = () => focusWeakest(scored);
  $('.del', view).onclick = async () => {
    if (!(await confirmBox('Delete this test and its score? Your answers stay in your practice history.', { ok: 'Delete test', danger: true }))) return;
    t.deleted = true; t.u = Date.now(); save(); toast('Test deleted.'); onBack();
  };
}

function skillsTable(sec, rs) {
  const doms = {};
  for (const r of rs) {
    const domainName = r.q?.domain || 'General';
    const skillName = r.q?.skill || 'General';
    const d = (doms[domainName] ||= { right: 0, n: 0, skills: {} }), k = (d.skills[skillName] ||= { right: 0, n: 0 });
    d.n++; k.n++; if (r.ok) { d.right++; k.right++; }
  }
  const row = (name, x, cls = '') => `<div class="srow ${cls}"><span class="name">${esc(name)}</span><span class="bar"><i style="width:${pct(x.right, x.n)}%"></i></span>
    <span class="num">${pct(x.right, x.n)}%</span><span class="num">${x.right}/${x.n}</span></div>`;
  return `<div class="ks-sec"><h4>${SPEC[sec].name}</h4><div class="group">${Object.entries(doms).sort().map(([d, x]) =>
    `<details><summary>${row(d, x)}</summary>${Object.entries(x.skills).sort((a, b) => a[1].right / a[1].n - b[1].right / b[1].n)
      .map(([k, y]) => row(k, y, 'sub')).join('')}</details>`).join('')}</div></div>`;
}

// Time per question as bars (green right, red wrong, grey pretest), with the module's average.
function pacing(t, m, rs) {
  const used = rs.reduce((a, r) => a + r.secs, 0), allowed = (m.minutes || SPEC[m.sec].minutes) * 60 * (t.timing || 1), avg = used / (rs.length || 1);
  const W = 640, H = 120, pad = 22, bw = (W - pad) / (rs.length || 1), max = Math.max(60, ...rs.map(r => r.secs));
  const bars = rs.map((r, i) => {
    const h = (H - 26) * r.secs / max, x = pad + i * bw + bw * 0.15;
    return `<g><title>${esc(`Question ${r.n}: ${fmtSec(r.secs)}, ${r.pre ? 'pretest' : r.ok ? 'right' : 'wrong'}`)}</title>
      <rect x="${pad + i * bw}" y="0" width="${bw}" height="${H - 14}" fill="transparent"/>
      <rect class="${r.pre ? 'pre' : r.ok ? 'right' : 'wrong'}" x="${x}" y="${H - 14 - h}" width="${bw * 0.7}" height="${h}" rx="2"/>
      ${rs.length <= 30 && (i % 2 === 0 || rs.length < 24) ? `<text class="axis" x="${x + bw * 0.35}" y="${H - 2}" text-anchor="middle">${r.n}</text>` : ''}</g>`;
  }).join('');
  const ya = H - 14 - (H - 26) * avg / max;
  const slow = [...rs].sort((a, b) => b.secs - a.secs).slice(0, 3).filter(r => r.secs > 1.5 * avg && r.secs >= 60);
  return `<div class="pace"><div class="pace-head"><b>${moduleTitle(m)}</b>
      <span class="muted">${fmtSec(used)} used${t.timing === 0 ? '' : ` of ${fmtSec(allowed)}`} · ${fmtSec(avg)} per question on average</span></div>
    <svg viewBox="0 0 ${W} ${H}" class="pace-chart" role="img" aria-label="Time per question">${bars}
      <line class="avg" x1="${pad}" x2="${W}" y1="${ya}" y2="${ya}"/><text class="axis" x="${pad}" y="${ya - 4}">average</text></svg>
    ${slow.length ? `<p class="small muted">Longest: ${slow.map(r => `question ${r.n} (${fmtSec(r.secs)}, band ${r.q?.band ?? 4}${r.extreme ? '+' : ''}${r.ok ? '' : ', missed'})`).join(', ')}.</p>` : ''}</div>`;
}

// Review one question at a time, stepping through the current filter.
function openReview(t, all, list, start) {
  let pos = list.indexOf(all[start]);
  if (pos < 0) pos = 0;
  const paint = card => {
    const r = list[pos];
    card.innerHTML = `<div class="rev-nav"><span class="muted small">${moduleTitle(r.m)}, question ${r.n} · ${pos + 1} of ${list.length}</span>
      <span><button class="btn-lite small prev"${pos ? '' : ' disabled'}>← Previous</button>
      <button class="btn-lite small nextq"${pos < list.length - 1 ? '' : ' disabled'}>Next →</button></span></div><div class="rev"></div>`;
    mountReview($('.rev', card), r.q, { answer: r.answer, struck: (r.m?.struck && r.m.struck[r.q?.id]) || [], pretest: r.pre });
    $('.prev', card).onclick = () => { pos--; paint(card); card.scrollTop = 0; };
    $('.nextq', card).onclick = () => { pos++; paint(card); card.scrollTop = 0; };
    card._ctl = { arrow: d => { const j = pos + d; if (j >= 0 && j < list.length) { pos = j; paint(card); } } };
  };
  openModal(paint);
}

// Practice the missed questions again, one after another, as ordinary practice answers.
function redo(qs) {
  let i = 0, right = 0;
  const step = card => {
    if (i >= qs.length) { closeModal(); toast(`Done: ${right} of ${qs.length} right this time.`); return; }
    mountPractice(card, qs[i], { nextLabel: i < qs.length - 1 ? 'Next' : 'Finish', onAnswered: e => { if (e.correct) right++; },
      onNext: () => { i++; step(card); card.scrollTop = 0; } });
  };
  openModal(step);
}

// Point the practice settings at the three weakest skills of this test, then go practice.
function focusWeakest(scored) {
  const by = {};
  for (const r of scored) { const k = (by[r.q.skill] ||= { sec: r.q.section, right: 0, n: 0 }); k.n++; if (r.ok) k.right++; }
  const weak = Object.entries(by).filter(([, x]) => x.right < x.n).sort((a, b) => a[1].right / a[1].n - b[1].right / b[1].n || b[1].n - a[1].n).slice(0, 3);
  if (!weak.length) return toast('No missed questions in this test, so there is nothing to focus on.');
  const keep = new Set(weak.map(([k]) => k)), st = structure(), s = { ...defaultSettings(), bands: state.settings?.bands || defaultSettings().bands };
  s.sections = { 'Math': weak.some(([, x]) => x.sec === 'Math') ? 1 : 0, 'Reading & Writing': weak.some(([, x]) => x.sec === 'Reading & Writing') ? 1 : 0 };
  for (const sec of Object.keys(st)) for (const d of Object.keys(st[sec])) for (const k of st[sec][d]) if (!keep.has(k)) s.skills[k] = 0;
  state.settings = { ...s, u: Date.now() }; save();
  toast(`Practice now focuses on ${weak.map(([k]) => k).join(', ')}. Change it any time under Practice settings.`, 6000);
  nav.go('practice');
}
