// 狀態、儲存、同步、課程引擎
import{$,fmt,pd,addD,diffD,wd,toM,load,toast,dlabel}from'./util.js';
import{KANA}from'./kana.js';import{DAYS}from'./kanastory.js';import{SHORTS,keysOf}from'./shorts.js';
export let IX=null;export const L={};           // index.json 與課程表
export async function loadIndex(){const[ix,se,vn]=await Promise.all([load('index'),load('series').catch(()=>null),load('vn').catch(()=>null)]);IX=ix;IX.series=se;IX.vn=vn;IX.lessons.forEach(l=>L[l.id]=l);buildUnits();return IX}

/* ---------- 狀態 ---------- */
const LK='nihongo-1';
const nthSun=(y,m)=>{const d=new Date(y,m,1);d.setDate(1+(7-d.getDay())%7);return fmt(d)};
export const jlptDate=(y,m)=>nthSun(y,m-1);      // 7 月、12 月第一個星期日
export const today=()=>fmt(new Date());
const startDay=()=>{const n=new Date();return n.getHours()<4?addD(today(),-1):today()};
const defSet=()=>({start:startDay(),wake:'09:00',sleep:'01:00',busy:[],busyDays:[1,2,3,4,5],focus:60,shift:0,study:[1,2,3,4,5],cap:30,furi:1,rate:1,exN3:'2027-07-04',exN2:'2027-12-05',exam:0,pace:'easy'});
const FAR='9000-01-01';   // 沒報名考試：沒有考期，不倒數、不追趕。舊有的考期設定仍留在 set 裡，不刪
export const X3=()=>S.set.exam?S.set.exN3:FAR,X2=()=>S.set.exam?S.set.exN2:FAR;export const PACES=['easy','busy','full','min'];
export const fresh=()=>({v:1,set:defSet(),cards:{},units:{},les:{},chk:{},extra:{},act:{},mode:{},off:{},tests:{},qs:{},papers:[],reads:{},memo:{},essays:{},custom:[],del:[],vn:cleanVn({}),ws:cleanWs({}),upd:0});
export let S;
let bad=false,onSaved=[];
// 外來資料（設定連結、備份、雲端）一律驗證格式
const isT=x=>/^\d{2}:\d{2}$/.test(x),isD=x=>/^\d{4}-\d{2}-\d{2}$/.test(x),days=a=>Array.isArray(a)?[...new Set(a.map(Number).filter(n=>n>=0&&n<=6))]:null;
export function cleanSet(x){const d=defSet(),o={...d};x=x&&typeof x==='object'?x:{};for(const k of['start','exN3','exN2'])if(isD(x[k]))o[k]=x[k];for(const k of['wake','sleep'])if(isT(x[k]))o[k]=x[k];for(const k of['focus','shift','cap','furi','rate','exam'])if(Number.isFinite(+x[k]))o[k]=+x[k];if(PACES.includes(x.pace))o.pace=x.pace;o.at=Number.isFinite(+x.at)?+x.at:0;if(Array.isArray(x.busy))o.busy=x.busy.filter(isT).slice(0,12);for(const k of['busyDays','study'])o[k]=days(x[k])||d[k];if(!o.study.length)o.study=[1];return o}
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{},str=(x,n=200)=>typeof x==='string'?x.slice(0,n):'',N=x=>Number.isFinite(+x)?+x:0;
const mapO=(o,kr,f)=>{const r={};for(const[k,v]of Object.entries(obj(o)))if(kr.test(k)){const x=f(v);if(x!==undefined)r[k]=x}return r};
const DK=/^\d{4}-\d{2}-\d{2}$/,LK2=/^n[2-5]-\d{2}$/,dt=v=>isD(v)?v:undefined,nv=v=>Number.isFinite(+v)?+v:undefined;
/* 遊戲進度 */
export const vnName=x=>str(x,12).replace(/[<>"'&]/g,'').trim();
const FK=/^\w{1,12}$/,snapV=x=>{x=obj(x);if(!/^c\d$/.test(x.c)||!FK.test(x.n))return null;const ls=(a,n)=>(Array.isArray(a)?a:[]).filter(v=>FK.test(v)).slice(0,n);return{c:x.c,n:x.n,i:Math.max(0,N(x.i)|0),f:mapO(x.f,FK,v=>typeof v==='number'?v:FK.test(v)?v:v===''?'':undefined),a:mapO(x.a,FK,nv),k:ls(x.k,99),u:ls(x.u,99),q:N(x.q),bg:FK.test(x.bg)?x.bg:'desk',ch:Array.isArray(x.ch)&&FK.test(x.ch[0])?[x.ch[0],FK.test(x.ch[1])?x.ch[1]:'n']:null,at:N(x.at),d:isD(x.d)?x.d:today()}};
export function cleanVn(x){x=obj(x);const o=obj(x.opt),pk=(k,a,d)=>a.includes(o[k])?o[k]:d,sl=Array.isArray(x.slots)?x.slots:[];return{at:N(x.at),name:vnName(x.name),cur:x.cur?snapV(x.cur):null,slots:[0,1,2].map(i=>sl[i]?snapV(sl[i]):null),w:mapO(x.w,/^[^<>"'&]{1,80}$/,dt),done:mapO(x.done,/^c\d$/,dt),r:mapO(x.r,FK,v=>v?1:undefined),fin:mapO(x.fin,/^c\d$/,v=>snapV(v)||undefined),opt:{ro:pk('ro',['0','1','2'],'1'),au:pk('au',['0','1'],'1'),sp:pk('sp',['0','1'],'1')}}}
/* 〈三秒〉：cur／slots＝存檔　tp＝錄過的聲（id→日期）　lt＝上次聽時亮了幾個字　mel＝你彈的四粒音　un＝未答的問題，跟存檔走 */
const WK=/^w\d{1,2}$/,TP=/^w\d{1,2}[rt]_\w{1,20}$/,snapW=x=>{x=obj(x);if(!WK.test(x.c)||!FK.test(x.n))return null;const fk=(v,d)=>FK.test(v)?v:d;return{c:x.c,n:x.n,i:Math.max(0,N(x.i)|0),f:mapO(x.f,FK,v=>typeof v==='number'?nv(v):FK.test(v)?v:undefined),k:(Array.isArray(x.k)?x.k:[]).filter(v=>FK.test(v)).slice(0,300),un:cleanUn(x.un),bg:fk(x.bg,'black'),cg:fk(x.cg,''),m:fk(x.m,'off'),ch:Array.isArray(x.ch)&&FK.test(x.ch[0])?[x.ch[0],fk(x.ch[1],'n')]:null,at:N(x.at),d:isD(x.d)?x.d:today()}};
const cleanUn=x=>mapO(x,FK,v=>str(v,60).replace(/[<>]/g,'')||undefined);
export function cleanWs(x){x=obj(x);const o=obj(x.opt),pk=(k,a,d)=>a.includes(o[k])?o[k]:d,sl=Array.isArray(x.slots)?x.slots:[],ml=Array.isArray(x.mel)&&x.mel.length===4&&x.mel.every(v=>Number.isInteger(v)&&v>=0&&v<8);return{at:N(x.at),cur:x.cur?snapW(x.cur):null,slots:[0,1,2].map(i=>sl[i]?snapW(sl[i]):null),done:mapO(x.done,WK,dt),fin:mapO(x.fin,WK,v=>snapW(v)||undefined),mel:ml?x.mel.slice():null,tp:mapO(x.tp,TP,dt),lt:mapO(x.lt,TP,nv),un:cleanUn(x.un),opt:{ro:pk('ro',['0','1','2'],'1'),au:pk('au',['0','1'],'1'),sp:pk('sp',['0','1'],'1'),mu:pk('mu',['0','1'],'1'),tm:pk('tm',['0','1'],'1')}}}
/* 兩個故事，同一份進度：winter＝〈三秒〉　town＝帆待町。只記在這部裝置 */
const WLK='nihongo-world';export const world=()=>{try{return localStorage.getItem(WLK)==='town'?'town':'winter'}catch(e){return'winter'}};
export const setWorld=w=>{w=w==='town'?'town':'winter';try{localStorage.setItem(WLK,w)}catch(e){}document.documentElement.dataset.world=w;memo={};return w};
let wsEps=[];export const setWsEps=a=>{wsEps=a};
// 今天那一集：今天玩完的就是它；否則是下一集；全部玩完回傳 null
const wsFor=ds=>{const e=wsEps.find(x=>S.ws.done[x.id]===ds);return e||(ds>=learnDay()?wsEps.find(x=>!S.ws.done[x.id]):null)||null};
S=fresh();
export const norm=r=>{r=obj(r);const s=fresh();s.set=cleanSet(r.set);s.upd=N(r.upd);if(r.resetAt)s.resetAt=N(r.resetAt);
  s.cards=mapO(r.cards,/^[^<>"'&]{1,80}$/,c=>c&&isD(c.d)?{s:N(c.s),n:N(c.n),...(c.l?{l:N(c.l)}:{}),...(/^(?:[0-9a-z]{2}[0-3])+$/.test(c.h)?{h:c.h.slice(-180)}:{}),d:c.d,f:isD(c.f)?c.f:c.d}:undefined);
  s.qs=mapO(r.qs,/^[^<>"'&]{1,80}$/,x=>x&&typeof x==='object'?{n:N(x.n),ok:N(x.ok),w:N(x.w),c:N(x.c),d:isD(x.d)?x.d:''}:undefined);
  s.memo=mapO(r.memo,/^[^<>"'&]{1,80}$/,v=>str(v,60)||undefined);s.units=mapO(r.units,/^[\w-]{1,20}$/,dt);s.reads=mapO(r.reads,/^[\w-]{1,40}$/,dt);for(const k of['extra','act','tests'])s[k]=mapO(r[k],DK,nv);
  s.mode=mapO(r.mode,DK,v=>PACES.includes(v)?v:undefined);s.off=mapO(r.off,DK,v=>v?1:undefined);s.chk=mapO(r.chk,DK,m=>mapO(m,/^\w{1,6}$/,nv));
  s.les=mapO(r.les,/^(n[2-5]-\d{2}|K[1-6])$/,l=>{l=obj(l);const o={st:Array.isArray(l.st)?[...new Set(l.st.map(N).filter(n=>n>=0&&n<13))]:[]};if(l.best)o.best=N(l.best);if(isD(l.d))o.d=l.d;return o});
  s.essays=mapO(r.essays,LK2,e=>{e=obj(e);return{t:str(e.t,4000),at:N(e.at),c:Array.isArray(e.c)?e.c.map(N):[]}});
  s.custom=(Array.isArray(r.custom)?r.custom:[]).filter(c=>c&&/^c\w+$/.test(c.id)).map(c=>({id:c.id,w:str(c.w,60),r:str(c.r,60),m:str(c.m)}));s.del=(Array.isArray(r.del)?r.del:[]).filter(x=>/^\w{1,30}$/.test(x)).slice(-2000);
  s.papers=(Array.isArray(r.papers)?r.papers:[]).filter(p=>p&&/^n[2-5]-\d$/.test(p.id)&&isD(p.d)).map(p=>({id:p.id,lv:p.id.slice(0,2).toUpperCase(),d:p.d,at:N(p.at),k:N(p.k),r:N(p.r),l:N(p.l),avg:N(p.avg),min:N(p.min),full:p.full?1:0,safe:!!p.safe,...(p.a?{a:mapO(p.a,/^[vgrl]\d{1,3}$/,nv)}:{})}));
  s.vn=cleanVn(r.vn);s.ws=cleanWs(r.ws);
  if(Array.isArray(r.conj))s.conj=r.conj.filter(x=>/^[\u3040-\u9fff：]{1,10}$/.test(x));return s};
try{const r=JSON.parse(localStorage.getItem(LK)||'null');if(r)S=norm(r)}catch(e){}
export const isNew=()=>!S.upd;
let memo={};export const clearMemo=()=>{memo={}};
const persist=()=>{try{localStorage.setItem(LK,JSON.stringify(S));bad=false}catch(e){bad=true;toast('⚠ 瀏覽器儲存失敗，請到「設定」下載備份',6000)}};
export function save(){memo={};S.upd=Date.now();persist();onSaved.forEach(f=>f())}
export const onSave=f=>onSaved.push(f);
export function replaceState(n){S=norm(n);memo={};persist()}
// 舊版（artifact）備份 → 新版
function fromOld(o){if(!o||!o.set||!('dst'in o.set))return o;const n=fresh(),s=o.set;n.set.start=s.start||n.set.start;n.set.wake=s.wake||'09:00';n.set.sleep=s.sleep||'01:00';n.set.focus=s.focus||60;n.set.shift=s.dst?60:0;n.set.busy=(s.sess||[]).filter(x=>x[1]).map(x=>x[0]);n.set.busyDays=s.days||[1,2,3,4,5];
  for(const[k,c]of Object.entries(o.cards||{}))if(/^[hk][0-9a-f]+$|^v:|^c/.test(k))n.cards[k]=c;n.custom=(o.custom||[]).map(c=>({id:c.id,w:c.j||c.k,r:c.j?c.k:'',m:c.m}));n.extra=Object.assign({},o.extra);for(const[d,m]of Object.entries(o.chk||{}))n.extra[d]=(n.extra[d]||0)+Object.values(m).reduce((a,b)=>a+b,0);n.upd=o.upd||1;return n}
export function merge(a,bRaw){const b=norm(fromOld(JSON.parse(JSON.stringify(bRaw||{}))));if((a.resetAt||0)>(b.resetAt||0))return a;if((b.resetAt||0)>(a.resetAt||0))return b;
  const r=b;const sc=x=>(x.at||0)*100+x.busy.length;r.set=sc(a.set)>=sc(b.set)?a.set:b.set;
  const pick=(k,better)=>{for(const[i,x]of Object.entries(a[k]||{})){const y=r[k][i];if(y===undefined||better(x,y))r[k][i]=x}};
  pick('cards',(x,y)=>(x.n||0)>(y.n||0)||(x.n||0)===(y.n||0)&&x.d>y.d);pick('qs',(x,y)=>(x.n||0)>(y.n||0));pick('units',(x,y)=>x<y);
  for(const[i,x]of Object.entries(a.les||{})){const y=r.les[i]||{};r.les[i]={...y,...x,st:[...new Set([...(y.st||[]),...(x.st||[])])],best:Math.max(x.best||0,y.best||0),d:[x.d,y.d].filter(Boolean).sort()[0]};if(!r.les[i].d)delete r.les[i].d}
  for(const[d,m]of Object.entries(a.chk||{}))r.chk[d]={...(r.chk[d]||{}),...m};
  for(const k of['extra','act','tests'])pick(k,(x,y)=>x>y);pick('reads',(x,y)=>x<y);pick('mode',()=>(a.upd||0)>=(b.upd||0));pick('off',()=>true);pick('memo',()=>(a.upd||0)>=(b.upd||0));pick('essays',(x,y)=>(x.at||0)>(y.at||0));
  r.del=[...new Set([...(a.del||[]),...(b.del||[])])].slice(-2000);const dl=new Set(r.del),uni=(x,y,f)=>[...new Map([...(x||[]),...(y||[])].map(o=>[f(o),o])).values()];
  r.custom=uni(b.custom,a.custom,o=>o.id).filter(o=>!dl.has(o.id));r.papers=uni(b.papers,a.papers,o=>o.at||o.d+o.id).sort((x,y)=>(x.at||0)-(y.at||0)).slice(-80);
  {const x=cleanVn(a.vn),y=r.vn,n=x.at>=y.at?x:y,m=n===x?y:x,early=k=>{for(const[i,d]of Object.entries(m[k]))if(!n[k][i]||d<n[k][i])n[k][i]=d};early('w');early('done');n.r={...m.r,...n.r};n.fin={...m.fin,...n.fin};n.slots=n.slots.map((s,i)=>s||m.slots[i]);n.name=n.name||m.name;r.vn=n}
  {const x=cleanWs(a.ws),y=r.ws,n=x.at>=y.at?x:y,m=n===x?y:x;for(const k of['done','tp'])for(const[i,d]of Object.entries(m[k]))if(!n[k][i]||d<n[k][i])n[k][i]=d;for(const[i,v]of Object.entries(m.lt))n.lt[i]=Math.max(v,n.lt[i]||0);n.fin={...m.fin,...n.fin};n.slots=n.slots.map((s,i)=>s||m.slots[i]);n.cur=n.cur||(m.cur&&!n.done[m.cur.c]?m.cur:null);n.mel=n.mel||m.mel;r.ws=n}
  r.upd=Math.max(a.upd||0,b.upd||0);return r}

/* ---------- 選用同步：GitHub Gist（私人） ---------- */
const GK='nihongo-gist';export let gist=null;try{gist=JSON.parse(localStorage.getItem(GK)||'null')}catch(e){}
export let syncText='進度存在這部裝置';const sBad=t=>{syncText=t;const e=$('#sync');if(e)e.textContent=t};
export function setGist(g){gist=g;try{g?localStorage.setItem(GK,JSON.stringify(g)):localStorage.removeItem(GK)}catch(e){}sBad(g?'已連接雲端同步':'進度存在這部裝置')}
const gh=(p,o={})=>fetch('https://api.github.com'+p,{cache:'no-store',...o,headers:{Authorization:'Bearer '+gist.token,Accept:'application/vnd.github+json',...(o.headers||{})}}).then(async r=>{if(!r.ok)throw Error(r.status);return r.json()});
const FN='nihongo-progress.json';let tm=0,busy=false,again=false,lastSync=0,onPull=()=>{};export const setOnPull=f=>{onPull=f};
/* 上傳前在裝置上加密（AES-GCM，鑰匙由權杖算出）；GitHub 和拿到網址的人都看不到內容 */
const b64=u=>{let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(t)},un=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const aes=async()=>crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode('nihongo|'+gist.token)),'AES-GCM',false,['encrypt','decrypt']);
async function seal(o){const iv=crypto.getRandomValues(new Uint8Array(12));return JSON.stringify({enc:1,iv:b64(iv),data:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aes(),new TextEncoder().encode(JSON.stringify(o)))))})}
async function open(t){let j;try{j=JSON.parse(t)}catch(e){return{}}if(!j||!j.enc)return{state:j&&j.set?j:null,plain:true};try{return{state:JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(j.iv)},await aes(),un(j.data))))}}catch(e){throw Error('KEY')}}
const find=async()=>(await gh('/gists?per_page=100')).filter(x=>x.files&&x.files[FN]).sort((a,b)=>a.updated_at<b.updated_at?1:-1);
const create=async()=>{const g=await gh('/gists',{method:'POST',body:JSON.stringify({description:'日語自學進度（已加密）',public:false,files:{[FN]:{content:await seal(S)}}})});setGist({...gist,id:g.id})};
// 刪除要確認成功；沒成功就記下來，每次同步再試，期間不顯示「已同步」
const drop=async id=>{const r=await fetch('https://api.github.com/gists/'+id,{method:'DELETE',headers:{Authorization:'Bearer '+gist.token}});if(!r.ok&&r.status!==404)throw Error('DROP')};
const later=ids=>setGist({...gist,old:[...new Set([...(gist.old||[]),...ids])]});
async function purge(){for(const id of gist.old||[]){await drop(id);setGist({...gist,old:gist.old.filter(x=>x!==id)})}}
export async function connectGist(token){gist={token};const L=await find();if(!L.length){await create();sBad('已同步');return}setGist({token,id:L[0].id});await syncNow(true);if(L.length>1){later(L.slice(1).map(x=>x.id));await syncNow(true)}}
export async function resetCloud(token){gist={token};const L=await find();await create();later(L.map(x=>x.id));await purge().catch(()=>{});sBad('已同步')}
async function pull(){let g;try{g=await gh('/gists/'+gist.id)}catch(e){if(e.message!=='404')throw e;const L=await find();if(!L.length){await create();return{}}setGist({...gist,id:L[0].id});g=await gh('/gists/'+gist.id)}
  const f=g.files[FN];if(!f)return{};let t=f.content;if(f.truncated)t=await(await fetch(f.raw_url,{cache:'no-store'})).text();return open(t)}
export async function syncNow(strict){if(!gist?.id)return;lastSync=Date.now();if(busy){again=true;return}busy=true;tm=0;sBad('同步中…');let err=null;
  try{const r=await pull();if(r.state){S=merge(S,r.state);memo={};persist()}
    if(r.plain){const old=gist.id;await create();later([old])}else await gh('/gists/'+gist.id,{method:'PATCH',body:JSON.stringify({files:{[FN]:{content:await seal(S)}}})});await purge();sBad('已同步 '+new Date().toTimeString().slice(0,5))}
  catch(e){err=e;sBad(e.message==='KEY'?'雲端進度是用另一個權杖加密的，請到設定重新連接':e.message==='DROP'?'新進度已加密上傳，但舊檔還沒刪掉，下次同步會再試':e.message==='401'?'同步失敗：權杖失效，請到設定重新連接':'同步失敗，先存在這部裝置')}
  busy=false;if(again){again=false;syncNow()}if(err&&strict&&err.message!=='DROP')throw err}
onSave(()=>{if(gist?.id){clearTimeout(tm);tm=setTimeout(syncNow,8000)}});
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){if(tm){clearTimeout(tm);syncNow()}}else if(gist?.id&&Date.now()-lastSync>6e4)syncNow().then(()=>onPull())});

