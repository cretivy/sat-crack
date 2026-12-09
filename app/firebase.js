// Firebase authentication and cloud sync for SAT Crack.
import { state, save, switchUserState, clearUserState } from './store.js';
import { $, openModal, closeModal, toast } from './util.js';
import { fetchProgressFromSupabase, saveProgressToSupabase } from './supabase.js';

export const firebaseConfig = {
  apiKey: "AIzaSyBOZU6F-W3nfLZqVywYOZDt8QyWtSwW-_w",
  authDomain: "oneworld-959b3.firebaseapp.com",
  projectId: "oneworld-959b3",
  storageBucket: "oneworld-959b3.firebasestorage.app",
  messagingSenderId: "145041820557",
  appId: "1:145041820557:web:ef8dad3c1f25d2e7d50bc4",
  measurementId: "G-G7JKZE5DDK"
};

let auth = null;
let db = null;
let currentUser = null;
const authListeners = new Set();

// Initialize Firebase via Google CDN (parallel load + cached module references)
let fbApp = null;
let googleProvider = null;
let authMod = null;
let fsMod = null;
let suppressNextSync = false;
let lastSyncSig = '';

const getAuthMod = async () => authMod ||= await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
const getFsMod = async () => fsMod ||= await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');

export async function initFirebase() {
  try {
    const [appM, aM, fM] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js'),
      getAuthMod(),
      getFsMod(),
    ]);
    const { initializeApp } = appM;
    const { getAuth, onAuthStateChanged, GoogleAuthProvider } = aM;
    const { getFirestore } = fM;

    fbApp = initializeApp(firebaseConfig);
    auth = getAuth(fbApp);
    db = getFirestore(fbApp);
    googleProvider = new GoogleAuthProvider();

    onAuthStateChanged(auth, async user => {
      currentUser = user;
      if (user) {
        switchUserState(user.uid);
      } else {
        clearUserState();
      }
      updateAuthUI();
      syncGateVisibility();
      authListeners.forEach(fn => { try { fn(currentUser); } catch (e) { console.warn(e); } });
      if (user) {
        try {
          await syncFromCloud(user.uid);
          authListeners.forEach(fn => { try { fn(currentUser); } catch (e) { console.warn(e); } });
        } catch (e) {
          console.warn('Cloud sync warning:', e);
        }
      }
    });

    return true;
  } catch (err) {
    console.warn('Firebase initialization skipped or offline:', err);
    return false;
  }
}

export function onAuth(fn) {
  authListeners.add(fn);
  fn(currentUser);
  return () => authListeners.delete(fn);
}

export function getUser() {
  return currentUser;
}

export function getDb() {
  return db;
}

export function getUserRole() {
  const uid = currentUser?.uid || 'anon';
  try { return localStorage.getItem(`sat-role_${uid}`) || 'student'; } catch { return 'student'; }
}

export async function setUserRole(role) {
  const r = role === 'teacher' ? 'teacher' : 'student';
  const uid = currentUser?.uid || 'anon';
  try { localStorage.setItem(`sat-role_${uid}`, r); } catch {}
  if (db && currentUser?.uid) {
    try {
      const { doc, setDoc } = await getFsMod();
      await setDoc(doc(db, 'users', currentUser.uid), { role: r }, { merge: true });
    } catch {}
  }
  return r;
}

// ---------- Authentication actions ----------
export async function loginWithEmail(email, password) {
  if (!auth) throw new Error('Firebase service is not initialized');
  const { signInWithEmailAndPassword } = await getAuthMod();
  return await signInWithEmailAndPassword(auth, email, password);
}

export async function registerWithEmail(email, password, displayName) {
  if (!auth) throw new Error('Firebase service is not initialized');
  const { createUserWithEmailAndPassword, updateProfile, sendEmailVerification } = await getAuthMod();
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName && cred.user) {
    await updateProfile(cred.user, { displayName });
  }
  if (cred.user) {
    await sendEmailVerification(cred.user);
  }
  return cred;
}

export async function resendVerificationEmail() {
  if (!auth?.currentUser) throw new Error('No user currently signed in');
  const { sendEmailVerification } = await getAuthMod();
  return await sendEmailVerification(auth.currentUser);
}

export async function loginWithGoogle() {
  if (!auth || !googleProvider) throw new Error('Firebase service is not initialized');
  const { signInWithPopup } = await getAuthMod();
  return await signInWithPopup(auth, googleProvider);
}

