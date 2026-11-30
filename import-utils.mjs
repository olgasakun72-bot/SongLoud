export const normalized = value => String(value || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
export function parseImportLines(text) {
  return text.split(/\r?\n/).map((line, index) => ({ line: line.trim(), number: index + 1 })).filter(x => x.line).map(({ line, number }) => {
    const fields = line.split(/\s+-\s+/).map(x => x.trim());
    if (fields.length < 3 || fields.length > 4 || fields.slice(0, 3).some(x => !x)) return { number, error: 'Ожидаются исполнитель, название, ссылка на аудио и необязательная обложка.' };
    try {
      const audio = httpsUrl(fields[2]);
      const cover = fields[3] ? httpsUrl(fields[3]) : null;
      return { number, artist: fields[0], title: fields[1], audio, cover };
    } catch (e) { return { number, error: e.message }; }
  });
}
export function httpsUrl(value) {
  try { const url = new URL(value); if (url.protocol === 'https:') return url.href; } catch {}
  throw Error('Ссылка должна быть корректным HTTPS-адресом.');
}
export function filenameTags(filename) {
  const name = filename.replace(/\.mp3$/i, '').trim();
  const split = name.split(/\s+-\s+/);
  return split.length > 1 ? { artist: split.shift().trim(), title: split.join(' - ').trim() } : { artist: 'Неизвестный исполнитель', title: name || 'Без названия' };
}