/* ---------- 課程單元 ---------- */
export let UNITS=[];const UI={};
function buildUnits(){UNITS=[];for(let i=1;i<=6;i++)UNITS.push({id:'K'+i,k:'kana',n:i,seg:'kana'});
  const seg=(ls,name)=>{let buf=[],r=0;ls.forEach((l,i)=>{UNITS.push({id:l.id,k:'les',lv:l.lv,seg:name});buf.push(l.id);if(buf.length===4||i===ls.length-1){r++;UNITS.push({id:'R-'+name+'-'+r,k:'rev',ls:buf,lv:l.lv,seg:name});buf=[]}})};
  seg(IX.lessons.filter(l=>l.lv==='N5'||l.lv==='N4'),'base');seg(IX.lessons.filter(l=>l.lv==='N3'),'n3');seg(IX.lessons.filter(l=>l.lv==='N2'),'n2');UNITS.forEach((u,i)=>{u.i=i;UI[u.id]=u})}
export const unit=id=>UI[id];
export const unitName=u=>u.k==='kana'?`假名第 ${u.n} 天`:u.k==='rev'?`複習課（${lname(u.ls[0])}–${L[u.ls[u.ls.length-1]].no} 課）`:lname(u.id)+' '+L[u.id].t;
export const lname=id=>`${L[id].lv} 第 ${L[id].no} 課`;
export const done=id=>!!S.units[id];
export function finishUnit(id){if(!S.units[id]){S.units[id]=learnDay();save()}}
const PRE_N3=['kana','base','n3'];
export const nextUnit=()=>UNITS.find(u=>!done(u.id));
export const prep3=()=>addD(X3(),-20),prep2=()=>addD(X2(),-27);
/* 凌晨還沒睡時，仍算前一天 */
export function ctx(){const n=new Date(),nm=n.getHours()*60+n.getMinutes(),t=today();let w0=toM(S.set.wake),w1=toM(S.set.sleep);if(w1<=w0)w1+=1440;return nm+1440<w1?{ds:addD(t,-1),rel:nm+1440}:{ds:t,rel:nm}}
export const learnDay=()=>ctx().ds;
/* 一課拆做幾份，一份約十五分鐘，一日一份。只看已有的步驟紀錄，不另存；哪天做了哪一份記在 chk（鍵＝L＋單元次序＋第幾份） */
const LP=[['開場、寓言',[0,1]],['會話、生詞',[2,3]],['文法 1、2',[4,5]],['文法 3、4',[6,7]],['聽力、閱讀、跟讀',[8,9,10]],['作文、小測',[11,12]]];
export function parts(u){const st=S.les[u.id]?.st||[],dn=done(u.id),key=i=>'L'+String(u.i).padStart(3,'0')+String.fromCharCode(97+i);
  if(u.k==='rev')return[{k:key(0),t:'測驗 30 題',st:[0],ok:dn,min:20,href:'#test/'+u.id}];
  if(u.k==='kana'){const n=DAYS[u.n].s.length;return[...DAYS[u.n].s.map((s,i)=>({k:key(i),t:`第 ${i+1} 幕《${s.t}》`,st:[i],ok:st.includes(i),min:15,href:`#kanaday/${u.n}/${i}`})),{k:key(n),t:'總回想',st:[n],ok:dn,min:15,href:`#kanaday/${u.n}/${n}`}]}
  return LP.map(([t,x],i)=>({k:key(i),t,st:x,ok:x.every(s=>st.includes(s))||i===5&&dn,min:15,href:`#lesson/${u.id}/${x.find(s=>!st.includes(s))??x[0]}`}))}
