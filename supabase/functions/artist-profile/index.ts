const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), {status, headers:{...cors,'Content-Type':'application/json','Cache-Control':'no-store'}});
const norm = (s: string) => s.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('und');
const safeUrl = (s: unknown) => { try { const u = new URL(String(s)); return u.protocol === 'https:' ? u.href : null; } catch { return null; } };
async function getJson(url: string) { const res = await fetch(url, {signal:AbortSignal.timeout(7000),headers:{'Accept':'application/json','User-Agent':'SongLoud/1.0 (https://github.com/olgasakun72-bot/SongLoud)'}}); if(!res.ok) throw new Error(`HTTP ${res.status}`); return await res.json(); }
Deno.serve(async (req: Request) => {
 if(req.method==='OPTIONS') return new Response('ok',{headers:cors});
 if(req.method!=='POST') return json({error:'Method not allowed'},405);
 try {
  const payload=await req.json(); const name=typeof payload?.name==='string'?payload.name.trim():'';
  if(!name||name.length>120) return json({error:'Artist name must be 1-120 characters'},400);
  let unavailable=false;
  try { const q=new URLSearchParams({q:name,limit:'25'}); const result=await getJson('https://api.deezer.com/search/artist?'+q); if(result.error) throw new Error('Deezer unavailable'); const match=Array.isArray(result.data)?result.data.find((a: any)=>typeof a.name==='string'&&norm(a.name)===norm(name)):null; const picture=safeUrl(match?.picture_xl)||safeUrl(match?.picture_big); if(picture&&!/\/artist\/(?:0{8,}|)\//.test(picture)) return json({avatar_url:picture,source:'deezer'}); } catch { unavailable=true; }
  try { const q=new URLSearchParams({term:name,media:'music',entity:'album',limit:'50'}); const result=await getJson('https://itunes.apple.com/search?'+q); const match=Array.isArray(result.results)?result.results.find((a: any)=>typeof a.artistName==='string'&&norm(a.artistName)===norm(name)&&a.collectionType==='Album'&&safeUrl(a.artworkUrl100)):null; const artwork=safeUrl(match?.artworkUrl100); if(artwork) return json({avatar_url:artwork.replace(/100x100bb/i,'600x600bb'),source:'itunes'}); } catch { unavailable=true; }
  return json({avatar_url:null,source:'placeholder',unavailable});
 } catch { return json({error:'Invalid request'},400); }
});