export async function resetPassword(email) {
  if (!auth) throw new Error('Firebase service is not initialized');
  const { sendPasswordResetEmail } = await getAuthMod();
  return await sendPasswordResetEmail(auth, email);
}

export async function logoutUser() {
  if (!auth) return;
  const { signOut } = await getAuthMod();
  await signOut(auth);
  clearUserState();
  toast('Signed out successfully');
  syncGateVisibility();
}

// ---------- Cloud Sync with Firestore & Supabase (parallel + non-blocking) ----------
const withTimeout = (p, ms = 4500) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

export async function syncFromCloud(uid) {
  if (!uid) return;

  const mergeCloudData = data => {
    if (!data) return false;
    let merged = false;
    if (data.role && uid) {
      try { localStorage.setItem(`sat-role_${uid}`, data.role); } catch {}
    }
    if (Array.isArray(data.tests)) {
      const localUids = new Set(state.tests.map(t => t.uid));
      for (const t of data.tests) {
        if (t?.uid && !localUids.has(t.uid)) {
          state.tests.push(t);
          localUids.add(t.uid);
          merged = true;
        }
      }
    }
    if (Array.isArray(data.history)) {
      const localKeys = new Set(state.history.map(h => `${h.id}_${h.t}`));
      for (const h of data.history) {
        if (h?.id && !localKeys.has(`${h.id}_${h.t}`)) {
          state.history.push(h);
          localKeys.add(`${h.id}_${h.t}`);
          merged = true;
        }
      }
    }
    return merged;
  };

  const tasks = [withTimeout(fetchProgressFromSupabase(uid)).catch(() => null)];
  if (db) {
    tasks.push(withTimeout((async () => {
      const { doc, getDoc } = await getFsMod();
      const snap = await getDoc(doc(db, 'users', uid));
      return snap.exists() ? snap.data() : null;
    })()).catch(() => null));
  }

  const results = await Promise.allSettled(tasks);
  let anyMerged = false;
  for (const r of results) {
    if (r.status === 'fulfilled' && mergeCloudData(r.value)) anyMerged = true;
  }
  if (anyMerged) {
    suppressNextSync = true;
    try { save(); } finally { suppressNextSync = false; }
  }
}

let syncTimeout = null;
export function scheduleCloudSync() {
  if (!currentUser || suppressNextSync) return;
  clearTimeout(syncTimeout);
  syncTimeout = setTimeout(() => {
    syncTimeout = null;
    pushToCloud(currentUser.uid).catch(() => {});
  }, 8000);
}

export function flushCloudSync() {
  if (!currentUser || !syncTimeout) return;
  clearTimeout(syncTimeout);
  syncTimeout = null;
  pushToCloud(currentUser.uid).catch(() => {});
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushCloudSync);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushCloudSync();
  });
}

export async function pushToCloud(uid) {
  if (!uid) return;
  const sig = `${(state.tests || []).length}:${(state.history || []).length}:${(state.tests || []).reduce((s, t) => s + (t.finished || 0) + (t.u || 0), 0)}`;
  if (sig === lastSyncSig) return;
  lastSyncSig = sig;

  // Filter tests to store essential finished & in-progress data
  const cleanTests = (state.tests || []).slice(-50).map(t => ({
    uid: t.uid,
    name: t.name,
    plan: t.plan,
    started: t.started,
    finished: t.finished || null,
    score: t.score || null,
    kind: t.kind || 'digital',
    timing: t.timing || 1,
    stage: t.stage || { i: 0, phase: 'module' },
    steps: t.steps || [],
    fixedModules: t.fixedModules || null,
    modules: (t.modules || []).map(m => ({
      sec: m.sec,
      kind: m.kind,
      ids: m.ids,
      pretest: m.pretest || [],
      extreme: m.extreme || [],
      ans: m.ans || {},
      marks: m.marks || {},
      struck: m.struck || {},
      secs: m.secs || {},
      idx: m.idx || 0,
      remaining: m.remaining != null ? m.remaining : 0,
      submitted: !!m.submitted,
      routed: !!m.routed,
      right: m.right != null ? m.right : 0
    }))
  }));

  // History: keep last 1000 answers
  const cleanHistory = (state.history || []).slice(-1000).map(h => ({
    id: h.id,
    answer: h.answer,
    correct: h.correct,
    t: h.t,
    sec: h.sec || 0,
    mode: h.mode || 'practice'
  }));

  // 1. Push to Supabase
  saveProgressToSupabase(uid, {
    email: currentUser?.email || '',
    displayName: currentUser?.displayName || '',
    tests: cleanTests,
    history: cleanHistory
  }).catch(() => {});

  // 2. Push to Firestore
  if (!db) return;
  try {
    const { doc, setDoc } = await getFsMod();
    const userRef = doc(db, 'users', uid);

    await setDoc(userRef, {
      displayName: currentUser?.displayName || '',
      email: currentUser?.email || '',
      updatedAt: Date.now(),
      testsCount: cleanTests.length,
      tests: cleanTests,
      history: cleanHistory
    }, { merge: true });

  } catch (err) {
    console.warn('Failed to push progress to Firestore:', err);
  }
}