/* 每課四個剔：故事、句型、聽讀、過關。假名日一幕一個剔 */
export function ticks(u){const P=parts(u);return u.k!=='les'?P.map((p,i)=>[u.k==='rev'?'測驗':i===P.length-1?'總回想':'第 '+(i+1)+' 幕',p.ok]):[['故事',P[0].ok&&P[1].ok],['句型',P[2].ok&&P[3].ok],['聽讀',P[4].ok],['過關',P[5].ok]]}
export const nextPart=()=>{const u=nextUnit();if(!u)return null;const P=parts(u),i=P.findIndex(p=>!p.ok);return{u,i:i<0?P.length-1:i,p:P[i<0?P.length-1:i],n:P.length}};
const PK=/^L(\d{3})([a-h])$/,partOf=k=>{const m=k.match(PK),u=m&&UNITS[+m[1]],i=m?m[2].charCodeAt(0)-97:0,p=u&&parts(u)[i];return p?{u,i,p,n:parts(u).length}:null};
export const partsOn=ds=>Object.keys(chk(ds)).map(partOf).filter(Boolean);
// 剛做完某一步：如果那一份因此做齊，就記在今天（只在「平常」份量；其他份量照舊用課表的格）
export function tickPart(id,step){const ds=learnDay(),u=UI[id];if(!u||modeOf(ds)!=='easy')return null;const P=parts(u),i=P.findIndex(p=>p.st.includes(step));if(i<0||!P[i].ok)return null;const c=S.chk[ds]||(S.chk[ds]={});c[P[i].k]=P[i].min;save();return{i,n:P.length}}
/* 蓋印：那天做完過任何一樣。stamped＝有做完；came 之中沒有印的＝只打開過 */
function did(){if(memo.did)return memo.did;const o=new Set();for(const d in S.chk)if(Object.keys(S.chk[d]).length)o.add(d);for(const k of['extra','tests'])for(const d in S[k])if(S[k][d]>0)o.add(d);for(const k of['units','reads'])for(const i in S[k])o.add(S[k][i]);for(const k of['w','done'])for(const i in S.vn[k])o.add(S.vn[k][i]);for(const i in S.ws.done)o.add(S.ws.done[i]);S.papers.forEach(p=>o.add(p.d));return memo.did=o}
export const stamped=ds=>did().has(ds),opened=ds=>came().has(ds);
/* 今天的鎮上短篇：讀過就是那篇；未讀就挑一篇有最多「快忘記的字」的。挑中後當天不變（記在這部裝置） */
const SK='nihongo-short',cardOf=k=>S.cards[IX.vn?.ids?.[k]];
export function shortFor(ds){const rd=SHORTS.find(s=>S.reads[s.id]===ds);if(rd)return rd;try{const h=JSON.parse(localStorage.getItem(SK)||'null'),s=h&&h.d===ds&&SHORTS.find(x=>x.id===h.id);if(s)return s}catch(e){}
  const soon=addD(ds,2),sc=s=>keysOf(s).reduce((a,k)=>{const c=cardOf(k);return a+(c?c.d<=soon?3:1:0)},0),nw=SHORTS.filter(s=>!S.reads[s.id]),s=nw.length?nw.reduce((a,b)=>sc(b)>sc(a)?b:a):SHORTS.reduce((a,b)=>S.reads[b.id]<S.reads[a.id]?b:a);
  try{localStorage.setItem(SK,JSON.stringify({d:ds,id:s.id}))}catch(e){}return s}
