/* Android user data layer for FckCensor 2.1.2 (upstream MIT; see licenses). */
'use strict';
const FckLocal = {
  records:{}, settings:{audioOnly:false}, reports:{}, counter:0, db:null,
  customStart:500019925374099,
  custom(id){const n=Number(id);return n>=this.customStart&&n<this.customStart+100000;},
  key(type,id){if(!['track','album','artist'].includes(type)||!/^\d+$/.test(String(id)))throw Error('Некорректный тип или ID');return type+':'+id;},
  async ready(){
    if(this.loading)return this.loading;
    this.loading=(async()=>{
      this.db=await new Promise((resolve,reject)=>{const r=indexedDB.open('YMLibertyFckCensor',1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
      const saved=await new Promise((resolve,reject)=>{const r=this.db.transaction('state').objectStore('state').get('user');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
      if(saved)Object.assign(this,saved);
    })();return this.loading;
  },
  async cached(key) {
    await this.ready();
    try {
      return await new Promise((resolve,reject) => {
        const request = this.db.transaction('state').objectStore('state').get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      // A missing or unreadable cache must never block playback or the editor.
      // The separate user record is loaded strictly by ready().
      console.warn('FckCensor: не удалось прочитать кэш',key,error.name);
      return null;
    }
  },
  async cache(key,value){await this.ready();return new Promise((resolve,reject)=>{const t=this.db.transaction('state','readwrite');t.objectStore('state').put(value,key);t.oncomplete=()=>{localStorage.removeItem(key);resolve();};t.onerror=()=>reject(t.error);});},
  snapshot(){return JSON.parse(JSON.stringify({records:this.records,settings:this.settings,reports:this.reports,counter:this.counter}));},
  queue:Promise.resolve(),
  mutate(change){
    const run=this.queue.catch(()=>{}).then(async()=>{await this.ready();const next=this.snapshot();const value=change(next);
      await new Promise((resolve,reject)=>{const t=this.db.transaction('state','readwrite');t.objectStore('state').put(next,'user');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Сохранение отменено'));});
      Object.assign(this,next);this.changed();return value;
    });this.queue=run;return run;
  },
  changed(){if(typeof window!=='undefined')window.dispatchEvent(new Event('fck-catalog-changed'));},
  entry(type,id){return this.records[this.key(type,id)];},
  patch(type,id,automatic){if(this.settings.audioOnly)return {};const r=this.entry(type,id);if(r?.state==='exception')return {};if(r?.state==='own')return r.patch||{};return this.settings.audioOnly?{}:automatic||{};},
  audio(id){const r=this.entry('track',id);if(r?.audio===null||r?.state==='exception')return null;return r?.audio||FckCatalog.audio[id]||null;},
  async save(type,id,record){this.key(type,id);this.validateRecord(type,record);await this.mutate(s=>{s.records[this.key(type,id)]=record;});},
  async remove(type,id){await this.mutate(s=>{delete s.records[this.key(type,id)];});},
  async create(type){return this.mutate(s=>{if(s.counter>=100000)throw Error('Лимит локальных сущностей');const id=String(this.customStart+s.counter++);s.records[this.key(type,id)]={state:'own',patch:{[type==='artist'?'name':'title']:'Без имени',available:false,...(type==='track'?{artists:[],albums:[],archiveOnly:true}:{})}};return id;});},
  async clear(){await this.mutate(s=>{s.records={};s.settings={audioOnly:false};s.reports={};/* Never reuse previously allocated custom IDs. */});},
  async backup(){await this.ready();return {format:'ym-liberty-fckcensor',version:1,...this.snapshot()};},
  validateRecord(type,r){
    if(!r||!['own','exception'].includes(r.state)||!r.patch||Array.isArray(r.patch)||typeof r.patch!=='object')throw Error('Повреждённая запись');
    const p=r.patch;
    for(const key of ['title','name','version','coverUri'])if(p[key]!==undefined&&typeof p[key]!=='string')throw Error('Ожидается строка: '+key);
    for(const key of ['durationMs','year'])if(p[key]!==undefined&&(!Number.isFinite(p[key])||p[key]<0))throw Error('Некорректное число: '+key);
    if(p.artists!==undefined&&(!Array.isArray(p.artists)||p.artists.some(a=>!a||typeof a.name!=='string'||a.id!==undefined&&!/^\d+$/.test(FckCatalog.id(a.id)))))throw Error('Некорректные исполнители');
    if(p.albums!==undefined&&(!Array.isArray(p.albums)||p.albums.some(a=>!a||!/^\d+$/.test(FckCatalog.id(a.id)))))throw Error('Некорректные альбомы');
    if(p.volumes!==undefined&&(!Array.isArray(p.volumes)||p.volumes.some(v=>!Array.isArray(v)||v.some(t=>!t||!/^\d+$/.test(FckCatalog.id(t.id))))))throw Error('Некорректный состав альбома');
    if(p.__fckCensor!==undefined&&(!p.__fckCensor||typeof p.__fckCensor!=='object'||Array.isArray(p.__fckCensor)))throw Error('Некорректные параметры');
    if(r.insertions!==undefined){if(!r.insertions||typeof r.insertions!=='object'||Array.isArray(r.insertions))throw Error('Некорректные вставки');for(const kind of ['tracks','albums'])if(r.insertions[kind]!==undefined&&(!Array.isArray(r.insertions[kind])||r.insertions[kind].some(e=>!e||!/^\d+$/.test(FckCatalog.id(e.releaseId))||e.index!==undefined&&e.index!==null&&!Number.isInteger(e.index))))throw Error('Некорректный порядок вставок');}
    if(r.audio!==undefined&&r.audio!==null&&(!r.audio.url||!/^https:\/\/fck\.local\/assets\/[a-f0-9-]+\.[a-z0-9]+$/.test(r.audio.url)))throw Error('Некорректная ссылка на аудио');
  },
  validate(data){
    if(data?.format!=='ym-liberty-fckcensor'||data.version!==1||!data.records||!data.settings||!data.reports||!Number.isInteger(data.counter)||data.counter<0||data.counter>100000)throw Error('Неподдерживаемая резервная копия');
    for(const [key,r]of Object.entries(data.records)){const [type,id]=key.split(':');if(this.key(type,id)!==key)throw Error('Повреждённая запись');this.validateRecord(type,r);
      if(r.audio && (!r.audio.url || !/^https:\/\/fck\.local\/assets\/[a-f0-9-]+\.[a-z0-9]+$/.test(r.audio.url)))throw Error('Некорректная ссылка на аудио');
      if(this.custom(id)&&Number(id)-this.customStart>=data.counter)throw Error('Некорректный счётчик');
    }
    if(typeof data.settings.audioOnly!=='boolean')throw Error('Некорректные настройки');
    for(const [key,value] of Object.entries(data.reports)){const [type,id]=key.split(':');if(this.key(type,id)!==key||this.custom(id)||!value||!Number.isFinite(value.at)||typeof value.replaced!=='boolean')throw Error('Некорректная история сообщений');}
    return JSON.parse(JSON.stringify(data));
  },
  async import(data,mode='merge'){
    data=this.validate(data);if(!['merge','overwrite','replace'].includes(mode))throw Error('Неизвестный режим');
    await this.mutate(s=>{s.records=mode==='replace'?data.records:mode==='overwrite'?{...s.records,...data.records}:{...data.records,...s.records};s.settings=mode==='replace'?data.settings:mode==='overwrite'?{...s.settings,...data.settings}:{...data.settings,...s.settings};s.reports={...s.reports,...data.reports};s.counter=Math.max(s.counter,data.counter);});
  }
};
const FckReports={
  endpoint:'https://pzomqvgckpgkshxhpite.supabase.co/rest/v1/reported_tracks',
  publicKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB6b21xdmdja3Bna3NoeGhwaXRlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUwNTgzNDEsImV4cCI6MjA5MDYzNDM0MX0.ggCxM-ver3gDWUBWyhSBfy3n7rpdW8jtlxRQVCXkhNg', pending:new Map(),
  async report(id,type='track',replaced=false){
    await FckLocal.ready();const key=FckLocal.key(type,id),num=Number(id);
    if(!Number.isSafeInteger(num)||num<=0||FckLocal.custom(num))throw Error('Для локальной сущности отправка недоступна');
    if(FckLocal.reports[key])return {duplicate:true};
    if(this.pending.has(key))return this.pending.get(key);
    const task=(async()=>{const r=await fetch(this.endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:this.publicKey,Authorization:'Bearer '+this.publicKey},body:JSON.stringify({track_id:num,type,replaced:Boolean(replaced)}),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Не удалось отправить сообщение');await FckLocal.mutate(s=>{s.reports[key]={at:Date.now(),replaced:Boolean(replaced)};});return {success:true};})();
    this.pending.set(key,task);try{return await task;}finally{this.pending.delete(key);}
  }
};
// Managed native files are copied into private storage; no base64 audio enters JS storage.
const FckFiles={
  waiting:null,
  request(action,value){if(typeof FckNative==='undefined')return Promise.reject(Error('Выбор файлов доступен в Android-приложении'));if(this.waiting)return Promise.reject(Error('Дождитесь завершения операции с файлом'));return new Promise((resolve,reject)=>{this.waiting={resolve,reject};FckNative.request(action,value||'');});},
  complete(result){const w=this.waiting;this.waiting=null;if(!w)return;result.error?w.reject(Error(result.error)):w.resolve(result);},
  pick(kind){return this.request('pick',kind);},
  async export(){return this.request('export',JSON.stringify(await FckLocal.backup()));},
  async import(mode){const result=await this.request('import','');try{FckLocal.validate(result.manifest);if(!FckNative.publishImport(result.importToken))throw Error('Не удалось сохранить файлы импорта');await FckLocal.import(result.manifest,mode);FckNative.finishImport(result.importToken,true);}catch(e){FckNative.finishImport(result.importToken,false);throw e;}}
};