// ---------- UI Widget & Modal ----------
export function updateAuthUI() {
  const container = $('#auth-user-bar');
  if (!container) return;

  if (currentUser) {
    const name = currentUser.displayName || currentUser.email?.split('@')[0] || 'Student';
    const email = currentUser.email || '';
    container.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <span class="chip" style="background: #18181b; color: #f4f4f5; border: 1px solid #27272a; font-weight: 500; padding: 4px 10px; display: inline-flex; align-items: center; gap: 6px; font-size: 13px;" title="${email}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          ${name}
        </span>
        <button id="auth-logout-btn" class="btn-lite small" style="padding: 4px 10px; font-size: 12px; border: 1px solid #27272a;">Sign out</button>
      </div>
    `;
    const logoutBtn = $('#auth-logout-btn', container);
    if (logoutBtn) logoutBtn.onclick = logoutUser;
  } else {
    container.innerHTML = `
      <button id="auth-login-open-btn" class="btn small" style="padding: 5px 14px; font-size: 13px; font-weight: 600; background: #09090b; color: #ffffff; border: 1px solid #27272a;">
        Sign In / Account
      </button>
    `;
    const loginBtn = $('#auth-login-open-btn', container);
    if (loginBtn) loginBtn.onclick = openAuthModal;
  }
}

export function openAuthModal() {
  let mode = 'signin'; // 'signin' | 'signup' | 'forgot'

  openModal(card => {
    const render = () => {
      card.innerHTML = `
        <div style="max-width: 380px; width: 100%; margin: 0 auto; padding: 12px 4px; background: #09090b; color: #ffffff; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <img src="icons/sat-logo.jpg" alt="Logo" style="width: 44px; height: 44px; border-radius: 10px; margin-bottom: 10px; border: 1px solid rgba(255,255,255,0.15);">
            <h2 style="margin: 0 0 6px 0; color: #ffffff; font-size: 20px; font-weight: 700;">SAT Crack</h2>
            <p style="margin: 0; color: #a1a1aa; font-size: 13px;">
              ${mode === 'forgot' ? 'Enter your email to receive a password reset link' : (mode === 'signup' ? 'Create your student account to save scores' : 'Sign in to sync your mock test progress')}
            </p>
          </div>

          ${mode !== 'forgot' ? `
            <button id="btn-google-auth" class="btn-google-auth" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px; padding: 10px; border-radius: 8px; font-weight: 500; font-size: 13.5px; margin-bottom: 16px; background: #141417; border: 1px solid rgba(255, 255, 255, 0.12); color: #f4f4f5; cursor: pointer;">
              <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.616z"/><path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/><path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957C.347 6.175 0 7.55 0 9s.347 2.825.957 4.039l3.007-2.332z"/><path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.961L3.964 7.293C4.672 5.166 6.656 3.58 9 3.58z"/></svg>
              Continue with Google
            </button>

            <div class="auth-divider" style="display: flex; align-items: center; text-align: center; margin: 16px 0; color: #71717a; font-size: 12px;">
              <div style="flex: 1; border-bottom: 1px solid rgba(255, 255, 255, 0.08);"></div>
              <span style="padding: 0 10px;">or with email</span>
              <div style="flex: 1; border-bottom: 1px solid rgba(255, 255, 255, 0.08);"></div>
            </div>
          ` : ''}

          <form id="auth-email-form" style="display: flex; flex-direction: column; gap: 12px;">
            ${mode === 'signup' ? `
              <div>
                <label style="display: block; font-size: 12px; font-weight: 500; margin-bottom: 4px; color: #d4d4d8;">Full Name</label>
                <input type="text" id="auth-name" placeholder="John Doe" required style="width: 100%; padding: 9px 12px; border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; font-size: 13.5px; background: #141417; color: #ffffff;">
              </div>
            ` : ''}
            <div>
              <label style="display: block; font-size: 12px; font-weight: 500; margin-bottom: 4px; color: #d4d4d8;">Email address</label>
              <input type="email" id="auth-email" placeholder="student@example.com" required style="width: 100%; padding: 9px 12px; border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; font-size: 13.5px; background: #141417; color: #ffffff;">
            </div>
            ${mode !== 'forgot' ? `
              <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                  <label style="font-size: 12px; font-weight: 500; color: #d4d4d8; margin: 0;">Password</label>
                  <button type="button" id="modal-forgot-btn" style="background: none; border: none; color: #a1a1aa; font-size: 11.5px; cursor: pointer; padding: 0; text-decoration: underline;">Forgot password?</button>
                </div>
                <input type="password" id="auth-password" placeholder="At least 6 characters" required style="width: 100%; padding: 9px 12px; border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; font-size: 13.5px; background: #141417; color: #ffffff;">
              </div>
            ` : ''}

            <div id="auth-error-msg" class="auth-error-box" style="display: none; padding: 9px 12px; border-radius: 8px; font-size: 12.5px;"></div>

            <button type="submit" id="auth-submit-btn" class="primary-submit-btn" style="width: 100%; padding: 10px; margin-top: 6px; font-weight: 600; font-size: 13.5px; background: #ffffff; color: #000000; border: none; border-radius: 8px; cursor: pointer;">
              ${mode === 'forgot' ? 'Send Reset Link' : (mode === 'signup' ? 'Create Account' : 'Sign In')}
            </button>
          </form>

          <div style="text-align: center; margin-top: 16px; font-size: 12.5px; color: #a1a1aa;">
            ${mode === 'forgot' ? `
              Remember your password? <button type="button" id="modal-back-signin" class="linkbtn" style="font-weight: 600; color: #ffffff;">Sign In</button>
            ` : (mode === 'signup' ? `
              Already have an account? <button type="button" id="switch-auth-mode" class="linkbtn" style="font-weight: 600; color: #ffffff;">Sign In</button>
            ` : `
              Don't have an account? <button type="button" id="switch-auth-mode" class="linkbtn" style="font-weight: 600; color: #ffffff;">Create Account</button>
            `)}
          </div>
        </div>
      `;

      // Event handlers
      const gBtn = $('#btn-google-auth', card);
      if (gBtn) {
        gBtn.onclick = async () => {
          try {
            await loginWithGoogle();
            closeModal();
            toast('Signed in with Google successfully!');
          } catch (e) {
            showError(friendlyAuthError(e.code || e.message));
          }
        };
      }

      const forgotLink = $('#modal-forgot-btn', card);
      if (forgotLink) {
        forgotLink.onclick = () => {
          mode = 'forgot';
          render();
        };
      }

      const backLink = $('#modal-back-signin', card);
      if (backLink) {
        backLink.onclick = () => {
          mode = 'signin';
          render();
        };
      }

      const switchLink = $('#switch-auth-mode', card);
      if (switchLink) {
        switchLink.onclick = () => {
          mode = mode === 'signup' ? 'signin' : 'signup';
          render();
        };
      }

      $('#auth-email-form', card).onsubmit = async e => {
        e.preventDefault();
        const email = $('#auth-email', card).value.trim();
        const pass = $('#auth-password', card)?.value;
        const name = mode === 'signup' ? $('#auth-name', card)?.value.trim() : '';

        const submitBtn = $('#auth-submit-btn', card);
        submitBtn.disabled = true;

        if (mode === 'forgot') {
          submitBtn.textContent = 'Sending email...';
          try {
            await resetPassword(email);
            toast('Password reset link sent to ' + email + '! Check your inbox.');
            showSuccess('Password reset link sent to ' + email + '. Check your inbox and spam folder.');
          } catch (err) {
            showError(friendlyAuthError(err.code || err.message));
          } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send Reset Link';
          }
          return;
        }

        submitBtn.textContent = 'Please wait...';
        try {
          if (mode === 'signup') {
            await registerWithEmail(email, pass, name);
            toast('Account created and signed in successfully!');
          } else {
            await loginWithEmail(email, pass);
            toast('Welcome back! Signed in successfully.');
          }
          closeModal();
        } catch (err) {
          showError(friendlyAuthError(err.code || err.message));
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = mode === 'signup' ? 'Create Account' : 'Sign In';
        }
      };
    };

    const showError = msg => {
      const el = $('#auth-error-msg', card);
      if (el) {
        el.style.background = 'rgba(239, 68, 68, 0.1)';
        el.style.border = '1px solid rgba(239, 68, 68, 0.3)';
        el.style.color = '#fca5a5';
        el.textContent = msg;
        el.style.display = 'block';
      }
    };

    const showSuccess = msg => {
      const el = $('#auth-error-msg', card);
      if (el) {
        el.style.background = 'rgba(34, 197, 94, 0.1)';
        el.style.border = '1px solid rgba(34, 197, 94, 0.3)';
        el.style.color = '#86efac';
        el.textContent = msg;
        el.style.display = 'block';
      }
    };

    render();
  });
}

export function friendlyAuthError(code = '') {
  const str = String(code);
  if (str.includes('unauthorized-domain')) {
    return 'This domain is not authorized. Please open the site via http://localhost:8617 or add this domain (or 127.0.0.1) in Firebase Console > Authentication > Settings > Authorized domains.';
  }
  if (str.includes('user-not-found') || str.includes('wrong-password') || str.includes('invalid-credential')) {
    return 'Incorrect email or password.';
  }
  if (str.includes('email-already-in-use')) {
    return 'This email is already registered. Please sign in instead.';
  }
  if (str.includes('weak-password')) {
    return 'Password is too weak. Please use at least 6 characters.';
  }
  if (str.includes('invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (str.includes('popup-closed-by-user')) {
    return 'Sign in cancelled by user.';
  }
  if (str.includes('popup-blocked')) {
    return 'Sign in popup was blocked. Please allow popups for this site.';
  }
  if (str.includes('network-request-failed')) {
    return 'Network request failed. Please check your internet connection.';
  }
  return 'Authentication error: ' + str;
}

export function syncGateVisibility() {
  const gate = $('#auth-gate');
  if (!gate) return;
  const verifyPanel = $('#gate-verify-panel');
  const authForm = $('#gate-auth-form');
  const googleBtn = $('#gate-google-btn');
  const divider = $('.auth-divider', gate);
  const authTabs = $('.auth-tabs', gate);
  const formHeader = $('.auth-gate-form-panel .form-header', gate);

  if (currentUser) {
    if (currentUser.email && !currentUser.emailVerified && !currentUser.providerData?.some(p => p.providerId === 'google.com')) {
      gate.hidden = false;
      document.body.classList.add('gate-locked');
      showVerificationGate();
      return;
    }
    gate.hidden = true;
    document.body.classList.remove('gate-locked');
    if (verifyPanel) verifyPanel.style.display = 'none';
  } else {
    if (verifyPanel) verifyPanel.style.display = 'none';
    if (authForm) authForm.style.display = 'flex';
    if (googleBtn) googleBtn.style.display = 'flex';
    if (divider) divider.style.display = 'flex';
    if (authTabs) authTabs.style.display = 'flex';
    if (formHeader) formHeader.style.display = 'block';
    gate.hidden = false;
    document.body.classList.add('gate-locked');
  }
}

function showVerificationGate() {
  const gate = $('#auth-gate');
  if (!gate || !currentUser) return;

  const verifyPanel = $('#gate-verify-panel');
  const authForm = $('#gate-auth-form');
  const googleBtn = $('#gate-google-btn');
  const divider = $('.auth-divider', gate);
  const authTabs = $('.auth-tabs', gate);
  const formHeader = $('.auth-gate-form-panel .form-header', gate);

  // Hide the standard login/signup elements
  if (authForm) authForm.style.display = 'none';
  if (googleBtn) googleBtn.style.display = 'none';
  if (divider) divider.style.display = 'none';
  if (authTabs) authTabs.style.display = 'none';
  if (formHeader) formHeader.style.display = 'none';

  if (!verifyPanel) return;
  verifyPanel.style.display = 'block';

  const email = currentUser.email || '';
  const emailDisplay = $('#verify-email-display', verifyPanel);
  if (emailDisplay) emailDisplay.textContent = email;

  const statusMsg = $('#verify-status-msg', verifyPanel);
  const showMsg = (txt, isErr = false) => {
    if (!statusMsg) return;
    statusMsg.style.display = 'block';
    statusMsg.style.background = isErr ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)';
    statusMsg.style.border = isErr ? '1px solid rgba(239, 68, 68, 0.35)' : '1px solid rgba(34, 197, 94, 0.35)';
    statusMsg.style.color = isErr ? '#fca5a5' : '#86efac';
    statusMsg.textContent = txt;
  };

  const checkBtn = $('#verify-check-btn', verifyPanel);
  if (checkBtn) {
    checkBtn.onclick = async () => {
      checkBtn.disabled = true;
      checkBtn.textContent = 'Checking status...';
      try {
        await currentUser.reload();
        if (currentUser.emailVerified) {
          toast('Email verified successfully! Welcome to SAT Crack.');
          syncGateVisibility();
        } else {
          showMsg('Your email is not verified yet. Please check your inbox (or spam) and click the confirmation link, then click here.', true);
        }
      } catch (err) {
        showMsg('Error checking verification: ' + (err.message || 'Please retry'), true);
      } finally {
        checkBtn.disabled = false;
        checkBtn.textContent = "I've Verified My Email";
      }
    };
  }

  const resendBtn = $('#verify-resend-btn', verifyPanel);
  if (resendBtn) {
    resendBtn.onclick = async () => {
      resendBtn.disabled = true;
      resendBtn.textContent = 'Sending...';
      try {
        await resendVerificationEmail();
        showMsg('A fresh verification link has been sent to ' + email + '! Check your inbox and spam folder.');
        toast('Verification email resent!');
      } catch (err) {
        showMsg(friendlyAuthError(err.code || err.message), true);
      } finally {
        resendBtn.disabled = false;
        resendBtn.textContent = 'Resend Verification Link';
      }
    };
  }

  const signoutBtn = $('#verify-signout-btn', verifyPanel);
  if (signoutBtn) {
    signoutBtn.onclick = async () => {
      await logoutUser();
    };
  }
}

export function setupAuthGate() {
  const gate = $('#auth-gate');
  if (!gate) return;

  const googleBtn = $('#gate-google-btn');
  const form = $('#gate-auth-form');
  const tabSignIn = $('#gate-tab-signin');
  const tabSignUp = $('#gate-tab-signup');
  const nameField = $('#gate-name-field');
  const passField = $('#gate-password-field');
  const passInput = $('#gate-password');
  const forgotBtn = $('#gate-forgot-btn');
  const backBtn = $('#gate-back-btn');
  const backWrap = $('#gate-forgot-back');
  const submitBtn = $('#gate-submit-btn');
  const errorBox = $('#gate-error-box');

  let mode = 'signin'; // 'signin' | 'signup' | 'forgot'

  const setMode = newMode => {
    mode = newMode;
    const formHeader = $('.form-header h3', gate);
    const formSubtitle = $('.form-header p', gate);
    const divider = $('.auth-divider', gate);
    const authTabs = $('.auth-tabs', gate);

    if (mode === 'forgot') {
      if (formHeader) formHeader.textContent = 'Reset Password';
      if (formSubtitle) formSubtitle.textContent = 'Enter your email address to receive a secure password reset link.';
      if (googleBtn) googleBtn.style.display = 'none';
      if (divider) divider.style.display = 'none';
      if (authTabs) authTabs.style.display = 'none';
      if (nameField) nameField.style.display = 'none';
      if (passField) passField.style.display = 'none';
      if (passInput) passInput.required = false;
      if (backWrap) backWrap.style.display = 'block';
      if (submitBtn) submitBtn.textContent = 'Send Reset Link';
    } else {
      if (formHeader) formHeader.textContent = 'Get Started';
      if (formSubtitle) formSubtitle.textContent = 'Sign in or create a student account to unlock full access and track your progress.';
      if (googleBtn) googleBtn.style.display = 'flex';
      if (divider) divider.style.display = 'flex';
      if (authTabs) authTabs.style.display = 'flex';
      if (passField) passField.style.display = 'block';
      if (passInput) passInput.required = true;
      if (backWrap) backWrap.style.display = 'none';

      if (tabSignIn && tabSignUp) {
        tabSignIn.classList.toggle('on', mode === 'signin');
        tabSignUp.classList.toggle('on', mode === 'signup');
      }
      if (nameField) {
        nameField.style.display = mode === 'signup' ? 'block' : 'none';
        const nameInput = $('#gate-name');
        if (nameInput) nameInput.required = mode === 'signup';
      }
      if (submitBtn) {
        submitBtn.textContent = mode === 'signup' ? 'Create Free Account' : 'Sign In';
      }
    }
    if (errorBox) {
      errorBox.style.display = 'none';
      errorBox.textContent = '';
      errorBox.style.background = 'rgba(239, 68, 68, 0.1)';
      errorBox.style.borderColor = 'rgba(239, 68, 68, 0.3)';
      errorBox.style.color = '#fca5a5';
    }
  };

  if (tabSignIn) tabSignIn.onclick = () => setMode('signin');
  if (tabSignUp) tabSignUp.onclick = () => setMode('signup');
  const roleInput = $('#gate-role');
  gate.querySelectorAll('[data-role]').forEach(btn => {
    btn.onclick = () => {
      gate.querySelectorAll('[data-role]').forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      if (roleInput) roleInput.value = btn.dataset.role;
    };
  });
  if (forgotBtn) forgotBtn.onclick = () => setMode('forgot');
  if (backBtn) backBtn.onclick = () => setMode('signin');

  if (googleBtn) {
    googleBtn.onclick = async () => {
      try {
        if (errorBox) errorBox.style.display = 'none';
        googleBtn.disabled = true;
        const cred = await loginWithGoogle();
        if (cred?.user) {
          currentUser = cred.user;
          switchUserState(cred.user.uid);
          updateAuthUI();
          syncGateVisibility();
        }
        toast('Signed in with Google successfully!');
      } catch (err) {
        if (errorBox) {
          errorBox.textContent = friendlyAuthError(err.code || err.message);
          errorBox.style.display = 'block';
        }
      } finally {
        googleBtn.disabled = false;
      }
    };
  }

  if (form) {
    form.onsubmit = async e => {
      e.preventDefault();
      const email = $('#gate-email')?.value.trim();
      const pass = $('#gate-password')?.value;
      const name = $('#gate-name')?.value.trim();

      if (mode === 'forgot') {
        if (!email) return;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending email...';
        try {
          await resetPassword(email);
          toast('Password reset link sent to ' + email + '! Check your inbox.');
          if (errorBox) {
            errorBox.style.background = 'rgba(34, 197, 94, 0.1)';
            errorBox.style.borderColor = 'rgba(34, 197, 94, 0.3)';
            errorBox.style.color = '#86efac';
            errorBox.textContent = 'Password reset link sent to ' + email + '. Check your inbox and spam folder.';
            errorBox.style.display = 'block';
          }
        } catch (err) {
          if (errorBox) {
            errorBox.style.background = 'rgba(239, 68, 68, 0.1)';
            errorBox.style.borderColor = 'rgba(239, 68, 68, 0.3)';
            errorBox.style.color = '#fca5a5';
            errorBox.textContent = friendlyAuthError(err.code || err.message);
            errorBox.style.display = 'block';
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Reset Link';
        }
        return;
      }

      if (!email || !pass) return;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Please wait...';
      if (errorBox) errorBox.style.display = 'none';

      try {
        if (mode === 'signup') {
          const role = $('#gate-role')?.value || 'student';
          const cred = await registerWithEmail(email, pass, name);
          if (cred?.user) currentUser = cred.user;
          await setUserRole(role);
          updateAuthUI();
          syncGateVisibility();
          toast('Account created! Please check your email to verify.');
        } else {
          const cred = await loginWithEmail(email, pass);
          if (cred?.user) {
            currentUser = cred.user;
            switchUserState(cred.user.uid);
          }
          updateAuthUI();
          syncGateVisibility();
          toast('Welcome back! Signed in successfully.');
        }
      } catch (err) {
        if (errorBox) {
          errorBox.style.background = 'rgba(239, 68, 68, 0.1)';
          errorBox.style.borderColor = 'rgba(239, 68, 68, 0.3)';
          errorBox.style.color = '#fca5a5';
          errorBox.textContent = friendlyAuthError(err.code || err.message);
          errorBox.style.display = 'block';
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = mode === 'signup' ? 'Create Free Account' : 'Sign In';
      }
    };
  }

  syncGateVisibility();
}
