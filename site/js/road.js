// 路：把進度變成場景。首頁、課程頁、課文頁共用
import{$,$$,esc}from'./util.js';import*as C from'./core.js';import{L}from'./core.js';
import{scene,STOPS,N5W,N4W,N3W,N2W,DAYCH,at}from'./art.js';import{DAYS}from'./kanastory.js';import{KANA}from'./kana.js';
const LV={kana:0,N5:1,N4:2,N3:3,N2:4};
const idx=u=>!u?5:u.k==='kana'?0:LV[u.lv]??1;
const HOME={n:'回到海邊旅館',se:'第二年冬天',art:'inn',tall:STOPS[0].tall,alt:'雨停了，滿月，簷下每一塊木牌都有字'};
export const stopOf=u=>!u?HOME:u.k==='kana'&&u.n>3?{...STOPS[0],...KSTOP}:STOPS[idx(u)];
const W={street:N5W,river:N4W,station:N3W,onsen:N2W};
const lessons=i=>C.IX.lessons.filter(l=>l.lv===STOPS[i].k);
/* 一站的全部招牌 */
function signs(i,link){const nu=C.nextUnit()?.id;if(i===0)return DAYCH.map((t,k)=>({t,done:C.done('K'+(k+1)),cur:nu==='K'+(k+1),label:`第 ${k+1} 天 ${DAYS[k+1].t}`,href:link?'#kanaday/'+(k+1):''}));
  return lessons(i).map((l,k)=>({t:W[STOPS[i].art][k],done:C.done(l.id),cur:nu===l.id,label:`${C.lname(l.id)} ${l.zh}`,href:link?'#lesson/'+l.id:''}))}
/* 假名某一幕：簷下掛的就是這一幕的字 */
const rowsK=(n,a)=>{const s=DAYS[n].s[a];return s?KANA.filter(k=>k.day===n&&s.rows.includes(k.row)&&k.grp==='basic').slice(0,8):[]};
/* 每天的天色跟著故事走：第 1 天一幕一變，第 2 天由清晨到月夜，第 3 天是夜番，第 4–6 天在新宿 */
const SKY={1:['rain','smoke','storm','moon','moon'],2:['dawn','dawn','dawn','moon','moon','moon'],3:['watch','watch','watch','watch','watch']};
const kArt=n=>n>3?'alley':'inn',KSTOP={n:'新宿橫丁',se:'一千年後的傍晚'};
function dayArt(n,a,done,cam,tight){const last=a>=DAYS[n].s.length,ks=last?DAYCH.map(t=>({g:t})):rowsK(n,a).length?rowsK(n,a):KANA.filter(k=>k.day===n&&DAYS[n].s[a].rows.includes(k.row)).slice(0,5);
  const list=last?DAYCH.map((t,k)=>({t,done:C.done('K'+(k+1))})):(ks.length?ks:[{g:'っ'}]).map(k=>({t:k.g,done}));return scene(kArt(n),{signs:list,sky:SKY[n]?.[a],cam,tight,alt:`${n>3?'新宿的橫丁，店門上的招牌':'海邊旅館，簷下的木牌'}：${list.map(x=>x.t).join('、')}`})}
/* 首頁用：回傳一個畫圖函式 */
export function art(u){if(!u)return m=>scene('inn',{signs:signs(0),sky:'moon',cam:m==='tall'?HOME.tall:null,tight:m==='tall',alt:HOME.alt});const i=idx(u),s=STOPS[i];if(!s.art)return()=>fog(i);
  return m=>{const cam=m==='tall'?s.tall:null;if(u?.k==='kana'){const st=C.S.les[u.id]?.st||[],n=DAYS[u.n].s.length,a=[...Array(n).keys()].find(k=>!st.includes(k))??n;return dayArt(u.n,a,false,cam,m==='tall')}const S=signs(i);if(cam&&at[s.art]){const k=Math.max(0,S.findIndex(x=>x.cur)),n=k<0?0:k,j=S.some(x=>x.cur)?n:Math.max(0,S.filter(x=>x.done).length-1),[x,y]=at[s.art](j),[,,w,h]=cam;return scene(s.art,{signs:S,cam:[Math.max(0,Math.min(1600-w,x-w/2)),Math.max(0,Math.min(900-h*.64,y-h*.34)),w,h],alt:s.alt})}return scene(s.art,{signs:S,cam,alt:s.alt})}}
