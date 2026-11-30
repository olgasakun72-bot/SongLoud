export function validateUsername(value) { return /^[a-zA-Z0-9_.]{3,20}$/.test(String(value || '')); }
export function safeProfileUrl(value) {
  if (!String(value || '').trim()) return null;
  try { const u = new URL(value); if (u.protocol === 'https:' && u.hostname && !u.username && !u.password) return u.href; } catch {}
  throw new Error('Разрешены только корректные ссылки HTTPS без имени пользователя и пароля.');
}
export function validateProfileText(text) {
  const s = String(text || '');
  if (/[\u200b\u200c\ufeff\u202a-\u202e\u2066-\u2069]/u.test(s)) throw new Error('Удалите невидимые или управляющие символы.');
  if (/(?:https?:\/\/|www\.|javascript:|data:)/i.test(s)) {
    if (/(?:http:\/\/|www\.|javascript:|data:)/i.test(s)) throw new Error('В тексте допустимы только ссылки HTTPS.');
    const links = s.match(/https:\/\/[^\s<>'"()]+/gi) || [];
    links.forEach(safeProfileUrl);
  }
  return true;
}
