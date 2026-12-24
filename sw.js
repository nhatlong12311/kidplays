// The worker lives beside index.html, including on a project site /kidplays/.
importScripts('./offline-assets.js');
const {version,resources,tracks,audioHash}=OFFLINE;
const base=self.registration.scope;
const prefix='tinytalk:'+new URL(base).pathname+':';
const cacheName=prefix+version;
const url=path=>new URL(path,base).href;
const entries=[...resources,...tracks];
const totalBytes=entries.reduce((sum,[,len])=>sum+len,0);
const addresses=new Set(entries.map(([p])=>url(p)));
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',
  css:'text/css; charset=utf-8',txt:'text/plain; charset=utf-8',webmanifest:'application/manifest+json',
  svg:'image/svg+xml',webp:'image/webp',png:'image/png',woff2:'font/woff2',mp3:'audio/mpeg',bin:'application/octet-stream'};

async function notify(state,progress=0) {
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of clients)if(client.url.startsWith(base)){
    client.postMessage({type:'tinytalk-offline',state,version,progress});
  }
}

async function download(path,digest) {
  // A rollout may arrive at different CDN edges at different times. Check
  // the downloaded bytes before including them in a new, isolated cache.
  for(let attempt=0;attempt<3;attempt++){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),45000);
    try {
      const address=new URL(path,base);
      if(attempt)address.searchParams.set('rev',digest.slice(0,20));
      const response=await fetch(address,{cache:attempt?'reload':'default',signal:controller.signal});
      if(!response.ok || response.status===206) throw Error('Incomplete download: '+path);
      const bytes=await response.arrayBuffer();
      const check=await crypto.subtle.digest('SHA-256',bytes);
      const hash=Array.from(new Uint8Array(check),b=>b.toString(16).padStart(2,'0')).join('');
      if(hash!==digest)throw Error('Changed during download: '+path);
      return bytes;
    }catch(error){
      if(attempt===2 || self.navigator.onLine===false)throw error;
      await new Promise(resolve=>setTimeout(resolve,450*(attempt+1)));
    }finally{clearTimeout(timer);}
  }
}

async function saveAll() {
  const cache=await caches.open(cacheName);
  const saved=new Set((await cache.keys()).map(r=>r.url));
  const missing=p=>!saved.has(url(p));
  const todo=resources.filter(([p])=>missing(p));
  const needAudio=tracks.some(([p])=>missing(p));
  if(!todo.length&&!needAudio)return;
  let done=entries.reduce((n,[p,len])=>n+(missing(p)?0:len),0);
  let percent=-1;
  async function progress(){
    const next=Math.min(99,Math.floor(done*100/totalBytes));
    if(next!==percent){
      percent=next;
      await notify('saving',percent);
    }
  }
  await progress();
  async function put(path,data) {
    const headers={'Content-Type':types[path.split('.').pop()], 'Content-Length':String(data.byteLength)};
    if(path.endsWith('.mp3'))headers['Accept-Ranges']='bytes';
    await cache.put(url(path),new Response(data,{headers}));
    done+=data.byteLength;
    await progress();
  }
  // One transfer for the many small recordings. No network request is
  // needed for a sound on its first play, even in an unvisited scene.
  async function saveAudio() {
    if(!needAudio)return;
    const pack=await download('offline-audio.bin',audioHash);
    let offset=0;
    for(const [path,size] of tracks){
      if(missing(path))await put(path,pack.slice(offset,offset+size));
      offset+=size;
    }
  }
  async function saveResources(list) {
    while(list.length){
      const [path,,digest]=list.shift();
      await put(path,await download(path,digest));
    }
  }
  // Keep the larger language downloads sequential to limit peak memory on iPad.
  const regular=todo.filter(([p])=>!p.endsWith('.bin'));
  const packs=todo.filter(([p])=>p.endsWith('.bin'));
  const jobs=[saveAudio(),saveResources(packs),...Array.from({length:4},()=>saveResources(regular))];
  const failed=(await Promise.allSettled(jobs)).find(j=>j.status==='rejected');
  if(failed)throw failed.reason;
  const stored=new Set((await cache.keys()).map(r=>r.url));
  if(entries.some(([p])=>!stored.has(url(p))))throw Error('Offline copy incomplete');
}

let pending;
function prepare(){
  if(!pending) pending=saveAll().finally(()=>{pending=null;});
  return pending;
}

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    let created=false;
    try {
      created=!(await caches.has(cacheName));
      await prepare();
      await self.skipWaiting();
    }catch(error){
      // WebKit can lose entries when reusing a cache from a failed install.
      // Discard only the incomplete cache created here, never a working copy.
      if(created)await caches.delete(cacheName).catch(()=>{});
      await notify(self.registration.active?'update-failed':'error');
      throw error;
    }
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    await self.clients.claim();
    await notify('ready',100);
    const old=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==cacheName);
    await Promise.all(old.map(k=>caches.delete(k)));
  })());
});

self.addEventListener('message',event=>{
  if(event.data?.type!=='tinytalk-check')return;
  event.waitUntil(prepare().then(()=>notify('ready',100),()=>notify('error')));
});

// iPadOS may request an initial two-byte probe and then a single byte
// range for an MP3. The cache always retains the complete recording.
async function audioRange(response,range) {
  const match=/^bytes=(\d*)-(\d*)$/i.exec(range);
  if(!match || (!match[1]&&!match[2]))return response;
  const body=await response.arrayBuffer(), n=body.byteLength;
  const start=match[1]?Number(match[1]):Math.max(0,n-Number(match[2]));
  const end=match[1]&&match[2]?Math.min(n-1,Number(match[2])):n-1;
  if(start>end || start>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
  return new Response(body.slice(start,end+1),{status:206,headers:{
    'Content-Type':'audio/mpeg','Accept-Ranges':'bytes',
    'Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+n
  }});
}

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET' || !req.url.startsWith(base))return;
  const source=new URL(req.url);
  source.search='';source.hash='';
  const address=source.href===base?url('index.html'):source.href;
  if(!addresses.has(address))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const response=await cache.match(address);
    if(!response)return fetch(req);
    const range=req.headers.get('range');
    if(range && address.endsWith('.mp3'))return audioRange(response,range);
    return response;
  })());
});
