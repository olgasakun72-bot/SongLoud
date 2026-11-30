import { test } from 'node:test';
import assert from 'node:assert/strict';
import { artistInitials, artistHue, fetchArtistProfile } from '../artist-profile.mjs';

test('локальная градиентная заглушка стабильна и поддерживает кириллицу',()=>{
  assert.equal(artistInitials('Иван Иванов'),'ИИ'); assert.equal(artistInitials('mzlff'),'MZ');
  assert.equal(artistHue('GSPD'),artistHue('GSPD')); assert.ok(artistHue('GSPD')>=0&&artistHue('GSPD')<360);
});
test('принимаем данные Deezer и iTunes, не подменяя обложкой трека',async()=>{
  let payload;const result=await fetchArtistProfile('Daft Punk',async(name,params)=>{payload={name,params};return {data:{source:'deezer',avatar_url:'https://cdn.example/artist.jpg'},error:null}});
  assert.equal(payload.name,'artist-profile');assert.equal(payload.params.body.name,'Daft Punk');assert.equal(result.source,'deezer');assert.equal(result.avatar_url,'https://cdn.example/artist.jpg');
  const fallback=await fetchArtistProfile('Artist',async()=>({data:{source:'itunes',avatar_url:'https://cdn.example/album.jpg'}}));assert.equal(fallback.source,'itunes');
});
test('резерв без фото и отказ при некорректном ответе',async()=>{
  assert.deepEqual(await fetchArtistProfile('Artist',async()=>({data:{source:'placeholder',avatar_url:null,unavailable:true}})),{source:'placeholder',avatar_url:null,unavailable:true});
  await assert.rejects(fetchArtistProfile('Artist',async()=>({data:{source:'deezer',avatar_url:'javascript:alert(1)'}})),/некорректный адрес/);
  await assert.rejects(fetchArtistProfile('Artist',async()=>({error:new Error('сеть')})),/сеть/);
});
