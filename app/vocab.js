// SAT Vocab Trainer, 5-Minute Speed Sprint (Blitz), and Desmos Speed Tricks.
import { state, save } from './store.js';
import { bank, attemptsById } from './data.js';
import { mountPractice } from './question.js';
import { $, esc, toast, shuffle, fmtSec, openModal, closeModal } from './util.js';

const VOCAB = [
  ['ubiquitous', 'adj.', 'Present, appearing, or found everywhere.', 'Smartphones have become ubiquitous in modern classrooms.'],
  ['ephemeral', 'adj.', 'Lasting for a very short time.', 'Fame on social media is often ephemeral.'],
  ['mitigate', 'verb', 'To make less severe, serious, or painful.', 'Planting trees helps mitigate urban heat.'],
  ['corroborate', 'verb', 'To confirm or give support to a statement or finding.', 'The fossils corroborate the geologist’s timeline.'],
  ['ambiguous', 'adj.', 'Open to more than one interpretation; unclear.', 'The treaty’s wording was deliberately ambiguous.'],
  ['disparate', 'adj.', 'Essentially different in kind; not able to be compared.', 'The researcher combined disparate datasets into one model.'],
  ['bolster', 'verb', 'To support or strengthen.', 'New evidence bolstered the defense’s argument.'],
  ['pragmatic', 'adj.', 'Dealing with things sensibly and realistically.', 'She took a pragmatic approach to budgeting.'],
  ['equivocal', 'adj.', 'Open to more than one interpretation; uncertain.', 'His equivocal response left the committee confused.'],
  ['tenacious', 'adj.', 'Tending to keep a firm hold; persistent.', 'A tenacious investigator never drops a cold case.'],
  ['nuanced', 'adj.', 'Characterized by subtle shades of meaning.', 'The essay offers a nuanced view of urbanization.'],
  ['refute', 'verb', 'To prove a statement or theory to be wrong.', 'The experiment refuted the century-old hypothesis.'],
  ['substantiate', 'verb', 'To provide evidence to support or prove the truth of.', 'Data from three trials substantiate the claim.'],
  ['esoteric', 'adj.', 'Intended for or likely to be understood by only a small group.', 'The paper was full of esoteric mathematical jargon.'],
  ['prolific', 'adj.', 'Producing much fruit, work, or results.', 'She was a prolific novelist who published thirty books.'],
  ['alleviate', 'verb', 'To make suffering, deficiency, or a problem less severe.', 'Subsidies helped alleviate the housing shortage.'],
  ['exacerbate', 'verb', 'To make a problem, bad situation, or negative feeling worse.', 'Drought exacerbated the region’s water crisis.'],
  ['anomalous', 'adj.', 'Deviating from what is standard, normal, or expected.', 'Astronomers noticed an anomalous spike in brightness.'],
  ['conjecture', 'noun', 'An opinion or conclusion formed on incomplete information.', 'Without lab results, any diagnosis is pure conjecture.'],
  ['candid', 'adj.', 'Truthful and straightforward; frank.', 'The CEO gave a candid assessment of the quarter.'],
  ['laconic', 'adj.', 'Using very few words.', 'His laconic reply—"Yes"—ended the debate.'],
  ['complacent', 'adj.', 'Showing smug or uncritical satisfaction with oneself.', 'After an early lead, the team grew complacent.'],
  ['disparity', 'noun', 'A great difference.', 'There is a stark disparity between rural and urban speeds.'],
  ['arbitrary', 'adj.', 'Based on random choice rather than reason or system.', 'The cutoff date seemed completely arbitrary.'],
  ['immutable', 'adj.', 'Unchanging over time or unable to be changed.', 'The laws of thermodynamics are immutable.'],
  ['precarious', 'adj.', 'Not securely held or in position; dangerously uncertain.', 'The hikers balanced on a precarious ridge.'],
  ['pervasive', 'adj.', 'Spreading widely throughout an area or group.', 'Automation has a pervasive influence on manufacturing.'],
  ['superfluous', 'adj.', 'Unnecessary, especially through being more than enough.', 'Cut superfluous adjectives to sharpen your prose.'],
  ['eloquent', 'adj.', 'Fluent or persuasive in speaking or writing.', 'She delivered an eloquent defense of public libraries.'],
  ['resilient', 'adj.', 'Able to withstand or recover quickly from difficult conditions.', 'Coastal mangroves are remarkably resilient to storms.'],
  ['obsolete', 'adj.', 'No longer produced or used; out of date.', 'Floppy disks quickly became obsolete.'],
  ['benevolent', 'adj.', 'Well-meaning and kindly.', 'A benevolent donor funded the science wing.'],
  ['ambivalent', 'adj.', 'Having mixed feelings or contradictory ideas.', 'Voters felt ambivalent about the proposed tax.'],
  ['fastidious', 'adj.', 'Very attentive to and concerned about accuracy and detail.', 'A fastidious editor checks every citation.'],
  ['reticent', 'adj.', 'Not revealing one’s thoughts or feelings readily.', 'The witness was reticent during questioning.'],
  ['lucid', 'adj.', 'Expressed clearly; easy to understand.', 'The textbook gives a lucid explanation of calculus.'],
  ['arduous', 'adj.', 'Involving or requiring strenuous effort; difficult and tiring.', 'Climbing the north face was an arduous task.'],
  ['ostensible', 'adj.', 'Stated or appearing to be true, but not necessarily so.', 'The ostensible reason for the trip was research.'],
  ['prevalent', 'adj.', 'Widespread in a particular area or at a particular time.', 'Solar panels are increasingly prevalent in sunny states.'],
  ['catalyst', 'noun', 'A person or thing that precipitates an event or change.', 'The discovery acted as a catalyst for clean energy.'],
];

