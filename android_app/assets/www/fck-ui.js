'use strict';
const fckIcon = name => `<svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#${name}"></use></svg>`;
const fckEntityIcon = {track:'swap-note', album:'album', artist:'person'};
function fckButton(label, action, className = '', icon = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  if (icon) button.insertAdjacentHTML('afterbegin',fckIcon(icon));
  button.onclick = action;
  return button;
}

function fckPicker(parent, type, onSelect) {
  const picker = document.createElement('div');
  picker.className = 'fck-picker';
  picker.innerHTML = `<div class="fck-picker-input"><div class="fck-searchbox">${fckIcon('search')}<input type="search" aria-label="Название или ссылка" placeholder="Название или ссылка"></div><button type="button" class="fck-find-submit" aria-label="Найти">${fckIcon('chevron')}</button></div><div class="fck-results" aria-live="polite"></div>`;
  parent.append(picker);
  const input = picker.querySelector('input'), button = picker.querySelector('button'), results = picker.querySelector('.fck-results');
  let sequence = 0;
  const search = async () => {
    const query = input.value.trim();
    if (!query) { results.textContent = 'Введите название или вставьте ссылку.'; return; }
    const request = ++sequence;
    results.textContent = 'Ищем…';
    try {
      const ref = query.match(new RegExp('(?:^|/'+type+'/)([0-9]+)(?:[/?#]|$)'));
      let matches;
      if (ref) {
        const id = ref[1];
        if (type === 'track') {
          await FckCatalog.hydrate([id], state.token);
          matches = [FckCatalog.present({id})].filter(t => t.title);
        } else {
          matches = [await YandexClient[type === 'album' ? 'getAlbum' : 'getArtist'](id,state.token)];
        }
      } else {
        matches = (await YandexClient.search(query,state.token))[type === 'artist' ? 'artists' : type+'s'] || [];
      }
      if (request !== sequence) return;
      results.replaceChildren();
      for (const item of matches.slice(0,8)) {
        const name = item.title || item.name;
        if (!name || !item.id) continue;
        const row = fckButton(name, () => { sequence++; input.value = ''; results.replaceChildren(); onSelect(item); }, 'fck-result');
        const art = document.createElement('img');
        art.alt = '';
        art.src = FckCatalog.image(item) || PLACEHOLDER_COVER;
        row.prepend(art);
        results.append(row);
      }
      if (!results.children.length) results.textContent = 'Ничего не найдено.';
    } catch (_) {
      if (request === sequence) results.textContent = 'Не удалось найти. Попробуйте ещё раз.';
    }
  };
  button.onclick = search;
  input.onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); search(); } };
  return input;
}

function fckOrderedList(parent, title, type, items, toEntry, changed, positioned = false) {
  const section = document.createElement('section');
  section.className = 'fck-card settings-section fck-list-editor';
  const heading = document.createElement('h3');
  heading.textContent = title;
  const list = document.createElement('div');
  section.append(heading,list);
  parent.append(section);
  const render = () => {
    list.replaceChildren();
    if (!items.length) list.textContent = 'Пока пусто';
    items.forEach((item,index) => {
      const row = document.createElement('div');
      row.className = 'fck-edit-row';
      const label = document.createElement('strong');
      const id = item.id || item.releaseId;
      const local = id && FckLocal.entry(type,FckCatalog.id(id))?.patch;
      const catalog = type === 'track' ? FckCatalog.metadata[id] : FckCatalog.originals[type]?.[id];
      label.textContent = item.title || item.name || local?.title || local?.name || catalog?.title || catalog?.name || `${FckUI.labels[type]} · ${id}`;
      const move = offset => {
        const other = index+offset;
        [items[index],items[other]] = [items[other],items[index]];
        if (positioned) [items[index].index,items[other].index] = [items[other].index,items[index].index];
        changed(); render();
      };
      const up = fckButton('',() => move(-1),'','arrow-up'), down = fckButton('',() => move(1),'','arrow-down');
      up.setAttribute('aria-label','Выше'); down.setAttribute('aria-label','Ниже');
      up.disabled = index === 0; down.disabled = index === items.length-1;
      const remove = fckButton('',() => {items.splice(index,1);changed();render();},'','close');
      remove.setAttribute('aria-label','Удалить из списка');
      row.append(label,up,down,remove);
      if (positioned) {
        const placement = document.createElement('label');
        placement.className = 'fck-position';
        placement.textContent = 'Место в профиле';
        const input = document.createElement('input');
        input.type = 'number'; input.min = 1;
        input.placeholder = 'В конце';
        input.value = item.index >= 0 && item.index != null ? item.index+1 : '';
        input.oninput = () => { item.index = input.value ? Math.max(0,Number(input.value)-1) : -1; changed(); };
        placement.append(input);
        row.append(placement);
      }
      list.append(row);
    });
  };
  const add = document.createElement('details');
  add.innerHTML = `<summary>${fckIcon('plus')}Добавить</summary>`;
  section.append(add);
  fckPicker(add,type,item => {items.push(toEntry(item));changed();render();add.open=false;});
  render();
  return section;
}

