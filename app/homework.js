// Teacher Homework & Proctored Exam Mode:
// - Teachers create locked mock test assignments with restrictive time and share a 6-char code / link.
// - Students enter their Full Name and take the test in strict locked mode (no Save & Exit, no hiding timer, tab-switch tracking).
// - On completion, full results (student name, timestamp, scores, tab warnings, and every answer) are saved for the teacher's dashboard.
import { state, save, idbPutMany } from './store.js';
import { bank, addQuestions, sectionReady } from './data.js';
import { startTest, startCustomFixedTest, runTest } from './digital.js';
import { enterExamFullscreen, exitExamFullscreen } from './tools.js';
import { renderReport } from './report.js';
import { getUser, getDb, getUserRole, setUserRole } from './firebase.js';
import { $, esc, fmtDate, toast, keys, uid, openModal, closeModal, confirmBox } from './util.js';

let view = null;
let pendingCode = '';
let lastCloudError = '';
const TEACHER_PIN = 'SAT2026';
export const homeworkRunning = () => !!view?.querySelector('.runner');

const HW_LOCAL_ASGN = 'sat-hw-assignments';
const HW_LOCAL_SUBS = 'sat-hw-submissions';

const MOCK_OPTIONS = [
  { id: 'dec19a', label: 'December 19 Prediction A (Math Only · 44 Qs)', defaultMin: 35 },
  { id: 'dec19b', label: 'December 19 Prediction B (Math Only · 44 Qs)', defaultMin: 35 },
  { id: 'dec5rw', label: 'December 5 Predictions (R&W Only · 54 Qs)', defaultMin: 32 },
  { id: 'full', label: 'Full-Length Digital SAT (R&W + Math · 98 Qs)', defaultMin: 0 },
  { id: 'rw', label: 'Reading & Writing Section (54 Qs)', defaultMin: 32 },
  { id: 'math', label: 'Math Section (44 Qs)', defaultMin: 35 },
];

const genCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
};