const DESMOS_TRICKS = [
  {
    title: 'Linear Regression (Find m & b from 2 points)',
    formula: 'y1 ~ m*x1 + b',
    desc: 'Add a Table (+ -> Table), type your (x, y) points into x1 and y1, then type y1 ~ m*x1 + b below. Desmos instantly gives m (slope) and b (y-intercept).',
  },
  {
    title: 'Quadratic / Exponential Regression',
    formula: 'y1 ~ a*x1^2 + b*x1 + c',
    desc: 'Given 3 points on a parabola or an exponential table? Use y1 ~ a*x1^2 + b*x1 + c (or y1 ~ a*b^x1) to solve for a, b, c in seconds.',
  },
  {
    title: 'Solve Any System of Equations',
    formula: 'Click the gray intersection dot',
    desc: 'Type both equations as-is (even implicit ones like 3x + 2y = 12). Click where the lines or curves cross to read (x, y).',
  },
  {
    title: 'Find Constants Using Sliders',
    formula: 'k = 1 (adjust slider)',
    desc: 'If a question says "for what value of k does the system have no solution?", type the equation with k, click "add slider k", and drag until lines are parallel.',
  },
  {
    title: 'Mean & Median in 1 Second',
    formula: 'mean([12, 15, 19, 24])',
    desc: 'Never add numbers by hand! Put any list inside square brackets with mean([...]) or median([...]) to get the exact answer.',
  },
  {
    title: 'Equivalent Expressions Check',
    formula: 'f(x) = ...  and  g(x) = ...',
    desc: 'Type the original expression and each answer choice as functions. The equivalent choice will overlap the exact same curve!',
  },
];

let activeTab = 'vocab'; // 'vocab' | 'sprint' | 'desmos'
let cardIdx = 0;
let flipped = false;
let quizState = null;

function getMastered() {
  return new Set(state.profile?.vocabMastered || []);
}
function toggleMastered(word) {
  const m = getMastered();
  if (m.has(word)) m.delete(word);
  else m.add(word);
  state.profile = { ...(state.profile || {}), vocabMastered: [...m], u: Date.now() };
  save();
}

export function renderVocab(view) {
  const mastered = getMastered();
  view.innerHTML = `
    <div class="sh-header">
      <div>
        <h2>Vocab, Sprint &amp; Desmos</h2>
        <p class="muted">Master high-yield SAT words, race 5-minute Blitz sprints, and learn Desmos shortcuts.</p>
      </div>
      <div class="sh-header-actions">
        <span class="chip small">${mastered.size}/${VOCAB.length} words mastered</span>
      </div>
    </div>

    <div class="qb-sec-tabs">
      <button type="button" class="chip${activeTab === 'vocab' ? ' on' : ''}" data-vtab="vocab">SAT Vocabulary (${VOCAB.length})</button>
      <button type="button" class="chip${activeTab === 'sprint' ? ' on' : ''}" data-vtab="sprint">5-Min Speed Sprint</button>
      <button type="button" class="chip${activeTab === 'desmos' ? ' on' : ''}" data-vtab="desmos">Desmos Speed Tricks</button>
    </div>

    <div id="vt-body"></div>
  `;

  view.querySelectorAll('[data-vtab]').forEach(b => b.onclick = () => {
    activeTab = b.dataset.vtab;
    quizState = null;
    renderVocab(view);
  });

  const body = $('#vt-body', view);
  if (activeTab === 'vocab') renderVocabTab(body, view);
  else if (activeTab === 'sprint') renderSprintTab(body);
  else renderDesmosTab(body);
}

