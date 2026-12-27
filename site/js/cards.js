// 間隔複習：假名、單字（三種考法）、文法
import{$,esc,ruby,plain,kanaOf,jp,shuffle,addD,diffD,hasKanji,load,toast}from'./util.js';
import{S,save,today,learnDay,L,IX,done,tickHref,loadIndex}from'./core.js';
import{KANA,accepts,readOK,pitch,hira}from'./kana.js';
import{play,wordU,U,speak}from'./audio.js';import{lostArt}from'./road.js';import{kanaMemo,soundHint,memoBox,ready,wordHook}from'./memory.js';
export let WORDS=[];const WM={};export let vocabReady=false;
export async function loadVocab(){const v=await load('vocab');const order={N5:0,N4:1,N3:2,N2:3};
  WORDS=v.map(([lv,w,r,pos,m,ex,exm,org,pt])=>({id:'v:'+w+':'+r,kind:'word',lv,w,r,pos,m,ex,exm,org,pt}));
  for(const[id,x]of Object.entries(IX.extra))WORDS.push({id,kind:'word',lv:x[0],w:x[1],r:x[2],m:x[3],pos:x[4],les:x[5]});
  for(const e of IX.series?.eps||[])for(const[id,x]of Object.entries(e.x||{}))if(!WORDS.some(c=>c.id===id))WORDS.push({id,kind:'word',lv:'',w:x[0],r:x[1],m:x[2],pos:'',ep:e.id});  // 連載帶來的新詞
  for(const[id,x]of Object.entries(IX.vn?.x||{}))if(!WORDS.some(c=>c.id===id))WORDS.push({id,kind:'word',lv:'',w:x[0],r:x[1],m:x[2],pos:'',ep:'vn'});  // 遊戲帶來的新詞
  WORDS.forEach((c,i)=>{c.i=i;WM[c.id]=c});vocabReady=true;addCustom()}
export function addCustom(){WORDS=WORDS.filter(c=>c.kind!=='word'||!c.mine);S.custom.forEach(c=>{const x={kind:'word',mine:1,lv:'',pos:'',...c};WORDS.push(x);WM[x.id]=x})}
export const word=id=>WM[id];
export const gid=g=>'g:'+g;
export const GRAMS=()=>IX.lessons.flatMap(l=>l.g.map(g=>({id:gid(g[0]),kind:'gram',g:g[0],p:g[1],zh:g[2],l:l.id,lv:l.lv})));
let GC=null;const gram=()=>GC||(GC=GRAMS());
export const ALL=()=>[...KANA,...WORDS,...gram()];
const CARD=id=>S.cards[id];
const IV=[0,1,2,4,7,15,30,60,120];export const PILE=250;
/* 積壓分期還：過期超過 20 張，每天還五分之一（至少 20 張），最易忘的先還；其餘留到之後。卡上的日期和作答紀錄一律不改。
   今天留下哪些，答第一張時就定下來（存在這部裝置），做完不會再冒出來 */
const HK='nihongo-hold',STEP=20;const over=()=>{const t=today();return Object.entries(S.cards).filter(([,c])=>c.d<t)};
const share=n=>Math.max(STEP,Math.ceil(n/5));
const risk=(c,t)=>diffD(c.d,t)/Math.max(1,IV[c.s]||0)+(c.l||0)/100;   // 過期多久，相對於原本的間隔
const calcHold=()=>{const o=over(),t=today();if(o.length<=STEP)return[];return o.sort((a,b)=>risk(b[1],t)-risk(a[1],t)||(a[0]<b[0]?-1:1)).slice(share(o.length)).map(x=>x[0])};
const readHold=()=>{try{const h=JSON.parse(localStorage.getItem(HK)||'null');if(h&&h.d===today()&&Array.isArray(h.ids))return h.ids}catch(e){}return null};
const writeHold=ids=>{try{localStorage.setItem(HK,JSON.stringify({d:today(),ids}))}catch(e){}};
export const held=()=>{const t=today();return new Set((readHold()||calcHold()).filter(i=>CARD(i)&&CARD(i).d<t))};
export const releaseHold=()=>writeHold([]);
export const daysLeft=()=>{let n=over().length,d=0;while(n>0&&d<60){n-=n<=STEP?n:share(n);d++}return d};
export const dueList=()=>{const t=today(),h=held();return ALL().filter(c=>CARD(c.id)&&CARD(c.id).d<=t&&!h.has(c.id))};
export const newWords=()=>{const t=today();return Object.entries(S.cards).filter(([k,c])=>/^[vlc]/.test(k)&&c.f===t).length};
const kanaOpen=k=>k.day<=1||done('K'+(k.day-1))||done('K'+k.day);
export const wordsOpen=()=>done('K4')||Object.keys(S.units).some(u=>/^n\d-/.test(u));
// 新單字：上過的課的生詞優先，再依 N5→N2 常用度
export function newPool(){const owe=held().size>0||over().length>STEP,pile=owe||dueList().length>PILE,left=pile?0:Math.max(0,S.set.cap-newWords());
  const k=KANA.filter(c=>!CARD(c.id)&&kanaOpen(c));let w=[];
  if(vocabReady&&left&&wordsOpen()){const seen=new Set();const push=c=>{if(c&&!CARD(c.id)&&!seen.has(c.id)){seen.add(c.id);w.push(c)}};
    S.custom.forEach(c=>push(WM[c.id]));Object.keys(S.vn.w).forEach(i=>push(WM[i]));(IX.series?.eps||[]).forEach(e=>{if(S.reads[e.id])e.v.forEach(i=>push(WM[i]))});IX.lessons.forEach(l=>{if(done(l.id)||(S.les[l.id]?.st||[]).includes(3))l.v.forEach(i=>push(WM[i]))});
    if(w.length<left)for(const c of WORDS){if(w.length>=left)break;if(!c.les&&!c.ep)push(c)}w=w.slice(0,left)}
  return{k,w,pile,owe,left}}
