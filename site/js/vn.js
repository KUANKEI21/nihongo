// 帆待町：文字遊戲的引擎。劇本在 vn-ch*.js，畫在 vn-art.js
// 進度存在 S.vn：cur＝自動存檔　slots＝手動存檔三格　w＝學過的字（進複習）　done＝完成的章　r＝走過的線
import{$,$$,esc,ruby,plain,toast,confirmBox,shuffle,dlabel}from'./util.js';
import*as C from'./core.js';import{KANA}from'./kana.js';import{play,stop}from'./audio.js';import{bg,cast,photo}from'./vn-art.js';
import{CH as C1,LEX,CAST,ALIAS,ECHO}from'./vn-ch1.js';
export const CHS=[C1];const NEXT={no:2,word:'だれ'};
const V=()=>C.S.vn||(C.S.vn=C.cleanVn({}));
export const vnDone=id=>!!V().done[id];
/* ── 假名底下的羅馬字：預設只標未學會的假名 ── */
const RO={},KID={};KANA.forEach(k=>{RO[k.g]=k.r;KID[k.g]=k.id});
const knowK=g=>(C.S.cards[KID[g]]?.s||0)>=2;
const units=t=>String(t).match(/.[ゃゅょャュョァィェォ]?/gu)||[];
const kana=(t,force)=>{const m=V().opt.ro;return units(t).map(u=>{let r=force||RO[u];if(!r||m==='0'||m==='1'&&!force&&knowK(u))return esc(u);return`<ruby>${esc(u)}<rt>${r}</rt></ruby>`}).join('')};
/* 日文一句：學過的字亮起，未學的字糊成一片 */
const wave=n=>`<span class="vn-w" role="img" aria-label="聽不清的一段">${'〜'.repeat(Math.max(2,Math.min(7,Math.round(n*.6))))}</span>`;
const line=(j,known,flat)=>j.split(/(\[[^\]]+\]|<[^>]+>|\{は\}|\{を\})/).map(x=>{if(!x)return'';
  if(x[0]==='<')return wave(x.length-2);if(x==='{は}')return kana('は','wa');if(x==='{を}')return kana('を','o');
  if(x[0]==='['){const[id,s]=x.slice(1,-1).split('|'),t=s||LEX[id].j;return known.has(id)||id==='roe'?(flat?`<span class="vn-k">${kana(t)}</span>`:`<button class="vn-k" data-k="${id}">${kana(t)}</button>`):wave(t.length)}return kana(x)}).join('');