function renderVocabTab(body, rootView) {
  if (quizState) return renderVocabQuiz(body, rootView);
  const mastered = getMastered();
  const [word, pos, def, ex] = VOCAB[cardIdx % VOCAB.length];
  const isM = mastered.has(word);

  body.innerHTML = `
    <div class="panel vt-card-wrap">
      <div class="vt-top-bar">
        <span class="muted small">Card ${(cardIdx % VOCAB.length) + 1} of ${VOCAB.length}</span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn-lite small" id="vt-shuffle">Shuffle</button>
          <button type="button" class="sh-btn-dark small" id="vt-start-quiz">10-Word Quiz</button>
        </div>
      </div>

      <div class="vt-flashcard${flipped ? ' flipped' : ''}" id="vt-flip" role="button" tabindex="0">
        ${!flipped ? `
          <div class="vt-pos">${esc(pos)}</div>
          <div class="vt-word">${esc(word)}</div>
          <div class="muted small">Click card to reveal definition &amp; example</div>
        ` : `
          <div class="vt-pos">${esc(word)} · ${esc(pos)}</div>
          <div class="vt-def">${esc(def)}</div>
          <div class="vt-ex">“${esc(ex)}”</div>
        `}
      </div>

      <div class="vt-controls">
        <button type="button" class="btn-lite" id="vt-prev">← Prev</button>
        <button type="button" class="btn-lite${isM ? ' accent' : ''}" id="vt-master">
          ${isM ? 'Mastered ✓' : 'Mark Mastered'}
        </button>
        <button type="button" class="sh-btn-dark" id="vt-next">Next Word →</button>
      </div>
    </div>
  `;

  const doFlip = () => { flipped = !flipped; renderVocabTab(body, rootView); };
  $('#vt-flip', body).onclick = doFlip;
  $('#vt-prev', body).onclick = () => { cardIdx = (cardIdx - 1 + VOCAB.length) % VOCAB.length; flipped = false; renderVocabTab(body, rootView); };
  $('#vt-next', body).onclick = () => { cardIdx = (cardIdx + 1) % VOCAB.length; flipped = false; renderVocabTab(body, rootView); };
  $('#vt-master', body).onclick = () => { toggleMastered(word); renderVocab(rootView); };
  $('#vt-shuffle', body).onclick = () => { cardIdx = Math.floor(Math.random() * VOCAB.length); flipped = false; renderVocabTab(body, rootView); };
  $('#vt-start-quiz', body).onclick = () => {
    const items = shuffle(VOCAB.slice()).slice(0, 10).map(item => {
      const distractors = shuffle(VOCAB.filter(v => v[0] !== item[0])).slice(0, 3).map(v => v[2]);
      return { word: item[0], pos: item[1], answer: item[2], choices: shuffle([item[2], ...distractors]) };
    });
    quizState = { items, idx: 0, right: 0, picked: null };
    renderVocabTab(body, rootView);
  };
}

function renderVocabQuiz(body, rootView) {
  const { items, idx, right, picked } = quizState;
  if (idx >= items.length) {
    body.innerHTML = `
      <div class="panel" style="text-align:center;padding:34px 20px;">
        <span class="pexam-tag blue">Quiz Complete</span>
        <h2 style="margin:10px 0 6px;">${right} / ${items.length} Correct</h2>
        <p class="muted">${right >= 8 ? 'Strong SAT vocabulary!' : 'Review the missed words in Flashcards.'}</p>
        <div style="display:flex;gap:10px;justify-content:center;margin-top:16px;">
          <button type="button" class="btn-lite" id="vq-back">Back to Flashcards</button>
          <button type="button" class="sh-btn-dark" id="vq-retry">Play Again</button>
        </div>
      </div>
    `;
    $('#vq-back', body).onclick = () => { quizState = null; renderVocabTab(body, rootView); };
    $('#vq-retry', body).onclick = () => { quizState = null; renderVocabTab(body, rootView); $('#vt-start-quiz', body)?.click(); };
    return;
  }

  const cur = items[idx];
  body.innerHTML = `
    <div class="panel vt-card-wrap">
      <div class="vt-top-bar">
        <span class="muted small">Question ${idx + 1} of ${items.length} · Score: ${right}</span>
        <button type="button" class="btn-lite small" id="vq-quit">Exit Quiz</button>
      </div>
      <div class="vt-quiz-word">
        <span class="vt-pos">${esc(cur.pos)}</span>
        <h3>What does <b>${esc(cur.word)}</b> mean?</h3>
      </div>
      <div class="vt-choices">
        ${cur.choices.map((c, i) => {
          let cls = 'vt-choice';
          if (picked !== null) {
            if (c === cur.answer) cls += ' ok';
            else if (i === picked) cls += ' bad';
          }
          return `<button type="button" class="${cls}" data-ci="${i}"${picked !== null ? ' disabled' : ''}>${esc(c)}</button>`;
        }).join('')}
      </div>
      ${picked !== null ? `<div style="text-align:right;margin-top:14px;"><button type="button" class="sh-btn-dark small" id="vq-next">${idx + 1 < items.length ? 'Next Word →' : 'See Results'}</button></div>` : ''}
    </div>
  `;

  $('#vq-quit', body).onclick = () => { quizState = null; renderVocabTab(body, rootView); };
  body.querySelectorAll('[data-ci]').forEach(btn => btn.onclick = () => {
    const i = +btn.dataset.ci;
    quizState.picked = i;
    if (cur.choices[i] === cur.answer) quizState.right++;
    renderVocabQuiz(body, rootView);
  });
  $('#vq-next', body)?.addEventListener('click', () => {
    quizState.idx++;
    quizState.picked = null;
    renderVocabQuiz(body, rootView);
  });
}