export const isOff=ds=>!!S.off[ds];
export const studyDay=ds=>S.set.study.includes(wd(ds))&&!isOff(ds);
// 從今天起，把未完成的單元排到每個上課日（N2 課要等 N3 考完才開始）
function plan(){if(memo.plan)return memo.plan;const t=learnDay(),o={},rest=UNITS.filter(u=>!done(u.id));let i=0,d=t<S.set.start?S.set.start:t;if(UNITS.some(x=>S.units[x.id]===d))d=addD(d,1);
  for(let n=0;n<1200&&i<rest.length;n++,d=addD(d,1)){if(!studyDay(d)||!teach(d))continue;if(S.set.exam&&rest[i].seg==='n2'&&d<=X3())continue;o[d]=rest[i++]}return memo.plan=o}
export function unitFor(ds){return UNITS.find(x=>S.units[x.id]===ds)||(ds>=learnDay()?plan()[ds]:null)||null}
const teach=d=>{if(d>X2())return true;const exN3=X3(),exN2=X2();return!(d>=prep3()&&d<=exN3)&&!(d>=prep2())};
export function stage(ds){const start=S.set.start,exN3=X3(),exN2=X2(),w=wd(ds);if(ds<start)return{ph:'pre',w};if(ds===exN3)return{ph:'exam',lv:'N3',w};if(ds===exN2)return{ph:'exam',lv:'N2',w};if(ds>exN2)return{ph:'after',lv:'N2',w};
  if(ds>=prep2())return{ph:'prep',lv:'N2',w,wk:Math.floor(diffD(prep2(),ds)/7)+1};if(ds>=prep3()&&ds<exN3)return{ph:'prep',lv:'N3',w,wk:Math.floor(diffD(prep3(),ds)/7)+1};
  const u=unitFor(ds)||(studyDay(ds)?null:nearUnit(ds));if(!u||ds>X3()&&!UNITS.some(x=>!done(x.id))&&!S.units[u.id])return{ph:'solid',lv:ds>exN3||!S.set.exam?'N2':'N3',w};
  if(S.set.exam&&ds<exN3&&u.seg==='n2')return{ph:'solid',lv:'N3',w};
  return{ph:u.seg==='kana'?'kana':u.seg==='base'?'base':u.seg==='n3'?'n3':'n2',lv:u.lv||'N5',u:studyDay(ds)?u:null,near:u,w}}
