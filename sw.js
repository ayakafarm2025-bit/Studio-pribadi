// Studio Konten: menyimpan berkas terenkripsi dan membukanya di perangkat ini saja. Isi yang sudah terbuka tidak pernah disimpan.
const V='5e228967e4ef',KULIT='kulit-'+V,DATA='data',DASAR=['index.html','peta.bin','manifest.webmanifest','f/g.woff2','ikon-192.png'];
const jenis={html:'text/html;charset=utf-8',webp:'image/webp',mp4:'video/mp4'},akar=new URL('./',self.location).href;
const db=()=>new Promise((y,t)=>{const r=indexedDB.open('studio-konten',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>y(r.result);r.onerror=()=>t(r.error)});
const baca=async()=>{const d=await db();return new Promise((y,t)=>{const r=d.transaction('k').objectStore('k').get('kunci');r.onsuccess=()=>{d.close();y(r.result)};r.onerror=()=>{d.close();t(r.error)}})};
const buka=async(k,p,b)=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode(p)},k,b.slice(12));
let peta=null;
const ambilPeta=async k=>{if(!peta){const c=await caches.open(KULIT),r=await c.match(akar+'peta.bin')||await fetch(akar+'peta.bin');peta=JSON.parse(new TextDecoder().decode(await buka(k,'peta',await r.arrayBuffer())))}return peta};
async function berkas(p){const k=await baca();if(!k)return new Response('',{status:403});const m=await ambilPeta(k);if(!m[p])return new Response('',{status:404});
const u=akar+'d/'+m[p][0]+'.bin',c=await caches.open(DATA);let r=await c.match(u);if(!r){r=await fetch(u);if(!r.ok)return new Response('',{status:502});await c.put(u,r.clone()).catch(()=>{})}
return new Response(await buka(k,p,await r.arrayBuffer()),{headers:{'Content-Type':jenis[p.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'}})}
const kulit=async n=>await(await caches.open(KULIT)).match(akar+n)||fetch(akar+n);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(KULIT);await Promise.all(DASAR.map(async f=>{const r=await fetch(akar+f,{cache:'no-cache'});if(!r.ok)throw Error(f);await c.put(akar+f,r)}));
const k=await baca().catch(()=>null);if(k)try{const m=JSON.parse(new TextDecoder().decode(await buka(k,'peta',await(await c.match(akar+'peta.bin')).arrayBuffer()))),d=await caches.open(DATA),u=akar+'d/'+m['app.html'][0]+'.bin';if(!await d.match(u)){const r=await fetch(u);if(r.ok)await d.put(u,r)}}catch{}
if(!self.registration.active||!k)await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{let lama=false;for(const n of await caches.keys())if(n.startsWith('kulit-')&&n!==KULIT){lama=true;await caches.delete(n)}
const k=await baca().catch(()=>null);if(k)try{const m=await ambilPeta(k),pakai=new Set(Object.values(m).map(x=>akar+'d/'+x[0]+'.bin')),d=await caches.open(DATA);for(const r of await d.keys())if(!pakai.has(r.url))await d.delete(r)}catch{}
await self.clients.claim();if(lama&&!k)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{})})()));
self.addEventListener('message',e=>{if(e.data==='ganti')self.skipWaiting();
if(e.data==='kunci'){peta=null}
if(e.data==='simpan'){const t=e.ports[0];e.waitUntil((async()=>{try{const m=await ambilPeta(await baca()),c=await caches.open(DATA),L=Object.values(m),tot=L.reduce((a,x)=>a+x[1],0);let done=0,i=0;
await Promise.all([1,2,3,4,5,6].map(async()=>{while(i<L.length){const x=L[i++],u=akar+'d/'+x[0]+'.bin';if(!await c.match(u)){const r=await fetch(u);if(!r.ok)throw 0;await c.put(u,r)}done+=x[1];t.postMessage({p:done/tot})}}));t.postMessage({ok:1})}catch{t.postMessage({gagal:1})}})())}
if(e.data==='cek'){const t=e.ports[0];e.waitUntil((async()=>{try{const m=await ambilPeta(await baca()),c=await caches.open(DATA),ada=new Set((await c.keys()).map(r=>r.url));t.postMessage({ok:Object.values(m).every(x=>ada.has(akar+'d/'+x[0]+'.bin'))})}catch{t.postMessage({ok:false})}})())}});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||!u.href.startsWith(akar))return;const p=u.href.slice(akar.length).split(/[?#]/)[0];
if(q.mode==='navigate'){if(p&&p!=='index.html')return;e.respondWith((async()=>{try{const r=await berkas('app.html');if(r.ok)return r}catch{}return kulit('index.html')})());return}
if(/^(img|vid|warna)\//.test(p))e.respondWith(berkas(p).catch(()=>new Response('',{status:503})));
else if(DASAR.includes(p))e.respondWith(kulit(p))});
