// 〈終雪〉：冬線文字遊戲的引擎。劇本 ws-e1..8.js，字表 ws-lex.js，聲 ws-snd.js，樣 css/ws.css
// 進度在 S.ws（core.js cleanWs）；學到的字寫入 S.vn.w，和帆待町共用複習。劇本指令一覽：tools/wscheck.mjs
import{$,$$,esc,ruby,toast,confirmBox,dlabel}from'./util.js';
import*as C from'./core.js';import{KANA}from'./kana.js';import{play,stop,url}from'./audio.js';import*as N from'./ws-snd.js';import{LEX,CAST}from'./ws-lex.js';
import{EP as E1}from'./ws-e1.js';import{EP as E2}from'./ws-e2.js';import{EP as E3}from'./ws-e3.js';import{EP as E4}from'./ws-e4.js';import{EP as E5}from'./ws-e5.js';import{EP as E6}from'./ws-e6.js';import{EP as E7}from'./ws-e7.js';import{EP as E8}from'./ws-e8.js';import{EP as E9}from'./ws-e9.js';import{EP as E10}from'./ws-e10.js';import{EP as E11}from'./ws-e11.js';
export const EPS=[E1,E2,E3,E4,E5,E6,E7,E8,E9,E10,E11];   // 加一集：新檔、這兩行、sw.js CORE
C.setWsEps(EPS);export const world=C.world,setWorld=C.setWorld;
const V=()=>C.S.ws,isDone=id=>!!V().done[id],open=i=>i===0||isDone(EPS[i-1].id),nextEp=()=>EPS.find((e,i)=>open(i)&&!isDone(e.id)),epOf=id=>EPS.find(e=>e.id===id);
export const epList=()=>EPS.map((e,i)=>({no:e.no,t:open(i)?e.t:'？？？',done:isDone(e.id),cur:open(i)&&!isDone(e.id)}));
const CN='零一二三四五六七八九十',cn=n=>n<11?CN[n]:String(n);
const PORT=['chi','mio','min'],BGN={black:'開頭',station:'月台',lobby:'戲院大堂',stage:'戲院入面',room:'你間房',window:'窗邊',pier:'碼頭廣播室',cape:'海岬',bus:'巴士上面',stairs:'樓梯',diner:'食堂',front:'戲院門口',yard:'屋頂',slope:'海邊斜路',sloped:'海邊斜路',piern:'碼頭廣播室',boat:'渡輪',boatn:'渡輪',shore:'對岸',studio:'琴室',studiod:'琴室',shrine:'神社',kotatsu:'婆婆屋企',loft:'放映室'};
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ── 假名和雪花 ── */
const RO={},KID={};KANA.forEach(k=>{RO[k.g]=k.r;KID[k.g]=k.id});
const units=t=>String(t).match(/.[ゃゅょャュョァィェォ]?/gu)||[];
const kana=(t,force)=>{const m=V().opt.ro;return units(t).map(u=>{const r=force||RO[u];if(!r||m==='0'||m==='1'&&(C.S.cards[KID[u]]?.s||0)>=2)return esc(u);return`<ruby>${esc(u)}<rt>${r}</rt></ruby>`}).join('')};
const snow=n=>`<span class="ws-n" role="img" aria-label="聽唔清" style="width:${Math.max(1.6,Math.min(7,n*.78)).toFixed(1)}em"></span>`;
const SP=/(\[[^\]]+\]|<[^>]+>|\{[はをへ]\})/,part=x=>x.slice(1,-1).split('|');
const line=(j,K,o={})=>String(j).split(SP).map(x=>{if(!x)return'';if(x[0]==='<')return snow(x.length-2);if(x[0]==='{')return kana(x[1],{は:'wa',を:'o',へ:'e'}[x[1]]);
  if(x[0]==='['){const[id,s]=part(x),t=s||LEX[id]?.j||'';if(!K.has(id))return snow(t.length);const c=`ws-k${o.fresh?.includes(id)?' new':''}`;return o.flat?`<span class="${c}">${kana(t)}</span>`:`<button class="${c}" data-k="${id}">${kana(t)}</button>`}return kana(x)}).join('').replace(/(<span class="ws-n"[^>]*><\/span>)([、。！？…]+)/g,'<span class="nb">$1$2</span>');
