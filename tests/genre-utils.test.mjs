import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesGenre } from '../genre-utils.mjs';
const genres=[{id:'parent',name:'African',label_ru:'Африканская музыка',parent_id:null},{id:'child',name:'Afrobeats',label_ru:'Афробитс',parent_id:'parent'}];
test('фильтр категории включает поджанры, а поиск поддерживает русский и английский',()=>{
  const track={genre_id:'child',genre:'Afrobeats'};
  assert.equal(matchesGenre(track,genres,'parent',''),true);
  assert.equal(matchesGenre(track,genres,'','афро'),true);
  assert.equal(matchesGenre(track,genres,'','beats'),true);
  assert.equal(matchesGenre(track,genres,'parent','техно'),false);
  assert.equal(matchesGenre(track,genres,'unrelated',''),false);
});
test('старые треки с текстовым жанром продолжают фильтроваться',()=>{
  assert.equal(matchesGenre({genre:'Афробитс'},genres,'parent','афро'),true);
  assert.equal(matchesGenre({genre:'новый стиль'},genres,'','но'),true);
});