const fog=i=>`<div class="fog f${i}"><p>${esc(STOPS[i].n)}</p><span>${esc(STOPS[i].line)}</span></div>`;
const count=i=>i===0?[1,2,3,4,5,6].filter(k=>C.done('K'+k)).length+'／6':lessons(i).filter(l=>C.done(l.id)).length+'／'+lessons(i).length;
export function roadBar(u){const c=idx(u);return`<nav class="road" aria-label="全程五站">${STOPS.map((s,i)=>`<a href="#course" data-stop="${i}" class="${i<c?'past':i===c?'here':''}"><b>${s.n}</b><span>${s.k}　${count(i)}</span></a>`).join('')}</nav>`}
let open=null;document.addEventListener('click',e=>{const b=e.target.closest('[data-stop]');if(b)open=+b.dataset.stop});
/* 課程頁：一條路，五站 */
export function places(el){const nu=C.nextUnit(),cur=Math.min(4,idx(nu)),op=open??cur,wide=matchMedia('(min-width:760px)').matches;open=null;
  const rows=i=>i===0?[1,2,3,4,5,6].map(n=>({id:'K'+n,h:'#kanaday/'+n,no:`第 ${n} 天`,t:DAYS[n].t,z:KANA.filter(k=>k.day===n&&k.grp!=='yoon').slice(0,9).map(k=>k.g).join(' '),w:DAYCH[n-1]})):C.UNITS.filter(u=>u.lv===STOPS[i].k&&u.k!=='kana').map(u=>{if(u.k==='rev')return{id:u.id,h:'#test/'+u.id,rev:1,no:'驛站',t:`第 ${L[u.ls[0]].no}–${L[u.ls[u.ls.length-1]].no} 課測驗`,z:'抽 30 題，80% 過關'};const l=L[u.id],x=C.S.les[u.id];return{id:u.id,h:'#lesson/'+u.id,no:`第 ${l.no} 課`,t:l.t,ja:1,z:l.zh+(x?.best?`・小測 ${x.best}%`:x?.st?.length?`・走到 ${x.st.length}/13`:''),w:W[STOPS[i].art]?.[l.no-1]}});
  el.innerHTML=`<div class="wrap rh"><h1>一條路，走一年</h1><p>路邊的招牌起初都是空的。上完一課，那塊招牌就寫上你學會的字。</p></div>${STOPS.map((s,i)=>{const on=i===op;return`<section class="place p${i}${on?' on':''}" id="st${i}"><button class="ph1" data-op="${i}" aria-expanded="${on}"><b>${s.n}</b><span>${s.k}・${s.se}</span><em>${count(i)}</em></button>${on?`<div class="view">${s.art?scene(s.art,{signs:signs(i,1),cam:wide?null:i===0?s.tall:null,tight:!wide,sky:'rain',par:wide||i===0?'xMidYMid slice':'xMinYMid slice',alt:s.alt}):fog(i)}</div>`:''}${on?`<div class="wrap"><p class="pl">${esc(s.line)}</p><ol class="menu">${rows(i).map(r=>`<li class="${C.done(r.id)?'dn':''}${nu?.id===r.id?' cur':''}${r.rev?' rev':''}"><a href="${r.h}"><i lang="ja">${C.done(r.id)&&r.w?r.w:''}</i><span><small>${r.no}${nu?.id===r.id?'　現在在這裡':''}</small><b${r.ja?' lang="ja" class="jp"':''}>${esc(r.t)}</b><u>${esc(r.z)}</u></span></a></li>`).join('')}</ol></div>`:''}</section>`}).join('')}`;
  const pc=$('.place.on .view',el);if(pc&&!wide&&op>0){const c=$('.cur',pc);if(c)pc.scrollLeft=c.getBoundingClientRect().left-pc.getBoundingClientRect().left-150}
  el.onclick=e=>{const b=e.target.closest('[data-op]');if(b){open=+b.dataset.op;places(el);$('#st'+b.dataset.op).scrollIntoView({block:'start'})}}}
/* 課文頁頂的窄景 */
const lesArt=(id,done,slim)=>{const wd=matchMedia('(min-width:760px)').matches;const l=L[id],i=LV[l.lv],s=STOPS[i];if(!s.art)return fog(i);const w=W[s.art],k=l.no-1,S=signs(i).map((x,j)=>j===k?{...x,done:done||x.done,cur:!done&&!x.done}:x);
  const[sx,sy,z]=at[s.art](k);
  const w0=(slim?(wd?1150:430):wd?1150:620)*z,h0=(slim?(wd?192:165):wd?384:400)*z,cam=[Math.max(0,Math.min(1600-w0,sx-w0*(wd?.62:.5))),Math.max(0,Math.min(980-h0,sy-h0*(slim?.4:.42))),w0,h0].map(Math.round);
  return scene(s.art,{signs:S,cam,alt:`${s.n}，這一課的招牌${done?`寫著「${w[k]}」`:'還是空的'}`})};
