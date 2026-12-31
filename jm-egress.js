"use strict";
// R40 transport optimization. The server remains the source of truth.
// Cache only the public catalog on disk; avatar bytes stay in memory.
window.JMNet40=(()=>{
 const states=new WeakMap(),MAX_COUNT=128,MAX_AVATAR_CHARS=12000000,MAX_CATALOG_CHARS=12000000;
 const digest=v=>typeof v==="string"&&/^[a-f0-9]{32}$/.test(v);
 const list=v=>Array.isArray(v)&&v.every(x=>x&&typeof x==="object"&&!Array.isArray(x));
 const missing=e=>e?.code==="PGRST202"||e?.code==="42883";
 const problem=message=>({data:null,error:{message}});
 let dbPromise;
 function database(){
  if(dbPromise)return dbPromise;
  dbPromise=new Promise(resolve=>{
   let timer;const finish=(v)=>{clearTimeout(timer);resolve(v)};
   timer=setTimeout(()=>finish(null),700);
   try{
    if(!window.indexedDB)return finish(null);
    const req=window.indexedDB.open("jm-public-assets-v40",1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains("catalog"))req.result.createObjectStore("catalog")};
    req.onsuccess=()=>finish(req.result);
    req.onerror=req.onblocked=()=>finish(null);
   }catch(_){finish(null)}
  });
  return dbPromise;
 }
 async function readDisk(key){
  if(!key)return null;
  try{
   const db=await database();if(!db)return null;
   return await new Promise(resolve=>{
    let timer=setTimeout(()=>resolve(null),700);
    const req=db.transaction("catalog","readonly").objectStore("catalog").get(key);
    const done=v=>{clearTimeout(timer);resolve(v)};
    req.onsuccess=()=>done(req.result);req.onerror=()=>done(null);
   });
  }catch(_){return null}
 }
 async function writeDisk(key,entry){
  if(!key)return;
  try{
   if(JSON.stringify(entry.items).length>MAX_CATALOG_CHARS)return;
   const db=await database();if(!db)return;
   const tx=db.transaction("catalog","readwrite");
   tx.objectStore("catalog").put(entry,key);
  }catch(_){}
 }
 function state(client){
  let s=states.get(client);
  if(!s){
   s={catalog:null,tail:Promise.resolve(),diskRead:false,avatars:new Map(),avatarChars:0,
      noCatalogUntil:0,noPlayersUntil:0,
      key:typeof client.supabaseUrl==="string"?client.supabaseUrl.replace(/\/$/,""):""};
   states.set(client,s);
  }
  return s;
 }
 function putAvatar(s,tag,src){
  if(!digest(tag)||typeof src!=="string"||!src.startsWith("data:image/")||src.length>MAX_AVATAR_CHARS)return;
  if(s.avatars.has(tag)){s.avatarChars-=s.avatars.get(tag).length;s.avatars.delete(tag)}
  s.avatars.set(tag,src);s.avatarChars+=src.length;
  while(s.avatars.size>MAX_COUNT||s.avatarChars>MAX_AVATAR_CHARS){
   const first=s.avatars.keys().next().value;
   s.avatarChars-=s.avatars.get(first).length;s.avatars.delete(first);
  }
 }
 async function catalog(client,conditional=true){
  if(!client)return problem("Serverga ulanishni kuting");
  const s=state(client);
  const run=async()=>{
   if(!s.diskRead){
    s.diskRead=true;
    if(conditional){
     const entry=await readDisk(s.key);
     if(digest(entry?.etag)&&list(entry.items))s.catalog=entry;
    }
   }
   if(Date.now()<s.noCatalogUntil)return client.rpc("shisha_get_items");
   const sent=conditional?s.catalog:null;
   const r=await client.rpc("jm_catalog40",{p_etag:sent?.etag??null});
   if(r.error){
    if(missing(r.error)){s.noCatalogUntil=Date.now()+120000;return client.rpc("shisha_get_items")}
    return r;
   }
   const result=r.data;
   if(result?.same===true&&sent&&result.etag===sent.etag)return {...r,data:sent.items};
   if(digest(result?.etag)&&list(result.items)){
    s.catalog={etag:result.etag,items:result.items};
    void writeDisk(s.key,s.catalog);
    return {...r,data:result.items};
   }
   // A malformed new response is never used as an empty catalog.
   return problem("R40 katalog javobi noto‘g‘ri");
  };
  const work=s.tail.catch(()=>{}).then(run);
  s.tail=work.catch(()=>{});
  return work;
 }
 async function players(client,room=null){
  if(!client)return problem("Serverga ulanishni kuting");
  const s=state(client),table=room==null?null:Number(room);
  const legacy=()=>table==null?client.rpc("shisha_get_all_online"):client.rpc("shisha_get_table_players",{p_table_num:table});
  if(Date.now()<s.noPlayersUntil)return legacy();
  // Keep this snapshot until the reply, even if another request evicts entries.
  const known=new Map(s.avatars);
  const r=await client.rpc("jm_players40",{p_room:table,p_known:Array.from(known.keys())});
  if(r.error){
   if(missing(r.error)){s.noPlayersUntil=Date.now()+120000;return legacy()}
   return r;
  }
  if(!list(r.data))return problem("R40 o‘yinchilar javobi noto‘g‘ri");
  const rows=[];
  for(const raw of r.data){
   const {_jm_avatar40:tag,...row}=raw;
   if(tag!=null){
    if(!digest(tag))return problem("R40 rasm belgisi noto‘g‘ri");
    if(typeof row.avatar_url==="string")putAvatar(s,tag,row.avatar_url);
    else if(known.has(tag)){row.avatar_url=known.get(tag);putAvatar(s,tag,row.avatar_url)}
    else return legacy(); // Never render a missing image as a deleted avatar.
   }
   rows.push(row);
  }
  return {...r,data:rows};
 }
 return {catalog,players};
})();
