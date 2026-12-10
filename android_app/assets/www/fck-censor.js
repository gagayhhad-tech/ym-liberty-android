/* YM Liberty adapter for the public FckCensorData v2 format.
 * Source: https://github.com/Hazzz895/FckCensorData
 * Format reference: https://github.com/Hazzz895/FckCensor (MIT).
 * Independently implemented; no addon runtime or remote executable code is loaded.
 */
'use strict';
const FckCatalog = {
  url: 'https://raw.githubusercontent.com/Hazzz895/FckCensorData/main/list_v2.json',
  cacheKey: 'ym_fck_catalog_v2', metadataKey: 'ym_fck_metadata_v2',
  ttl: 6 * 60 * 60 * 1000,
  originals:{track:{},album:{},artist:{}}, tracks: {}, albums: {}, artists: {}, insertions: {}, audio: {}, metadata: {},
  trackAlbums: {}, albumPending: new Map(), albumRetryAt:new Map(), albumMetadata: {}, artistExtraCounts: {}, selected: new Map(), pending: new Map(), loaded: false, fetchedAt: 0, refreshPromise: null,
  id(value) { const raw=String(value ?? '');return raw.match(/^fckcensor:\/\/(?:track|album|artist)\/(\d+)$/)?.[1] || raw.split(':')[0]; },
  https(value) {
    const raw = String(value || '').trim();
    if (!raw || /^(?:javascript|data|file|blob):/i.test(raw)) return '';
    const url = raw.startsWith('//') ? 'https:' + raw : (/^https?:\/\//i.test(raw) ? raw.replace(/^http:/i, 'https:') : 'https://' + raw);
    try { return new URL(url).protocol === 'https:' ? url : ''; } catch (_) { return ''; }
  },
  image(entity) {
    const value = typeof entity === 'string' ? entity : entity?.coverUri || entity?.cover?.uri || entity?.ogImage;
    if (!value || /(?:^|\/)favicon\.png$|cover-placeholder\.svg$/.test(value)) return '';
    return this.https(value).replace(/%%/g, '400x400');
  },
  compatible(range) {
    const compare=(a,b)=>{ const x=a.split('.').map(Number),y=b.split('.').map(Number); for(let i=0;i<Math.max(x.length,y.length);i++) {const d=(x[i]||0)-(y[i]||0);if(d)return Math.sign(d);}return 0; };
    return (Array.isArray(range)?range:String(range || '>=0').split('&')).every(c=>{
      const m=c.trim().match(/^(>=|<=|!=|[><=^~])?\s*(\d+(?:\.\d+)*)$/); if(!m)return false;
      const op=m[1]||'>=',v=m[2],d=compare('2.1.2',v);let a=v.split('.').map(Number);
      if(op==='^'||op==='~'){let i=op==='~'?Math.min(1,a.length-1):Math.max(0,a.findIndex(n=>n>0));a[i]++;a=a.map((n,j)=>j>i?0:n);return d>=0&&compare('2.1.2',a.join('.'))<0;}
      return {'>':d>0,'>=':d>=0,'<':d<0,'<=':d<=0,'=':d===0,'!=':d!==0}[op];
    });
  },
  read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (_) { return fallback; } },
  write(key, value) { if(typeof FckLocal!=='undefined'&&[this.cacheKey,this.metadataKey,'ym_fck_album_metadata_v2'].includes(key)){FckLocal.cache(key,value).catch(()=>{});return;}try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} },
  normalize(data) {
    if (!Array.isArray(data?.sources) || !data.sources.length) throw new Error('Invalid FckCensor catalog');
    const result = { tracks: {}, albums: {}, artists: {}, insertions: {}, audio: {}, trackAlbums: {} };
    // Current supported schema: v2; do not silently accept future major formats.
    for (const source of data.sources) {
      if (!source || typeof source !== 'object') throw new Error('Invalid catalog source');
      if (!this.compatible(source.supportedVersions)) continue;
      for (const [name, target] of [['tracks','tracks'],['albums','albums'],['artists','artists'],['artistsInsertions','insertions']]) {
        for (const [id, value] of Object.entries(source[name] || {})) {
          if (value && typeof value === 'object' && !Array.isArray(value) && !Object.hasOwn(result[target], this.id(id))) result[target][this.id(id)] = value;
        }
      }
    }
    // Later storage layers have priority, matching the addon storage resolver.
    for (const source of [...data.sources].reverse()) {
      if (!this.compatible(source.supportedVersions)) continue;
      for (const storage of source.tracksStorages || []) {
        const store = (id, raw, duration) => {
          id = this.id(id);
          const value = (typeof raw === 'number' || !String(raw).includes('://')) && storage.urlTemplate
            ? storage.urlTemplate.replace('%%', String(raw)) : raw;
          const url = this.https(value);
          if (id && url && !result.audio[id]) result.audio[id] = { url, durationMs: Number(duration) || 0, source: 'FckCensorData', codec: 'mp3' };
        };
        for (const [id, item] of Object.entries(storage.tracks || {})) {
          const raw = typeof item === 'object' ? item.url : item;
          store(id, raw, item?.durationMs);
        }
        for (const item of storage.trackIds || []) {
          const id = typeof item === 'object' ? item.id : item;
          if (storage.urlTemplate) store(id, id, item?.durationMs);
        }
      }
    }
    for (const type of ['tracks','albums']) {
      for (const [id, entity] of Object.entries(result[type])) {
        if (entity.__fckCensor?.insertionIndex === null) continue;
        for (const artist of entity.artists || []) {
          if (artist.id == null) continue;
          const insertion = result.insertions[this.id(artist.id)] ||= {};
          const list = insertion[type] ||= [];
          if (!list.some(x => this.id(x.releaseId) === id)) list.push({releaseId:id,index:entity.__fckCensor?.insertionIndex});
        }
      }
    }
    for (const [albumId, album] of Object.entries(result.albums)) {
      for (const ref of (album.volumes || []).flat()) {
        const id=this.id(ref.id); if(!id)continue;
        (result.trackAlbums[id] ||= []).push({ ...album, id:albumId });
      }
    }
    return result;
  },
  audioFor(id) {if(!/^\d+$/.test(this.id(id)))return null; return typeof FckLocal==='undefined' ? this.audio[this.id(id)] : FckLocal.audio(this.id(id)); },
  patch(type,id,automatic) { if(!/^\d+$/.test(this.id(id)))return automatic||{};return typeof FckLocal==='undefined' ? automatic||{} : FckLocal.patch(type,this.id(id),automatic); },
  async ready() {
    if(typeof FckLocal!=='undefined')await FckLocal.ready();
    if (!this.loaded) {
      if(!this.initializing)this.initializing=(async()=>{
      this.metadata = (typeof FckLocal!=='undefined'?await FckLocal.cached(this.metadataKey):null) || this.read(this.metadataKey, {});
      this.albumMetadata = (typeof FckLocal!=='undefined'?await FckLocal.cached('ym_fck_album_metadata_v2'):null) || this.read('ym_fck_album_metadata_v2', {});
      const cached = (typeof FckLocal!=='undefined'?await FckLocal.cached(this.cacheKey):null) || this.read(this.cacheKey, null);
      if(typeof FckLocal!=='undefined'){this.write(this.metadataKey,this.metadata);this.write('ym_fck_album_metadata_v2',this.albumMetadata);if(cached)this.write(this.cacheKey,cached);}
      if (cached) {
        try { Object.assign(this, this.normalize(cached.data)); this.fetchedAt = cached.at || 0; } catch (_) {}
      }
      this.loaded=true;
      })();
      await this.initializing;this.initializing=null;
    }
    if (this.fetchedAt && Date.now() - this.fetchedAt < this.ttl) return;
    if (this.fetchedAt) { this.refresh().catch(() => {}); return; }
    await this.refresh().catch(() => {});
  },
  async refresh() {
    if (this.refreshPromise) return this.refreshPromise;
    if (this.retryAt && Date.now() < this.retryAt) return;
    this.retryAt = Date.now() + 60000;
    if (this.refreshPromise) return this.refreshPromise;
    this.refreshPromise = (async () => {
      const response = await fetch(this.url, {cache:'no-store', signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw new Error('FckCensor catalog unavailable');
      const data = await response.json();
      const normalized = this.normalize(data); // validate before replacing the last good cache
      Object.assign(this, normalized);
      this.fetchedAt = Date.now();
      this.write(this.cacheKey, {at:this.fetchedAt,data});
      if(typeof window!=='undefined')window.dispatchEvent(new Event('fck-catalog-changed'));
    })();
    try { await this.refreshPromise; }
    finally { this.refreshPromise = null; }
  },
  original(track){let node=track;const seen=new Set();for(let i=0;node&&i<12&&!seen.has(node);i++){seen.add(node);const next=node.originalTrack||node.track;if(!next||typeof next!=='object')break;node=next;}return node||{};},
  raw(track) {
    const base = this.original(track);
    const id = this.id(track?.id ?? base.id);
    const stored = this.metadata[id] || {};
    const patch = this.patch('track',id,this.tracks[id]);
    const result = {...stored, ...base, ...patch, id};
    if (!Array.isArray(result.artists)) result.artists = stored.artists || [];
    result.artists = result.artists.map(artist => ({...artist,...this.patch('artist',artist.id,this.artists[this.id(artist.id)]),id:this.id(artist.id)}));
    if (!result.albums?.length) {
      const own=typeof FckLocal==='undefined'?[]:Object.entries(FckLocal.records).filter(([key,r])=>key.startsWith('album:')&&r.state==='own'&&(r.patch?.volumes||[]).flat().some(t=>this.id(t.id)===id)).map(([key,r])=>({...r.patch,id:key.slice(6)}));
      if(own.length || this.trackAlbums[id]?.length)result.albums=[...own,...(this.trackAlbums[id]||[])];
    }
    result.albums = (result.albums || []).map(album => ({...this.albumMetadata[this.id(album.id)],...album,...this.patch('album',album.id,this.albums[this.id(album.id)]),id:this.id(album.id)}));
    result.archiveOnly = (typeof FckLocal!=='undefined' && FckLocal.custom(id)) || result.archiveOnly === true || (result.available === false && Boolean(this.audioFor(id)));
    delete result.__fckCensor;
    if (this.audioFor(id)?.durationMs) result.durationMs = this.audioFor(id).durationMs;
    return result;
  },
  present(track) {
    let raw = this.raw(track);const id=raw.id;
    if(track?.albumContextId){const album=this.patch('album',track.albumContextId,this.albums[this.id(track.albumContextId)]);if(album?.__fckCensor?.replaceArtistsInAlbumVolumes)raw={...raw,artists:album.artists||this.originals.album[track.albumContextId]?.artists||raw.artists};}

    const cover = this.image(raw) || raw.albums?.map(a=>this.image(a)).find(Boolean) || this.image(track);
    return {...track, id, title:raw.title || track?.title || '', version:raw.version || '',
      artists:raw.artists.map(a=>a.name).filter(Boolean).join(', ') || (typeof track?.artists === 'string' ? track.artists : ''),
      artistId:raw.artists[0]?.id || track?.artistId || null, albumId:raw.albums?.[0]?.id || track?.albumId || null,
      coverUri:cover, durationMs:raw.durationMs || 0,
      explicit:Boolean(raw.explicit || raw.contentWarning === 'explicit'),
      hasAudioReplacement:Boolean(this.audioFor(id)), isLiberty:Boolean(this.audioFor(id)),
      selectedAudioSource:this.selected.get(id) || null, audioSource:this.selected.get(id) || 'yandex',
      archiveOnly:raw.archiveOnly === true, originalTrack:this.original(track), track:raw};
  },
  remember(tracks, force = false) {
    for (const entry of tracks || []) {
      const raw = entry?.track || entry;
      if (raw?.id == null || !raw.title || !Array.isArray(raw.artists)) continue;
      // Cache only known restored catalog entries, not the account's complete library.
      const id = this.id(raw.id);
      if (force || this.tracks[id] || this.audio[id]) this.metadata[id] = Object.fromEntries(['id','title','version','artists','albums','coverUri','cover','ogImage','durationMs','explicit','contentWarning','available','archiveOnly'].filter(key=>raw[key] !== undefined).map(key=>[key,raw[key]]));
    }
    this.write(this.metadataKey, this.metadata);
  },
  async warmCatalog(token) {
    if (this.warming || Date.now() - (Number(localStorage.getItem('ym_fck_index_at')) || 0) < 86400000) return;
    this.warming = true;
    try {
      await this.hydrate([...Object.keys(this.tracks),...Object.keys(this.audio)], token);
      localStorage.setItem('ym_fck_index_at', String(Date.now()));
    } finally { this.warming = false; }
  },
  async hydrate(ids, token) {
    const unique = [...new Set(ids.map(id => this.id(id)))].filter(Boolean);
    const missing = unique.filter(id => !(typeof FckLocal!=='undefined'&&FckLocal.custom(id)) && !this.metadata[id]?.title && !this.pending.has(id));
    for (let offset=0; offset<missing.length; offset+=100) {
      const chunk = missing.slice(offset,offset+100);
      const promise = (async () => {
        try {
          const res = await yandexFetch('https://api.music.yandex.net/tracks', {method:'POST',headers:{...YandexClient.getHeaders(token),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({'track-ids':chunk.join(',')}).toString(),signal:AbortSignal.timeout(12000)});
          if (res.ok) this.remember((await res.json()).result || [], true);
        } finally { chunk.forEach(id=>this.pending.delete(id)); }
      })();
      chunk.forEach(id=>this.pending.set(id,promise));
      await promise.catch(()=>{});
    }
    await this.hydrateAlbumCovers(unique,token);
    await Promise.allSettled(unique.map(id=>this.pending.get(id)).filter(Boolean));
    return unique.map(id=>this.present({id})).filter(t=>t.title && t.artists);
  },
  effectiveInsertions(id){
    if(typeof FckLocal==='undefined')return this.insertions[this.id(id)]||{};
    if(FckLocal.settings.audioOnly)return {};
    const local=FckLocal.entry('artist',id);
    if(local?.state==='exception')return {};
    const result=structuredClone(local?.insertions || this.insertions[this.id(id)] || {});
    for(const [key,r]of Object.entries(FckLocal.records)){
      const [type,entityId]=key.split(':');if(r.state!=='own'||!['track','album'].includes(type)||r.patch?.__fckCensor?.insertionIndex===null)continue;
      if(!(r.patch?.artists||[]).some(a=>this.id(a.id)===this.id(id)))continue;
      const entries=result[type+'s'] ||= [];if(!entries.some(e=>this.id(e.releaseId)===entityId))entries.push({releaseId:entityId,index:r.patch?.__fckCensor?.insertionIndex});
    }return result;
  },
  async hydrateAlbumCovers(ids,token) {
    const albums=[...new Set(ids.flatMap(id=>(this.trackAlbums[id] || []).map(a=>a.id)))].filter(id=>!this.image(this.albums[id])&&!this.image(this.albumMetadata[id])).slice(0,8);
    for(const id of albums) {
      if(this.albumRetryAt.get(id)>Date.now())continue;
      if(!this.albumPending.has(id)) {
        this.albumRetryAt.set(id,Date.now()+60000);
        const job=(async()=>{try {
          const r=await yandexFetch('https://api.music.yandex.net/albums/'+encodeURIComponent(id),{headers:YandexClient.getHeaders(token),signal:AbortSignal.timeout(8000)});
          if(!r.ok)return;
          const a=(await r.json()).result;
          if(a?.id && this.image(a)){this.albumMetadata[id]={id:a.id,title:a.title,coverUri:this.image(a)};this.albums[id]={...this.albums[id],coverUri:this.image(a)};
            for(const refs of Object.values(this.trackAlbums))for(const ref of refs)if(String(ref.id)===String(id))ref.coverUri=this.image(a);
            this.write('ym_fck_album_metadata_v2',this.albumMetadata);
            if(typeof window!=='undefined')window.dispatchEvent(new Event('fck-catalog-changed'));
          }
        }catch(_){} })();
        this.albumPending.set(id,job);
      }
      try{await this.albumPending.get(id);}finally{this.albumPending.delete(id);}
    }
  },
  merge(base, added) { const seen=new Set(); return [...base,...added].filter(t=>t?.id != null && !seen.has(this.id(t.id)) && seen.add(this.id(t.id))); },
  insert(base, entries, added) {
    const result=[...base], byId=new Map(added.map(x=>[this.id(x.id),x]));
    for (const entry of entries || []) {
      const id=this.id(entry.releaseId), track=byId.get(id);
      if (!track || result.some(x=>this.id(x.id)===id)) continue;
      const index=entry.index == null || entry.index < 0 ? result.length : Math.min(entry.index,result.length);
      result.splice(index,0,track);
    }
    return result;
  },
  localKey(uid) { if (!uid) throw new Error('Account required'); return 'ym_fck_likes_v2:'+String(uid); },
  localLikes(uid) { return this.read(this.localKey(uid), []); },
  archiveOnly(id) { return this.raw({id}).archiveOnly === true; },
  async search(query, token) {
    // Hydrate partial metadata in a bounded batch; searches reuse persistent metadata.
    await this.hydrate(Object.keys(this.tracks),token);
    const q=query.trim().toLocaleLowerCase();
    const localIds=typeof FckLocal==='undefined'?{}:Object.fromEntries(Object.keys(FckLocal.records).filter(k=>k.startsWith('track:')).map(k=>[k.slice(6),true]));
    return Object.keys({...this.metadata,...this.tracks,...localIds}).map(id=>this.present({id})).filter(t=>t.title && `${t.title} ${t.artists}`.toLocaleLowerCase().includes(q)).slice(0,50);
  }
};

function installFckCatalog(client) {
  client.getLibertyList = async () => {
    await FckCatalog.ready();
    return Object.fromEntries([...new Set([...Object.keys(FckCatalog.audio),...(typeof FckLocal==='undefined'?[]:Object.keys(FckLocal.records).filter(k=>k.startsWith('track:')).map(k=>k.slice(6)))])].map(id=>[id,FckCatalog.audioFor(id)?.url]).filter(([,url])=>url));
  };
  for (const name of ['getLibrary','getVibe','getPlaylist','getFeed','getTasteRecommendations']) {
    const original=client[name];
    if (!original) continue;
    client[name]=async function(...args) {
      await FckCatalog.ready();
      const result=await original.apply(this,args);
      const tracks=Array.isArray(result) ? result : result?.tracks;
      FckCatalog.remember(tracks);
      if (Array.isArray(result)) return result.map(t=>FckCatalog.present(t));
      if (tracks) result.tracks=tracks.map(t=>FckCatalog.present(t));
      if (name==='getLibrary') {
        const uid=result.user?.uid || this.cachedUid;
        if (uid) result.tracks=FckCatalog.merge(result.tracks || [],FckCatalog.localLikes(uid).map(t=>FckCatalog.present(t)));
        result.totalLiked=result.tracks.length;
        FckCatalog.warmCatalog(args[0]).catch(()=>{});
      }
      return result;
    };
  }
  const search=client.search;
  client.search=async function(query,token) {
    await FckCatalog.ready();
    const archived=await FckCatalog.search(query,token);
    let result;
    try { result=await search.call(this,query,token); }
    catch (error) { if (!archived.length) throw error; result={tracks:[],artists:[],albums:[],playlists:[]}; }
    FckCatalog.remember(result.tracks);
    result.tracks=FckCatalog.merge((result.tracks || []).map(t=>FckCatalog.present(t)),archived);
    // Only known artist/album objects from matched tracks; never invent a profile.
    const q=query.toLocaleLowerCase();
    const artists=archived.flatMap(t=>t.track.artists || []).filter(a=>a.id && a.name?.toLocaleLowerCase().includes(q));
    result.artists=FckCatalog.merge(result.artists || [],artists.map(a=>({...a,coverUri:FckCatalog.https(a.cover?.uri).replace('%%','400x400')})));
    for(const type of ['artist','album']){
      const name=type+'s';
      result[name]=(result[name]||[]).map(e=>{const r={...e,...FckCatalog.patch(type,e.id,FckCatalog[name][FckCatalog.id(e.id)])};return {...r,coverUri:FckCatalog.image(r)};});
      if(typeof FckLocal!=='undefined'){
        const local=Object.entries(FckLocal.records).filter(([key,r])=>key.startsWith(type+':')&&r.state==='own'&&FckLocal.custom(key.split(':')[1])&&String(r.patch.name||r.patch.title||'').toLocaleLowerCase().includes(q)).map(([key,r])=>({...r.patch,id:key.split(':')[1],coverUri:FckCatalog.image(r.patch)}));
        result[name]=FckCatalog.merge(result[name],local);
      }
    }
    return result;
  };
  const getAlbum=client.getAlbum;
  client.getAlbum=async function(id,token) {
    await FckCatalog.ready();
    const patch=FckCatalog.patch('album',id,FckCatalog.albums[FckCatalog.id(id)]);
    let album;
    try { if(typeof FckLocal!=='undefined'&&FckLocal.custom(id))throw Error('local');album=await getAlbum.call(this,id,token); }
    catch (error) {
      if (!patch?.title) throw error;
      album={id:FckCatalog.id(id),title:patch.title,tracks:[],artists:patch.artists || []};
    }
    FckCatalog.originals.album[FckCatalog.id(id)]=structuredClone(album);
    FckCatalog.remember(album.tracks);
    const refs=(patch?.volumes || []).flat();
    const added=await FckCatalog.hydrate(refs.map(t=>t.id),token);
    const inherited=track=>{
      const raw=FckCatalog.raw(track),albums=raw.albums?.length?raw.albums:[{id,title:patch?.title||album.title,coverUri:FckCatalog.image(patch)||album.coverUri}];
      const t=FckCatalog.present({...track,albumContextId:FckCatalog.id(id),originalTrack:{...FckCatalog.original(track),albums}});
      return t;
    };
    const all=FckCatalog.merge(album.tracks || [],added).map(inherited);
    const ordered=Object.hasOwn(patch,'volumes') ? refs.map(ref=>all.find(t=>t.id===FckCatalog.id(ref.id))).filter(Boolean) : all;
    return {...album,...(patch || {}),id:FckCatalog.id(id),coverUri:FckCatalog.image(patch) || FckCatalog.image(album),trackCount:ordered.length,tracks:ordered};
  };
  for (const name of ['getArtist','getArtistTracks']) {
    const original=client[name];
    client[name]=async function(id,token,...rest) {
      await FckCatalog.ready();
      let result;
      try {if(typeof FckLocal!=='undefined'&&FckLocal.custom(id))throw Error('local');result=await original.call(this,id,token,...rest); } catch(error) {if(typeof FckLocal==='undefined'||!FckLocal.custom(id))throw error;result={id,tracks:[],albums:[]};}
      if(name==='getArtist')FckCatalog.originals.artist[FckCatalog.id(id)]=structuredClone(result);
      FckCatalog.remember(result.tracks);
      result.tracks=(result.tracks || []).map(t=>FckCatalog.present(t));
      if (name==='getArtistTracks' && Number(rest[0] || 0)!==0) {
        if (Number.isFinite(Number(result.pager?.total))) result.pager.total=Number(result.pager.total)+(FckCatalog.artistExtraCounts[id] || 0);
        return result;
      }
      const insertions=FckCatalog.effectiveInsertions(id);
      const added=await FckCatalog.hydrate((insertions.tracks || []).map(x=>x.releaseId),token);
      const beforeInsertion=result.tracks.length;
      result.tracks=FckCatalog.insert(result.tracks,insertions.tracks,added);
      if (name==='getArtistTracks') {
        FckCatalog.artistExtraCounts[id]=result.tracks.length-beforeInsertion;
        if (Number.isFinite(Number(result.pager?.total))) result.pager.total=Number(result.pager.total)+FckCatalog.artistExtraCounts[id];
      }
      if (name==='getArtist') {
        Object.assign(result,FckCatalog.patch('artist',id,FckCatalog.artists[FckCatalog.id(id)]));
        result.coverUri=FckCatalog.image(result);
        const albums=[];
        for (const entry of (insertions.albums || []).slice(0,20)) {
          try { albums.push(await client.getAlbum(entry.releaseId,token)); } catch (_) {}
        }
        result.albums=FckCatalog.insert(result.albums || [],insertions.albums,albums);
      }
      return result;
    };
  }
  const like=client.like;
  client.like=async function(id,action,token) {
    if (!FckCatalog.archiveOnly(id)) return like.call(this,id,action,token);
    const uid=await this.getUid(token), tracks=FckCatalog.localLikes(uid).filter(t=>FckCatalog.id(t.id)!==FckCatalog.id(id));
    if (action==='like') tracks.unshift(FckCatalog.present({id}));
    FckCatalog.write(FckCatalog.localKey(uid),tracks);
    return {success:true,local:true};
  };
  const add=client.addTrackToPlaylist;
  client.addTrackToPlaylist=async function(kind,id,...args) {
    if (FckCatalog.archiveOnly(id)) return {success:false,error:'Архивный трек можно сохранить в локальную коллекцию. Плейлисты Яндекса его не поддерживают.'};
    if(typeof FckLocal!=='undefined'&&FckLocal.custom(args[0]))args[0]=null;
    return add.call(this,kind,id,...args);
  };
  const download=client.getDownloadInfo;
  client.getDownloadInfo=async function(id,token,quality) {
    await FckCatalog.ready();
    const replacement=FckCatalog.audioFor(id);
    if(typeof FckLocal!=='undefined'&&FckLocal.custom(id)&&!replacement)throw Error('Аудиофайл локального трека отсутствует');
    if (replacement && (quality!=='lossless' || ['flac','flac-mp4'].includes(replacement.codec))) return {...replacement,trackId:FckCatalog.id(id),isLiberty:true};
    if (replacement && FckCatalog.archiveOnly(id)) throw new Error('Для этого аудиофайла FLAC недоступен');
    return download.call(this,id,token,quality);
  };
  const stream=client.getStreamUrl;
  client.getStreamUrl=async function(id,...args) {
    await FckCatalog.ready();
    const replacement=FckCatalog.audioFor(id);
    if(typeof FckLocal!=='undefined'&&FckLocal.custom(id)&&(!replacement||Number(args[1])===1000&&!['flac','flac-mp4'].includes(replacement.codec)))throw Error('Для локального трека нет аудио в выбранном формате');
    const result=replacement && (Number(args[1])!==1000 || replacement.codec==='flac') ? {...replacement,streamUrl:replacement.url,isLiberty:true} : await stream.call(this,id,...args);
    const source=result.isLiberty ? (replacement?.source || 'FckCensorData') : 'yandex';
    FckCatalog.selected.set(FckCatalog.id(id),source);
    return {...result,audioSource:source,codec:result.codec || (result.isLiberty ? 'mp3' : '')};
  };
}
