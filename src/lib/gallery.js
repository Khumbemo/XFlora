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