function readLocal(key, fallback = {}) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch { return fallback; }
}
function writeLocal(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

async function ensurePredQuestions() {
  for (const url of ['data/predictions_dec5.json', 'data/predictions_dec19_math.json']) {
    try {
      const r = await fetch(url, { cache: 'no-store' });
      if (r.ok) {
        const d = await r.json();
        if (d?.questions?.length) {
          addQuestions(d.questions);
          await idbPutMany('questions', d.questions).catch(() => {});
        }
      }
    } catch {}
  }
}

async function saveAssignment(asgn) {
  const local = readLocal(HW_LOCAL_ASGN, {});
  local[asgn.code] = asgn;
  writeLocal(HW_LOCAL_ASGN, local);

  const db = getDb();
  if (db) {
    try {
      const { doc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
      await setDoc(doc(db, 'assignments', asgn.code), asgn);
      lastCloudError = '';
    } catch (e) {
      console.warn('Firestore save assignment warning:', e);
      lastCloudError = 'Cloud sync unavailable (Firestore permission/network). Assignment saved locally only.';
    }
  }
}

async function deleteAssignment(code) {
  const local = readLocal(HW_LOCAL_ASGN, {});
  delete local[code];
  writeLocal(HW_LOCAL_ASGN, local);

  const db = getDb();
  if (db) {
    try {
      const { doc, deleteDoc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
      await deleteDoc(doc(db, 'assignments', code));
    } catch (e) {
      console.warn('Firestore delete assignment warning:', e);
    }
  }
}

async function fetchAssignment(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return null;
  const db = getDb();
  if (db) {
    try {
      const { doc, getDoc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
      const snap = await getDoc(doc(db, 'assignments', clean));
      if (snap.exists()) return snap.data();
    } catch (e) {
      console.warn('Firestore fetch assignment warning:', e);
    }
  }
  const local = readLocal(HW_LOCAL_ASGN, {});
  return local[clean] || null;
}

async function fetchTeacherAssignments() {
  const user = getUser();
  const local = Object.values(readLocal(HW_LOCAL_ASGN, {}));
  const map = new Map(local.map(a => [a.code, a]));

  const db = getDb();
  if (db && user?.uid) {
    try {
      const { collection, query, where, getDocs } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
      const q = query(collection(db, 'assignments'), where('teacherUid', '==', user.uid));
      const snap = await getDocs(q);
      snap.forEach(d => map.set(d.id, d.data()));
    } catch (e) {
      console.warn('Firestore list assignments warning:', e);
    }
  }
  return [...map.values()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

async function saveSubmission(code, sub) {
  const local = readLocal(HW_LOCAL_SUBS, {});
  local[code] ||= [];
  local[code] = local[code].filter(s => s.subId !== sub.subId);
  local[code].push(sub);
  writeLocal(HW_LOCAL_SUBS, local);

  const db = getDb();
  if (db) {
    try {
      const { doc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
      await setDoc(doc(db, 'assignments', code, 'submissions', sub.subId), sub);
      lastCloudError = '';
    } catch (e) {
      console.warn('Firestore save submission warning:', e);
      lastCloudError = 'Cloud submission sync failed. Check Firestore rules or internet connection.';
    }
  }
}

async function fetchSubmissions(code) {
  const local = readLocal(HW_LOCAL_SUBS, {})[code] || [];
  const map = new Map(local.map(s => [s.subId, s]));

  const db = getDb();
  if (db) {
    try {
      const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
      const snap = await getDocs(collection(db, 'assignments', code, 'submissions'));
      snap.forEach(d => map.set(d.id, d.data()));
      lastCloudError = '';
    } catch (e) {
      console.warn('Firestore fetch submissions warning:', e);
      lastCloudError = 'Could not load cloud submissions (Firestore permission/network). Showing local cache only.';
    }
  }
  return [...map.values()].sort((a, b) => (b.submittedAt || b.startedAt || 0) - (a.submittedAt || a.startedAt || 0));
}

export function setPendingHomeworkCode(code) {
  pendingCode = String(code || '').trim().toUpperCase();
}

export async function resumeLockedHomeworkIfAny(v) {
  const lockedTest = (state.tests || []).find(t => t && t.locked && !t.finished && !t.discarded && !t.deleted);
  if (!lockedTest) return false;
  view = v;
  await ensurePredQuestions();
  launchLockedRunner(lockedTest);
  return true;
}

function launchLockedRunner(t) {
  enterExamFullscreen();
  const exit = () => {
    exitExamFullscreen();
    keys.ctl = null;
    document.body.classList.remove('testing');
    renderHomework(view);
    scrollTo(0, 0);
  };
  const report = async () => {
    exitExamFullscreen();
    document.body.classList.remove('testing');
    if (t.hwCode) {
      const user = getUser();
      const sub = {
        subId: t.uid,
        hwCode: t.hwCode,
        studentName: t.studentName || user?.displayName || 'Student',
        studentEmail: user?.email || '',
        studentUid: user?.uid || 'anon',
        status: 'submitted',
        startedAt: t.started,
        submittedAt: t.finished || Date.now(),
        tabSwitches: t.tabSwitches || 0,
        score: t.score || {},
        testSnapshot: {
          uid: t.uid,
          name: t.name,
          started: t.started,
          finished: t.finished,
          timing: t.timing,
          moduleMinutes: t.moduleMinutes || null,
          score: t.score || {},
          modules: t.modules || [],
        }
      };
      await saveSubmission(t.hwCode, sub);
      toast('Homework submitted to your teacher!');
    }
    try {
      renderReport(view, t, { onBack: exit });
    } catch (err) {
      console.error('Report error:', err);
      exit();
    }
    scrollTo(0, 0);
  };
  scrollTo(0, 0);
  document.body.classList.add('testing');
  runTest(view, t, exit, report);
}

async function startAssignmentTest(asgn, studentName) {
  await ensurePredQuestions();
  let t = null;
  if (asgn.mockId === 'dec19a' || asgn.mockId === 'dec19b') {
    const r = await fetch('data/predictions_dec19_math.json', { cache: 'no-store' });
    const d = await r.json();
    const m = asgn.mockId === 'dec19a' ? d.mocks.a : d.mocks.b;
    t = startCustomFixedTest(`${asgn.title} (${m.name})`, m.modules, 1);
  } else if (asgn.mockId === 'dec5rw') {
    const r = await fetch('data/predictions_dec5.json', { cache: 'no-store' });
    const d = await r.json();
    const mods = d.modules.filter(m => m.sec === 'rw');
    t = startCustomFixedTest(`${asgn.title} (Dec 5 R&W)`, mods, 1);
  } else {
    const plan = asgn.mockId === 'rw'
      ? { rw: { m1: true, m2: 'adaptive' } }
      : asgn.mockId === 'math'
        ? { math: { m1: true, m2: 'adaptive' } }
        : { rw: { m1: true, m2: 'adaptive' }, math: { m1: true, m2: 'adaptive' } };
    const secs = Object.keys(plan).map(s => s === 'rw' ? 'Reading & Writing' : 'Math');
    if (!secs.every(sectionReady)) {
      return toast('Question bank is still downloading. Please wait until it finishes.');
    }
    t = startTest(plan, true, 1);
    t.name = `${asgn.title} (${t.name})`;
  }

  t.locked = true;
  t.hwCode = asgn.code;
  t.studentName = studentName;
  t.tabSwitches = 0;
  if (asgn.moduleMinutes && asgn.moduleMinutes > 0) {
    t.moduleMinutes = asgn.moduleMinutes;
    if (t.modules[0]) t.modules[0].remaining = asgn.moduleMinutes * 60;
  }
  save();
  const user = getUser();
  await saveSubmission(asgn.code, {
    subId: t.uid,
    hwCode: asgn.code,
    studentName,
    studentEmail: user?.email || '',
    studentUid: user?.uid || 'anon',
    status: 'in_progress',
    startedAt: t.started,
    tabSwitches: 0,
  });
  launchLockedRunner(t);
}

let activeTeacherCode = '';

export async function renderHomework(v) {
  view = v;
  keys.ctl = null;
  const user = getUser();
  const role = getUserRole();
  const isTeacher = role === 'teacher';
  const defaultName = user?.displayName || '';
  const assignments = isTeacher ? await fetchTeacherAssignments() : [];
  if (!activeTeacherCode && assignments.length) activeTeacherCode = assignments[0].code;

  view.innerHTML = `
    <div class="page-head">
      <div>
        <span class="page-kicker">${isTeacher ? 'Teacher Portal · Assignments & Proctoring' : 'Student Portal · Assigned Homework'}</span>
        <h2>${isTeacher ? 'Teacher Homework Dashboard' : 'Join Assigned Homework'}</h2>
        <p>${isTeacher
          ? 'Create locked mock test assignments, share the 6-character code or link with students, and inspect every mistake.'
          : 'Enter the 6-character homework code from your teacher and your full name to begin.'}</p>
      </div>
      <div>
        <button class="btn-lite small" id="hw-switch-role">${isTeacher ? 'Switch to Student View' : 'I am a Teacher'}</button>
      </div>
    </div>

    ${!isTeacher ? `
      <div class="panel hw-card" style="max-width: 560px;">
        <div class="hw-card-head">
          <span class="pexam-tag blue">Student Mode</span>
          <h3>Enter Homework Code</h3>
          <p class="muted small">Once you click Start Homework, the test enters strict locked mode and cannot be exited until submitted.</p>
        </div>
        <form id="hw-join-form" class="hw-form">
          <label>Homework Code
            <input type="text" id="hw-join-code" placeholder="e.g. X7K9P2" value="${esc(pendingCode)}" maxlength="10" style="text-transform:uppercase;font-weight:700;letter-spacing:1.5px;" required>
          </label>
          <label>Student Full Name (First &amp; Last)
            <input type="text" id="hw-student-name" placeholder="e.g. Akobir Karimov" value="${esc(defaultName)}" required>
          </label>
          <div id="hw-preview-box" class="hw-preview" hidden></div>
          <button type="submit" class="btn" id="hw-start-btn">Find &amp; Start Homework</button>
        </form>
      </div>
    ` : `
      <div class="hw-grid">
        <div class="panel hw-card">
          <div class="hw-card-head">
            <span class="pexam-tag gold">Create Assignment</span>
            <h3>Assign a Locked Mock Test</h3>
            <p class="muted small">Generate a shareable link or 6-character code with strict timing. Students cannot exit or hide the timer.</p>
          </div>
          <form id="hw-create-form" class="hw-form">
            <label>Assignment Title
              <input type="text" id="hw-title" placeholder="e.g. Week 4 Math Mock Homework" required>
            </label>
            <label>Select Mock Test
              <select id="hw-mock">
                ${MOCK_OPTIONS.map(o => `<option value="${o.id}">${o.label}</option>`).join('')}
              </select>
            </label>
            <label>Restrictive Time per Module
              <select id="hw-time">
                <option value="0">Official Standard Time (32 min R&amp;W / 35 min Math)</option>
                <option value="30">Strict 30 min per module</option>
                <option value="25">Strict 25 min per module</option>
                <option value="20">Strict 20 min per module</option>
                <option value="15">Strict 15 min per module</option>
              </select>
            </label>
            <label>Deadline (Optional)
              <input type="datetime-local" id="hw-deadline">
            </label>
            <button type="submit" class="btn">Create Homework Code</button>
          </form>
        </div>

        <div class="panel hw-card">
          <div class="hw-card-head">
            <span class="pexam-tag blue">How It Connects</span>
            <h3>3-Step Teacher–Student Flow</h3>
            <p class="muted small">No manual student pairing required — everything links automatically via the homework code:</p>
          </div>
          <ol class="small" style="padding-left:18px;line-height:1.7;margin:4px 0 0;color:var(--muted);">
            <li>Create an assignment on the left to get a <b>6-character code</b> and <b>Student Link</b>.</li>
            <li>Send that link or code to your students (e.g. in Telegram).</li>
            <li>When each student finishes, their <b>Full Name</b>, <b>timestamp</b>, <b>score</b>, and <b>every wrong answer</b> appear in your dashboard below.</li>
          </ol>
        </div>
      </div>

      <div class="panel" style="margin-top: 22px;">
        <div class="dash-col-head">
          <div>
            <h3 style="margin:0;">Teacher Results Dashboard</h3>
            <span class="muted small">Select an assignment to view student names, submission timestamps, and question-by-question mistakes.</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <input type="text" id="hw-lookup-code" placeholder="Inspect code..." style="width:130px;text-transform:uppercase;">
            <button class="btn-lite small" id="hw-lookup-btn">Load Code</button>
          </div>
        </div>

        ${assignments.length ? `
          <div class="hw-asgn-tabs">
            ${assignments.map(a => `
              <button class="chip${a.code === activeTeacherCode ? ' on' : ''}" data-asgn="${a.code}">
                ${esc(a.title)} <span class="muted">(${a.code})</span>
              </button>
            `).join('')}
          </div>
        ` : ''}

        <div id="hw-results-body"></div>
      </div>
    `}
  `;

  $('#hw-switch-role', view).onclick = async () => {
    if (isTeacher) {
      await setUserRole('student');
      renderHomework(view);
      return;
    }
    openModal(card => {
      card.innerHTML = `
        <h3 style="margin:0 0 6px;">Teacher Access Required</h3>
        <p class="muted small" style="margin:0 0 14px;">Enter your Teacher PIN to access assignment creation and student proctoring results.</p>
        <form id="hw-pin-form" style="display:grid;gap:10px;">
          <input type="password" id="hw-pin-input" placeholder="Enter Teacher PIN" autocomplete="off" required>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button type="button" class="btn-lite small" id="hw-pin-cancel">Cancel</button>
            <button type="submit" class="btn small">Unlock Teacher View</button>
          </div>
        </form>
      `;
      $('#hw-pin-cancel', card).onclick = closeModal;
      $('#hw-pin-input', card).focus();
      $('#hw-pin-form', card).onsubmit = async e => {
        e.preventDefault();
        const pin = $('#hw-pin-input', card).value.trim();
        if (pin !== TEACHER_PIN) return toast('Incorrect Teacher PIN.');
        closeModal();
        await setUserRole('teacher');
        renderHomework(view);
      };
    }, { small: true });
  };

  if (!isTeacher) {
    const codeInput = $('#hw-join-code', view);
    const previewBox = $('#hw-preview-box', view);
    let loadedAsgn = null;

    const loadPreview = async code => {
      const c = code.trim().toUpperCase();
      if (c.length < 4) { previewBox.hidden = true; loadedAsgn = null; return; }
      const a = await fetchAssignment(c);
      if (a) {
        loadedAsgn = a;
        const opt = MOCK_OPTIONS.find(o => o.id === a.mockId);
        const expired = a.deadline && Date.now() > a.deadline;
        previewBox.hidden = false;
        previewBox.innerHTML = `
          <b>${esc(a.title)}</b>
          <div class="small muted">${esc(opt?.label || a.mockId)}</div>
          <div class="small" style="color:var(--bad);font-weight:600;margin-top:4px;">
            Strict Timed Mode (${a.moduleMinutes ? `${a.moduleMinutes} min/module` : 'Official Time'}) · Exit disabled until submitted
          </div>
          ${a.deadline ? `<div class="small" style="margin-top:4px;color:${expired ? 'var(--bad)' : 'var(--muted)'};">
            ${expired ? `Deadline passed (${fmtDate(a.deadline)})` : `Due by ${fmtDate(a.deadline)}`}
          </div>` : ''}`;
      } else {
        loadedAsgn = null;
        previewBox.hidden = true;
      }
    };
    if (pendingCode) loadPreview(pendingCode);
    codeInput.oninput = () => loadPreview(codeInput.value);

    $('#hw-join-form', view).onsubmit = async e => {
      e.preventDefault();
      const code = codeInput.value.trim().toUpperCase();
      const studentName = $('#hw-student-name', view).value.trim();
      if (!code || !studentName) return;
      const btn = $('#hw-start-btn', view);
      btn.disabled = true;
      btn.textContent = 'Loading...';
      const asgn = loadedAsgn || await fetchAssignment(code);
      if (!asgn) {
        btn.disabled = false;
        btn.textContent = 'Find & Start Homework';
        return toast(`Homework code "${code}" not found.`);
      }
      if (asgn.deadline && Date.now() > asgn.deadline) {
        btn.disabled = false;
        btn.textContent = 'Find & Start Homework';
        return toast('This homework assignment has passed its deadline.');
      }
      const alreadyLocal = (state.tests || []).some(t => t && t.hwCode === asgn.code && t.finished && !t.deleted);
      let alreadyCloud = false;
      if (!alreadyLocal && user?.uid) {
        const subs = await fetchSubmissions(asgn.code);
        alreadyCloud = subs.some(s => s.studentUid === user.uid && s.status === 'submitted');
      }
      btn.disabled = false;
      btn.textContent = 'Find & Start Homework';
      if (alreadyLocal || alreadyCloud) {
        return toast('You have already submitted this homework. Duplicate attempts are disabled.');
      }
      await startAssignmentTest(asgn, studentName);
    };
    return;
  }

  // Teacher Create Handler
  $('#hw-create-form', view).onsubmit = async e => {
    e.preventDefault();
    const title = $('#hw-title', view).value.trim();
    const mockId = $('#hw-mock', view).value;
    const moduleMinutes = +$('#hw-time', view).value;
    const deadlineRaw = $('#hw-deadline', view)?.value;
    const deadline = deadlineRaw ? new Date(deadlineRaw).getTime() : null;
    if (!title) return;
    const code = genCode();
    const asgn = {
      code,
      title,
      mockId,
      moduleMinutes,
      deadline: Number.isFinite(deadline) ? deadline : null,
      teacherUid: user?.uid || 'local',
      teacherName: user?.displayName || user?.email || 'Teacher',
      createdAt: Date.now(),
    };
    await saveAssignment(asgn);
    activeTeacherCode = code;
    toast(`Homework created! Code: ${code}`);
    renderHomework(view);
  };

  // Teacher Results Loader
  const renderResults = async code => {
    const box = $('#hw-results-body', view);
    if (!code) {
      box.innerHTML = `<div class="empty-state" style="border:0;padding:24px 12px;">
        <b>No assignments created yet</b>
        <p>Create a locked homework assignment above to get a shareable student link and track submissions.</p>
      </div>`;
      return;
    }
    box.innerHTML = '<p class="muted small">Loading student submissions...</p>';
    const asgn = await fetchAssignment(code);
    const subs = await fetchSubmissions(code);
    const shareUrl = `${location.origin}${location.pathname}#hw=${code}`;

    box.innerHTML = `
      ${lastCloudError ? `<div class="hw-warn-banner">${esc(lastCloudError)}</div>` : ''}
      <div class="hw-share-bar">
        <div>
          <b>${esc(asgn?.title || code)}</b>
          <span class="chip small" style="margin-left:8px;">Code: ${esc(code)}</span>
          ${asgn?.deadline ? `<span class="muted small" style="margin-left:8px;">Due ${fmtDate(asgn.deadline)}</span>` : ''}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-lite small" id="hw-refresh-results">Refresh</button>
          <button class="btn-lite small" id="hw-export-csv"${subs.length ? '' : ' disabled'}>Export CSV</button>
          <button class="btn-lite small" id="hw-copy-link">Copy Student Link</button>
          <button class="btn-lite small" id="hw-delete-asgn" style="color:var(--bad);border-color:#fecaca;">Delete</button>
        </div>
      </div>
      ${subs.length ? `
        <div class="table-wrap">
          <table class="data">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Status</th>
                <th>Timestamp</th>
                <th>R&amp;W</th>
                <th>Math</th>
                <th>Total</th>
                <th>Focus</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${subs.map(s => {
                const inProg = s.status === 'in_progress';
                return `
                <tr>
                  <td><b>${esc(s.studentName)}</b><div class="muted small">${esc(s.studentEmail || '')}</div></td>
                  <td>${inProg
                    ? '<span class="hw-status-badge prog">In Progress</span>'
                    : '<span class="hw-status-badge done">Submitted</span>'}</td>
                  <td>${fmtDate(s.submittedAt || s.startedAt)}</td>
                  <td>${s.score?.rw?.scaled ?? '—'}</td>
                  <td>${s.score?.math?.scaled ?? '—'}</td>
                  <td><b>${s.score?.total ?? '—'}</b></td>
                  <td>${s.tabSwitches > 0
                    ? `<span class="score-badge" style="background:var(--badbg);color:var(--bad);border-color:#fecaca;">${s.tabSwitches} tab exit${s.tabSwitches === 1 ? '' : 's'}</span>`
                    : '<span class="score-badge">Clean</span>'}</td>
                  <td class="num">${inProg
                    ? '<span class="muted small">Testing...</span>'
                    : `<button class="btn-lite small" data-inspect="${s.subId}">Inspect Mistakes</button>`}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : '<p class="muted small">No students have started or submitted this homework yet. Share the link above with your class.</p>'}
    `;

    $('#hw-copy-link', box)?.addEventListener('click', () => {
      navigator.clipboard?.writeText(shareUrl).then(() => toast('Student link copied!')).catch(() => toast(shareUrl));
    });
    $('#hw-refresh-results', box)?.addEventListener('click', () => renderResults(code));
    $('#hw-export-csv', box)?.addEventListener('click', () => {
      const rows = [['Student Name', 'Email', 'Status', 'Timestamp', 'R&W', 'Math', 'Total', 'Tab Exits']];
      for (const s of subs) {
        rows.push([
          s.studentName || '',
          s.studentEmail || '',
          s.status === 'in_progress' ? 'In Progress' : 'Submitted',
          new Date(s.submittedAt || s.startedAt || Date.now()).toISOString(),
          s.score?.rw?.scaled ?? '',
          s.score?.math?.scaled ?? '',
          s.score?.total ?? '',
          s.tabSwitches || 0,
        ]);
      }
      const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = `homework-${code}-results.csv`;
      a.click();
    });
    $('#hw-delete-asgn', box)?.addEventListener('click', async () => {
      if (!await confirmBox(`Delete assignment "${asgn?.title || code}" (${code})?`, { ok: 'Delete', danger: true })) return;
      await deleteAssignment(code);
      activeTeacherCode = '';
      toast('Assignment deleted.');
      renderHomework(view);
    });

    box.querySelectorAll('[data-inspect]').forEach(btn => {
      btn.onclick = async () => {
        const sub = subs.find(x => x.subId === btn.dataset.inspect);
        if (!sub?.testSnapshot) return toast('Detailed test data is unavailable.');
        await ensurePredQuestions();
        renderReport(view, sub.testSnapshot, { onBack: () => renderHomework(view) });
      };
    });
  };

  view.querySelectorAll('[data-asgn]').forEach(b => {
    b.onclick = () => {
      activeTeacherCode = b.dataset.asgn;
      view.querySelectorAll('[data-asgn]').forEach(x => x.classList.toggle('on', x === b));
      renderResults(activeTeacherCode);
    };
  });

  $('#hw-lookup-btn', view).onclick = () => {
    const c = $('#hw-lookup-code', view).value.trim().toUpperCase();
    if (!c) return;
    activeTeacherCode = c;
    renderResults(c);
  };

  renderResults(activeTeacherCode);
}