export function addGram(lid){const t=addD(today(),1);L[lid].g.forEach(g=>{const id=gid(g[0]);if(!S.cards[id])S.cards[id]={s:1,n:0,d:t,f:today()}})}
export const lvlOf=id=>{const c=CARD(id);return!c?0:c.s>=4?2:1};

/* ---------- 複習流程 ---------- */
let Q=[],qi=0,ses=null,box=null,step='',pool={};
// 逐次紀錄 h：每答一次 3 字元＝2 位三十六進制日數（由 2026-12-01 起）＋0–3（1＝答對，2＝當時已寫自己的聯想，可相加），最多留 60 次
export const stamp=(id,ok)=>Math.max(0,Math.min(1295,diffD('2026-12-01',today()))).toString(36).padStart(2,'0')+((ok?1:0)+(S.memo[id]?2:0));
export function grade(id,ok){if(!readHold())writeHold(calcHold());const o=S.cards[id]||{s:0,n:0,f:today()};const early=o.d>today()&&o.n;const s=early&&ok?o.s:ok?Math.min(o.s+1,8):o.s>=4?Math.max(1,o.s-3):0;const lp=(o.l||0)+(ok?0:o.n?1:0);S.cards[id]={s,n:(o.n||0)+1,...(lp?{l:lp}:{}),h:((o.h||'')+stamp(id,ok)).slice(-180),d:ok?(early?o.d:addD(today(),IV[s])):today(),f:o.f||today()};save()}
function wordMode(c){const n=S.cards[c.id]?.n||0,m=n%3;if(m===1)return'listen';if(m===2&&c.ex&&c.ex.includes(c.w))return'cloze';return hasKanji(c.w)?'read':'mean'}
export async function start(el,opt={}){await ready().catch(()=>{});box=el;ses={ok:0,no:0,t:Date.now(),wrong:[],seen:[]};qi=0;
  if(opt.cards)Q=shuffle(opt.cards).map(c=>({c,free:opt.free}));else{const f=opt.filter||(()=>true),due=dueList().filter(f).sort((a,b)=>CARD(a.id).d<CARD(b.id).d?-1:CARD(a.id).d>CARD(b.id).d?1:Math.random()-.5),np=newPool(),nw=[...np.k,...np.w].filter(f).slice(0,opt.kana?70:40);
    Q=due.map(c=>({c}));for(let i=0;i<nw.length;i+=5){const ch=nw.slice(i,i+5);ch.forEach(c=>opt.seen?.(c)||Q.push({c,intro:1}));shuffle(ch).forEach(c=>Q.push({c}))}}
  Q.done=opt.onDone;render()}