const FckUI={
  panel:null,dirty:false,editing:null,
  labels:{track:'Трек',album:'Альбом',artist:'Артист'},
  init(){
    this.panel=document.createElement('section');this.panel.id='fck-panel';this.panel.hidden=true;this.panel.setAttribute('role','dialog');this.panel.setAttribute('aria-modal','true');document.body.append(this.panel);
    const section=document.createElement('div');section.className='settings-section';
    section.innerHTML=`<h3>${fckIcon('splice-audio')}<span>FckCensor</span></h3><button class="fck-open setting-item" type="button"><span><strong>Аудиозамены и свой каталог</strong><small>Треки, альбомы и артисты</small></span>${fckIcon('chevron')}</button>`;
    document.querySelector('.about-section').before(section);section.querySelector('button').onclick=()=>this.home();
    const back=window.handleAndroidBack;window.handleAndroidBack=()=>!this.panel.hidden?(this.close(),true):back();
    document.addEventListener('error',e=>{const img=e.target;if(img instanceof HTMLImageElement&&!img.classList.contains('about-logo-img')&&!img.src.endsWith('cover-placeholder.svg'))img.src='cover-placeholder.svg';},true);
    const action=document.createElement('button');action.className='as-btn';action.type='button';action.innerHTML='<svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#splice-audio"></use></svg><span>Редактировать в FckCensor</span>';action.onclick=()=>{const t=this.actionTrack;if(t){closeActionSheet();this.edit('track',t.id,FckCatalog.raw(t));}};
    document.getElementById('as-btn-report')?.before(action);
    const original=openActionSheet;openActionSheet=function(t){FckUI.actionTrack=t;return original(t);};
  },
  frame(title){this.panel.hidden=false;this.panel.innerHTML=`<header><button type="button" data-back aria-label="Назад"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#back"></use></svg></button><h2>${escapeHtml(title)}</h2></header><div class="fck-content"></div>`;this.panel.querySelector('[data-back]').onclick=()=>this.close();this.panel.scrollTop=0;return this.panel.querySelector('.fck-content');},
  close(){if(this.dirty){const box=this.panel.querySelector('.fck-confirm');if(box)return;const confirm=document.createElement('div');confirm.className='fck-confirm';confirm.innerHTML='<p>Отменить несохранённые изменения?</p><button data-stay>Продолжить редактирование</button><button data-discard>Отменить изменения</button>';this.panel.prepend(confirm);confirm.querySelector('[data-stay]').onclick=()=>confirm.remove();confirm.querySelector('[data-discard]').onclick=()=>{this.dirty=false;this.home();};return;}if(this.editing){this.editing=null;this.home();}else this.panel.hidden=true;},
  async home(){await FckLocal.ready();this.editing=null;this.dirty=false;const body=this.frame('FckCensor');
    body.innerHTML = `
      <section class="fck-section fck-search-card">
        <h3>Найти музыку</h3>
        <div class="fck-segments segmented-control library-segments" role="group" aria-label="Что искать"></div>
        <div id="fck-find"></div>
      </section>
      <section class="fck-section"><h3>Мои изменения</h3><div id="fck-records"></div></section>
      <section class="fck-section"><h3>Создать своё</h3><div class="fck-actions" id="fck-create"></div></section>
      <section class="fck-section"><h3>Параметры</h3>
        <div class="fck-toggle setting-item"><span><strong id="fck-audio-label">Менять только звук</strong><small>Названия и обложки остаются исходными</small></span><label class="switch"><input type="checkbox" id="fck-audio-only" aria-labelledby="fck-audio-label"><span class="slider round"></span></label></div>
      </section>
      <details class="fck-section fck-setting-details"><summary>${fckIcon('drive')}<span>Резервные копии</span>${fckIcon('chevron')}</summary>
        <button type="button" id="fck-export">${fckIcon('download')}Сохранить копию</button>
        <label>Если запись уже есть в приложении<select id="fck-import-mode"><option value="merge">Оставить мою версию</option><option value="overwrite">Взять версию из копии</option><option value="replace">Заменить все данные FckCensor</option></select></label>
        <button type="button" id="fck-import">${fckIcon('refresh')}Восстановить из копии</button>
      </details>
      <details class="fck-section fck-setting-details"><summary>${fckIcon('settings')}<span>Управление данными</span>${fckIcon('chevron')}</summary><button type="button" id="fck-clear">${fckIcon('trash')}Очистить данные FckCensor…</button></details>`;
    const finder = body.querySelector('#fck-find');
    const segments = body.querySelector('.fck-segments');
    const showFinder = type => {
      for (const b of segments.children) {
        const active=b.dataset.type===type;
        b.setAttribute('aria-pressed',String(active));
        b.classList.toggle('active',active);
      }
      finder.replaceChildren();
      fckPicker(finder,type,item => this.edit(type,String(item.id)));
    };
    for (const [type,label] of Object.entries({track:'Треки',album:'Альбомы',artist:'Артисты'})) {
      const b = fckButton(label,() => showFinder(type),'segment');
      b.dataset.type = type;
      segments.append(b);
    }
    showFinder('track');
    const toggle=body.querySelector('#fck-audio-only');toggle.checked=FckLocal.settings.audioOnly;toggle.onchange=()=>this.run(toggle,()=>FckLocal.mutate(s=>{s.settings.audioOnly=toggle.checked;}));
    for (const type of ['track','album','artist']) {
      const b=fckButton(this.labels[type],()=>this.run(b,async()=>this.edit(type,await FckLocal.create(type))));
      b.insertAdjacentHTML('afterbegin',fckIcon(fckEntityIcon[type]));
      b.insertAdjacentHTML('beforeend',fckIcon('chevron'));
      body.querySelector('#fck-create').append(b);
    }
    const records=body.querySelector('#fck-records');
    if (!Object.keys(FckLocal.records).length) records.innerHTML='<p>Сохранённые изменения появятся здесь.</p>';
    for(const [key,r] of Object.entries(FckLocal.records)){
      const [type,id]=key.split(':');
      const b=fckButton(r.patch?.title||r.patch?.name||FckCatalog.metadata[id]?.title||this.labels[type],()=>this.edit(type,id),'fck-record');
      b.insertAdjacentHTML('afterbegin',fckIcon(fckEntityIcon[type]));
      const status=document.createElement('small');
      status.textContent=r.state==='exception'?'Автозамена выключена':FckLocal.custom(id)?'Локальная запись':this.labels[type];
      b.append(status);records.append(b);
    }
    body.querySelector('#fck-export').onclick=e=>this.run(e.target,()=>FckFiles.export());
    body.querySelector('#fck-import').onclick=e=>{const mode=body.querySelector('#fck-import-mode').value;this.run(e.target,async()=>{if(mode==='replace'){this.confirm('Заменить все данные FckCensor из ZIP?',async()=>{await FckFiles.import(mode);this.home();});}else{await FckFiles.import(mode);this.home();}});};
    body.querySelector('#fck-clear').onclick=()=>this.confirm('Удалить ваши подмены, исключения и историю сообщений FckCensor?',async()=>{await FckLocal.clear();for(const key of [FckCatalog.cacheKey,FckCatalog.metadataKey,'ym_fck_album_metadata_v2'])await FckLocal.cache(key,null);if(typeof FckNative!=='undefined')FckNative.clearAssets();localStorage.removeItem(FckCatalog.cacheKey);localStorage.removeItem(FckCatalog.metadataKey);localStorage.removeItem('ym_fck_album_metadata_v2');FckCatalog.metadata={};FckCatalog.fetchedAt=0;this.home();});
  },
  confirm(text,action){const el=document.createElement('div');el.className='fck-confirm';el.innerHTML=`<p>${escapeHtml(text)}</p><button data-no>Отмена</button><button data-yes>Подтвердить</button>`;this.panel.prepend(el);el.querySelector('[data-no]').onclick=()=>el.remove();el.querySelector('[data-yes]').onclick=e=>this.run(e.target,async()=>{await action();el.remove();});},
  async run(button,fn){if(button.disabled)return;button.disabled=true;try{await fn();}catch(e){showToast(e.message||'Ошибка FckCensor');}finally{button.disabled=false;}},
  async edit(type,id,original){
    try{await FckCatalog.ready();FckLocal.key(type,id);}catch(e){showToast(e.message);return;}
    this.editing={type,id};this.dirty=false;const record=FckLocal.entry(type,id),automatic=FckCatalog[type+'s']?.[id]||{};
    let base=original || (type==='track'?FckCatalog.metadata[id]:null) || {};
    const body=this.frame(`${this.labels[type]} · ${id}`);body.innerHTML='<p>Загрузка исходных данных…</p>';
    if(!FckLocal.custom(id)&&!original){try{if(type==='track'){await FckCatalog.hydrate([id],state.token);base=FckCatalog.metadata[id]||{};}else{base=await YandexClient[type==='album'?'getAlbum':'getArtist'](id,state.token);}}catch(_){} }
    if(this.editing?.id!==id||this.editing?.type!==type)return;
    base=FckCatalog.originals[type]?.[id]||base;
    const patch=structuredClone(record?.state==='own'?record.patch:automatic), draft={...base,...patch};let audio=record?.audio;let audioChanged=false;
    body.innerHTML='<div id="fck-entity-actions"></div><form id="fck-editor"><div id="fck-fields"></div><details><summary>Дополнительные поля и структура</summary><pre id="fck-original"></pre><div id="fck-extras"></div><button type="button" id="fck-add-extra">Добавить поле</button></details><p id="fck-audio-status"></p><div id="fck-audio-actions"></div><div class="fck-actions"><button type="submit">Сохранить</button><button type="button" id="fck-exception">Отключить автоматическую подмену</button><button type="button" id="fck-reset">Вернуть автоматические данные</button></div></form><button id="fck-report">Сообщить о цензуре</button>';
    if(FckLocal.custom(id)){
      const actions=body.querySelector('#fck-entity-actions');
      const link=document.createElement('button');link.textContent='Скопировать локальную ссылку';link.onclick=()=>this.run(link,async()=>{await navigator.clipboard.writeText('fckcensor://'+type+'/'+id);showToast('Ссылка скопирована');});actions.append(link);
      const open=document.createElement('button');open.textContent=type==='track'?'Слушать':'Открыть';open.onclick=()=>this.run(open,async()=>{if(type==='track'){if(!FckCatalog.audioFor(id))throw Error('Сначала выберите и сохраните аудиофайл');const t=FckCatalog.present({id});state.queue=[t];state.queueIndex=0;state.queueMode='local';playQueueTrack(t);}else if(type==='album')await openAlbum(id);else await openArtist(id);this.dirty=false;this.editing=null;this.panel.hidden=true;});actions.append(open);
      if(type==='track'){const like=document.createElement('button');like.textContent='Сохранить в коллекцию';like.onclick=()=>this.run(like,async()=>{await YandexClient.like(id,'like',state.token);const t=FckCatalog.present({id});if(!state.tracks.some(x=>String(x.id)===String(id)))state.tracks.unshift(t);renderTracks();showToast('Трек сохранён в локальную коллекцию');});actions.append(like);}
    }
    const fields=body.querySelector('#fck-fields'),inputs=new Map();
    const field=(key,label,kind='string')=>{const wrap=document.createElement('label');wrap.textContent=label;const input=document.createElement(kind==='json'?'textarea':'input');if(kind!=='json')input.type=kind==='boolean'?'checkbox':kind==='number'?'number':'text';if(kind==='boolean')input.checked=Boolean(draft[key]);else input.value=kind==='json'?JSON.stringify(draft[key]||[],null,2):draft[key]??'';input.dataset.kind=kind;wrap.append(input);fields.append(wrap);inputs.set(key,input);};
    const advanced=body.querySelector('details');
    advanced.querySelector('summary').textContent='Дополнительные настройки';
    const readLists=new Map();
    const mark=()=>{this.dirty=true;};
    const nameKey=type==='artist'?'name':'title';
    this.panel.querySelector('header h2').textContent=`Редактировать ${{track:'трек',album:'альбом',artist:'артиста'}[type]}`;
    field(nameKey,type==='artist'?'Имя':'Название');
    field('coverUri','Адрес изображения');
    const coverField=inputs.get('coverUri');
    coverField.value=FckCatalog.image(draft) || (type==='track'?FckCatalog.present({id}).coverUri:'') || '';
    advanced.append(coverField.parentElement);
    const coverBox=document.createElement('div');
    coverBox.className='fck-cover-editor';
    const preview=document.createElement('img');
    preview.alt='Обложка';
    const updatePreview=()=>{preview.src=FckCatalog.image(coverField.value)||PLACEHOLDER_COVER;};
    updatePreview();
    coverField.addEventListener('input',updatePreview);
    const image=fckButton('Выбрать обложку',()=>this.run(image,async()=>{
      const file=await FckFiles.pick('image');coverField.value=file.url;updatePreview();mark();
    }));
    image.insertAdjacentHTML('afterbegin',fckIcon('image'));
    coverBox.append(preview,image);fields.append(coverBox);
    if(type!=='artist'){
      const artists=Array.isArray(draft.artists)?[...draft.artists]:[];
      fckOrderedList(fields,'Исполнители','artist',artists,a=>({id:String(a.id),name:a.name||a.title}),mark);
      readLists.set('artists',()=>artists);
      field('version','Версия');field('year','Год','number');
      advanced.append(inputs.get('version').parentElement,inputs.get('year').parentElement);
    }
    if(type==='track'){
      field('durationMs','Длительность в миллисекундах','number');
      field('explicit','Ненормативная лексика','boolean');
      field('albums','Структура альбомов','json');
      advanced.append(inputs.get('durationMs').parentElement,inputs.get('albums').parentElement);
    }
    if(type==='album'){
      const volumes=structuredClone(draft.volumes || ((base.tracks||[]).length?[base.tracks.map(t=>({id:t.id,title:t.title}))]:[]));
      const volumeBox=document.createElement('div');fields.append(volumeBox);
      const renderVolumes=()=>{
        volumeBox.replaceChildren();
        volumes.forEach((tracks,index)=>{
          const disk=fckOrderedList(volumeBox,`Диск ${index+1}`,'track',tracks,t=>({id:String(t.id),title:t.title}),mark);
          disk.append(fckButton('Удалить диск',()=>this.confirm(`Удалить диск ${index+1} из альбома?`,()=>{volumes.splice(index,1);mark();renderVolumes();})));
        });
        volumeBox.append(fckButton('Добавить диск',()=>{volumes.push([]);mark();renderVolumes();}));
      };
      renderVolumes();
      readLists.set('volumes',()=>volumes);
      field('__fckCensor','Параметры альбома','json');
      inputs.get('__fckCensor').value=JSON.stringify(draft.__fckCensor||{},null,2);
      advanced.append(inputs.get('__fckCensor').parentElement);
      draft.replaceArtistsInAlbumVolumes=Boolean(draft.__fckCensor?.replaceArtistsInAlbumVolumes);
      field('replaceArtistsInAlbumVolumes','Применить исполнителей альбома ко всем его трекам','boolean');
    }
    if(type==='artist'){
      const saved=record?.insertions||FckCatalog.insertions[id]||{};
      const insertions={tracks:structuredClone(saved.tracks||[]),albums:structuredClone(saved.albums||[])};
      for(const [kind,title] of [['track','Треки в профиле'],['album','Альбомы в профиле']]){
        fckOrderedList(fields,title,kind,insertions[kind+'s'],item=>({releaseId:String(item.id),title:item.title,index:-1}),mark,true);
      }
      readLists.set('insertions',()=>insertions);
    }
    if(type==='track'){
      const audioBox=document.createElement('section');audioBox.className='fck-card settings-section';
      audioBox.innerHTML='<h3>Звук</h3>';
      audioBox.append(body.querySelector('#fck-audio-status'),body.querySelector('#fck-audio-actions'));
      fields.append(audioBox);
    }
    const submit=body.querySelector('[type=submit]');
    submit.classList.add('fck-primary');
    submit.insertAdjacentHTML('afterbegin',fckIcon('check'));
    const management=document.createElement('details');management.className='fck-card settings-section';
    management.innerHTML='<summary>Другие действия</summary>';
    management.append(body.querySelector('#fck-exception'),body.querySelector('#fck-reset'),body.querySelector('#fck-report'));
    body.querySelector('#fck-editor').append(management);
    const extras=[];const extra=(key='',value='')=>{const row=document.createElement('div');row.className='fck-extra';const name=document.createElement('input');name.placeholder='Имя поля';name.value=key;const kind=document.createElement('select');for(const [v,t]of [['string','Строка'],['number','Число'],['boolean','Логическое'],['json','JSON']])kind.add(new Option(t,v));kind.value=typeof value==='object'?'json':typeof value;const val=document.createElement('textarea');val.value=typeof value==='object'?JSON.stringify(value,null,2):String(value);const remove=document.createElement('button');remove.type='button';remove.textContent='Удалить поле';remove.onclick=()=>{row.remove();this.dirty=true;};row.append(name,kind,val,remove);body.querySelector('#fck-extras').append(row);extras.push({row,name,kind,val});};
    for(const [k,v]of Object.entries(patch))if(!inputs.has(k)&&!readLists.has(k)&&!['id','available','error','ogImage','cover'].includes(k))extra(k,v);
    body.querySelector('#fck-original').textContent=JSON.stringify(base,null,2);body.querySelector('#fck-add-extra').onclick=()=>{extra();this.dirty=true;};
    if(type==='track'){const status=body.querySelector('#fck-audio-status');const show=()=>status.textContent=audio===null?'Автоматическое аудио отключено':audio?.url?'Выбран локальный аудиофайл':FckCatalog.audioFor(id)?'Доступно автоматическое аудио':'Аудиоподмены нет';show();for(const [label,fn]of [['Выбрать аудиофайл',async()=>{const f=await FckFiles.pick('audio');audio={url:f.url,source:'local',codec:f.codec||'mp3'};}],['Отключить аудиоподмену',async()=>{audio=null;}],['Вернуть автоматическое аудио',async()=>{audio=undefined;}]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>this.run(b,async()=>{await fn();audioChanged=true;this.dirty=true;show();});body.querySelector('#fck-audio-actions').append(b);}}
    body.querySelector('form').oninput=e=>{if(!e.target.closest('.fck-picker'))this.dirty=true;};
    body.querySelector('form').onsubmit=e=>{e.preventDefault();this.run(e.submitter,async()=>{const data=Object.fromEntries([...readLists].map(([key,read])=>[key,read()]));for(const [k,input]of inputs){let v;if(input.dataset.kind==='json')v=JSON.parse(input.value);else if(input.dataset.kind==='boolean')v=input.checked;else if(input.dataset.kind==='number'){if(!input.value)continue;v=Number(input.value);if(!Number.isFinite(v)||v<0)throw Error('Некорректное число');}else v=input.value;if(input.dataset.kind==='json'&&!['__fckCensor','insertions'].includes(k)&&!Array.isArray(v))throw Error('Ожидается массив: '+k);data[k]=v;}
      for(const f of extras){if(!f.row.isConnected)continue;const k=f.name.value.trim();if(!k||['__proto__','constructor','prototype','id'].includes(k)||inputs.has(k)||readLists.has(k))throw Error('Некорректное имя поля');let v=f.val.value;if(f.kind.value==='json')v=JSON.parse(v);if(f.kind.value==='number'){v=Number(v);if(!Number.isFinite(v))throw Error('Некорректное число');}if(f.kind.value==='boolean'){if(!['true','false'].includes(v))throw Error('Введите true или false');v=v==='true';}data[k]=v;}
      if(type==='album'){data.__fckCensor={...data.__fckCensor,replaceArtistsInAlbumVolumes:data.replaceArtistsInAlbumVolumes};delete data.replaceArtistsInAlbumVolumes;}const insertions=data.insertions;delete data.insertions;await FckLocal.save(type,id,{state:'own',patch:data,...(audio!==undefined?{audio}:{}),...(insertions?{insertions}:{}),...(audioChanged&&audio&&!FckLocal.custom(id)?{needsReport:true}:{})});this.dirty=false;
      await refreshFckEntity(type,id);
      if(audioChanged)await refreshFckAudio(id);
      if(audioChanged&&audio&&!FckLocal.custom(id))FckReports.report(id,'track',true).then(()=>FckLocal.mutate(s=>{if(s.records['track:'+id])delete s.records['track:'+id].needsReport;})).catch(()=>showToast('Аудио сохранено. Сообщение FckCensor не отправлено; можно повторить.'));
      showToast('Подмена сохранена');this.home();});};
    body.querySelector('#fck-exception').onclick=e=>this.run(e.target,async()=>{await FckLocal.save(type,id,{state:'exception',patch:{},...(type==='track'?{audio:null}:{}),...(type==='artist'?{insertions:{}}:{})});await refreshFckEntity(type,id);if(type==='track')await refreshFckAudio(id);this.dirty=false;this.home();});
    body.querySelector('#fck-reset').onclick=e=>this.run(e.target,async()=>{await FckLocal.remove(type,id);await refreshFckEntity(type,id);if(type==='track')await refreshFckAudio(id);this.dirty=false;this.home();});
    body.querySelector('#fck-report').onclick=e=>this.run(e.target,async()=>{await FckReports.report(id,type,Boolean(record?.needsReport));showToast('Сообщение зарегистрировано в FckCensor');});
  }
};
FckUI.init();

let fckRefreshQueued=false;
window.addEventListener('fck-catalog-changed',()=>{
  if(fckRefreshQueued)return;fckRefreshQueued=true;
  queueMicrotask(()=>{fckRefreshQueued=false;
    for(const tracks of [state.tracks,state.queue,currentAlbumTracks,currentPlaylistTracks,currentArtistTracks,currentArtistAllTracks]){
      for(let i=0;i<(tracks||[]).length;i++)if(!tracks[i].offlineUrl)tracks[i]=FckCatalog.present(tracks[i]);
    }
    document.querySelectorAll('.track-item').forEach(row=>{if(!row._trackData||row._trackData.offlineUrl)return;const t=FckCatalog.present(row._trackData);row._trackData=t;const title=row.querySelector('.track-title'),artist=row.querySelector('.track-artist'),image=row.querySelector('img');if(title)title.innerHTML=`<span class="track-title-text">${escapeHtml(t.title)}</span>${renderTrackBadges(t)}`;if(artist){if(row.closest('#tracks-list'))renderArtistLinks(artist,t,t.artists);else artist.textContent=t.artists;}if(image&&image.getAttribute('src')!==(t.coverUri||PLACEHOLDER_COVER))image.src=t.coverUri||PLACEHOLDER_COVER;});
    const current=state.currentTrack;
    if(current&&!current.track?.offlineUrl){const t=FckCatalog.present(current.track||current);Object.assign(current,{title:t.title,artist:t.artists,artistId:t.artistId,cover:t.coverUri||PLACEHOLDER_COVER,track:t});dom.miniTitle.innerHTML=`<span class="track-title-text">${escapeHtml(current.title)}</span>${renderTrackBadges(current)}`;dom.fullTitle.innerHTML=`<span class="player-title-marquee"><span class="track-title-text">${escapeHtml(current.title)}</span>${renderTrackBadges(current)}</span>`;dom.miniArtist.textContent=current.artist;renderArtistLinks(dom.fullArtist,current,current.artist);dom.miniCover.src=current.cover;dom.fullCover.src=current.cover;syncDynamicBackground();updateMediaSession(current);requestAnimationFrame(updateFullTitleMarquee);savePlaybackState();}
    if(queuePanel&&!queuePanel.classList.contains('hidden'))renderQueuePanel();
  });
});
async function refreshFckAudio(id){
  ++playbackRequestId;
  for(const key of streamCache.keys())if(key.startsWith(String(id)+':')){streamCache.delete(key);streamCacheTimes.delete(key);}
  preloadedTrack=null;preloadPromise=null;
  if(crossfadeInterval)clearInterval(crossfadeInterval);if(crossfadeTimer)clearTimeout(crossfadeTimer);crossfadeInterval=null;crossfadeTimer=null;isCrossfading=false;preloadPlayer.pause();preloadPlayer.removeAttribute('src');
  if(String(state.currentTrack?.id)!==String(id))return;
  const current=state.currentTrack,position=activePlayer.currentTime||0,playing=state.isPlaying;
  const source=await YandexClient.getStreamUrl(id,state.token);
  if(String(state.currentTrack?.id)!==String(id))return;
  activePlayer.pause();activePlayer.src=source.streamUrl;
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{cleanup();reject(Error('Не удалось загрузить новое аудио'));},15000);const cleanup=()=>{clearTimeout(timer);activePlayer.removeEventListener('loadedmetadata',loaded);activePlayer.removeEventListener('error',error);};const loaded=()=>{cleanup();resolve();};const error=()=>{cleanup();reject(Error('Ошибка аудиофайла'));};activePlayer.addEventListener('loadedmetadata',loaded,{once:true});activePlayer.addEventListener('error',error,{once:true});activePlayer.load();});
  if(state.currentTrack!==current)return;
  activePlayer.currentTime=Math.min(position,Math.max(0,(activePlayer.duration||position)-0.1));applyResolvedAudioSource(id,source);state.isPlaying=playing;if(playing)await activePlayer.play();updatePlayButtons();
}

async function refreshFckEntity(type,id){
  if(type==='album'&&String(currentAlbumId)===String(id))await openAlbum(id,albumPageName.textContent,albumPageCover.src,true);
  if(type==='artist'&&String(currentArtistId)===String(id))await openArtist(id,true);
}