function nearUnit(ds){for(let i=1;i<8;i++){const u=unitFor(addD(ds,-i));if(u)return u}return nextUnit()}
/* 出席：上課日有做過任何事＝出席；沒開過＝缺席，不算答錯，課程順延。只由已有紀錄推算，不另存、不補寫 */
function came(){if(memo.came)return memo.came;const o=new Set();for(const k of['act','extra','tests'])for(const d in S[k])if(S[k][d]>0)o.add(d);for(const d in S.chk)if(Object.keys(S.chk[d]).length)o.add(d);for(const k of['units','reads'])for(const i in S[k])o.add(S[k][i]);S.papers.forEach(p=>o.add(p.d));return memo.came=o}
export const absent=ds=>ds>=S.set.start&&ds<learnDay()&&studyDay(ds)&&!came().has(ds);
export function attend(){const o={came:0,miss:0,off:0,gap:[]},c=came(),t=learnDay();for(let d=S.set.start;d<=t;d=addD(d,1)){if(isOff(d))o.off++;else if(c.has(d))o.came++;else if(absent(d))o.miss++}
  for(let d=addD(t,-1);d>=S.set.start&&!c.has(d);d=addD(d,-1))if(absent(d))o.gap.unshift(d);return o}   // gap＝今天之前連着的缺席日
