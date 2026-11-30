export function artistInitials(name) {
  const words = String(name || '').trim().split(/\s+/u).filter(Boolean);
  return (words.length > 1 ? words.slice(0, 2).map(word => Array.from(word)[0]).join('') : Array.from(words[0] || '?').slice(0, 2).join('')).toLocaleUpperCase();
}
export function artistHue(name) {
  let hash = 0; for (const char of String(name || '')) hash = (Math.imul(hash, 31) + char.codePointAt(0)) >>> 0;
  return hash % 360;
}
export async function fetchArtistProfile(artistName, invoke) {
  const name = String(artistName || '').trim();
  if (!name || name.length > 120) throw new Error('Имя исполнителя должно содержать от 1 до 120 символов.');
  const { data, error } = await invoke('artist-profile', { body: { name } });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  if (data?.source === 'placeholder' && data.avatar_url == null) return { avatar_url: null, source: 'placeholder', unavailable: !!data.unavailable };
  if (!['deezer', 'itunes'].includes(data?.source)) throw new Error('Некорректный ответ сервиса фотографий.');
  try { const url = new URL(data.avatar_url); if (url.protocol === 'https:') return { avatar_url: url.href, source: data.source }; } catch {}
  throw new Error('Сервис вернул некорректный адрес фотографии.');
}