const bar=()=>`<div class="rvtop"><span>${Math.min(qi+1,Q.length)} / ${Q.length}</span><div class="pbar"><i style="width:${qi/Math.max(1,Q.length)*100}%"></i></div><span>✓ ${ses.ok}　✕ ${ses.no}</span><button class="txt" id="rvquit">結束</button></div>`;
const extra=c=>`${c.pos||c.lv?`<div class="sm mute">${esc([c.lv,c.pos,c.org&&'源自 '+c.org].filter(Boolean).join('・'))}</div>`:''}${c.ex?`<div class="wex"><span class="jp" lang="ja">${esc(c.ex)}</span><div class="sm mute">${esc(c.exm||'')}</div></div>`:''}`;
const face=(c,show)=>`<div class="w jp" lang="ja">${esc(c.w)}</div>${show?`<div class="rd">${pitch(c.r||c.w,c.pt)}</div><div class="mean">${esc(c.m)}</div>${extra(c)}`:''}`;
const spk=c=>`<button class="spk" data-say="${esc(c.r?`{${c.w}|${c.r}}`:c.w)}" data-s="0.9">▶ 聽</button>`;
const sayW=c=>play([wordU(c.w,c.r)]);
function opts4(c,f){let lv=WORDS.filter(x=>x.lv===c.lv&&x.id!==c.id&&f(x)!==f(c));if(lv.length<20)lv=WORDS.filter(x=>x.lv==='N5'&&f(x)!==f(c));const o=[f(c)];let g=0;while(o.length<4&&g++<200){const x=lv[Math.floor(Math.random()*lv.length)]||WORDS[Math.floor(Math.random()*WORDS.length)];const v=f(x);if(v&&!o.includes(v)&&!sameish(v,o[0]))o.push(v)}return shuffle(o)}
const sameish=(a,b)=>{const A=String(a).split(/[；;，,、／/（）()\s]+/).filter(Boolean),B=String(b).split(/[；;，,、／/（）()\s]+/).filter(Boolean);return A.some(x=>B.some(y=>x===y||x.length>1&&y.includes(x)||y.length>1&&x.includes(y)))};
async function render(){if(!box)return;if(qi>=Q.length)return finish();const it=Q[qi],c=it.c;step='ask';let h=bar();
  if(it.intro){if(c.kind==='kana')h+=`<div class="face"><span class="chip">新假名</span><div class="k jp" lang="ja">${c.g}</div><div class="mean">${c.r}</div>${c.o?`<div class="sm mute">${c.t==='h'?`由「${c.o}」的草書簡化`:`取自「${c.o}」的一部分`}</div>`:''}${kanaMemo(c.g)}<button class="spk" data-say="${c.g}" data-s="0.9">▶ 聽</button></div>`;
    else h+=`<div class="face"><span class="chip">新單字</span>${face(c,1)}${wordHook(c.id)}${spk(c)}</div>`;
    box.innerHTML=h+`<div class="btns"><button id="rvnext" class="pri">記住了</button></div>`;c.kind==='kana'?play([{v:2,s:.9,t:c.g}]):sayW(c);$('#rvnext').focus({preventScroll:true});return}
  if(c.kind==='kana'){box.innerHTML=h+`<div class="face"><div class="k jp" lang="ja">${c.g}</div>${inp('羅馬拼音')}</div><div class="btns"><button id="rvok" class="pri">確定</button></div>`;foc();return}
  if(c.kind==='gram')return renderGram(c,h);
  const m=it.mode=it.mode||wordMode(c);
  if(m==='read')h+=`<div class="face"><span class="chip">讀音</span>${face(c)}${inp('打出讀音（假名或羅馬拼音）')}</div><div class="btns"><button id="rvok" class="pri">確定</button><button id="rvno">不會</button></div>`;
  else if(m==='cloze'){const rx=esc(c.ex).replace(esc(c.w),'<b class="blank">＿＿</b>');h+=`<div class="face"><span class="chip">例句填空</span><div class="cz jp" lang="ja">${rx}</div><div class="sm mute">${esc(c.exm||'')}</div><div class="mean">${esc(c.m)}</div>${inp('打出這個詞（日文或羅馬拼音）')}</div><div class="btns"><button id="rvok" class="pri">確定</button><button id="rvno">不會</button></div>`}
  else{const o=opts4(c,x=>x.m);h+=`<div class="face"><span class="chip">${m==='listen'?'聽音辨義':'意思'}</span>${m==='listen'?`<button class="bigspk" data-say="${esc(c.r?`{${c.w}|${c.r}}`:c.w)}" data-s="0.9" aria-label="再聽一次">▶</button>`:face(c)}<div class="opts">${o.map((x,i)=>`<button data-m="${esc(x)}"><b>${i+1}</b>${esc(x)}</button>`).join('')}</div></div>`}
  box.innerHTML=h;if(m==='listen')sayW(c);foc()}
const inp=p=>`<input id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${p}" aria-label="${p}"><div id="vd" class="vd"></div>`;
const foc=()=>{const a=$('#ans');a&&a.focus({preventScroll:true})};
async function renderGram(c,h){const lv=c.lv.toLowerCase();if(!pool[lv]){box.innerHTML=h+'<div class="face">載入中…</div>';const a=await load('pool-'+lv);pool[lv]={};a.forEach(q=>pool[lv][q.id]=q)}
  const n=S.cards[c.id]?.n||0,b=c.g.replace(/-(\d)$/,(_,d)=>'#g'+(d-1)),q=pool[lv][b+['q0','q1','ord'][n%3]]||pool[lv][b+'q0'];const it=Q[qi];it.q=q;
  const{quizItem}=await import('./quiz.js');box.innerHTML=h+`<div class="face l"><span class="chip">文法</span><div id="gq"></div></div><div class="btns" id="gb"></div>`;
  quizItem($('#gq'),q,ok=>{after(ok,c);$('#gb').innerHTML=`<a class="btn" href="#lesson/${c.l}/${4+(+c.g.slice(-1)-1)}">看講解</a><button id="rvnext" class="pri">下一張</button>`;$('#rvnext').focus({preventScroll:true})})}
