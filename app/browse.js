// Question Bank tab: clean categorized overview (EBRW & Math -> Domains -> Skills) with drill-down practice.
import { bank, attemptsById, structure, status } from './data.js';
import { mountPractice, isFlagged } from './question.js';
import { $, esc, snippet, SECTIONS, SHORT, openModal, closeModal, n, pct } from './util.js';

export const bf = { section: '', band: '', domain: '', skill: '', status: '', text: '' };
const PAGE_SIZE = 50;
let page = 0;
let activeSectionTab = ''; // '' = Both, 'Reading & Writing', 'Math'
let currentRows = [];

const isFiltered = () => !!(bf.section || bf.domain || bf.skill || bf.band || bf.status || bf.text.trim());

export function renderBrowse(view) {
  if (isFiltered()) renderTopicView(view);
  else renderCategoryOverview(view);
}

function getSectionStats(sec, A) {
  const qs = bank.Q.filter(q => q.section === sec);
  let answered = 0, right = 0;
  for (const q of qs) {
    const a = A.get(q.id);
    if (a?.length) {
      answered++;
      if (a.at(-1).correct) right++;
    }
  }
  return { total: qs.length, answered, right, acc: answered ? pct(right, answered) : 0 };
}

function launchSequentialPractice(questions, view) {
  if (!questions.length) return;
  const openAt = i => {
    const q = questions[i];
    if (!q) { closeModal(); renderBrowse(view); return; }
    const a = attemptsById().get(q.id) || [];
    const hasMore = i + 1 < questions.length;
    openModal(card => mountPractice(card, q, {
      entry: a.at(-1) || null,
      prior: a.slice(0, -1),
      nextLabel: hasMore ? `Next (${i + 2}/${questions.length})` : 'Finish',
      onNext: () => {
        if (hasMore) openAt(i + 1);
        else { closeModal(); renderBrowse(view); }
      },
    }), { onClose: () => renderBrowse(view) });
  };
  openAt(0);
}

