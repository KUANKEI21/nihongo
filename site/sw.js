// 離線：程式和資料「先用快取、背景更新」；音檔聽過就留著
const V='n-21',A='audio-2';
const CORE=['./','index.html','css/style.css','css/road.css','css/vn.css','manifest.webmanifest','torii.svg','data/index.json','data/vocab.json','data/kanji.json','data/phon.json','data/hooks.json','data/series.json','data/vn.json',...['main','util','core','kana','conj','cards','quiz','audio','home','course','practice','exam','library','write','speech','memory','kanastory','art','road','books','map','series','vn','vn-art','vn-ch1','vn-ch2','vn-ch3','shorts','short','ep-ramen'].map(f=>`js/${f}.js`)];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^(n|audio)-/.test(x)&&x!==V&&x!==A).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.hostname==='api.github.com')return;
  if(u.pathname.includes('/audio/')){if(r.headers.has('range'))return e.respondWith(caches.open(A).then(async c=>{let m=await c.match(u.href);if(!m){m=await fetch(u.href);if(!m.ok)return m;await c.put(u.href,m.clone())}const b=await m.arrayBuffer(),x=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')),s=+x[1],n=x[2]?Math.min(+x[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(s,n+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':n-s+1,'Content-Range':`bytes ${s}-${n}/${b.byteLength}`,'Accept-Ranges':'bytes'}})}));
    return e.respondWith(caches.open(A).then(async c=>await c.match(u.href)||fetch(r).then(x=>{if(x.ok&&x.status===200)c.put(u.href,x.clone());return x})))}
  const code=u.origin===location.origin&&(r.mode==='navigate'||/\.(js|css|html)$/.test(u.pathname));
  // 程式：優先拿最新，斷線才用快取，避免新舊檔案混用
  if(code)return e.respondWith(fetch(new Request(r.url,{cache:'no-cache'})).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))));
  if(u.origin===location.origin||/gstatic|googleapis/.test(u.hostname))e.respondWith(caches.open(V).then(async c=>{const m=await c.match(r);const n=fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x});if(m){n.catch(()=>{});return m}return n}))});
