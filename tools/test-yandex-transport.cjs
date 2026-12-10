const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let calls=[],fallback=0,accept=true,answer=true;
const ctx=vm.createContext({console,Response,Headers,DOMException,AbortController,AbortSignal,URL,URLSearchParams,TextEncoder,setTimeout,clearTimeout,btoa,localStorage:{getItem:()=>null},FckCatalog:{ready:async()=>{},audio:{}},installFckCatalog:()=>{},fetch:async()=>{fallback++;return new Response('external')},window:{location:{hostname:'',origin:'file://'},AndroidBridge:{requestYandex:(id,raw)=>{calls.push(JSON.parse(raw));if(answer)setTimeout(()=>ctx.window.onYandexResponse(id,200,'{"result":"ok"}',''),5);return accept}}}});
vm.runInContext(fs.readFileSync('android_app/assets/www/yandex.js','utf8')+'\nglobalThis.transport=yandexFetch;globalThis.pending=yandexNativeRequests;',ctx);
(async()=>{
 const r=await ctx.transport('https://api.music.yandex.net/account/status',{headers:{Authorization:'OAuth QA-placeholder'}});
 assert.equal(r.status,200);assert.equal((await r.json()).result,'ok');assert.equal(calls[0].headers.authorization,'OAuth QA-placeholder');assert.equal(ctx.pending.size,0);
 await ctx.transport('https://api.music.yandex.net/tracks',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'track-ids=1,2'});
 assert.equal(calls[1].method,'POST');assert.equal(calls[1].body,'track-ids=1,2');
 await ctx.transport('https://raw.githubusercontent.com/example/data');assert.equal(fallback,1);assert.equal(calls.length,2);
 answer=false;const controller=new AbortController();const pending=ctx.transport('https://api.music.yandex.net/test',{signal:controller.signal});controller.abort();await assert.rejects(pending,e=>e.name==='AbortError');assert.equal(ctx.pending.size,0);
 accept=false;await assert.rejects(ctx.transport('https://api.music.yandex.net/test'));assert.equal(ctx.pending.size,0);
 console.log('PASS: native API GET/POST, headers/body, external fetch fallback, abort and enqueue-failure cleanup.');
})().catch(e=>{console.error(e);process.exitCode=1});
