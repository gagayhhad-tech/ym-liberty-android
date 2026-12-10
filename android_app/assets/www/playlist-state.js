'use strict';
const PlaylistState={
  entries:new Map(), pending:new Map(), epoch:0, listAt:0,
  key(uid,kind){return String(uid)+':'+String(kind);},
  changed(){window.dispatchEvent(new Event('playlists-changed'));},
  accept(uid,kind,data,epoch=this.epoch){
    const key=this.key(uid,kind),old=this.entries.get(key);
    if((old?.mutationEpoch||0)>epoch || (old?.revision!=null&&data.revision!=null&&Number(old.revision)>Number(data.revision)))return old;
    data={...data};if(!FckCatalog.image(data.coverUri)&&Number(data.trackCount ?? old?.trackCount)>0&&FckCatalog.image(old?.coverUri))data.coverUri=old.coverUri;
    const next={...old,...data,uid,kind};this.entries.set(key,next);return next;
  },
  install(client){
    const get=client.getPlaylist, list=client.getPlaylists, add=client.addTrackToPlaylist, create=client.createPrivatePlaylist;
    client.getPlaylist=async(kind,token,owner)=>{const uid=owner||await client.getUid(token),epoch=this.epoch;const data=await get.call(client,kind,token,uid);if(!FckCatalog.image(data.coverUri))data.coverUri=data.tracks?.find(t=>FckCatalog.image(t.coverUri))?.coverUri||data.coverUri;return this.accept(uid,kind,data,epoch);};
    client.getPlaylists=async token=>{const uid=await client.getUid(token),epoch=this.epoch,data=await list.call(client,token);this.listAt=Date.now();const playlists=(data.playlists||[]).map(p=>this.accept(p.uid||uid,p.kind,p,epoch)).filter(Boolean);for(const entry of this.entries.values())if(String(entry.uid)===String(uid)&&Date.now()-(entry.mutatedAt||0)<30000&&!playlists.some(p=>this.key(p.uid,p.kind)===this.key(entry.uid,entry.kind)))playlists.unshift(entry);return {...data,playlists};};
    client.createPrivatePlaylist=async(title,token)=>{const p=await create.call(client,title,token);if(p?.kind!=null&&!p.error){this.epoch++;const uid=p.uid||await client.getUid(token);this.accept(uid,p.kind,{...p,title:p.title||title,trackCount:p.trackCount||0,mutationEpoch:this.epoch,mutatedAt:Date.now()});this.changed();}return p;};
    client.addTrackToPlaylist=async(kind,id,albumId,token)=>{
      const uid=await client.getUid(token),key=this.key(uid,kind);if(this.pending.has(key))return this.pending.get(key);
      const task=(async()=>{const result=await add.call(client,kind,id,albumId,token);if(result.success){this.epoch++;if(result.playlist){const old=this.entries.get(key)||{},t=FckCatalog.present({id});const p={...result.playlist,mutationEpoch:this.epoch,mutatedAt:Date.now()};if(p.tracks?.some(x=>!x.title))p.tracks=old.tracks?[t,...old.tracks]:undefined;this.accept(uid,kind,p);}else{const old=this.entries.get(key)||{};const track=FckCatalog.present({id});this.accept(uid,kind,{...old,mutationEpoch:this.epoch,mutatedAt:Date.now(),trackCount:Number(old.trackCount||0)+1,coverUri:track.coverUri||old.coverUri,...(old.tracks?{tracks:[track,...old.tracks]}:{})});}this.changed();client.getPlaylist(kind,token,uid).then(()=>this.changed()).catch(()=>{});}return result;})();this.pending.set(key,task);try{return await task;}finally{this.pending.delete(key);}
    };
  }
};
PlaylistState.install(YandexClient);