/* ── 狀態 ── */
let el=null,G=null,ch=null,wait=null,timer=0,typing=null,log=[],ff=false,playing=false;
const fresh=()=>({c:'c1',n:C1.start,i:0,f:{},a:{},k:[],u:[],q:0,bg:'desk',ch:null});
const known=()=>new Set(G.k);
const snap=()=>JSON.parse(JSON.stringify({...G,at:Date.now(),d:C.today()}));
const keep=()=>{if(!G||!playing)return;V().cur=snap();V().at=Date.now();C.save()};
export function leave(){if(playing){keep();playing=false}clearTimeout(timer);typing=null;wait=null;ff=false;document.body.classList.remove('vn-on')}
addEventListener('pagehide',()=>playing&&keep());document.addEventListener('visibilitychange',()=>document.visibilityState==='hidden'&&playing&&keep());
const who=s=>ALIAS[s]&&G&&!G.f[ALIAS[s][0]]?ALIAS[s][1]:CAST[s]?.[0]||'';const voice=s=>CAST[s]?.[1]||13;
const say=(s,a)=>{if(a&&V().opt.au!=='0')play([{v:voice(s),s:.9,t:a}])};
/* ── 版面 ── */
const shell=()=>{el.innerHTML=`<div class="vn"><div class="vn-bg"></div><div class="vn-ch" aria-hidden="true"></div><div class="vn-top"><button data-m="log">紀錄</button><button data-m="save">存檔</button><button data-m="set">設定</button>${vnDone(ch.id)?'<button data-m="ff" aria-pressed="false">快轉</button>':''}<a href="#town">離開</a></div><div class="vn-mid"></div><div class="vn-box"><p class="vn-n"></p><div class="vn-t" aria-live="polite"></div><div class="vn-h" hidden></div><div class="vn-f"></div></div><div class="vn-ov" hidden></div></div>`;document.body.classList.add('vn-on');$('.vn',el).style.setProperty('--hh',$('body>header').offsetHeight+'px')};
const setBg=n=>{const b=$('.vn-bg',el);G.bg=n;b.dataset.n=n;b.innerHTML=bg(n)};
const setCh=c=>{const b=$('.vn-ch',el),same=G.ch&&c&&G.ch[0]===c[0]&&b.firstChild;G.ch=c;b.innerHTML=c?cast(c[0],c[1]||'n'):'';b.className='vn-ch'+(c?' '+c[0]:'')+(same?'':' in')};
const mid=h=>{const m=$('.vn-mid',el);m.innerHTML=h;m.classList.toggle('on',!!h);m.style.setProperty('--bh',$('.vn-box',el).offsetHeight+'px');m.classList.toggle('low',/^<div class="vn-(pick|tiles|walk|learn)/.test(h))};
const box=o=>{const b=$('.vn-box',el);b.hidden=!!o.off;b.dataset.s=o.s||'';$('.vn-n',b).textContent=o.s?who(o.s):'';$('.vn-n',b).hidden=!o.s||!who(o.s);$('.vn-h',b).hidden=true;$('.vn-f',b).innerHTML=o.f||'';const t=$('.vn-t',b);t.className='vn-t'+(o.j?' jl':'')+(o.s?'':' na');clearTimeout(timer);typing=null;
  if(o.html!=null){t.innerHTML=o.html;return}
  const s=o.t||'',sp=ff||V().opt.sp==='0'||matchMedia('(prefers-reduced-motion:reduce)').matches;if(sp){t.textContent=s;return}
  t.innerHTML=`<span></span><span class="gh" aria-hidden="true"></span>`;let i=0;const[a,g]=t.children;const put=()=>{a.textContent=s.slice(0,i);g.textContent=s.slice(i)};typing=()=>{clearTimeout(timer);i=s.length;put();typing=null};const run=()=>{put();if(i>=s.length){typing=null;return}i++;timer=setTimeout(run,26)};run()};
const measure=()=>{const m=el&&$('.vn-mid',el),b=el&&$('.vn-box',el);if(m&&b&&b.offsetHeight)m.style.setProperty('--bh',b.offsetHeight+'px')};
const push=(s,t,j)=>{log.push({s,t,j});if(log.length>120)log.shift()};
/* ── 推進 ── */
const next=()=>{wait=null;mid('');G.i++;run()};
const goto_=n=>{wait=null;mid('');G.n=n;G.i=0;run()};
const fx=o=>{if(!o)return;for(const[k,v]of Object.entries(o)){G.a[k]=(G.a[k]||0)+v;if(v>0)note(`${who(k)}記住咗呢件事`)}};
const note=t=>{const o=$('.vn-note',el);if(o){o.textContent=t;return}const n=document.createElement('div');n.className='vn-note';n.textContent=t;$('.vn',el)?.append(n);setTimeout(()=>n.remove(),2600)};
function run(){if(!playing)return;queueMicrotask(measure);for(let g=0;g<80;g++){const c=ch.nodes[G.n]?.[G.i];if(c===undefined){console.error('劇本斷了',G.n,G.i);return}
    if(typeof c==='string'){push('',c);box({t:c});return tap(next)}
    if(c.set)Object.assign(G.f,c.set);if(c.fx&&!c.pick)fx(c.fx);
    if(c.bg){setBg(c.bg);setCh(null);keep();G.i++;continue}
    if(c.hide){setCh(null);G.i++;continue}if(c.show){setCh(c.show);G.i++;continue}
    if(c.iff){if(G.f[c.iff[0]]===c.iff[1]){G.n=c.go;G.i=0}else G.i++;continue}
    if(c.name){const t=c.name.replace('%',V().name||'旅人');push('',t);box({t});return tap(next)}
    if(c.s){speak(c);return}
    if(c.learn)return learn(c);if(c.pick)return pick(c);if(c.tiles)return tiles(c.tiles);if(c.walk)return walk(c.walk);if(c.card)return card(c.card);if(c.photo)return pic();if(c.board)return board(c.board);if(c.read)return readCard(c.read);if(c.ask)return ask(c);if(c.end)return end();
    if(c.go){G.n=c.go;G.i=0;continue}G.i++}}
const tap=f=>{wait=f;$('.vn-box',el).classList.add('go');if(ff)timer=setTimeout(()=>wait===f&&f(),70)};
const PORT=['nagi','akari','wataru','oomori','maru'];
function speak(c){if(PORT.includes(c.s))setCh([c.s,c.f||'n']);push(c.s,c.t,c.j);
  if(c.t!=null){box({s:c.s,t:c.t});return tap(next)}
  const hp=G.f.help;box({s:c.s,j:1,html:line(c.j,known()),f:`<button data-say2>再聽</button>${c.h&&hp?`<button data-hint>${hp==='maru'?'問まる（一條魚）':'問あかり'}</button>`:''}`});if(!ff)say(c.s,c.a);tap(next)}
/* 學字：上一句糊掉的地方會亮起來 */
function learn(c){const id=c.learn,first=id.filter(x=>!G.k.includes(x));first.forEach(x=>G.k.push(x));if(c.by==='maru'){setCh(['maru','talk']);G.q+=first.length}else if(c.by==='akari')setCh(['akari','talk']);
  const v=V();id.forEach(x=>{const k=C.IX.vn?.ids[x];if(k&&!v.w[k])v.w[k]=C.learnDay()});keep();push(c.by||'',c.t);
  mid(`<div class="vn-learn n${id.length}">${id.map(x=>`<button data-k="${x}" data-hear><b lang="ja">${kana(LEX[x].j)}</b><span>${esc(LEX[x].zh)}</span></button>`).join('')}</div>`);box({s:c.by,t:c.t});if(!ff)play(id.map(x=>({v:2,s:.9,t:LEX[x].j})));tap(next)}
function pick(c){ff=false;ffs();const K=known(),L=c.pick.map((p,i)=>({p,i})).filter(({i,p})=>!(p.once&&G.u.includes(p.go)));
  if(c.q){push('',c.q);box({t:c.q});typing&&typing()}$('.vn-box',el).classList.remove('go');
  mid(`<div class="vn-pick" role="group" aria-label="選擇">${L.map(({p,i})=>{const lock=p.need&&!K.has(p.need);return lock?`<button disabled><i lang="ja">〜〜〜</i><small>你仲未識講呢句</small></button>`:`<button data-p="${i}">${p.j?`<b lang="ja">${kana(p.j)}</b>${p.zh?`<small>${esc(p.zh)}</small>`:''}`:esc(p.t)}</button>`}).join('')}</div>`);
  wait={pick:i=>{const p=c.pick[i];if(p.once)G.u.push(p.go);if(p.set)Object.assign(G.f,p.set);push('you',p.t||'',p.j);if(p.j)say('you',p.a||p.j+'。');fx(p.fx);goto_(p.go);keep()}}}
/* 砌一句日文 */
function tiles(t){ff=false;ffs();let on=[];const pool=t.pool.map((x,i)=>[x,i]);let msg='';
  const draw=()=>{mid(`<div class="vn-tiles"><div class="ln" aria-label="你講嘅句子">${on.length?on.map(i=>`<button data-off="${i}" lang="ja">${kana(t.pool[i],t.pool[i]==='は'?'wa':0)}</button>`).join(''):'<span>逐個撳，砌成一句</span>'}</div><div class="pl">${pool.map(([x,i])=>`<button data-on="${i}"${on.includes(i)?' disabled':''} lang="ja">${kana(x,x==='は'?'wa':0)}</button>`).join('')}</div><div class="ac"><button data-tip>提示</button><button class="pri" data-ok${on.length?'':' disabled'}>講出口</button></div></div>`);if(msg)box({t:msg});else{box({t:t.q});typing&&typing()}$('.vn-box',el).classList.remove('go');measure()};draw();
  wait={on:i=>{on.push(i);draw()},off:i=>{on=on.filter(x=>x!==i);draw()},tip:()=>{msg=t.hint;if(G.f.help==='maru')G.q++;draw()},ok:()=>{const s=on.map(i=>t.pool[i]);if(s.join('|')===t.ans.join('|')){say('you',t.a);push('you','',s.map(x=>x==='は'?'{は}':x).join(' '));next();keep()}else{const b=t.bad.find(([w])=>!w||s.includes(w));msg=b[1];on=[];draw()}}}}
/* 跟住日文行路 */
function walk(w){ff=false;ffs();let n=0;const A=[['hidari','M44 24H8M22 8 6 24 22 40','左邊嘅路'],['massugu','M24 44V8M8 22 24 6 40 22','前面嘅路'],['migi','M4 24H40M26 8 42 24 26 40','右邊嘅路']];
  const draw=m=>{mid(`<div class="vn-walk"><p class="jl" lang="ja">${line(w.j,known())}</p><p>第 ${n+1} 個路口，共 ${w.steps.length} 個</p><div>${A.map(([k,d,l])=>`<button data-d="${k}" aria-label="${l}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div></div>`);box({t:m||'大森講過嘅三個字，順住次序行。行邊條路？'});$('.vn-box',el).classList.remove('go');measure()};draw();say('oomori',w.a);
  wait={dir:k=>{const s=w.steps[n];if(k===s.ok){n++;if(n>=w.steps.length){next();keep()}else draw(['行啱咗。前面又有個路口。','海豹點咗下頭。又一個路口。'][n-1])}else draw(s.bad[k]+' 你行返轉頭。')}}}
/* 明信片 */
const cardH=v=>{const full=G.f.full,K=known();return`<div class="vn-card"><div class="to"><small>POST CARD</small><p>${esc(V().name||'旅人')}</p></div><div class="msg jl" lang="ja">${v===1?`${line('ほまちで ',K)}${line('[matte] ',K)}${full?line('[imasu]。',K):'<span class="smear" role="img" aria-label="俾雨水化開咗嘅幾個字"></span>'}`:line('[kyou]、[eki]に いました。',K)}</div><div class="st"><span lang="ja">民宿<br>かぜまち</span></div></div>`};
function card(v){box({off:1});mid(cardH(v)+'<p class="vn-tip">撳一下繼續</p>');tap(next)}
function readCard(ids){mid(cardH(2));box({t:'逐個撳你認得嘅字。'});$('.vn-box',el).classList.remove('go');const need=new Set(ids);wait={k:id=>{need.delete(id);if(!need.size){box({t:'兩個字你都識。淨返最尾嗰個。'});tap(next)}}}}
function pic(){box({off:1});mid(`<div class="vn-photo">${photo()}</div><p class="vn-tip">撳一下繼續</p>`);tap(next)}
function board(j){mid(`<div class="vn-board jl" lang="ja">${line(j,known())}</div>`);box({t:'門頂塊木板咁寫。'});tap(next)}
function ask(c){box({t:c.t});typing&&typing();$('.vn-box',el).classList.remove('go');mid(`<form class="vn-ask"><label>你嘅名<input id="vnm" maxlength="12" autocomplete="off" value="${esc(V().name||'')}" placeholder="旅人"></label><button class="pri">就係呢個</button><p>淨係存喺呢部裝置嘅進度入面。唔填都得。</p></form>`);$('.vn-ask',el).onsubmit=e=>{e.preventDefault();V().name=C.vnName($('#vnm').value)||'旅人';next();keep()};wait={}}
/* 一章完 */
function end(){const v=V(),id=ch.id,first=!v.done[id];if(first)v.done[id]=C.learnDay();v.r[G.f.r]=1;v.cur=null;v.at=Date.now();const g=G,k=known();playing=false;C.save();document.body.classList.remove('vn-on');
  const R=[['nagi','凪','車站嗰部電話'],['akari','あかり','寫錯咗嘅「ま」'],['wataru','渡','影相嗰個位']];
  el.innerHTML=`<div class="wrap nar vn-end"><p class="kk">第一章　完</p><h1 lang="ja">まって</h1><p>朝早你以為佢解「等等」。夜晚你知道佢可以係「等緊你」。</p>
  <h2>同一句，今朝同而家</h2><div class="vn-echo">${ECHO.map(([w,j,a,zh],i)=>`<button data-e="${i}"><small>${w}</small><span class="was" lang="ja">${wave(plain(j).replace(/[\[\]<>{}|a-z]/g,'').length)}</span><span class="jl" lang="ja">${line(j,k,1)}</span><em>${esc(zh)}</em></button>`).join('')}</div>
  <h2>三條線索，你攞到 ${Object.keys(v.r).filter(x=>R.some(r=>r[0]===x)).length} 條</h2><ul class="vn-clue">${R.map(([a,n,t])=>`<li class="${v.r[a]?'on':''}"><div>${cast(a,v.r[a]?'soft':'flat')}</div><p><b>${n}</b>${v.r[a]?t:'未同佢過呢一晚'}</p></li>`).join('')}</ul>${Object.keys(v.r).length<3?'<p><button data-night>返去嗰晚八點，搵另一個人</button></p>':''}
  <h2>海豹嘅單</h2><p class="vn-bill">${g.q} 條魚。佢話唔急，不過佢有寫低。</p>
  <h2>${ch.words.length} 個字入咗複習</h2><p>${cardsMsg()}</p><div class="vl w2">${ch.words.map(([j,zh])=>`<button class="v hv" data-say="${esc(j)}" data-s="0.9"><span class="jp" lang="ja">${ruby(j)}</span><b>${esc(zh)}</b></button>`).join('')}</div>
  <h2>第二章　<span lang="ja">${NEXT.word}</span></h2><p>四個人都喺相入面。下一章未寫好。</p><div class="btns l"><a class="btn pri" href="#town">返去帆待町</a><a class="btn" href="#ep/e-ramen">あかり講起嘅拉麵</a></div></div>`;scrollTo(0,0);
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.e!=null){const i=+b.dataset.e;b.classList.add('on');play([{v:[52,53,53,2,11,8][i],s:.9,t:ECHO[i][2]}])}else if(b.dataset.night!=null){G={...g,n:'night',i:0};begin()}}}
const wordsOpen=()=>!!C.S.units.K4||Object.keys(C.S.units).some(u=>/^n\d-/.test(u));
const cardsMsg=()=>wordsOpen()?'佢哋會排喺新卡最前面，用你平時嘅複習方法溫。':'等你學完平假名（課程第 4 天），佢哋就會喺複習出現。之前喺遊戲入面一樣會再撞到。';
/* ── 選單 ── */
const ffs=()=>{const b=$('[data-m=ff]',el);b&&b.setAttribute('aria-pressed',ff)};
const ov=h=>{const o=$('.vn-ov',el);o.innerHTML=h?`<div class="vn-pan" role="dialog" aria-modal="true">${h}<button class="x" data-x>返去遊戲</button></div>`:'';o.hidden=!h;h&&$('[data-x]',o).focus({preventScroll:true})};
const slotT=s=>s?`${esc(SC[s.bg]||'')}・${dlabel(s.d)}・識 ${s.k.length} 個字`:'空';
const SC={desk:'開頭',train:'火車上',platform:'月台',waiting:'候車室',street:'街上',cat:'貓嗰度',diner:'とんび食堂',harbor:'漁港',harborN:'夜晚嘅漁港',inn:'民宿門口',hall:'走廊',room:'房入面'};
const menu={log:()=>{ov(`<h2>紀錄</h2><div class="vn-log">${log.map(x=>`<p>${x.s?`<b>${who(x.s)}</b>`:''}${x.j?`<span class="jl" lang="ja">${line(x.j,known())}</span>`:esc(x.t||'')}</p>`).join('')}</div>`);const l=$('.vn-log',el);l.scrollTop=l.scrollHeight},
 save:()=>ov(`<h2>存檔</h2><p>平時會自動存。想試另一個選擇之前，可以喺度留一格。</p><div class="vn-sl">${[0,1,2].map(i=>{const s=V().slots[i];return`<div><b>${i+1}</b><span>${slotT(s)}</span><button data-sv="${i}">存入</button><button data-ld="${i}"${s?'':' disabled'}>讀取</button></div>`}).join('')}</div>`),
 set:()=>{const o=V().opt,sg=(k,l,a)=>`<h3>${l}</h3><div class="seg">${a.map(([v,t])=>`<button data-o="${k}" data-v="${v}" aria-pressed="${o[k]===v}">${t}</button>`).join('')}</div>`;ov('<h2>設定</h2>'+sg('ro','假名上面嘅讀音',[['1','淨係標我未學嘅'],['2','全部標'],['0','唔標']])+sg('au','日文自動讀出嚟',[['1','讀'],['0','唔讀']])+sg('sp','文字',[['1','逐個字出'],['0','即刻出晒']]))},
 ff:()=>{ff=!ff;ffs();if(ff){typing&&typing();typeof wait==='function'&&wait()}}};
function load(s){G=JSON.parse(JSON.stringify(s));begin()}
function begin(){ch=CHS.find(c=>c.id===G.c)||C1;if(!ch.nodes[G.n]||!ch.nodes[G.n][G.i]){G.n=ch.start;G.i=0}playing=true;log=[];const c=G.ch;shell();setBg(G.bg);setCh(c);bind();scrollTo(0,0);run()}
function advance(){if(!$('.vn-ov',el)?.hidden)return;if(typing)return typing();if(typeof wait==='function'){const f=wait;wait=null;f()}}
function bind(){el.onclick=e=>{const b=e.target.closest('button,a,input,label'),D=b?.dataset||{};if(!playing)return;
  if(b?.tagName==='A'||b?.tagName==='INPUT'||b?.tagName==='LABEL')return;
  if(!b){if(e.target.closest('.vn-pan'))return;if(e.target.closest('.vn-ov'))return ov('');return advance()}
  if(D.x!=null){ov('');return}if(D.m)return menu[D.m]();
  if(D.sv!=null){V().slots[+D.sv]=snap();keep();menu.save();return toast('存咗')}if(D.ld!=null){const s=V().slots[+D.ld];if(s){stop();load(s)}return}
  if(D.o){V().opt[D.o]=D.v;keep();return menu.set()}
  if(D.say2!=null){const c=ch.nodes[G.n][G.i];return play([{v:voice(c.s),s:.9,t:c.a}])}
  if(D.hint!=null){const c=ch.nodes[G.n][G.i],h=$('.vn-h',el);h.textContent=c.h;h.hidden=false;if(G.f.help==='maru')G.q++;b.remove();return}
  if(D.k){const x=LEX[D.k];toast(`${x.j}（${x.ro}）：${x.zh}`,3200);play([{v:2,s:.9,t:x.j}]);if(wait?.k)wait.k(D.k);return}
  if(wait){if(D.p!=null)return wait.pick?.(+D.p);if(D.on!=null)return wait.on?.(+D.on);if(D.off!=null)return wait.off?.(+D.off);if(D.tip!=null)return wait.tip?.();if(D.ok!=null)return wait.ok?.();if(D.d)return wait.dir?.(D.d)}}}
document.addEventListener('keydown',e=>{if(!playing||e.isComposing||e.target.tagName==='INPUT')return;if(e.key==='Escape')return ov('');if((e.key===' '||e.key==='Enter')&&!e.target.closest('button,a')){e.preventDefault();return advance()}
  if(/^[1-5]$/.test(e.key)&&wait?.pick&&$('.vn-ov',el).hidden){const b=$$('.vn-pick button',el)[+e.key-1];b&&!b.disabled&&b.click()}});
/* ── 標題畫面 ── */
export function title(e){el=e;leave();const v=V(),c=v.cur,d=vnDone('c1');
  el.innerHTML=`<section class="vn-title"><div class="vn-bg">${bg('platform')}</div><div class="vn-ch maru">${cast('maru','n')}</div><div class="tt"><p>文字遊戲</p><h1 lang="ja">帆待町</h1><p class="ld">你唔識日文。有人喺呢個鎮等緊你。</p><div class="mn">${c?`<button class="pri" data-go="c">繼續：${esc(SC[c.bg]||'')}</button>`:''}<button class="${c?'':'pri'}" data-go="n">${c||d?'第一章，由頭玩':'開始第一章'}</button></div></div></section>
  <div class="wrap nar"><h2>章節</h2><ol class="vn-chs"><li class="${d?'dn':c?'cur':'cur'}"><b lang="ja">まって</b><span>第一章${d?'・玩完咗':c?`・${esc(SC[c.bg]||'')}`:'・大約二十分鐘'}</span></li><li><b lang="ja">${d?NEXT.word:'？'}</b><span>第二章・未寫</span></li></ol>
  ${v.slots.some(Boolean)?`<h2>存檔</h2><div class="vn-sl">${v.slots.map((s,i)=>s?`<div><b>${i+1}</b><span>${slotT(s)}</span><button data-ld="${i}">讀取</button></div>`:'').join('')}</div>`:''}
  <h2>點玩</h2><p>未學過嘅日文會糊成一片「〜〜〜」。學識一個字，之後再聽到就會清楚，亦會多一啲說話可以揀。學過嘅字會入複習。</p><p class="mute">地方同守燈塔入面嘅帆待町一樣，故事係另一條，人物同事件都係虛構。</p>
  <h2>鎮上啲人講起嘅事</h2><p>有考據嘅真事，放喺<a href="#library">閱讀</a>入面：拉麵由邊度嚟。</p></div>`;
  el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ld!=null)return load(v.slots[+b.dataset.ld]);if(b.dataset.go==='c')return load(v.cur);if(b.dataset.go==='n'){if(v.cur&&!await confirmBox('由頭玩會蓋過自動存檔。手動存檔同學過嘅字唔會郁。','由頭玩'))return;G=fresh();begin()}}}
/* 今天頁用 */
export function hero(){const v=V(),c=v.cur,d=vnDone('c1');return{k:d&&!c?'第一章　完':'第一章',word:'まって',place:c?SC[c.bg]:'',l:c?'繼續':d?'睇返第一章':'開始',d:c?`你停咗喺${SC[c.bg]||'帆待町'}。`:d?'第二章未寫好。學過嘅字喺複習等你。':'你唔識日文。有人喺呢個鎮等緊你。',art:()=>bg(c?c.bg:'platform'),maru:()=>cast('maru',d?'smug':'n')}}