// 課程照目前排法，有幾課要拖到考試之後（真的趕不及的數目）
function late(){const p=Object.entries(plan());return p.filter(([d,u])=>PRE_N3.includes(u.seg)&&d>X3()&&learnDay()<=X3()).length+p.filter(([d])=>d>X2()).length}
// 要補幾課：缺席的日子用考前的空檔順延，順延不下的才要補
export function behind(){if(!S.set.exam)return 0;return Math.max(lag()-attend().miss,late(),0)}
function lag(){const t=learnDay(),x3=X3(),pre=UNITS.filter(u=>PRE_N3.includes(u.seg)).length;let a=0,b=0;for(let d=S.set.start;d<t;d=addD(d,1))if(studyDay(d)&&teach(d))d<=x3?a++:b++;
  return Math.min(a,pre)+Math.min(b,UNITS.length-pre)-UNITS.filter(u=>S.units[u.id]&&S.units[u.id]<t).length}
// 照目前進度，某段課程預計哪天上完
export function finishDate(segs){const l=Object.entries(plan()).filter(([d,u])=>segs.includes(u.seg));return l.length?l[l.length-1][0]:null}
/* 照實際速度估：由上完的課推算，紀錄未夠就回傳 null。回傳某級課文大約哪段時間上完 */
export const NEED={d:21,n:8};
export function reach(lv){const t=learnDay(),ls=UNITS.filter(u=>u.k==='les'),all=ls.filter(u=>S.units[u.id]).map(u=>S.units[u.id]).sort(),rest=ls.filter(u=>!S.units[u.id]&&(lv==='N2'||u.lv!=='N2')).length;if(!rest)return{done:1};
  const span=all.length?diffD(all[0],t)+1:0;if(all.length<NEED.n||span<NEED.d)return null;const win=Math.min(56,span),k=all.filter(d=>diffD(d,t)<win).length;if(k<4)return null;
  const r=k/win,e=.9/Math.sqrt(k),at=v=>addD(t,Math.round(rest/v)),far=v=>rest/v>3650;return far(r*(1-e))?null:{a:at(r*(1+e)),b:at(r*(1-e)),k,win}}
export const PH={kana:['假名集中','#d23f29','6 天連載故事，學會兩套假名。每個字都是故事裡的一件東西，之後的教材不再用羅馬拼音。'],base:['初級（N5・N4）','#1f3a66','54 課：每課有寓言、會話、4 個文法、聽力、閱讀、跟讀、作文和小測。'],n3:['N3 課程','#1e7a78','36 課，每 4 課一次複習課；多讀故事和題庫穿插進行。'],prep:['考前衝刺','#b8860b','完整模擬試卷計時，其餘時間只做錯題和弱項。'],n2:['N2 課程','#5b3f8c','45 課：抽象議題、商務敬語、書面語。'],solid:['鞏固期','#2f5591','文法二刷、長篇閱讀、分科限時練習。'],after:['N1 之路','#1b1612','保持每天複習，開始讀原文小說。'],exam:['考試日','#1b1612',''],pre:['即將開學','#6b625a','']};

/* ---------- 每日課表 ---------- */
const P=(k,t,d,min,tag,href)=>({k,t,d,min,tag,href});
export const modeOf=ds=>S.mode[ds]||S.set.pace||'easy';
// 模擬試卷排程
export function paperPlan(){const k='pp';if(memo[k])return memo[k];const o={},a=prep3(),b=prep2(),sat=(d,n)=>{let x=d;while(wd(x)!==6)x=addD(x,1);return addD(x,7*n)},tue=(d,n)=>{let x=d;while(wd(x)!==2)x=addD(x,1);return addD(x,7*n)};
  const e3=addD(X3(),-3),e2=addD(X2(),-3);[sat(a,0),tue(a,1),sat(a,1),tue(a,2)].forEach((d,i)=>{if(d<=e3)o[d]='n3-'+(i+1)});[sat(b,0),tue(b,1),sat(b,1),tue(b,2),sat(b,2)].forEach((d,i)=>{if(d<=e2)o[d]='n2-'+(i+1)});return memo[k]=o}