function renderSprintTab(body) {
  body.innerHTML = `
    <div class="qb-sec-grid">
      <div class="panel qb-sec-card">
        <div class="qb-sec-top">
          <span class="pexam-tag gold">5-MIN BLITZ</span>
          <span class="qb-sec-count">10 Questions</span>
        </div>
        <h3>Math Speed Sprint</h3>
        <p class="muted small">Race against a 5:00 timer on 10 random SAT Math questions to sharpen your pacing.</p>
        <div class="qb-sec-actions">
          <button type="button" class="sh-btn-dark small" data-sprint="Math">Start Math Sprint</button>
        </div>
      </div>

      <div class="panel qb-sec-card">
        <div class="qb-sec-top">
          <span class="pexam-tag blue">5-MIN BLITZ</span>
          <span class="qb-sec-count">10 Questions</span>
        </div>
        <h3>R&amp;W Speed Sprint</h3>
        <p class="muted small">10 rapid Reading &amp; Writing questions in 5 minutes — build speed and focus.</p>
        <div class="qb-sec-actions">
          <button type="button" class="sh-btn-dark small" data-sprint="Reading & Writing">Start R&amp;W Sprint</button>
        </div>
      </div>
    </div>
  `;

  body.querySelectorAll('[data-sprint]').forEach(btn => btn.onclick = () => {
    const sec = btn.dataset.sprint;
    const pool = shuffle(bank.Q.filter(q => q.section === sec));
    const picked = pool.slice(0, 10);
    if (!picked.length) return toast('Question bank is still loading.');

    let idx = 0;
    let remaining = 300; // 5 minutes
    const startedAt = Date.now();
    let timerId = null;

    const cleanup = () => { clearInterval(timerId); timerId = null; };
    const openAt = i => {
      const q = picked[i];
      if (!q) { cleanup(); closeModal(); toast(`Sprint complete! Finished in ${fmtSec((Date.now() - startedAt) / 1000)}.`); return; }
      const a = attemptsById().get(q.id) || [];
      openModal(card => {
        const bar = document.createElement('div');
        bar.className = 'vt-sprint-bar';
        bar.innerHTML = `<b>${esc(sec)} Sprint · Q${i + 1}/10</b><span class="vt-sprint-timer" id="vt-stimer">${fmtSec(remaining)}</span>`;
        card.appendChild(bar);
        const slot = document.createElement('div');
        card.appendChild(slot);
        mountPractice(slot, q, {
          entry: a.at(-1) || null,
          prior: a.slice(0, -1),
          nextLabel: i + 1 < picked.length ? `Next (${i + 2}/10)` : 'Finish Sprint',
          onNext: () => {
            if (i + 1 < picked.length && remaining > 0) openAt(i + 1);
            else { cleanup(); closeModal(); toast('5-Minute Sprint finished!'); }
          },
        });
      }, { onClose: cleanup });
    };

    timerId = setInterval(() => {
      remaining--;
      const tEl = document.getElementById('vt-stimer');
      if (tEl) tEl.textContent = fmtSec(Math.max(0, remaining));
      if (remaining <= 0) {
        cleanup();
        closeModal();
        toast('Time is up! 5-Minute Sprint complete.');
      }
    }, 1000);

    openAt(0);
  });
}

function renderDesmosTab(body) {
  body.innerHTML = `
    <div class="vt-tricks-grid">
      ${DESMOS_TRICKS.map((t, i) => `
        <div class="panel vt-trick-card">
          <div class="vt-trick-num">Trick #${i + 1}</div>
          <h3>${esc(t.title)}</h3>
          <div class="vt-formula">
            <code>${esc(t.formula)}</code>
            <button type="button" class="btn-lite small" data-copy="${esc(t.formula)}">Copy</button>
          </div>
          <p class="muted small">${esc(t.desc)}</p>
        </div>
      `).join('')}
    </div>
  `;

  body.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => {
    navigator.clipboard?.writeText(b.dataset.copy).then(() => toast('Formula copied!')).catch(() => toast(b.dataset.copy));
  });
}
