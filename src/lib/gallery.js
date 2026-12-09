// Online flower gallery backed by Supabase (https://supabase.com).
// Without Supabase configured, the gallery runs in offline preview mode and keeps posts in this browser.
import { supabase, isOnline } from './supabase.js';
import { uid } from './store.js';

export { isOnline };
const BUCKET = 'flowers';
const LOCAL_KEY = 'xflora:gallery-local';

function readLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY)) || []; } catch { return []; }
}
function writeLocal(posts) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(posts));
}

export async function listPosts() {
  if (!supabase) return readLocal();
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return data;
}

// post: { flower, caption, shop, location, price, contact }, image: { blob, dataUrl }
export async function createPost(post, image) {
  if (!supabase) {
    const row = { id: uid(), created_at: new Date().toISOString(), likes: 0, image_url: image.dataUrl, ...post };
    writeLocal([row, ...readLocal()]);
    return row;
  }
  const path = `${new Date().toISOString().slice(0, 10)}/${uid()}.jpg`;
  const up = await supabase.storage.from(BUCKET).upload(path, image.blob, { contentType: 'image/jpeg' });
  if (up.error) throw up.error;
  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const { data, error } = await supabase
    .from('posts')
    .insert({ ...post, image_url: pub.publicUrl })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePost(post) {
  if (!supabase) {
    writeLocal(readLocal().filter((p) => p.id !== post.id));
    return;
  }
  const { error } = await supabase.from('posts').delete().eq('id', post.id);
  if (error) throw error;
  const marker = `/object/public/${BUCKET}/`;
  const i = post.image_url?.indexOf(marker) ?? -1;
  if (i >= 0) await supabase.storage.from(BUCKET).remove([post.image_url.slice(i + marker.length)]);
}

export async function likePost(id) {
  if (!supabase) {
    const posts = readLocal().map((p) => (p.id === id ? { ...p, likes: (p.likes || 0) + 1 } : p));
    writeLocal(posts);
    return posts.find((p) => p.id === id)?.likes;
  }
  const { data, error } = await supabase.rpc('like_post', { post_id: id });
  if (error) throw error;
  return data;
}

// Live updates: calls onInsert(row) whenever someone else posts.
export function subscribe(onInsert) {
  if (!supabase) return () => {};
  const ch = supabase
    .channel('posts-feed')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, (p) => onInsert(p.new))
    .subscribe();
  return () => supabase.removeChannel(ch);
}

// ---------- Reports: florists flag posts, admins review them ----------
const LOCAL_REPORTS = 'xflora:gallery-reports-local';
export const REPORT_REASONS = ['spam', 'inappropriate', 'notFlower', 'misleading', 'other'];

export async function reportPost(postId, reason, details = '') {
  if (!supabase) {
    const all = JSON.parse(localStorage.getItem(LOCAL_REPORTS) || '[]');
    all.push({ id: uid(), post_id: postId, reason, details, created_at: new Date().toISOString() });
    localStorage.setItem(LOCAL_REPORTS, JSON.stringify(all));
    return;
  }
  const { error } = await supabase.from('reports').insert({ post_id: postId, reason, details });
  // 23505 = already reported by this account: treat as success.
  if (error && error.code !== '23505') throw error;
}

// Admin only: { [postId]: { count, reasons: [...] } }
export async function listReports() {
  let rows;
  if (!supabase) rows = JSON.parse(localStorage.getItem(LOCAL_REPORTS) || '[]');
  else {
    const { data, error } = await supabase.from('reports').select('post_id, reason, details, created_at');
    if (error) throw error;
    rows = data;
  }
  const out = {};
  for (const r of rows) {
    const x = (out[r.post_id] ||= { count: 0, reasons: [] });
    x.count += 1;
    if (!x.reasons.includes(r.reason)) x.reasons.push(r.reason);
  }
  return out;
}

// Admin only: keep the post and clear its reports.
export async function dismissReports(postId) {
  if (!supabase) {
    const all = JSON.parse(localStorage.getItem(LOCAL_REPORTS) || '[]');
    localStorage.setItem(LOCAL_REPORTS, JSON.stringify(all.filter((r) => r.post_id !== postId)));
    return;
  }
  const { error } = await supabase.from('reports').delete().eq('post_id', postId);
  if (error) throw error;
}

// ---------- Blocking: hide every post by a florist you blocked ----------
const LOCAL_BLOCKS = 'xflora:gallery-blocks-local';

// Returns the user ids this account has blocked.
export async function listBlocks() {
  if (!supabase) return JSON.parse(localStorage.getItem(LOCAL_BLOCKS) || '[]');
  const { data, error } = await supabase.from('blocks').select('blocked');
  if (error) throw error;
  return data.map((r) => r.blocked);
}

export async function blockUser(userId) {
  if (!supabase) {
    const all = new Set(JSON.parse(localStorage.getItem(LOCAL_BLOCKS) || '[]'));
    all.add(userId);
    localStorage.setItem(LOCAL_BLOCKS, JSON.stringify([...all]));
    return;
  }
  const { error } = await supabase.from('blocks').insert({ blocked: userId });
  if (error && error.code !== '23505') throw error;
}

export async function unblockUser(userId) {
  if (!supabase) {
    const all = JSON.parse(localStorage.getItem(LOCAL_BLOCKS) || '[]').filter((id) => id !== userId);
    localStorage.setItem(LOCAL_BLOCKS, JSON.stringify(all));
    return;
  }
  const { error } = await supabase.from('blocks').delete().eq('blocked', userId);
  if (error) throw error;
}

// Deletes this account's own posts and their photos (used before deleting the account).
export async function deleteMyPosts(userId) {
  if (!supabase) return;
  const { data, error } = await supabase.from('posts').select('id, image_url').eq('user_id', userId);
  if (error) throw error;
  for (const p of data) await deletePost(p);
}
