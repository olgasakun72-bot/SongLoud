import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateUsername, safeProfileUrl, validateProfileText } from '../profile-utils.mjs';
test('никнейм допускает только ASCII и допустимую длину',()=>{
 assert.equal(validateUsername('abc_123.name'),true);assert.equal(validateUsername('абв'),false);assert.equal(validateUsername('ab'),false);assert.equal(validateUsername('aa\u200bb'),false);assert.equal(validateUsername('a'.repeat(21)),false);
});
test('профиль допускает только ссылки HTTPS без учетных данных',()=>{
 assert.equal(safeProfileUrl('https://example.org/x'),'https://example.org/x');assert.equal(safeProfileUrl(''),null);
 for(const value of ['http://example.org','javascript:alert(1)','https://user:pass@example.org'])assert.throws(()=>safeProfileUrl(value));
});
test('базовая проверка текста и невидимых символов',()=>{
 assert.equal(validateProfileText('🎸 Музыка https://example.org'),true);
 assert.throws(()=>validateProfileText('проверка http://example.org'));assert.throws(()=>validateProfileText('a\u200bb'));
});
