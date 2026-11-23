// Supabase cloud sync adapter for SAT Crack
export const SUPABASE_URL = 'https://uibaxfmvpmjlybbnjmtv.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_2ttxxaNW9__-rqFANMSXtQ_8jrVpjeA';

const headers = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'resolution=merge-duplicates'
};

export async function fetchProgressFromSupabase(uid) {
  if (!uid) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/user_progress?uid=eq.${encodeURIComponent(uid)}&select=*`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    if (!res.ok) return null;
    const rows = await res.json();
    return rows && rows.length ? rows[0] : null;
  } catch (err) {
    console.warn('Supabase fetch error:', err);
    return null;
  }
}

export async function saveProgressToSupabase(uid, payload) {
  if (!uid) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/user_progress`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        uid,
        email: payload.email || '',
        display_name: payload.displayName || '',
        tests: payload.tests || [],
        history: payload.history || [],
        updated_at: new Date().toISOString()
      })
    });
    return res.ok;
  } catch (err) {
    console.warn('Supabase save error:', err);
    return false;
  }
}