function after(ok,c){const it=Q[qi];if(!it.free)grade(c.id,ok);if(!ses.seen.includes(c))ses.seen.push(c);ok?ses.ok++:(ses.no++,ses.wrong.push(c));if(!ok)Q.splice(Math.min(Q.length,qi+4),0,{c,free:it.free});step='shown'}
function show(ok,msg){const c=Q[qi].c;after(ok,c);const f=$('.face',box);f.classList.add(ok?'good':'bad');
  if(c.kind==='kana'){$('#vd').textContent=msg;if(!ok)f.insertAdjacentHTML('beforeend',kanaMemo(c.g));$('#vd').className='vd '+(ok?'ok':'no');$('#ans').disabled=true;play([{v:2,s:.9,t:c.g}])}
  else{f.innerHTML=`<div class="vd ${ok?'ok':'no'}">${esc(msg)}</div>${face(c,1)}${ok?'':wordHook(c.id)||soundHint(c.w)}${memoBox(c,!ok)}${spk(c)}`;sayW(c)}
  $('.btns',box)?.remove();box.insertAdjacentHTML('beforeend','<div class="btns"><button id="rvnext" class="pri">下一張</button></div>');$('#rvnext').focus({preventScroll:true})}
function check(give){const c=Q[qi].c,a=$('#ans'),v=(a?.value||'').trim();if(!give&&!v)return;
  if(c.kind==='kana'){const ok=accepts(c.r).has(v.toLowerCase());return show(ok,ok?'答對：'+c.r:`是 ${c.r}（你打了 ${v}）`)}
  const ok=!give&&(v===c.w||readOK(c.r||c.w,v));show(ok,ok?'答對':give?'記一下，等等再考一次':`你打了「${v}」，稍後再考一次`)}
function finish(){const el=box,w=[...new Set(ses.wrong)];const d=Q.done;Q=[];if(!d||d.tick!==false)tickHref('#review');save();
  const lb=c=>({t:c.kind==='gram'?c.p.replace(/[〜～]/g,'').split(/[／・（]/)[0]:c.w||c.g,done:!w.includes(c)}),back=ses.seen.filter(c=>!w.includes(c)).length;
  el.innerHTML=`${ses.seen.length?`<div class="got1"><div class="view">${lostArt(ses.seen.map(lb),{strip:1})}</div><p>領回 <b>${back}</b> 件${w.length?`，還有 <b>${w.length}</b> 件留在架上，之後再來認`:'，架上清空了'}</p></div>`:''}<div class="face"><div class="big">${ses.ok+ses.no?Math.round(ses.ok/(ses.ok+ses.no)*100)+'%':'完成'}</div><div>答對 ${ses.ok}・答錯 ${ses.no}</div>${w.length?`<div class="sm mute">這輪答錯的：</div><div class="wl">${w.slice(0,20).map(c=>`<span class="jp" lang="ja">${esc(c.w||c.g||c.p)}</span>`).join('')}</div>`:''}</div><div class="btns"><a class="btn pri" href="#today">回到今天</a><button id="rvagain">再來一輪</button></div>`;box=null;$('#rvagain').onclick=()=>{location.hash='#review';dispatchEvent(new Event('hashchange'))};typeof d==='function'&&d(ses)}
export function quit(){Q=[];box=null}
export const running=()=>!!box&&Q.length>0;
document.addEventListener('click',e=>{if(!box||!box.contains(e.target))return;const b=e.target.closest('button');if(!b)return;
  if(b.id==='rvnext'){qi++;render()}else if(b.id==='rvok')check();else if(b.id==='rvno')check(true);else if(b.id==='rvquit'){qi=Q.length;finish()}
  else if(b.dataset.m!=null&&step==='ask'){const c=Q[qi].c;show(b.dataset.m===c.m,b.dataset.m===c.m?'答對':'你選了「'+b.dataset.m+'」')}});
document.addEventListener('keydown',e=>{if(!box||e.isComposing)return;if(e.key==='Enter'&&e.target.id==='ans'&&step==='ask'){e.preventDefault();check()}else if(/^[1-4]$/.test(e.key)&&e.target.tagName!=='INPUT'){const o=box.querySelectorAll('.opts button:not(:disabled)')[+e.key-1];o&&o.click()}});