const stories=lv=>IX.stories.filter(s=>s.lv===lv);
export function nextStory(lv){const o=['N5','N4','N3','N2'];const i=o.indexOf(lv);for(const l of[lv,...o.slice(0,i).reverse()]){const s=stories(l).find(s=>!S.reads[s.id]);if(s)return s}return null}
const nextPack=()=>IX.packs.find(p=>!S.reads[p.id]);
export function levelPaper(){for(const[lv,ids]of[['N5',['n5-1','n5-2']],['N4',['n4-1','n4-2']]])if(IX.lessons.filter(l=>l.lv===lv).every(l=>done(l.id)))for(const id of ids)if(!S.papers.some(p=>p.id===id)){const prev=S.papers.filter(p=>p.lv===lv);if(prev.length&&prev[prev.length-1].safe)break;return id}return null}
const PLEN={N5:90,N4:115,N3:140,N2:155};
export function periods(ds){const s=stage(ds),w=s.w,m=modeOf(ds);if(s.ph==='pre')return[];
  if(s.ph==='exam')return[P('ex',`JLPT ${s.lv} 考試日`,'帶准考證、鉛筆、橡皮擦、不會響的手錶。考完今天放假。',0,'exam')];
  const kana=s.ph==='kana',srs=P('p1','複習卡',kana?'先把今天的新假名全部答對。':'先清到期卡，再學新單字；文法卡也在這裡。',kana?30:45,'srs','#review');
  const im=(a,b)=>P('im',a,b,45,'immerse'),lv=s.lv||'N5',st=nextStory(lv),pk=nextPack();
  const drill=P('p6',`題庫：${lv} 練習 20 題`,'新題優先，錯的自動進錯題本。',45,'practice','#drill/'+lv);
  const story=st?P('p7',`多讀：${st.zh}`,`${st.lv} 故事・${st.kind}。不查字典先讀完一次，再聽一次。`,45,'read','#story/'+st.id):P('p7','多讀：重讀一篇故事','挑一篇看過的，這次只聽不看。',45,'read','#library');
  if(m==='min')return[{...srs,min:20},P('p5','聽力 15 分鐘','連播最近幾課的會話，聽懂就好。',15,'listen','#listen')];
  if(isOff(ds))return[{...srs,min:20,d:'今天請假：只清到期卡，課程順延。'}];
  if(m==='easy'&&s.ph!=='prep'){const we=world()==='winter'&&wsFor(ds),sh=we?null:shortFor(ds),o=[we?P('ws',`〈三秒〉第 ${we.no} 集`,S.ws.done[we.id]===ds?we.t:'一集大約八分鐘，學過的字會進複習。',8,'read','#town'):P('sh',sh.t,S.reads[sh.id]&&S.reads[sh.id]!==ds?'這篇讀過，今天當重讀。':'鎮上短篇，讀完認回三個字。',3,'read','#short/'+sh.id)],dn=partsOn(ds),x=dn.length||ds!==learnDay()&&ds>=S.set.start&&ds<learnDay()?null:nextPart();
    for(const q of x?[x]:dn)o.push(P(q.p.k,`${q.u.k==='les'?lname(q.u.id):unitName(q.u)}：${q.p.t}`,`第 ${q.i+1}／${q.n} 份`,q.p.min,q.u.k==='rev'?'exam':'input',q.p.href));
    o.push({...srs,min:10,d:kana?'把認過的假名答一次。':'到期的卡答完就好。'});if(!x&&!dn.length)o.push(P('im','看喜歡的日文作品','不做筆記，看著開心就好。',30,'immerse'));return o}
  if(w===0&&!S.set.study.includes(0)){const b=behind();return[srs,...(b>0&&!['prep','solid','after'].includes(s.ph)?[P('mk',`補課：${unitName(nextUnit())}`,`目前落後 ${b} 課，今天補一課就好。`,90,'input',unitHref(nextUnit()))]:[]),im('休息日：動漫或日劇','看喜歡的作品就好，不做筆記。')]}
  const pp=paperPlan()[ds]||(w===6?levelPaper():null);
  if(pp){const plv=pp.slice(0,2).toUpperCase();return[P('ex',`完整模擬試卷：${plv} 第 ${pp.slice(3)} 回`,`照考試時間分科計時，約 ${PLEN[plv]} 分鐘，中間不停。`,PLEN[plv],'exam','#exam/'+pp),srs,P('p5','對答案＋錯題分析','每題寫出錯的原因：不認識的詞、文法、沒時間、聽漏。',45,'practice','#exam'),im('輕鬆聽力','動漫或廣播，放鬆腦袋。')]}
  if(s.ph==='prep')return m==='busy'?[srs,P('p2','錯題本','只做錯過的題。',45,'practice','#drill/'+lv+'/wrong')]:[srs,P('p2','錯題本＋弱項文法','上次模擬錯的題型集中練。',45,'practice','#drill/'+lv+'/wrong'),P('p3','限時讀解','題庫選「讀解」，每題 2–3 分鐘，嚴格計時。',45,'read','#drill/'+lv+'/r'),P('p4','聽解一回','題庫選「聽解」，錯的反覆聽到聽懂。',45,'listen','#drill/'+lv+'/l'),P('p5','文法卡二刷','把相似的文型放在一起比較。',45,'srs','#grammar/'+lv),P('p6','影子跟讀','跟讀會話 30 分鐘，保持嘴巴和耳朵的速度。',45,'listen','#shadow'),im('動漫 45 分鐘','放鬆，但不開中文字幕。')];
  if(w===6){if(kana)return[srs,P('p2','假名默寫','五十音表不看答案寫一次，忘了的再描。',45,'write','#kana'),P('p3','假名讀音快打','連續答對 50 個為止。',45,'practice','#tool/kana'),im('動漫 45 分鐘','只聽，留意聽得出的詞。')];
    const b=behind(),near=s.near;return[srs,P('p3','週測','這週上過的課抽 30 題，看哪裡沒記牢。',45,'practice','#test/week'),b>0&&near?P('mk',`補課：${unitName(nextUnit())}`,`目前落後 ${b} 課，週六補回來。`,90,'input',unitHref(nextUnit())):story,P('p5','錯題本','把錯題重做到乾淨。',45,'practice','#drill/'+lv+'/wrong'),pk?P('p6',`特輯：${pk.zh}`,'輕鬆的主題課，看完做 12 題。',45,'input','#pack/'+pk.id):drill,im('動漫或日劇 45 分鐘','日文字幕；抽 3 個詞加入單字卡。')]}
  if(s.ph==='after')return[srs,drill,story,im('無字幕節目','綜藝、新聞、日劇都可以。')];
  const u=s.u;
  if(u&&u.k==='kana'){const nk=KANA.filter(k=>k.day===u.n),nm=u.n<=3?'平假名':'片假名',c=nk.filter(k=>k.grp!=='yoon').slice(0,10).map(k=>k.g).join(' ');return[P('p1',`${nm}故事：《${DAYS[u.n].t}》`,`${DAYS[u.n].s.length} 幕，${nk.length} 個假名。看故事，看圖回想，再讀第一批單字。`,60,'srs','#kanaday/'+u.n),P('p2','筆順和手寫',`看動畫描紅，每字 3 次：${c} …`,45,'write','#kana/write'),P('p3','假名讀音快打','看字打讀音，速度到每個 2 秒以內。',45,'practice','#tool/kana'),...(m==='busy'?[]:[P('p4','聽辨假名','聽聲音選假名，分清長音、促音、清濁。',45,'listen','#tool/kanaear'),P('p5','寒暄和基本句','特輯「旅行情境句」：先聽，跟著唸。',45,'listen','#pack/p-travel'),P('p6','第二輪複習','把今天的假名不看表默寫一次。',45,'srs','#review')]),im('動漫 30 分鐘','只聽：留意聽得出的詞。')]}
  if(u&&u.k==='les'){const l=L[u.id],n=lname(u.id),h='#lesson/'+u.id;if(m==='busy')return[{...srs,min:30},P('p2',`${n}：寓言、會話、生詞`,l.t+'・'+l.zh,45,'input',h),P('p3',`${n}：文法＋小測`,l.g.map(g=>g[1]).join('、'),60,'input',h+'/4')];
    return[srs,P('p2',`${n}：寓言、會話、生詞`,l.t+'・'+l.zh+'。寓言《'+l.f+'》',45,'input',h),P('p3',`${n}：4 個文法`,l.g.map(g=>g[1]).join('、'),45,'input',h+'/4'),P('p4',`${n}：聽力、閱讀`,'先聽再看，讀完全文後答題。',45,'listen',h+'/8'),P('p5',`${n}：跟讀、作文、小測`,'逐句跟讀錄音，寫作文，最後小測 80% 過關。',45,'write',h+'/10'),
      lv==='N5'||lv==='N4'?(u.i%2?P('p6','動詞變化＋聽寫','變化練到不用想；再聽寫最近三課的句子。',45,'practice','#tools'):story):u.i%2?drill:story,im(lv==='N5'?'動漫 45 分鐘':'動漫或日劇 45 分鐘（日文字幕）',lv==='N5'?'只聽，留意聽得出的詞。':'暫停抄下 1 句，用學過的文型拆解。')]}
  if(u&&u.k==='rev')return[srs,P('p2','複習測驗',`${unitName(u)}：抽 30 題，80% 過關。`,45,'practice','#test/'+u.id),P('p5','會話連播','這四課的會話不看字連續聽，聽不懂的再看稿。',45,'listen','#listen'),...(m==='busy'?[]:[P('p4','錯題本＋文法卡','錯題重做；弱的文型回課文重讀。',45,'practice','#drill/'+u.lv+'/wrong'),story,drill,im('動漫 45 分鐘（日文字幕）','抽 2 個詞加入單字卡。')])];
  // 鞏固期
  const sel=['r','l','g','v'][diffD(S.set.start,ds)%4],sn={r:'讀解',l:'聽解',g:'文法',v:'文字語彙'}[sel];
  return[srs,P('p2',`${lv} 文法二刷`,'一次比較一組相似文型，每個造一句。',45,'input','#grammar/'+lv),P('p3',`分科練習：${sn}`,'題庫 20 題，限時。',45,'practice',`#drill/${lv}/${sel}`),story,P('p4','聽寫＋影子跟讀','原速聽寫 10 句，再跟讀。',45,'listen','#tool/dict'),P('p5','作文 400 字','題目從最近的課文挑一個，限時 40 分鐘。',45,'write','#write'),im('日劇或新聞 45 分鐘','無字幕，聽完寫三句摘要。')]}
