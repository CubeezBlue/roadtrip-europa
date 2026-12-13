// Documentos de reservas: se guardan en el dispositivo (IndexedDB) y, con sesión, en Supabase Storage.
import { supabase } from './store.js';

const DB = 'roadtrip-docs', ST = 'files';
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const db = await idb();
  return new Promise((res, rej) => {
    const t = db.transaction(ST, mode), st = t.objectStore(ST), req = fn(st);
    t.oncomplete = () => res(req && req.result);
    t.onerror = () => rej(t.error);
  });
}
const put = (id, blob) => tx('readwrite', s => s.put(blob, id));
const get = id => tx('readonly', s => s.get(id));
const del = id => tx('readwrite', s => s.delete(id));
export const hasLocal = async id => !!(await get(id).catch(() => null));

export const MAX = 15 * 1024 * 1024;

export async function upload(file, owner, user) {
  if (file.size > MAX) throw new Error('El archivo pesa más de 15 MB');
  const id = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  await put(id, file);
  let path = null;
  if (supabase && user) {
    path = user.id + '/' + id + '-' + file.name.normalize('NFD').replace(/[^\w.-]+/g, '_').slice(-80);
    const { error } = await supabase.storage.from('docs').upload(path, file, { contentType: file.type || 'application/octet-stream' });
    if (error) path = null; // queda solo en este dispositivo
  }
  return { id, owner, name: file.name, type: file.type, size: file.size, path, at: Date.now() };
}

async function blobOf(doc) {
  const local = await get(doc.id).catch(() => null);
  if (local) return local;
  if (!(supabase && doc.path)) throw new Error('Este archivo está solo en el dispositivo donde lo subiste');
  const { data, error } = await supabase.storage.from('docs').download(doc.path);
  if (error) throw new Error('No se pudo bajar el archivo (¿sin internet?)');
  await put(doc.id, data);
  return data;
}

export async function openDoc(doc) {
  const b = await blobOf(doc);
  const url = URL.createObjectURL(b.type ? b : new Blob([b], { type: doc.type }));
  const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function removeDoc(doc) {
  await del(doc.id).catch(() => {});
  if (supabase && doc.path) await supabase.storage.from('docs').remove([doc.path]);
}

// Baja todos los documentos al dispositivo para tenerlos sin internet. Devuelve cuántos quedaron guardados.
export async function saveAllOffline(docs) {
  let n = 0;
  for (const d of docs) { try { await blobOf(d); n++; } catch { /* sigue */ } }
  return n;
}
