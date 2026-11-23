// Firebase authentication and cloud sync for SAT Crack.
import { state, save } from './store.js';
import { $, openModal, closeModal, toast } from './util.js';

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

// Initialize Firebase via Google CDN
let fbApp = null;
let googleProvider = null;

export async function initFirebase() {
  try {
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js');
    const { 
      getAuth, 
      onAuthStateChanged, 
      GoogleAuthProvider 
    } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
    const { getFirestore } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');

    fbApp = initializeApp(firebaseConfig);
    auth = getAuth(fbApp);
    db = getFirestore(fbApp);
    googleProvider = new GoogleAuthProvider();

    onAuthStateChanged(auth, async user => {
      currentUser = user;
      if (user) {
        await syncFromCloud(user.uid);
      }
      authListeners.forEach(fn => fn(currentUser));
      updateAuthUI();
      syncGateVisibility();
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

// ---------- Authentication actions ----------
export async function loginWithEmail(email, password) {
  if (!auth) throw new Error('Firebase service is not initialized');
  const { signInWithEmailAndPassword } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
  return await signInWithEmailAndPassword(auth, email, password);
}

export async function registerWithEmail(email, password, displayName) {
  if (!auth) throw new Error('Firebase service is not initialized');
  const { createUserWithEmailAndPassword, updateProfile } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName && cred.user) {
    await updateProfile(cred.user, { displayName });
  }
  return cred;
}

export async function loginWithGoogle() {
  if (!auth || !googleProvider) throw new Error('Firebase service is not initialized');
  const { signInWithPopup } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
  return await signInWithPopup(auth, googleProvider);
}

export async function logoutUser() {
  if (!auth) return;
  const { signOut } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
  await signOut(auth);
  toast('Signed out successfully');
  syncGateVisibility();
}

// ---------- Cloud Sync with Firestore ----------
export async function syncFromCloud(uid) {
  if (!db || !uid) return;
  try {
    const { doc, getDoc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      let merged = false;

      // Merge tests
      if (Array.isArray(data.tests)) {
        const localUids = new Set(state.tests.map(t => t.uid));
        for (const t of data.tests) {
          if (!localUids.has(t.uid)) {
            state.tests.push(t);
            merged = true;
          }
        }
      }

      // Merge history (questions answered)
      if (Array.isArray(data.history)) {
        const localKeys = new Set(state.history.map(h => `${h.id}_${h.t}`));
        for (const h of data.history) {
          if (!localKeys.has(`${h.id}_${h.t}`)) {
            state.history.push(h);
            merged = true;
          }
        }
      }

      if (merged) {
        save();
      }
    }

    // Also push local progress to cloud
    await pushToCloud(uid);
  } catch (err) {
    console.error('Cloud sync error:', err);
  }
}

let syncTimeout = null;
export function scheduleCloudSync() {
  if (!currentUser || !db) return;
  clearTimeout(syncTimeout);
  syncTimeout = setTimeout(() => {
    pushToCloud(currentUser.uid).catch(() => {});
  }, 2000);
}

export async function pushToCloud(uid) {
  if (!db || !uid) return;
  try {
    const { doc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const userRef = doc(db, 'users', uid);

    // Filter tests to store essential finished & in-progress data
    const cleanTests = (state.tests || []).slice(-50).map(t => ({
      uid: t.uid,
      name: t.name,
      plan: t.plan,
      started: t.started,
      finished: t.finished || null,
      score: t.score || null,
      kind: t.kind || 'digital',
      timing: t.timing || 1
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

    await setDoc(userRef, {
      displayName: currentUser.displayName || '',
      email: currentUser.email || '',
      updatedAt: Date.now(),
      testsCount: cleanTests.length,
      tests: cleanTests,
      history: cleanHistory
    }, { merge: true });

  } catch (err) {
    console.warn('Failed to push progress to cloud:', err);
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
        <span class="chip" style="background: #e8f0fe; color: #1a73e8; border-color: #d2e3fc; font-weight: 600; padding: 4px 10px;" title="${email}">
          👤 ${name}
        </span>
        <button id="auth-logout-btn" class="btn-lite small" style="padding: 4px 10px; font-size: 12px;">Sign out</button>
      </div>
    `;
    const logoutBtn = $('#auth-logout-btn', container);
    if (logoutBtn) logoutBtn.onclick = logoutUser;
  } else {
    container.innerHTML = `
      <button id="auth-login-open-btn" class="btn small" style="padding: 5px 14px; font-size: 13px; font-weight: 600;">
        Sign In / Account
      </button>
    `;
    const loginBtn = $('#auth-login-open-btn', container);
    if (loginBtn) loginBtn.onclick = openAuthModal;
  }
}

export function openAuthModal() {
  let isSignup = false;

  openModal(card => {
    const render = () => {
      card.innerHTML = `
        <div style="max-width: 400px; width: 100%; margin: 0 auto; padding: 8px 4px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="margin: 0 0 6px 0; color: #1a202c; font-size: 22px;">SAT Crack</h2>
            <p style="margin: 0; color: #64748b; font-size: 14px;">
              ${isSignup ? 'Create your student account to save scores' : 'Sign in to sync your mock test progress'}
            </p>
          </div>

          <button id="btn-google-auth" class="btn-lite" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px; padding: 10px; border-radius: 8px; font-weight: 600; font-size: 14px; margin-bottom: 16px; border: 1.5px solid #cbd5e1;">
            <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.616z"/><path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/><path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957C.347 6.175 0 7.55 0 9s.347 2.825.957 4.039l3.007-2.332z"/><path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.961L3.964 7.293C4.672 5.166 6.656 3.58 9 3.58z"/></svg>
            Continue with Google
          </button>

          <div style="display: flex; align-items: center; text-align: center; margin: 16px 0; color: #94a3b8; font-size: 13px;">
            <div style="flex: 1; border-bottom: 1px solid #e2e8f0;"></div>
            <span style="padding: 0 10px;">or with email</span>
            <div style="flex: 1; border-bottom: 1px solid #e2e8f0;"></div>
          </div>

          <form id="auth-email-form" style="display: flex; flex-direction: column; gap: 12px;">
            ${isSignup ? `
              <div>
                <label style="display: block; font-size: 13px; font-weight: 600; margin-bottom: 4px; color: #334155;">Full Name</label>
                <input type="text" id="auth-name" placeholder="John Doe" required style="width: 100%; padding: 9px 12px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 14px;">
              </div>
            ` : ''}
            <div>
              <label style="display: block; font-size: 13px; font-weight: 600; margin-bottom: 4px; color: #334155;">Email address</label>
              <input type="email" id="auth-email" placeholder="student@example.com" required style="width: 100%; padding: 9px 12px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 14px;">
            </div>
            <div>
              <label style="display: block; font-size: 13px; font-weight: 600; margin-bottom: 4px; color: #334155;">Password</label>
              <input type="password" id="auth-password" placeholder="At least 6 characters" required style="width: 100%; padding: 9px 12px; border: 1.5px solid #cbd5e1; border-radius: 8px; font-size: 14px;">
            </div>

            <div id="auth-error-msg" style="color: #dc2626; font-size: 13px; display: none;"></div>

            <button type="submit" id="auth-submit-btn" class="btn" style="width: 100%; padding: 10px; margin-top: 6px; font-weight: 600; font-size: 14px;">
              ${isSignup ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div style="text-align: center; margin-top: 16px; font-size: 13px; color: #64748b;">
            ${isSignup ? `
              Already have an account? <button type="button" id="switch-auth-mode" class="linkbtn" style="font-weight: 700;">Sign In</button>
            ` : `
              Don't have an account? <button type="button" id="switch-auth-mode" class="linkbtn" style="font-weight: 700;">Create Account</button>
            `}
          </div>
        </div>
      `;

      // Event handlers
      $('#btn-google-auth', card).onclick = async () => {
        try {
          await loginWithGoogle();
          closeModal();
          toast('Signed in with Google successfully!');
        } catch (e) {
          showError(e.message);
        }
      };

      $('#switch-auth-mode', card).onclick = () => {
        isSignup = !isSignup;
        render();
      };

      $('#auth-email-form', card).onsubmit = async e => {
        e.preventDefault();
        const email = $('#auth-email', card).value.trim();
        const pass = $('#auth-password', card).value;
        const name = isSignup ? $('#auth-name', card)?.value.trim() : '';

        const submitBtn = $('#auth-submit-btn', card);
        submitBtn.disabled = true;
        submitBtn.textContent = 'Please wait...';

        try {
          if (isSignup) {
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
          submitBtn.textContent = isSignup ? 'Create Account' : 'Sign In';
        }
      };
    };

    const showError = msg => {
      const el = $('#auth-error-msg', card);
      if (el) {
        el.textContent = msg;
        el.style.display = 'block';
      }
    };

    render();
  });
}

export function friendlyAuthError(code = '') {
  const str = String(code);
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
  return 'Authentication error: ' + str;
}

export function syncGateVisibility() {
  const gate = $('#auth-gate');
  if (!gate) return;
  if (currentUser) {
    gate.hidden = true;
    document.body.classList.remove('gate-locked');
  } else {
    gate.hidden = false;
    document.body.classList.add('gate-locked');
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
  const submitBtn = $('#gate-submit-btn');
  const errorBox = $('#gate-error-box');

  let mode = 'signin'; // 'signin' | 'signup'

  const setMode = newMode => {
    mode = newMode;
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
    if (errorBox) {
      errorBox.style.display = 'none';
      errorBox.textContent = '';
    }
  };

  if (tabSignIn) tabSignIn.onclick = () => setMode('signin');
  if (tabSignUp) tabSignUp.onclick = () => setMode('signup');

  if (googleBtn) {
    googleBtn.onclick = async () => {
      try {
        if (errorBox) errorBox.style.display = 'none';
        googleBtn.disabled = true;
        await loginWithGoogle();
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

      if (!email || !pass) return;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Please wait...';
      if (errorBox) errorBox.style.display = 'none';

      try {
        if (mode === 'signup') {
          await registerWithEmail(email, pass, name);
          toast('Account created and signed in successfully!');
        } else {
          await loginWithEmail(email, pass);
          toast('Welcome back! Signed in successfully.');
        }
      } catch (err) {
        if (errorBox) {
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
