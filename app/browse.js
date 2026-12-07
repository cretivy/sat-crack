// Question Bank tab: structured Shadcn-style filter, search, pagination, and sequential practice.
import { bank, attemptsById, structure, status } from './data.js';
import { mountPractice, isFlagged } from './question.js';
import { $, esc, snippet, SECTIONS, SHORT, openModal, closeModal, n } from './util.js';

export const bf = { section: '', band: '', domain: '', skill: '', status: '', text: '' };
const STATUSES = [
  ['', 'All'],
  ['unseen', 'Never answered'],
  ['missed', 'Missed'],
  ['flagged', 'Flagged'],
  ['notes', 'With notes'],
  ['correct', 'Always right'],
  ['answered', 'Answered'],
];
const PAGE_SIZE = 50;
let page = 0;
let currentRows = [];

export function renderBrowse(view) {
  view.innerHTML = `
    <div class="sh-header">
      <div>
        <h2>Question Bank</h2>
        <p class="muted">Browse, search, and practice ${n(bank.Q.length)} College Board SAT Suite questions by skill and band.</p>
      </div>
      <div class="sh-header-actions">
        <button type="button" class="btn-lite small" id="qb-reset">Reset Filters</button>
        <button type="button" class="sh-btn-dark small" id="qb-practice">Practice Filtered</button>
      </div>
    </div>

    <div class="panel qb-filter-panel">
      <div class="qb-search-row">
        <input data-f="text" type="search" placeholder="Search question text, topic, or question ID..." value="${esc(bf.text)}">
      </div>
      <div class="qb-select-grid">
        <label>Section<select data-f="section"></select></label>
        <label>Difficulty<select data-f="band"></select></label>
        <label>Domain<select data-f="domain"></select></label>
        <label>Skill<select data-f="skill"></select></label>
        <label>Status<select data-f="status"></select></label>
      </div>
      <div class="qb-status-pills" id="qb-pills">
        ${STATUSES.slice(0, 6).map(([val, label]) => `
          <button type="button" class="chip${bf.status === val ? ' on' : ''}" data-pill="${esc(val)}">${esc(label)}</button>
        `).join('')}
      </div>
    </div>

    <div class="qb-toolbar">
      <span class="bcount muted small"></span>
      <div class="qb-pager" id="qb-pager"></div>
    </div>

    <div class="panel qb-table-panel">
      <div class="table-wrap">
        <table class="data qb-table">
          <thead>
            <tr>
              <th style="width:70px;">Status</th>
              <th style="width:62px;">Band</th>
              <th style="width:240px;">Skill &amp; Domain</th>
              <th>Question</th>
              <th class="num" style="width:110px;"></th>
            </tr>
          </thead>
          <tbody class="blist"></tbody>
        </table>
      </div>
    </div>
    <div class="qb-toolbar qb-toolbar-bottom">
      <span class="bcount-foot muted small"></span>
      <div class="qb-pager" id="qb-pager-bottom"></div>
    </div>
  `;

  view.querySelectorAll('select[data-f]').forEach(s => s.onchange = () => {
    bf[s.dataset.f] = s.value;
    page = 0;
    list(view);
  });

  let t;
  $('input[data-f=text]', view).oninput = e => {
    clearTimeout(t);
    t = setTimeout(() => { bf.text = e.target.value; page = 0; list(view); }, 180);
  };

  $('#qb-pills', view).onclick = e => {
    const btn = e.target.closest('[data-pill]');
    if (!btn) return;
    bf.status = btn.dataset.pill;
    page = 0;
    list(view);
  };

  $('#qb-reset', view).onclick = () => {
    Object.assign(bf, { section: '', band: '', domain: '', skill: '', status: '', text: '' });
    $('input[data-f=text]', view).value = '';
    page = 0;
    list(view);
  };

  $('#qb-practice', view).onclick = () => {
    if (!currentRows.length) return;
    let idx = 0;
    const openAt = i => {
      const q = currentRows[i];
      if (!q) { closeModal(); list(view); return; }
      const a = attemptsById().get(q.id) || [];
      const hasMore = i + 1 < currentRows.length;
      openModal(card => mountPractice(card, q, {
        entry: a.at(-1) || null,
        prior: a.slice(0, -1),
        nextLabel: hasMore ? `Next (${i + 2}/${currentRows.length})` : 'Finish',
        onNext: () => {
          if (hasMore) openAt(i + 1);
          else { closeModal(); list(view); }
        },
      }), { onClose: () => list(view) });
    };
    openAt(idx);
  };

  $('.blist', view).onclick = e => {
    const tr = e.target.closest('tr[data-id]');
    if (!tr) return;
    const q = bank.byId.get(tr.dataset.id);
    if (!q) return;
    const a = attemptsById().get(q.id) || [];
    openModal(card => mountPractice(card, q, {
      entry: a.at(-1) || null,
      prior: a.slice(0, -1),
      nextLabel: 'Close',
      onNext: () => { closeModal(); list(view); },
    }), { onClose: () => list(view) });
  };

  list(view);
}

