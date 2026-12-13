import { createClient } from '@supabase/supabase-js';
import { INITIAL } from './data.js';
import { migrate } from './migrate.js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const LOCAL = 'roadtrip-europa-v1';
const DIRTY = 'roadtrip-europa-dirty';

export const supabase = URL && KEY ? createClient(URL, KEY) : null;
export const cloud = !!supabase;

const fresh = () => migrate(structuredClone(INITIAL));

function readLocal() {
  try { const s = JSON.parse(localStorage.getItem(LOCAL)); if (s && s.stays) return migrate(s); } catch { /* sin datos */ }
  return null;
}
function writeLocal(s) {
  try { localStorage.setItem(LOCAL, JSON.stringify(s)); } catch { /* lleno o bloqueado */ }
}
export const isDirty = () => { try { return localStorage.getItem(DIRTY) === '1'; } catch { return false; } };
const setDirty = v => { try { v ? localStorage.setItem(DIRTY, '1') : localStorage.removeItem(DIRTY); } catch { /* */ } };

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('Sin conexión')), ms))]);

// Carga los datos. Con internet usa la versión más nueva entre la nube y este dispositivo; sin internet, la local.
// Devuelve { data, offline }.
export async function load(user) {
  const local = readLocal();
  if (!(supabase && user)) return { data: local || fresh(), offline: false };
  try {
    const { data, error } = await withTimeout(supabase.from('trips').select('data').eq('user_id', user.id).maybeSingle(), 8000);
    if (error) throw error;
    const remote = data && data.data && data.data.stays ? migrate(data.data) : null;
    if (!remote) { const s = local || fresh(); await saveNow(s, user); return { data: s, offline: false }; }
    if (local && isDirty() && (local._ts || 0) > (remote._ts || 0)) { await saveNow(local, user); return { data: local, offline: false }; }
    writeLocal(remote); setDirty(false);
    return { data: remote, offline: false };
  } catch (e) {
    if (local) return { data: local, offline: true };
    throw e;
  }
}

// Guarda siempre en el dispositivo; si hay sesión intenta subirlo. Si falla queda pendiente.
export async function saveNow(s, user) {
  s._ts = Date.now();
  writeLocal(s);
  if (!(supabase && user)) return 'local';
  setDirty(true);
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'pending';
  try {
    const { error } = await withTimeout(supabase.from('trips').upsert({ user_id: user.id, data: s, updated_at: new Date().toISOString() }), 10000);
    if (error) throw error;
    setDirty(false);
    return 'ok';
  } catch {
    return 'pending';
  }
}

export async function flushPending(user) {
  const s = readLocal();
  if (!s || !isDirty() || !(supabase && user)) return null;
  return saveNow(s, user);
}
