import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseImportLines, filenameTags, httpsUrl, normalized } from '../import-utils.mjs';
test('валидные и некорректные строки сохраняют номера и ошибки', () => {
  const lines = parseImportLines('Артист - Песня - https://example.com/a.mp3 - https://example.com/a.jpg\n\nОшибка - песня - http://example.com/x\nНеполная строка');
  assert.equal(lines.length, 3); assert.equal(lines[0].artist, 'Артист'); assert.equal(lines[0].cover, 'https://example.com/a.jpg');
  assert.equal(lines[1].number, 3); assert.match(lines[1].error, /HTTPS/); assert.equal(lines[2].number, 4); assert.ok(lines[2].error);
});
test('обложка необязательна, пробелы и дефисы в URL сохраняются', () => {
  const [item] = parseImportLines('A - B - https://example.com/track-name.mp3');
  assert.equal(item.cover, null); assert.equal(item.audio, 'https://example.com/track-name.mp3');
});
test('резервные значения из имени файла и нормализация', () => {
  assert.deepEqual(filenameTags('Artist - Song.mp3'), {artist:'Artist',title:'Song'});
  assert.deepEqual(filenameTags('Song.MP3'), {artist:'Неизвестный исполнитель',title:'Song'});
  assert.equal(normalized('  ArTist   Name '), 'artist name'); assert.throws(()=>httpsUrl('javascript:alert(1)'));
});