function options(sel, items, value) {
  sel.innerHTML = items.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(l)}</option>`).join('');
}

function renderPager(el, totalPages, view) {
  if (!el) return;
  if (totalPages <= 1) { el.innerHTML = ''; return; }
  el.innerHTML = `
    <button type="button" class="btn-lite small" data-page="prev"${page <= 0 ? ' disabled' : ''}>← Prev</button>
    <span class="small muted">Page ${page + 1} of ${totalPages}</span>
    <button type="button" class="btn-lite small" data-page="next"${page >= totalPages - 1 ? ' disabled' : ''}>Next →</button>
  `;
  el.onclick = e => {
    const b = e.target.closest('[data-page]');
    if (!b || b.disabled) return;
    page += b.dataset.page === 'next' ? 1 : -1;
    list(view);
    scrollTo(0, 0);
  };
}

function list(view) {
  const A = attemptsById(), st = structure();
  const secs = bf.section ? [bf.section] : SECTIONS;
  const doms = secs.flatMap(s => Object.keys(st[s] || {})).sort();
  if (!doms.includes(bf.domain)) bf.domain = '';
  const skills = (bf.domain ? secs.flatMap(s => st[s][bf.domain] || []) : secs.flatMap(s => Object.values(st[s] || {}).flat())).sort();
  if (!skills.includes(bf.skill)) bf.skill = '';

  const sel = f => $(`select[data-f=${f}]`, view);
  options(sel('section'), [['', 'All sections'], ...SECTIONS.map(s => [s, s])], bf.section);
  options(sel('band'), [['', 'All bands'], ...[1, 2, 3, 4, 5, 6, 7].map(b => [b, `Band ${b}`])], bf.band);
  options(sel('domain'), [['', 'All domains'], ...doms.map(d => [d, d])], bf.domain);
  options(sel('skill'), [['', 'All skills'], ...skills.map(s => [s, s])], bf.skill);
  options(sel('status'), STATUSES, bf.status);

  view.querySelectorAll('#qb-pills [data-pill]').forEach(p => {
    p.classList.toggle('on', p.dataset.pill === bf.status);
  });

  const needle = bf.text.trim().toLowerCase();
  currentRows = bank.Q.filter(q => {
    if (bf.section && q.section !== bf.section) return false;
    if (bf.band && q.band !== +bf.band) return false;
    if (bf.domain && q.domain !== bf.domain) return false;
    if (bf.skill && q.skill !== bf.skill) return false;
    const a = A.get(q.id) || [], s = status(q, a);
    if (bf.status === 'unseen' && !s.unseen) return false;
    if (bf.status === 'answered' && s.unseen) return false;
    if (bf.status === 'missed' && !s.missed) return false;
    if (bf.status === 'correct' && !s.correct) return false;
    if (bf.status === 'flagged' && !isFlagged(q.id)) return false;
    if (bf.status === 'notes' && !a.some(x => x.note)) return false;
    if (needle && !snippet(q).toLowerCase().includes(needle) && !q.skill.toLowerCase().includes(needle) && !q.domain.toLowerCase().includes(needle) && q.id.toLowerCase() !== needle) return false;
    return true;
  }).sort((a, b) => a.section.localeCompare(b.section) || a.domain.localeCompare(b.domain) || a.skill.localeCompare(b.skill) || b.band - a.band);

  const total = currentRows.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page >= totalPages) page = totalPages - 1;
  const start = page * PAGE_SIZE;
  const slice = currentRows.slice(start, start + PAGE_SIZE);

  const pracBtn = $('#qb-practice', view);
  if (pracBtn) {
    pracBtn.disabled = total === 0;
    pracBtn.textContent = total ? `Practice Filtered (${n(total)})` : 'Practice Filtered';
  }

  const countText = total
    ? `Showing ${n(start + 1)}–${n(start + slice.length)} of ${n(total)} question${total === 1 ? '' : 's'}`
    : '0 questions match these filters';
  $('.bcount', view).textContent = countText;
  $('.bcount-foot', view).textContent = countText;
  renderPager($('#qb-pager', view), totalPages, view);
  renderPager($('#qb-pager-bottom', view), totalPages, view);

  $('.blist', view).innerHTML = slice.map(q => {
    const a = A.get(q.id) || [];
    const last = a.at(-1);
    const badge = last
      ? `<span class="qb-badge ${last.correct ? 'ok' : 'bad'}">${last.correct ? '✓' : '✗'}</span>`
      : '<span class="qb-badge new">New</span>';
    const icons = `${isFlagged(q.id) ? '<span class="qb-flag" title="Flagged">⚑</span>' : ''}${a.some(x => x.note) ? '<span class="qb-note" title="Has notes">✎</span>' : ''}`;
    return `<tr class="qb-tr" data-id="${q.id}">
      <td>${badge}</td>
      <td><span class="bandtag b${q.band}">B${q.band}</span></td>
      <td>
        <div class="qb-skill-cell">
          <b>${esc(q.skill)}</b>
          <span>${esc(SHORT[q.section] || q.section)} · ${esc(q.domain)}</span>
        </div>
      </td>
      <td class="qb-snip-cell"><div class="qb-snip">${esc(snippet(q))}</div></td>
      <td class="num">
        <div class="qb-act">
          ${icons}
          <button type="button" class="btn-lite small">Open</button>
        </div>
      </td>
    </tr>`;
  }).join('') || '<tr><td colspan="5"><div class="empty-state" style="border:0;padding:36px 16px;"><b>No matching questions</b><p>Try clearing some filters or changing your search keyword.</p></div></td></tr>';
}
