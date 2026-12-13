import { createClient } from '@supabase/supabase-js';
import { INITIAL } from './data.js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const LOCAL = 'roadtrip-europa-v1';

export const supabase = URL && KEY ? createClient(URL, KEY) : null;
export const cloud = !!supabase;

const fresh = () => {
  const s = structuredClone(INITIAL);
  s.places = s.places || {};
  return s;
};

function readLocal() {
  try { const s = JSON.parse(localStorage.getItem(LOCAL)); if (s && s.stays) return s; } catch { /* sin datos */ }
  return null;
}
function writeLocal(s) {
  try { localStorage.setItem(LOCAL, JSON.stringify(s)); } catch { /* lleno o bloqueado */ }
}

// Carga los datos: de Supabase si hay sesión, si no del navegador.
export async function load(user) {
  if (supabase && user) {
    const { data, error } = await supabase.from('trips').select('data').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    if (data && data.data && data.data.stays) { writeLocal(data.data); return data.data; }
    // Primera vez: subimos lo que haya en este navegador o los datos iniciales.
    const s = readLocal() || fresh();
    await saveNow(s, user);
    return s;
  }
  return readLocal() || fresh();
}

export async function saveNow(s, user) {
  writeLocal(s);
  if (supabase && user) {
    const { error } = await supabase.from('trips').upsert({ user_id: user.id, data: s, updated_at: new Date().toISOString() });
    if (error) throw error;
  }
}