export const unitHref=u=>!u?'#course':u.k==='kana'?'#kanaday/'+u.n:u.k==='rev'?'#test/'+u.id:'#lesson/'+u.id;

// 美國夏令時：3 月第二個週日到 11 月第一個週日；shift=-1 表示冬令時自動延後 1 小時
export const shiftOf=ds=>{const v=+S.set.shift||0;if(v!==-1)return v;const y=+ds.slice(0,4),a=addD(nthSun(y,2),7),b=nthSun(y,10);return ds>=a&&ds<b?0:60};
export function frame(ds){const k='fr'+ds;if(memo[k])return memo[k];const st=S.set,w0=toM(st.wake);let w1=toM(st.sleep);if(w1<=w0)w1+=1440;const busy=[];
  if(st.busyDays.includes(wd(ds)))st.busy.forEach((t,i)=>{let m=(toM(t)+shiftOf(ds))%1440;if(m<w0)m+=1440;if(m<w1)busy.push({s:m,e:Math.min(w1,m+(+st.focus||60)),i})});busy.sort((a,b)=>a.s-b.s);
  const ps=periods(ds),placed=[],miss=[];let cur=w0;
  for(const p of ps){if(!p.min)continue;let ok=false,g=0;while(cur+p.min<=w1&&g++<60){const nb=busy.find(b=>b.e>cur);if(nb&&cur>=nb.s-10){cur=nb.e+10;continue}if(!nb||cur+p.min<=nb.s-10){placed.push({...p,s:cur,e:cur+p.min});cur+=p.min+10;ok=true;break}cur=nb.e+10}if(!ok)miss.push(p)}
  // 排不進的再從頭找空檔
  for(const p of miss.slice()){let c=w0;const all=[...busy.map(b=>({s:b.s-10,e:b.e+10})),...placed.map(x=>({s:x.s-10,e:x.e+10}))].sort((a,b)=>a.s-b.s);for(const b of all){if(c+p.min<=b.s)break;c=Math.max(c,b.e)}if(c+p.min<=w1){placed.push({...p,s:c,e:c+p.min});miss.splice(miss.indexOf(p),1)}}
  placed.sort((a,b)=>a.s-b.s);return memo[k]={w0,w1,busy,placed,miss,ps}}
export const chk=ds=>S.chk[ds]||{};
// 完成某件事時自動打勾：href 相同的那一節
export function tickHref(h){const ds=learnDay(),c=S.chk[ds]||(S.chk[ds]={});let hit=false;for(const p of periods(ds))if(p.href===h&&!c[p.k]){c[p.k]=p.min;hit=true}if(hit)save();return hit}
export const dayMin=ds=>Object.values(chk(ds)).reduce((a,b)=>a+b,0)+(S.extra[ds]||0);
export function totalMin(){let t=0;for(const d in S.chk)t+=Object.values(S.chk[d]).reduce((a,b)=>a+b,0);for(const d in S.extra)t+=S.extra[d];return t}
export function projected(to){const k='pj'+to;if(k in memo)return memo[k];const t=learnDay();let m=totalMin()+Math.max(0,periods(t).reduce((a,p)=>a+p.min,0)-dayMin(t));for(let d=addD(t,1),i=0;d<to&&i<800;d=addD(d,1),i++)m+=periods(d).reduce((a,p)=>a+p.min,0);return memo[k]=m}