/* 深淺色：預設跟系統，按過就記在這部裝置 */
const TK='nihongo-theme',sys=matchMedia('(prefers-color-scheme:dark)');const saved=()=>{try{return localStorage.getItem(TK)}catch(e){return null}};
export function theme(flip){let t=saved()||(sys.matches?'dark':'light');if(flip){t=t==='dark'?'light':'dark';try{localStorage.setItem(TK,t)}catch(e){}}document.documentElement.dataset.theme=t;const b=$('#theme');if(b){b.setAttribute('aria-pressed',t==='dark');b.setAttribute('aria-label',t==='dark'?'改用淺色':'改用深色');b.title=t==='dark'?'改用淺色':'改用深色';b.innerHTML=t==='dark'?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M20 4l-3 3M7 17l-3 3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 24 24"><path d="M20 14.5A9 9 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>'}}
sys.onchange=()=>theme();
export function banner(o){const slim=o.slim||o.act>0;return`<header class="ban${slim?' slim':''}"><div class="view" id="banp">${pic(o)}</div><div class="bt"><a href="#course">← 回到路上</a><p>${esc(o.sub)}</p><h1${o.ja?' lang="ja"':''}>${esc(o.title)}</h1></div></header>`}
const pic=o=>o.day?dayArt(o.day,o.act,o.done,o.act>0&&!o.big?(matchMedia('(min-width:760px)').matches?[344,428,1060,180]:[720,452,620,250]):matchMedia('(min-width:760px)').matches?[330,384,1200,400]:[700,392,660,430]):lesArt(o.les,o.done||C.done(o.les),o.slim&&!o.big);
/* 過關：招牌當場寫上字 */
export function ink(o){const b=$('#banp');if(!b)return;b.innerHTML=pic({...o,done:1,big:1});b.closest('.ban').classList.add('inked');b.closest('.ban').classList.remove('slim');$('.ban .bt').insertAdjacentHTML('beforeend',`<a class="btn pri go" href="${o.next}">${o.nl}</a>`);b.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}

/* ---------- 路邊的三個地方：招領處、工房、關所 ---------- */
const wideQ=()=>matchMedia('(min-width:760px)').matches;
export const spot=(art,html,c='')=>`<section class="stage mid ${c}"><div class="view">${art}</div><div class="say">${html}</div></section>`;
/* 架上的字：words=[{t,done}]。手機先放看得見的格子 */
export function lostArt(words,o={}){const w=wideQ()||o.strip,S=[];words.slice(0,w?23:24).forEach((x,i)=>{const k=w?i:[0,1,2,3,8,9,10,11,16,17,18,19,4,5,6,7,12,13,14,15,20,21,22,23][i];S[k]=x});return scene('lost',{signs:S,cam:o.strip?(wideQ()?[470,84,1080,560]:[470,84,540,380]):w?null:[482,40,530,766],alt:words.length?`失物招領處，架上有 ${words.length} 件掛著字的東西`:'失物招領處，架上是空的'})}
export function shopArt(tools){const nu=C.nextUnit(),n=nu?.k==='les'?W[STOPS[LV[nu.lv]].art][L[nu.id].no-1]:nu?.k==='kana'?DAYCH[nu.n-1]:'道';return scene('shop',{signs:tools.map(t=>({t:t.w,done:1,href:t.h,label:t.n})),next:n,cam:wideQ()?null:[492,140,616,892],alt:'看板師傅的工房，牆上掛著十三塊練習牌'})}
export function gateArt(P){return scene('gate',{signs:P,cam:wideQ()?null:[392,120,816,1180],alt:'山路上的關所，門下掛著十三塊通行手形'})}
/* 驛站測驗、週測：鏡頭拉遠，看見這幾課的招牌 */
export function testBan(ls,title,sub){const last=ls[ls.length-1],i=LV[L[last].lv],s=STOPS[i],p=ls.filter(x=>L[x].lv===L[last].lv).map(x=>at[s.art](L[x].no-1)),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),w=wideQ()?1400:700,h=w*(wideQ()?.3:.62),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  const cam=[Math.max(0,Math.min(1600-w,cx-w*.58)),Math.max(0,Math.min(930-h,cy-h*.42)),w,h].map(Math.round);return`<header class="ban"><div class="view">${scene(s.art,{signs:signs(i),cam,alt:s.alt})}</div><div class="bt"><a href="#course">← 回到路上</a><p>${s.n}・${esc(sub)}</p><h1>${esc(title)}</h1></div></header>`}