const ids=j=>[...String(j).matchAll(/\[(\w+)/g)].map(m=>m[1]),clear=(j,K)=>!/</.test(j)&&ids(j).every(x=>K.has(x));
/* 聽得明的字＝這個故事裡學過的，加站內卡片已記住的 */
const known=()=>{const o=new Set([...(G?.k||[]),...(V().cur?.k||[]),...Object.values(V().fin).flatMap(f=>f.k)]),id=C.IX?.vn?.ids||{};for(const k in LEX)if((C.S.cards[id['s_'+k]]?.s||0)>=2)o.add(k);return o};
const who=s=>CAST[s]?.[0]||s||'';
const say=(s,a,ok=true)=>{N.stopClip();stop();const v=CAST[s]?CAST[s][1]:13;if(!a||!v)return Promise.resolve();const u={v,s:.9,t:a};if(ok){N.voice(2.4);return play([u])}return N.muffle(url(u),C.S.set.rate||1).then(r=>r||play([u]))};
const hearW=k=>{const x=LEX[k];toast(`${x.j}（${x.ro}）：${x.zh}`,3200);N.stopClip();play([{v:2,s:.9,t:x.j}])};
/* ── 狀態 ── */
let el=null,G=null,ep=null,wait=null,timer=0,clock=0,typing=null,log=[],ff=false,playing=false,chT=0,guard=0;
const fresh=e=>{const p=V().fin[EPS[EPS.indexOf(e)-1]?.id];return{c:e.id,n:e.start,i:0,f:{...p?.f,...e.f0},k:[...(p?.k||[])],un:{...p?.un},bg:'black',cg:'',m:'off',ch:null}};
const snap=()=>JSON.parse(JSON.stringify({...G,at:Date.now(),d:C.today()}));
const keep=()=>{if(!G||!playing)return;const v=V();v.cur=snap();v.un={...G.un};v.at=Date.now();C.save()};
const quiet=()=>{clearTimeout(timer);clearInterval(clock);clock=0;typing=null;N.stopClip()};
export function leave(){if(playing){keep();playing=false}quiet();N.bgm('off');wait=null;ff=false;document.body.classList.remove('vn-on','ws-on')}
addEventListener('pagehide',()=>playing&&keep());
document.addEventListener('visibilitychange',()=>{const h=document.visibilityState==='hidden';if(h&&playing){keep();stop();N.stopClip()}N.hush(h||!playing)});
for(const e of['pointerdown','keydown'])addEventListener(e,()=>playing&&N.unlock(),{passive:true});
/* 圖：未到位就由淡藍底頂住，不出爆圖 */
const PR={},load1=n=>PR[n]||(PR[n]=new Promise(r=>{const i=new Image();i.onload=()=>r(n);i.onerror=()=>r('');i.src=`img/ws/${n}.webp`}));
const ahead=()=>{const q=[],go=(n,i,d)=>{for(const c of(ep.nodes[n]||[]).slice(i,i+14)){if(typeof c==='string')continue;if(c.bg&&c.bg!=='black')q.push('bg_'+c.bg);if(c.cg)q.push('cg_'+c.cg);if(c.show&&PORT.includes(c.show[0]))q.push(c.show[0]+'_'+(c.show[1]||'n'));if(PORT.includes(c.s))q.push(c.s+'_'+(c.f||'n'));if(d&&c.go)go(c.go,0,d-1);if(d&&c.pick)c.pick.forEach(p=>go(p.go,0,0))}};go(G.n,G.i,1);[...new Set(q)].slice(0,8).forEach(load1)};
/* ── 版面 ── */
const TOP=[['log','紀錄'],['tape','帶架'],['un','未答'],['save','存檔'],['set','設定'],['out','離開']];
const shell=()=>{el.innerHTML=`<div class="ws" data-bg="${G.bg}"><div class="ws-bg"></div><div class="ws-ch" aria-hidden="true"></div>
  <div class="ws-top"><button data-m="log">紀錄</button><button data-m="tape">帶架<i hidden></i></button><button data-m="un">未答<b></b></button>${isDone(ep.id)?'<button data-m="ff" aria-pressed="false">快轉</button>':''}<button class="mb" data-m="more" aria-expanded="false" aria-label="更多">⋯</button><div class="mo"><button data-m="save">存檔</button><button data-m="set">設定</button><button data-m="out">離開</button></div></div>
  <div class="ws-clock" hidden></div><div class="ws-ui"><div class="ws-mid"></div><div class="ws-box"><p class="ws-who"></p><div class="ws-t" aria-live="polite"></div><div class="ws-f"></div></div></div><div class="ws-ov" hidden></div></div>`;document.body.classList.add('vn-on','ws-on')};
const root=()=>$('.ws',el);
const paint=()=>{const b=$('.ws-bg',el),n=G.cg?'cg_'+G.cg:G.bg==='black'?'':'bg_'+G.bg,d=document.createElement('div');root().dataset.bg=G.cg?'cg':G.bg;if(b.lastChild?.dataset.n===(n||'black'))return;d.className='ly'+(n?'':' blk')+(G.cg?' cg':'');d.dataset.n=n||'black';b.append(d);if(n)load1(n).then(x=>{if(x){const i=new Image();i.alt='';i.src=`img/ws/${x}.webp`;d.append(i)}});setTimeout(()=>{while(b.firstChild&&b.firstChild!==d&&d.isConnected)b.firstChild.remove()},still()?0:900)};
const setCh=c=>{if(c&&!PORT.includes(c[0]))c=null;const b=$('.ws-ch',el),my=++chT,same=b.dataset.w===(c?c[0]:'');G.ch=c;b.dataset.w=c?c[0]:'';b.classList.remove('dim');if(!c){[...b.children].forEach(x=>{x.classList.add('bye');setTimeout(()=>x.remove(),300)});return}
  const k=c[0]+'_'+(c[1]||'n');if(b.lastChild?.dataset.k===k&&!b.lastChild.classList.contains('bye'))return;load1(k).then(x=>x||load1(c[0]+'_n')).then(x=>{if(my!==chT)return;const old=[...b.children];if(x){const i=new Image();i.alt='';i.dataset.k=k;i.className=same&&old.length?'sw':'in';i.src=`img/ws/${x}.webp`;b.append(i)}old.forEach(o=>{if(!same||!x)o.classList.add('bye');setTimeout(()=>o.remove(),300)})})};
const setM=m=>{G.m=m;N.bgm(V().opt.mu==='0'?'off':m)};
const mid=(h,c='')=>{const m=$('.ws-mid',el);m.innerHTML=h;m.className='ws-mid '+c;root().classList.toggle('has',!!h&&/side/.test(c));root().classList.toggle('full',/full/.test(c));m.scrollTop=0};
const box=o=>{const b=$('.ws-box',el),w=o.s?who(o.s):'';b.hidden=!!o.off;b.classList.remove('go');b.dataset.s=o.s||'';$('.ws-who',b).textContent=w;$('.ws-who',b).hidden=!w;$('.ws-f',b).innerHTML=o.f||'';const t=$('.ws-t',b);t.className='ws-t'+(o.html!=null?' jl':'')+(o.s?'':' na');clearTimeout(timer);typing=null;
  if(o.html!=null){t.innerHTML=o.html;return}const s=o.t||'';if(o.now||ff||V().opt.sp==='0'||still()){t.textContent=s;return}
  t.innerHTML='<span></span><span class="gh" aria-hidden="true"></span>';let i=0;const[a,g]=t.children,put=()=>{a.textContent=s.slice(0,i);g.textContent=s.slice(i)};typing=()=>{clearTimeout(timer);i=s.length;put();typing=null};const step=()=>{put();if(i>=s.length){typing=null;return}const c=s[i++];timer=setTimeout(step,/[。！？…]/.test(c)?130:/[，、：]/.test(c)?70:27)};step()};
const note=t=>{$('.ws-note',el)?.remove();const n=document.createElement('div');n.className='ws-note';n.setAttribute('role','status');n.textContent=t;root()?.append(n);setTimeout(()=>n.remove(),2400)};
const push=(s,t,j)=>{log.push({s,t,j});if(log.length>150)log.shift()};
const badge=()=>{const n=Object.keys(G.un).length,b=$('[data-m=un] b',el);if(!b)return;b.textContent=n||'';b.hidden=!n;$('[data-m=tape] i',el).hidden=!shelf().some(x=>x.nw)};
const bars=(s,n=34)=>{let x=7;for(const c of String(s))x=(x*31+c.charCodeAt(0))>>>0;return`<span class="ws-w" aria-hidden="true">${Array.from({length:n},(_,i)=>{x=(x*1103515245+12345)>>>0;return`<i style="--h:${(.14+(x>>>16)%100/118*Math.sin((i+1)/(n+1)*Math.PI)).toFixed(2)}"></i>`}).join('')}</span>`};
/* 計時：頁面隱藏、開著選單時不走 */
const countdown=(ms,tickF,done)=>{clearInterval(clock);let left=ms,last=performance.now();clock=setInterval(()=>{const n=performance.now(),d=Math.min(250,n-last);last=n;if(document.hidden||!$('.ws-ov',el)?.hidden)return;left-=d;tickF&&tickF(Math.max(0,left));if(left<=0){clearInterval(clock);clock=0;done()}},40)};
/* ── 推進 ── */
const clean=()=>{wait=null;clearInterval(clock);clock=0;mid('');const k=$('.ws-clock',el);k.hidden=true;k.innerHTML=''};
const next=()=>{clean();G.i++;run()},jump=n=>{clean();G.n=n;G.i=0;run()};
const tap=f=>{wait=f;$('.ws-box',el).classList.add('go');if(ff)timer=setTimeout(()=>wait===f&&f(),70)};
const halt=()=>{ff=false;const b=$('[data-m=ff]',el);b&&b.setAttribute('aria-pressed',false)};
function run(){if(!playing)return;for(let g=0;g<300;g++){const c=ep.nodes[G.n]?.[G.i];if(c===undefined){console.error('劇本斷了',G.c,G.n,G.i);return}
    if(typeof c==='string'){push('',c);box({t:c});return tap(next)}if(c.s)return speak(c);
    if(c.bg){const mv=c.bg!==G.bg||G.cg;G.bg=c.bg;G.cg='';if(mv)setCh(null);paint();ahead()}if(c.cg){G.cg=c.cg;setCh(null);paint()}if(c.m)setM(c.m);if(c.snd)c.snd==='theme'?N.theme(V().mel):N.sfx(c.snd);
    if(c.set&&!c.pick)Object.assign(G.f,c.set);if(c.un){if(!G.un[c.un])note('多咗一條未答');G.un[c.un]=c.t||'';badge()}if(c.unx){delete G.un[c.unx];badge()}if(c.hide)setCh(null);
    if(c.show){setCh(c.show);const nx=ep.nodes[G.n][G.i+1];if(nx?.show&&!ff){box({off:1});wait=next;timer=setTimeout(()=>wait===next&&next(),1000);return}}
    if(c.iff){if(String(G.f[c.iff[0]]??'')===String(c.iff[1])){G.n=c.go;G.i=0}else G.i++;continue}
    if(c.rec)return rec(c);if(c.learn)return learn(c);if(c.pick)return pick(c);if(c.plan)return plan(c,0);if(c.tape)return tape(c);if(c.pool)return tiles(c);if(c.notes)return notes(c);if(c.pause)return pause(c);if(c.end)return end();
    if(c.go){G.n=c.go;G.i=0;if(G.bg)ahead();continue}G.i++}console.error('劇本打圈',G.c,G.n)}
function speak(c){if(PORT.includes(c.s)&&!G.cg)setCh([c.s,c.f||'n']);else if(c.s!=='you'&&!CAST[c.s])$('.ws-ch',el).classList.add('dim');push(c.s,c.t,c.j);
  if(c.j==null){box({s:c.s,t:c.t});return tap(next)}const K=known(),ok=clear(c.j,K);
  box({s:c.s,html:`<span lang="ja">${line(c.j,K)}</span>${ok&&c.zh?`<small class="zh">${esc(c.zh)}</small>`:''}`,f:c.a?'<button data-again>再聽</button>':''});if(!ff&&V().opt.au!=='0')say(c.s,c.a,ok);tap(next)}
/* 錄音掣：這一格不按，就錯過了 */
const gain=(id,d)=>{const v=V();if(!v.tp[id])v.tp[id]=C.learnDay();if(d!=null)v.lt[id]=d};
function rec(c){push('',c.t);box({t:c.t,f:`<button class="ws-rec" data-rec aria-label="錄低：${esc(c.n)}"><i></i><span>錄</span></button>`});if(!ff)N.sfx(c.rec);guard=Date.now()+700;tap(next);
  wait.rec=()=>{const b=$('[data-rec]',el);if(!b||b.disabled)return;b.disabled=true;b.classList.add('ok');$('span',b).textContent='錄到';N.sfx('click');G.f['r_'+c.rec]=1;gain(`${ep.id}r_${c.rec}`);keep();guard=0}}
/* 學字：對上一句，雪花變清 */
function learn(c){const nw=c.learn.filter(x=>!known().has(x)),v=V();c.learn.forEach(x=>{if(!G.k.includes(x))G.k.push(x);const k=C.IX.vn?.ids['s_'+x];if(k&&!C.S.vn.w[k]){C.S.vn.w[k]=C.learnDay();C.S.vn.at=Date.now()}});keep();badge();const K=known(),pv=log.slice(-8).reverse().find(x=>x.j&&ids(x.j).some(i=>c.learn.includes(i)));
  if(PORT.includes(c.by)&&!G.cg&&G.ch?.[0]!==c.by)setCh([c.by,'n']);push(c.by||'',c.t);
  mid(`<div class="ws-learn">${pv?`<p class="jl" lang="ja">${line(pv.j,K,{flat:1,fresh:nw.length?nw:c.learn})}</p>`:''}<div>${c.learn.map(x=>`<button data-k="${x}"><b lang="ja">${kana(LEX[x].j)}</b><span>${esc(LEX[x].zh)}</span></button>`).join('')}</div></div>`,'side');box({s:c.by,t:c.t});if(!ff){N.stopClip();play(c.learn.map(x=>({v:2,s:.9,t:LEX[x].j})))}tap(next)}
function pick(c){halt();if(c.q){push('',c.q);box({t:c.q,now:1})}else box({off:1});const lim=c.sec&&V().opt.tm!=='0',mute=c.sec&&!lim;
  mid(`<div class="ws-pick" role="group" aria-label="選擇">${c.pick.map((p,i)=>`<button data-p="${i}">${p.j?`<b lang="ja">${line(p.j,new Set(Object.keys(LEX)),{flat:1})}</b>${p.zh?`<small>${esc(p.zh)}</small>`:''}`:`<span>${esc(p.t)}</span>`}${p.lose?`<small class="ls">${esc(p.lose)}</small>`:''}</button>`).join('')}${mute?'<button data-p="non"><span>唔出聲</span></button>':''}</div>`,'side');
  const go=i=>{const p=i==='non'?c.non:c.pick[i];if(!p)return;if(p.set)Object.assign(G.f,p.set);if(i==='non')push('','你冇出聲。');else{push('you',p.t||p.zh||'',p.j);if(p.j)say('you',p.a)}N.sfx('tick');jump(p.go);keep()};wait={pick:go};
  if(lim){const k=$('.ws-clock',el);k.hidden=false;k.innerHTML=bars('三秒'+G.n,64)+bars('三秒'+G.n,64);const b=k.lastChild;k.style.setProperty('--p',1);countdown(c.sec*1000+400,l=>k.style.setProperty('--p',Math.min(1,l/(c.sec*1000)).toFixed(3)),()=>go('non'))}}
/* 今晚去邊：場次牌 */
function plan(c,n){halt();const t=c.nights[n],k=c.plan+'_'+n;box({off:1});const draw=s=>{mid(`<div class="ws-plan"><p class="hd"><b>${esc(t.n)}</b><span>${c.nights.length>1?`第 ${n+1} 晚，共 ${c.nights.length} 晚`:'今晚'}</span></p>${t.o.map((o,i)=>`<button data-o="${i}"${s!=null?' disabled':''} class="${s==null?'':i===s?'on':'off'}"><i>${s==null?'開場':i===s?'你去':'照演'}</i><span><b>${esc(o.t)}</b>${s!=null&&i!==s?'<small>呢件事今晚照樣會發生，你唔喺度。</small>':o.d?`<small>${esc(o.d)}</small>`:''}</span></button>`).join('')}<p class="ft">${s==null?'兩場同一時間。你得一個人。':'<button class="pri" data-go>就去呢度</button>'}</p></div>`,'full')};draw();
  wait={plan:i=>{const o=t.o[i];G.f[k]=o.k;N.sfx('tick');push('',`${t.n}：${o.t}`);draw(i);$('[data-go]',el).focus({preventScroll:true});wait={ok:()=>{if(n+1<c.nights.length)return plan(c,n+1);if(ep.nodes[G.n][G.i+1]===undefined&&o.go)jump(o.go);else next();keep()}}}}}
/* 回帶 */
const reel=x=>`<g transform="translate(${x} 66)"><g class="rl"><circle r="21"/><path d="M0-21V-10M18.200 10.500 8.700 5M-18.200 10.500-8.700 5"/><circle class="h" r="7"/></g></g>`;
const deck=t=>`<div class="ws-deck"><svg viewBox="0 0 300 134" aria-hidden="true"><rect class="b" x="2" y="2" width="296" height="130" rx="10"/><rect class="l" x="18" y="14" width="264" height="84" rx="5"/><rect class="w" x="60" y="41" width="180" height="50" rx="25"/><path class="tp" d="M95 87q55 6 110 0"/>${reel(95)}${reel(205)}<path class="b2" d="M74 131l8-21h136l8 21"/></svg><p>${esc(t)}</p></div>`;
const seg=(l,K,at)=>`<button class="ws-seg" data-seg="${at}">${bars((l.j||l.t)+at,22)}<span>${l.j?`<em>${esc(who(l.s))}</em><span class="jl" lang="ja">${line(l.j,K,{flat:1})}</span>${clear(l.j,K)&&l.zh?`<small>${esc(l.zh)}</small>`:''}`:esc(l.t)}</span></button>`;
const runSeg=(l,b)=>{const d=$('.ws-deck',el);$$('.ws-seg.on',el).forEach(x=>x.classList.remove('on'));b?.classList.add('on');d?.classList.add('run');const my=runSeg.t=(runSeg.t||0)+1,off=()=>{if(my===runSeg.t){b?.classList.remove('on');d?.classList.remove('run')}};if(l.j&&l.a)say(l.s,l.a,clear(l.j,known())).then(()=>setTimeout(off,300));else{N.stopClip();stop();N.sfx('hiss');setTimeout(off,2300)}};
const lit=(t,K)=>t.lines.reduce((a,l)=>a+(l.j?ids(l.j).filter(x=>K.has(x)).length:0),0);
function tape(c){halt();const T=c.tape,K=known(),id=`${ep.id}t_${G.n}_${G.i}`;let n=0;box({off:1});if(c.q)push('',c.q);N.sfx('click');gain(id,lit(T,K));
  mid(`<div class="ws-tape">${deck(T.t)}${c.q?`<p class="q">${esc(c.q)}</p>`:''}<div class="sg"></div><div class="ac"><button class="pri" data-go></button></div></div>`,'full');
  const more=()=>{const l=T.lines[n],s=$('.sg',el);s.insertAdjacentHTML('beforeend',seg(l,K,n));push(l.s||'',l.j?'':l.t,l.j);n++;const b=s.lastChild;s.scrollTop=s.scrollHeight;b.scrollIntoView({block:'nearest'});runSeg(l,b);$('[data-go]',el).textContent=n<T.lines.length?`播下一段（${n}／${T.lines.length}）`:'停低'};more();
  wait={ok:()=>{if(n<T.lines.length)return more();N.sfx('click');stop();next();keep()},seg:i=>runSeg(T.lines[i],$(`[data-seg="${i}"]`,el))}}
/* 喺霧窗寫字；冇 fog 就是普通砌句 */
function tiles(c){halt();let on=[],msg='';const P=c.pool,ans=[].concat(c.ans),t=x=>kana(x,x==='は'&&P.length>6?'wa':0);
  const draw=()=>{mid(`<div class="ws-fog${c.fog?'':' dry'}"><div class="gl" aria-label="你寫嘅字" lang="ja">${on.length?on.map((i,k)=>`<button data-off="${k}" style="--r:${[-4,3,-2,5,-3][k%5]}deg;--y:${[0,7,-4,5,2][k%5]}px">${esc(P[i])}</button>`).join(''):`<span>${c.fog?'玻璃起咗霧。用手指寫。':'逐個撳，砌成一句。'}</span>`}</div><div class="pl">${P.map((x,i)=>`<button data-on="${i}" lang="ja"${on.includes(i)?' disabled':''}>${t(x)}</button>`).join('')}</div><div class="ac">${c.hint?'<button data-tip>提示</button>':''}<button data-wipe${on.length?'':' disabled'}>${c.fog?'抹走':'清走'}</button><button class="pri" data-go${on.length?'':' disabled'}>${c.fog?'寫好':'講出口'}</button></div></div>`,'full fg');msg||c.q?box({t:msg||c.q,now:1}):box({off:1})};draw();
  wait={on:i=>{on.push(i);if(c.fog)N.sfx('squeak');draw()},off:k=>{on.splice(k,1);draw()},tip:()=>{msg=c.hint;draw()},wipe:()=>{on=[];draw()},ok:()=>{if(!on.length)return;if(on.map(i=>P[i]).join('')===ans.join('')){const s=ans.join(c.fog?'':' ');say('you',c.a);push('you','',s);wait=null;$$('.ws-fog button',el).forEach(b=>b.disabled=true);$('.ws-fog',el).classList.add('ok');timer=setTimeout(()=>{next();keep()},still()?60:900)}else{msg=[].concat(c.bad)[0]||'唔啱。';on=[];draw()}}}}
/* 四粒音 */
const DO=['ド','レ','ミ','ソ','ラ','ド','レ','ミ'];
function notes(c){halt();let m=[];if(c.q)push('',c.q);N.bgm('off');
  const draw=()=>{mid(`<div class="ws-notes"><div class="st" aria-label="你彈咗 ${m.length} 粒">${[0,1,2,3].map(i=>`<i class="${m[i]==null?'':'on'}" style="--v:${m[i]??3}">${m[i]==null?'':DO[m[i]]}</i>`).join('')}</div><div class="ks">${DO.map((d,i)=>`<button data-nt="${i}" aria-label="${d}"${m.length>3?' disabled':''}><span>${d}</span></button>`).join('')}</div><div class="ac"><button data-wipe${m.length?'':' disabled'}>重彈</button><button class="pri" data-go${m.length>3?'':' disabled'}>就係咁</button></div></div>`,'full');c.q?box({t:c.q,now:1}):box({off:1})};draw();
  wait={nt:i=>{if(m.length>3)return;N.key(i);m.push(i);draw();if(m.length===4)timer=setTimeout(()=>N.theme(m,'bare'),800)},wipe:()=>{clearTimeout(timer);m=[];draw()},ok:()=>{if(m.length<4)return;clearTimeout(timer);V().mel=m;N.setMel(m);if(G.m!=='off')setM(G.m);next();keep()}}}
function pause(c){const q=ff?.3:c.pause;quiet();stop();N.music(false);box({off:1});mid('<div class="ws-flat" role="img" aria-label="冇人出聲"><i></i></div>','full');countdown(q*1000,l=>$('.ws-flat i',el)?.style.setProperty('--p',1-l/(q*1000)),()=>{N.music(V().opt.mu!=='0');next()})}
/* ── 一集完 ── */
const wordsOf=e=>[...new Set(Object.values(e.nodes).flat().flatMap(c=>c?.learn||[]))];
const openW=()=>!!C.S.units.K4||Object.keys(C.S.units).some(u=>/^n\d-/.test(u));
function end(){const v=V(),e=ep,g=G,nx=EPS[EPS.indexOf(e)+1];if(!v.done[e.id])v.done[e.id]=C.learnDay();v.fin[e.id]=snap();v.un={...g.un};v.cur=null;v.at=Date.now();playing=false;quiet();N.bgm('off');C.save();C.tickHref('#town');document.body.classList.remove('vn-on','ws-on');
  const got=(e.paths||[]).map(([k,o])=>o[g.f[k]]).filter(Boolean),ms=Object.entries(e.miss||{}).filter(([k])=>!g.f['r_'+k]),W=wordsOf(e).filter(k=>g.k.includes(k));
  el.innerHTML=`<div class="ws-end"><section><p class="no">第${cn(e.no)}集　完</p><h1>${esc(e.cliff).replace(/[^。！？]+[。！？」]*/g,'<span>$&</span>')}</h1>${nx?`<button class="nx" data-nx><b>下一集</b><span>第${cn(nx.no)}集　${esc(nx.t)}</span></button>`:`<p class="soon">第${cn(EPS.length+1)}集寫緊。</p>`}</section>
  <div class="wrap nar">${got.length?`<h2>你揀咗</h2><ul>${got.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${ms.length?`<h2>冇錄到</h2><ul class="lost">${ms.map(([,t])=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
  ${W.length?`<h2>${W.length} 個字入咗複習</h2><div class="wds">${W.map(k=>`<button data-k="${k}"><b lang="ja">${ruby(LEX[k].card[0])}</b><span>${esc(LEX[k].zh)}</span></button>`).join('')}</div>${openW()?'':'<p class="mute">等你學完平假名（課程第 4 天），佢哋就會喺複習出現。</p>'}`:''}<div class="btns l"><button data-home>返去標題</button><a class="btn" href="#today">今日嘅功課</a></div></div></div>`;scrollTo(0,0);
  el.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.k)return hearW(b.dataset.k);if(b.dataset.nx!=null){G=fresh(nx);return begin(1)}if(b.dataset.home!=null){title(el);scrollTo(0,0)}}}
/* ── 選單 ── */
const ov=h=>{const o=$('.ws-ov',el);if(!o)return;o.innerHTML=h?`<div class="ws-pan" role="dialog" aria-modal="true"><button class="x" data-x aria-label="閂埋">✕</button>${h}</div>`:'';o.hidden=!h;h?$('[data-x]',o).focus({preventScroll:true}):(stop(),N.stopClip())};
const slotT=s=>{const e=s&&epOf(s.c);return e?`第${cn(e.no)}集・${BGN[s.bg]||''}<br><small>${dlabel(s.d)}</small>`:'空'};
/* 帶架：錄過的聲和回帶；新學的字令舊帶變清，就有一點 */
const shelf=()=>{const v=V(),K=known(),o=[];for(const id of Object.keys(v.tp)){const[,w,k,x]=id.match(/^(w\d+)([rt])_(\w+)$/)||[],e=epOf(w);if(!e)continue;if(k==='r'){const c=Object.values(e.nodes).flat().find(c=>c?.rec===x);if(c)o.push({id,e,t:c.n,rec:x})}else{const[,nn,i]=x.match(/^(\w+)_(\d+)$/)||[],c=e.nodes[nn]?.[+i];if(c?.tape){const n=lit(c.tape,K);o.push({id,e,t:c.tape.t,T:c.tape,n,nw:n>(v.lt[id]||0)})}}}return o.sort((a,b)=>a.e.no-b.e.no||!!a.rec-!!b.rec)};
let SH=[];const menu={
 log:()=>{const K=known();ov(`<h2>紀錄</h2><div class="ws-log">${log.map(x=>`<p${x.s?'':' class="na"'}>${x.s?`<b>${esc(who(x.s))}</b>`:''}${x.j?`<span class="jl" lang="ja">${line(x.j,K,{flat:1})}</span>`:esc(x.t||'')}</p>`).join('')}</div>`);const p=$('.ws-pan',el);p.scrollTop=p.scrollHeight},
 tape:()=>{SH=shelf();ov(`<h2>帶架</h2>${SH.length?`<p class="mute">學識多啲字，舊帶會聽得清啲。有點嗰啲，同上次唔同咗。</p>${SH.map((x,i)=>`<div class="ws-sh"><h3>${x.nw?'<i class="dot" role="img" aria-label="有新聽得清嘅字"></i>':''}${esc(x.t)}<small>第${cn(x.e.no)}集</small></h3>${x.rec?`<button class="ws-seg" data-sh="${i}">${bars(x.t,22)}<span>再聽</span></button>`:x.T.lines.map((l,n)=>seg(l,known(),i+'.'+n)).join('')}</div>`).join('')}`:'<p>未有帶。見到紅色「錄」掣，撳落去，就會留喺呢度。</p>'}`);const v=V();let ch=0;SH.forEach(x=>{if(x.nw){v.lt[x.id]=x.n;ch=1}});if(ch){v.at=Date.now();C.save();playing&&badge()}},
 un:()=>{const u=Object.values(G?G.un:V().un);ov(`<h2>未答</h2>${u.length?`<p class="mute">呢啲問題，你仲未答。</p><ul class="ws-un">${u.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'<p>暫時冇人等緊你答。</p>'}`)},
 save:()=>ov(`<h2>存檔</h2><p class="mute">平時會自動存。想試另一個選擇之前，可以喺度留一格。</p><div class="ws-sl">${[0,1,2].map(i=>{const s=V().slots[i];return`<div><b>${i+1}</b><span>${slotT(s)}</span><button data-sv="${i}">存入</button><button data-ld="${i}"${s&&epOf(s.c)?'':' disabled'}>讀取</button></div>`}).join('')}</div>`),
 set:()=>{const o=V().opt,sg=(k,l,a)=>`<h3>${l}</h3><div class="seg">${a.map(([v,t])=>`<button data-opt="${k}" data-v="${v}" aria-pressed="${o[k]===v}">${t}</button>`).join('')}</div>`;ov('<h2>設定</h2>'+sg('tm','三秒計時',[['1','三秒唔答，當你冇出聲'],['0','唔計時']])+sg('ro','假名上面嘅讀音',[['1','淨係標我未學嘅'],['2','全部標'],['0','唔標']])+sg('au','日文自動讀出嚟',[['1','讀'],['0','唔讀']])+sg('mu','音樂',[['1','開'],['0','熄']])+sg('sp','文字',[['1','逐個字出'],['0','即刻出晒']]))},
 ff:()=>{ff=!ff;$('[data-m=ff]',el).setAttribute('aria-pressed',ff);if(ff){typing&&typing();if(typeof wait==='function'){const f=wait;wait=null;f()}}},
 more:()=>{const t=$('.ws-top',el),o=t.classList.toggle('op');$('.mb',t).setAttribute('aria-expanded',o)},
 out:()=>{title(el);scrollTo(0,0)}};
const common=D=>{if(D.x!=null)return ov(''),1;if(D.k)return hearW(D.k),1;if(D.sh!=null){const x=SH[+D.sh];if(!N.sfx(x.rec))N.theme(V().mel);return 1}if(D.ld!=null){const s=V().slots[+D.ld];if(s){stop();load(s)}return 1}
  if(D.seg?.includes('.')){const[i,n]=D.seg.split('.').map(Number);return runSeg(SH[i].T.lines[n],$(`[data-seg="${D.seg}"]`,el)),1}};
/* ── 入場 ── */
function load(s){G=JSON.parse(JSON.stringify(s));begin()}
function begin(first){quiet();ep=epOf(G.c)||EPS[0];if(!ep.nodes[G.n]?.[G.i]){G.n=ep.start;G.i=0}playing=true;ff=false;wait=null;log=[];N.unlock();N.setMel(V().mel);N.music(V().opt.mu!=='0');const c=G.ch;shell();paint();setCh(c);badge();bind();scrollTo(0,0);ahead();
  const go=()=>{$('.ws-tc',el)?.remove();setM(G.m);run()};if(!first)return go();box({off:1});keep();N.sfx('click');root().insertAdjacentHTML('beforeend',`<div class="ws-tc"><p>第${cn(ep.no)}集</p><h2>${esc(ep.t)}</h2></div>`);const f=()=>{wait=null;clearTimeout(timer);go()};wait=f;timer=setTimeout(()=>wait===f&&f(),2800)}
function advance(){if(!$('.ws-ov',el)?.hidden||Date.now()<guard&&!typing)return;if(typing){guard=guard?Date.now()+350:0;return typing()}if(typeof wait==='function'){const f=wait;wait=null;guard=0;f()}else wait?.ok&&!wait.on&&!wait.nt&&wait.ok()}
function bind(){el.onclick=e=>{const b=e.target.closest('button,a'),D=b?.dataset||{};if(!playing)return;if(D.m!=='more'&&$('.ws-top.op',el)){$('.ws-top',el).classList.remove('op');$('.mb',el).setAttribute('aria-expanded',false);if(!b)return}
  if(!b){if(e.target.closest('.ws-pan'))return;if(e.target.closest('.ws-ov'))return ov('');return typeof wait==='function'||typing?advance():0}if(b.tagName==='A')return;if(D.m)return menu[D.m]();if(common(D))return;
  if(D.sv!=null){V().slots[+D.sv]=snap();keep();menu.save();return toast('存咗')}if(D.opt){V().opt[D.opt]=D.v;if(D.opt==='mu'){N.music(D.v!=='0');setM(G.m)}keep();return menu.set()}
  if(D.again!=null){const c=ep.nodes[G.n][G.i];return say(c.s,c.a,clear(c.j,known()))}if(!wait)return;if(D.rec!=null)return wait.rec?.();
  if(D.p!=null)return wait.pick?.(D.p==='non'?'non':+D.p);if(D.o!=null)return wait.plan?.(+D.o);if(D.seg!=null)return wait.seg?.(+D.seg);if(D.on!=null)return wait.on?.(+D.on);if(D.off!=null)return wait.off?.(+D.off);if(D.nt!=null)return wait.nt?.(+D.nt);if(D.tip!=null)return wait.tip?.();if(D.wipe!=null)return wait.wipe?.();if(D.go!=null)return wait.ok?.()}}
document.addEventListener('keydown',e=>{if(!playing||e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;const o=!$('.ws-ov',el)?.hidden;if(e.key==='Escape'){e.preventDefault();return o?ov(''):menu.set()}if(o)return;
  if((e.key===' '||e.key==='Enter')&&!e.target.closest?.('button,a')){e.preventDefault();return e.repeat?0:advance()}if(e.key==='r'&&wait?.rec)return wait.rec();
  if(/^[1-8]$/.test(e.key)){const i=+e.key-1;if(wait?.pick)$$('.ws-pick button',el)[i]?.click();else if(wait?.plan)$$('.ws-plan [data-o]',el)[i]?.click();else if(wait?.nt)wait.nt(i)}});
/* ── 標題畫面 ── */
export function title(e){leave();el=e;G=null;ep=null;N.setMel(V().mel);const v=V(),c=v.cur&&epOf(v.cur.c)?v.cur:null,cc=c&&epOf(c.c),nx=nextEp(),h=cc||nx,tp=Object.keys(v.tp).length;
  el.innerHTML=`<section class="ws-title"><picture><source media="(max-width:759px)" srcset="img/ws/key-m.webp"><img src="img/ws/key.webp" alt="終雪。落雪，兩個女仔，一個望向畫外，一個低頭"></picture><h1 class="vh1">終雪</h1><div class="mn">${c?`<button class="pri" data-go="c"><b>繼續</b><span>第${cn(cc.no)}集　${esc(cc.t)}</span></button>`:nx?`<button class="pri" data-go="n" data-c="${nx.id}"><b>開始</b><span>第${cn(nx.no)}集　${esc(nx.t)}</span></button>`:`<p>第${cn(EPS.length+1)}集寫緊。</p>`}</div></section>
  <div class="wrap nar ws-hm">${h?`<p class="ld">${esc(h.ld)}</p>`:''}<h2>集數</h2><ol>${EPS.map((x,i)=>{const d=isDone(x.id),o=open(i),cu=cc===x;return`<li class="${d?'dn':o?'cur':''}"><b>${x.no}</b><span>${o?esc(x.t):'？？？'}<small>${cu?`停咗喺${BGN[c.bg]||'中間'}`:d?'玩完咗':o?'大約八分鐘':'玩完上一集先開'}</small></span>${o&&(d||cu)?`<button data-go="n" data-c="${x.id}">由頭玩</button>`:''}</li>`}).join('')}</ol>
  ${tp?`<h2>帶架</h2><p>你錄咗 ${tp} 段聲。學識多啲字之後，再聽會唔同。</p><div class="btns l"><button data-shelf>開帶架</button></div>`:''}${v.slots.some(s=>s&&epOf(s.c))?`<h2>存檔</h2><div class="ws-sl">${v.slots.map((s,i)=>s&&epOf(s.c)?`<div><b>${i+1}</b><span>${slotT(s)}</span><i></i><button data-ld="${i}">讀取</button></div>`:'').join('')}</div>`:''}
  <h2>點玩</h2><p>你唔識日文。未學過嘅字，喺你耳仔係雪花聲；學識一個，佢就會著燈，之前錄低嘅聲亦會變清楚。學過嘅字會入複習。</p><p>見到紅色「錄」掣，要喺撳落一格之前錄，過咗就冇。有啲問題得三秒，唔出聲都係一個答案；設定可以熄計時。</p><p class="mute">撳畫面、空白鍵或者 Enter 行落去，數字鍵揀選項，Esc 開設定。有聲會好好多。</p>
  <h2>內容提示</h2><p>成人向故事，之後有重口劇情。有感情線嘅角色全部係成年人，冇露骨畫面。人物、地方同事件都係虛構。</p></div><div class="ws-ov" hidden></div>`;
  $$('img',el).forEach(i=>i.onerror=()=>{i.closest('.ws-title').classList.add('noimg');i.remove()});
  el.onclick=async ev=>{const b=ev.target.closest('button');if(!b){if(ev.target.classList.contains('ws-ov'))ov('');return}const D=b.dataset;if(common(D))return;if(D.shelf!=null){N.unlock();N.hush(false);return menu.tape()}if(D.go==='c')return load(v.cur);
    if(D.go==='n'){if(v.cur&&!await confirmBox('由頭玩會蓋過自動存檔。手動存檔、帶架同學過嘅字唔會郁。','由頭玩'))return;G=fresh(epOf(D.c)||EPS[0]);begin(1)}}}
/* 今天頁、頂欄 */
export function hero(){const v=V(),cc=v.cur&&epOf(v.cur.c),n=cc||nextEp();return{k:n?`第${cn(n.no)}集　${n.t}`:`第${cn(EPS.length)}集　完`,word:'終雪',l:cc?'繼續':n?'開始':'睇返集數',d:cc?`你停咗喺${BGN[v.cur.bg]||'中間'}。${n.ld}`:n?n.ld:`第${cn(EPS.length+1)}集寫緊。錄低咗嘅聲喺帶架等你。`}}
const ICO={town:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.500 3 3.500 7 3.500 12.500S7 21 12 21s8.500-3 8.500-8.500S17.500 3 12 3Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.600" cy="10.500" r="1.400"/><circle cx="15.400" cy="10.500" r="1.400"/><ellipse cx="12" cy="13.600" rx="1.700" ry="1.200"/><path d="M12 14.500q-.8 2.300-3 1.700M12 14.500q.8 2.300 3 1.700M6.500 14l-4-.8M6.600 16l-3.700 1.300M17.500 14l4-.8M17.400 16l3.700 1.300" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"/></svg>',winter:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9.500 3.500 12 6l2.500-2.500M9.500 20.500 12 18l2.500 2.500M3.500 10.500 6.800 9.600 6 6.200M20.500 13.500l-3.300.9.8 3.400M20.500 10.500l-3.300-.9.8-3.400M3.500 13.500l3.300.9-.8 3.400" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
/* 按鈕顯示「會去的那邊」 */
export function worldBtn(){const b=$('#world');if(!b)return;const to=world()==='winter'?'town':'winter',l=to==='town'?'轉去帆待町':'轉去〈終雪〉';b.innerHTML=ICO[to];b.setAttribute('aria-label',l);b.title=l}
