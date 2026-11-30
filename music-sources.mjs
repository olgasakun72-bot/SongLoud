const normalized=s=>String(s||'').normalize('NFKC').toLocaleLowerCase().trim().replace(/\s+/g,' ');
export function audioKind(url) {
 try { const u=new URL(url);let host=u.hostname.toLowerCase();if(host==='itunes.apple.com'||host.endsWith('.itunes.apple.com')||host==='mzstatic.com'||host.endsWith('.mzstatic.com'))return 'preview';if((host==='api.audius.co' || host==='discoveryprovider.audius.co') && /^\/v1\/tracks\/[^/]+\/stream\/?$/.test(u.pathname))return 'audius';if(host.endsWith('.supabase.co')&&u.pathname.includes('/storage/v1/object/public/audio/'))return 'uploaded'; } catch {} return 'unknown';
}
export function mainArtist(name){return String(name||'').split(/\s+(?:&|and|x|х|feat\.?|ft\.?|при участии)\s+/i)[0].replace(/\s*[\[(](?:feat\.?|ft\.?|при участии)[^\])]*[\])]/gi,'').trim()}
export function cleanTitle(name){return String(name||'').replace(/\s*[\[(](?:feat\.?|ft\.?|featuring|при участии)[^\])]*[\])]/gi,'').replace(/\s+(?:feat\.?|ft\.?|featuring)\s+.+$/i,'').trim()}
export function selectAudiusMatch(results, artist, title){let wantedArtist=normalized(artist),wantedTitle=normalized(title);let matches=(Array.isArray(results)?results:[]).filter(t=>t?.user?.is_verified===true&&normalized(t.user.name)===wantedArtist&&normalized(t.title)===wantedTitle&&t.is_streamable===true&&t.is_stream_gated===false&&t.access?.stream!==false&&Number(t.duration)>40&&/^[a-zA-Z0-9]+$/.test(String(t.id||'')));return matches.length===1?matches[0]:null}
export async function findAudiusMatch(artist,title,fetcher=fetch){const query=new URLSearchParams({query:`${artist} ${title}`,limit:'30',app_name:'SongLoud'});let controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500);try{let response=await fetcher('https://api.audius.co/v1/tracks/search?'+query,{signal:controller.signal});if(!response.ok)throw Error(`Audius HTTP ${response.status}`);let body=await response.json(),match=selectAudiusMatch(body.data,artist,title);return match?{url:`https://api.audius.co/v1/tracks/${encodeURIComponent(match.id)}/stream?app_name=SongLoud`,track:match}:null}finally{clearTimeout(timer)}}
export async function searchLrclib(artist,title,fetcher=fetch){
 const a=mainArtist(artist),t=cleanTitle(title);if(!a||!t)throw Error('Не указаны исполнитель или название.');
 const get=async url=>{let ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000);try{return await fetcher(url,{signal:ctrl.signal})}finally{clearTimeout(timer)}};
 let results=[],exactError=null;
 try{const q=new URLSearchParams({artist_name:a,track_name:t});const res=await get('https://lrclib.net/api/get?'+q);if(res.ok){const item=await res.json();if(item?.plainLyrics)results.push(item)}else if(res.status!==404)exactError=Error(`LRCLIB HTTP ${res.status}`)}catch(e){exactError=e}
 try{const q=new URLSearchParams({q:`${a} ${t}`});const res=await get('https://lrclib.net/api/search?'+q);if(!res.ok)throw Error(`LRCLIB HTTP ${res.status}`);let data=await res.json();if(Array.isArray(data))for(const item of data){if(item?.plainLyrics&&!results.some(x=>x.id===item.id))results.push(item)}}catch(e){if(!results.length)throw exactError||e}
 return results.slice(0,30);
}
export function selectExactLyrics(items,artist,title){return items.find(x=>normalized(mainArtist(x.artistName))===normalized(mainArtist(artist))&&normalized(cleanTitle(x.trackName))===normalized(cleanTitle(title)))||null}
