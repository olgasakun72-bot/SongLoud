const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return new Response(JSON.stringify({error:'Method not allowed'}), {status:405,headers:{...cors,'Content-Type':'application/json'}});
  try {
    const res = await fetch('https://musicbrainz.org/ws/2/genre/all?fmt=txt', { headers: { 'User-Agent': 'SongLoud/1.0 (https://github.com/olgasakun72-bot/SongLoud)', 'Accept': 'text/plain' }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) return new Response(JSON.stringify({error:`MusicBrainz HTTP ${res.status}`,retryAfter:res.headers.get('retry-after')}), { status:502, headers:{...cors,'Content-Type':'application/json'} });
    const names = (await res.text()).split(/\r?\n/).map(s=>s.trim()).filter(s=>s.length > 0 && s.length <= 100);
    return new Response(JSON.stringify({names}), {headers:{...cors,'Content-Type':'application/json'}});
  } catch (e) { return new Response(JSON.stringify({error:String(e)}), {status:502,headers:{...cors,'Content-Type':'application/json'}}); }
});
