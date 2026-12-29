// 열 때마다 최신 파일을 먼저 받아 온다. 인터넷이 없거나 4초 넘게 걸리면 저장해 둔 파일로 연다
const C='jtalk-1';
const CORE=['./','index.html','data.js','manifest.webmanifest','icon-180.png','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jtalk-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.host);if(u.origin!==location.origin&&!font)return;
  if(u.pathname.endsWith('/version.json'))return;
  e.respondWith((async()=>{
    const c=await caches.open(C),key=font?e.request:u.origin+u.pathname,old=await c.match(key);
    if(old&&(font||u.pathname.endsWith('.mp3')))return old; // 글꼴과 음성은 바뀌지 않으므로 저장해 둔 것을 쓴다
    const net=fetch(font?e.request:new Request(u.href,{cache:'no-cache'})).then(async r=>{if(r.ok||r.type==='opaque')await c.put(key,r.clone());return r});
    if(!old)return net;
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(r=>setTimeout(()=>r(old),4000))]);
  })());
});