function renderCategoryOverview(view) {
  const A = attemptsById();
  const st = structure();
  const rw = getSectionStats('Reading & Writing', A);
  const math = getSectionStats('Math', A);
  const totalQ = bank.Q.length;

  const visibleSecs = activeSectionTab ? [activeSectionTab] : ['Reading & Writing', 'Math'];

  view.innerHTML = `
    <div class="sh-header">
      <div>
        <h2>Question Bank</h2>
        <p class="muted">Explore ${n(totalQ)} official SAT Suite questions organized by section, domain, and skill.</p>
      </div>
      <div class="sh-header-actions">
        <div class="qb-search-inline">
          <input id="qb-quick-search" type="search" placeholder="Search by keyword or ID..." value="${esc(bf.text)}">
        </div>
      </div>
    </div>

    <div class="qb-sec-grid">
      <div class="panel qb-sec-card" data-pick-sec="Reading & Writing">
        <div class="qb-sec-top">
          <span class="pexam-tag blue">EBRW</span>
          <span class="qb-sec-count">${n(rw.total)} Questions</span>
        </div>
        <h3>Reading &amp; Writing</h3>
        <p class="muted small">Craft &amp; Structure, Information &amp; Ideas, Standard English Conventions, Expression of Ideas</p>
        <div class="qb-prog-wrap">
          <div class="qb-prog-bar"><span style="width:${rw.total ? pct(rw.answered, rw.total) : 0}%"></span></div>
          <span class="small muted">${n(rw.answered)}/${n(rw.total)} solved${rw.answered ? ` · ${rw.acc}% acc` : ''}</span>
        </div>
        <div class="qb-sec-actions">
          <button type="button" class="btn-lite small" data-open-sec="Reading & Writing">Browse Topics</button>
          <button type="button" class="sh-btn-dark small" data-prac-sec="Reading & Writing">Practice R&amp;W</button>
        </div>
      </div>

      <div class="panel qb-sec-card" data-pick-sec="Math">
        <div class="qb-sec-top">
          <span class="pexam-tag gold">MATH</span>
          <span class="qb-sec-count">${n(math.total)} Questions</span>
        </div>
        <h3>Math</h3>
        <p class="muted small">Algebra, Advanced Math, Problem-Solving &amp; Data Analysis, Geometry &amp; Trigonometry</p>
        <div class="qb-prog-wrap">
          <div class="qb-prog-bar"><span style="width:${math.total ? pct(math.answered, math.total) : 0}%"></span></div>
          <span class="small muted">${n(math.answered)}/${n(math.total)} solved${math.answered ? ` · ${math.acc}% acc` : ''}</span>
        </div>
        <div class="qb-sec-actions">
          <button type="button" class="btn-lite small" data-open-sec="Math">Browse Topics</button>
          <button type="button" class="sh-btn-dark small" data-prac-sec="Math">Practice Math</button>
        </div>
      </div>
    </div>

    <div class="qb-sec-tabs">
      <button type="button" class="chip${activeSectionTab === '' ? ' on' : ''}" data-tab="">All Sections (${n(totalQ)})</button>
      <button type="button" class="chip${activeSectionTab === 'Reading & Writing' ? ' on' : ''}" data-tab="Reading & Writing">Reading &amp; Writing (${n(rw.total)})</button>
      <button type="button" class="chip${activeSectionTab === 'Math' ? ' on' : ''}" data-tab="Math">Math (${n(math.total)})</button>
    </div>

    ${visibleSecs.map(sec => {
      const doms = Object.keys(st[sec] || {}).sort();
      return `
        <div class="qb-sec-block">
          <div class="sh-section-head">
            <h3>${esc(sec)} <span class="muted small" style="font-weight:500;">(${n(sec === 'Math' ? math.total : rw.total)} questions · ${doms.length} domains)</span></h3>
          </div>
          <div class="qb-domain-grid">
            ${doms.map(dom => {
              const skills = (st[sec][dom] || []).slice().sort();
              const domQs = bank.Q.filter(q => q.section === sec && q.domain === dom);
              const domDone = domQs.filter(q => A.get(q.id)?.length).length;
              return `
                <div class="panel qb-dom-card">
                  <div class="qb-dom-head">
                    <div>
                      <b>${esc(dom)}</b>
                      <span class="muted small">${n(domQs.length)} questions · ${domDone} solved</span>
                    </div>
                    <button type="button" class="btn-lite small" data-pick-dom="${esc(dom)}" data-sec="${esc(sec)}">All ${n(domQs.length)}</button>
                  </div>
                  <div class="qb-skill-list">
                    ${skills.map(sk => {
                      const skQs = domQs.filter(q => q.skill === sk);
                      const skDone = skQs.filter(q => A.get(q.id)?.length).length;
                      return `
                        <button type="button" class="qb-skill-item" data-pick-skill="${esc(sk)}" data-dom="${esc(dom)}" data-sec="${esc(sec)}">
                          <span class="qb-skill-name">${esc(sk)}</span>
                          <span class="qb-skill-meta">
                            ${skDone ? `<span class="qb-skill-done">${skDone}/</span>` : ''}${n(skQs.length)}
                          </span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('')}
  `;

  $('#qb-quick-search', view).onkeydown = e => {
    if (e.key === 'Enter') {
      bf.text = e.target.value.trim();
      if (bf.text) { page = 0; renderTopicView(view); }
    }
  };

  view.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
    activeSectionTab = b.dataset.tab;
    renderCategoryOverview(view);
  });

  view.querySelectorAll('[data-open-sec]').forEach(b => b.onclick = () => {
    bf.section = b.dataset.openSec;
    bf.domain = ''; bf.skill = ''; bf.band = ''; bf.status = '';
    page = 0;
    renderTopicView(view);
  });

  view.querySelectorAll('[data-prac-sec]').forEach(b => b.onclick = () => {
    const qs = bank.Q.filter(q => q.section === b.dataset.pracSec);
    launchSequentialPractice(qs, view);
  });

  view.querySelectorAll('[data-pick-dom]').forEach(b => b.onclick = () => {
    bf.section = b.dataset.sec;
    bf.domain = b.dataset.pickDom;
    bf.skill = ''; bf.band = ''; bf.status = '';
    page = 0;
    renderTopicView(view);
  });

  view.querySelectorAll('[data-pick-skill]').forEach(b => b.onclick = () => {
    bf.section = b.dataset.sec;
    bf.domain = b.dataset.dom;
    bf.skill = b.dataset.pickSkill;
    bf.band = ''; bf.status = '';
    page = 0;
    renderTopicView(view);
  });
}

function renderTopicView(view) {
  const title = bf.skill || bf.domain || bf.section || (bf.text ? `Search: "${bf.text}"` : 'Filtered Questions');
  const subtitle = [bf.section, bf.domain, bf.skill].filter(Boolean).join(' › ') || 'Filtered selection';

  view.innerHTML = `
    <div class="sh-header">
      <div>
        <button type="button" class="btn-lite small" id="qb-back" style="margin-bottom:8px;">← All Categories</button>
        <h2>${esc(title)}</h2>
        <p class="muted">${esc(subtitle)}</p>
      </div>
      <div class="sh-header-actions">
        <button type="button" class="btn-lite small" id="qb-reset">Clear Filters</button>
        <button type="button" class="sh-btn-dark small" id="qb-practice">Practice Selected</button>
      </div>
    </div>

    <div class="panel qb-filter-panel">
      <div class="qb-search-row">
        <input data-f="text" type="search" placeholder="Search within this topic or by ID..." value="${esc(bf.text)}">
      </div>
      <div class="qb-select-grid" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
        <label>Difficulty Band
          <select data-f="band">
            <option value="">All bands (1–7)</option>
            ${[1, 2, 3, 4, 5, 6, 7].map(b => `<option value="${b}"${String(bf.band) === String(b) ? ' selected' : ''}>Band ${b}</option>`).join('')}
          </select>
        </label>
        <label>Status
          <select data-f="status">
            <option value="">All</option>
            <option value="unseen"${bf.status === 'unseen' ? ' selected' : ''}>Never answered</option>
            <option value="missed"${bf.status === 'missed' ? ' selected' : ''}>Missed</option>
            <option value="flagged"${bf.status === 'flagged' ? ' selected' : ''}>Flagged</option>
            <option value="notes"${bf.status === 'notes' ? ' selected' : ''}>With notes</option>
            <option value="correct"${bf.status === 'correct' ? ' selected' : ''}>Always right</option>
          </select>
        </label>
        <label>Section
          <select data-f="section">
            <option value="">All sections</option>
            ${SECTIONS.map(s => `<option value="${esc(s)}"${bf.section === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}
          </select>
        </label>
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

  $('#qb-back', view).onclick = () => {
    Object.assign(bf, { section: '', band: '', domain: '', skill: '', status: '', text: '' });
    page = 0;
    renderCategoryOverview(view);
  };

  $('#qb-reset', view).onclick = () => {
    Object.assign(bf, { band: '', status: '', text: '' });
    page = 0;
    renderTopicView(view);
  };

  view.querySelectorAll('select[data-f]').forEach(s => s.onchange = () => {
    bf[s.dataset.f] = s.value;
    if (s.dataset.f === 'section') { bf.domain = ''; bf.skill = ''; }
    page = 0;
    list(view);
  });

  let t;
  $('input[data-f=text]', view).oninput = e => {
    clearTimeout(t);
    t = setTimeout(() => { bf.text = e.target.value; page = 0; list(view); }, 180);
  };

  $('#qb-practice', view).onclick = () => launchSequentialPractice(currentRows, view);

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
    scrollTo({ top: 0, behavior: 'smooth' });
  };
}

function list(view) {
  const A = attemptsById();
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
  }).sort((a, b) => b.band - a.band || a.id.localeCompare(b.id));

  const total = currentRows.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page >= totalPages) page = totalPages - 1;
  const start = page * PAGE_SIZE;
  const slice = currentRows.slice(start, start + PAGE_SIZE);

  const pracBtn = $('#qb-practice', view);
  if (pracBtn) {
    pracBtn.disabled = total === 0;
    pracBtn.textContent = total ? `Practice Selected (${n(total)})` : 'Practice Selected';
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
