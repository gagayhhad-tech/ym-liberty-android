'use strict';
const FckLyrics={
  cache:new Map(),
  acceptable(text){return typeof text==='string'&&text.trim()&&!/(?:нужен|подключите|оформите|доступн.{0,15}с|только с).{0,30}(?:плюс|подписк)|yandex plus|subscribe to.{0,15}plus/i.test(text);},
  async get(url){if(typeof FckNative!=='undefined')return (await FckFiles.request('lyrics',url)).text;const r=await fetch(url,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Lyrics unavailable');return r.text();},
  async fallback(track){const raw=FckCatalog.raw(track),query=`${raw.title} - ${(raw.artists||[]).map(a=>a.name).join(', ')}`;if(this.cache.has(query))return this.cache.get(query);
    let text=null;
    try{const results=JSON.parse(await this.get('https://lrclib.net/api/search?q='+encodeURIComponent(query)));for(const r of results){if(r.instrumental)continue;if(this.acceptable(r.syncedLyrics)){text=r.syncedLyrics;break;}if(!text&&this.acceptable(r.plainLyrics))text=r.plainLyrics;}}catch(_){}
    if(!text)try{const json=JSON.parse(await this.get('https://genius.com/api/search/song?q='+encodeURIComponent(query))),hit=(json.response?.sections||[]).flatMap(s=>s.hits||[])[0],url=hit?.result?.url;if(url&&new URL(url).hostname==='genius.com'){const doc=new DOMParser().parseFromString(await this.get(url),'text/html');doc.querySelectorAll('[data-exclude-from-selection="true"]').forEach(n=>n.remove());text=[...doc.querySelectorAll('[data-lyrics-container="true"]')].map(n=>{n.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));return n.textContent.trim();}).filter(Boolean).join('\n\n');}}catch(_){}
    if(!this.acceptable(text))return null;const result={text,sync:/\[\d{1,3}:\d{1,2}/.test(text)};this.cache.set(query,result);return result;
  }
};
const fckYandexLyrics=YandexClient.getLyrics.bind(YandexClient);
// Keep the vanilla TEXT retry within the vanilla implementation.
YandexClient.getLyrics=async function(id,token,sync=true,duration=0){let result=null;if(!FckLocal.custom(id))try{result=await fckYandexLyrics(id,token,sync,duration);}catch(_){}if(FckLyrics.acceptable(result?.text))return result;return FckLyrics.fallback({id});};
