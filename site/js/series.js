// 連載「這東西怎麼來的」：每集講一樣東西的來歷，帶幾個日文字進複習
// 內容 data/series/<id>.json；畫 js/<art>.js（可以沒有）。格式檢查 tools/epcheck.mjs
import{$,$$,esc,jp,ruby,plain,load,toast,shuffle}from'./util.js';
import*as C from'./core.js';import*as K from'./cards.js';import{runQuiz}from'./quiz.js';import{thumb}from'./books.js';
export const NAME='這東西怎麼來的';
const eps=()=>C.IX.series?.eps||[];
export const nextEp=()=>eps().find(e=>!C.S.reads[e.id])||null;
/* 證據有多硬：借博多點麵的說法，整個連載共用 */
const HARD=[,['やわ','軟','店家或後人口述'],['ふつう','普通','事後回憶，或二手轉述'],['カタ','硬','幾份資料對得上'],['バリカタ','極硬','當年留下的文字']];
const meter=m=>`<span class="ep-bar" aria-hidden="true">${[1,2,3,4].map(i=>`<u${i<=m?' class="on"':''}></u>`).join('')}</span><b class="jp" lang="ja">${HARD[m][0]}</b>`;
/* 行內記號：[[漢字|かな]] 可點的生字　‹日文›　**粗體** */
export const fmt=s=>esc(s).replace(/\[\[([^|\]]+)\|([^\]]*)\]\]/g,(_,w,r)=>{const j=word(w,r);return`<button class="ep-w" data-say="${j}" data-s="0.9" lang="ja">${ruby(j)}</button>`}).replace(/‹(.+?)›/g,'<span class="jp" lang="ja">$1</span>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
/* 送假名和「お」不放進注音 */
const word=(w,r)=>{if(!r)return w;let a=0,b=0;while(a<w.length&&a<r.length&&w[a]===r[a])a++;while(b<w.length-a&&b<r.length-a&&w[w.length-1-b]===r[r.length-1-b])b++;return`${w.slice(0,a)}{${w.slice(a,w.length-b)}|${r.slice(a,r.length-b)}}${b?w.slice(-b):''}`};
const paras=a=>[].concat(a||[]).map(p=>`<p>${fmt(p)}</p>`).join('');
const srcs=a=>a?.length?`<details class="ep-src"><summary>出處（${a.length}）</summary>${a.map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</details>`:'';
const line=(t,h,c='')=>`<div class="${c}"><dt>${t}</dt><dd>${h}</dd></div>`;
const sec=s=>`<section data-k="${s.k}"><h2>${s.h.split(/(?<=，)/).map(x=>`<span>${fmt(x)}</span>`).join('')}</h2><p class="ep-g" hidden></p>${paras(s.t)}${s.say?`<div class="ep-say"><p>${esc(s.say.h)}</p><div>${s.say.rows.map(([a,b,c])=>`<b>${esc(a)}</b><em>${esc(b)}</em><b lang="ja">${esc(c)}</b>`).join('')}</div></div>`:''}${paras(s.t2)}
  <dl>${s.told?line('流傳',fmt(s.told)):''}${s.found?line('查到',(s.verdict?`<strong>${esc(s.verdict)}</strong>`:'')+paras(s.found)):''}${s.weak?line('弱點',fmt(s.weak)):''}${s.now?line('現在',fmt(s.now)):''}${line('證據',`${meter(s.m)}<span>${esc(s.mt)}</span>`,'ep-m')}</dl>${srcs(s.src)}</section>`;
export async function page(el,id){const m=eps().find(e=>e.id===id);if(!m){location.replace('#library');return}
  const d=await load('series/'+id),mod=d.art?await import(`./${d.art}.js`).catch(()=>null):null;const g=d.guess,pk=d.picks;let guess=-1;
  el.innerHTML=`<div class="ep${mod?'':' plain'}">${mod?'<div class="ep-stage"></div>':''}<div class="ep-text">
  <section class="ep-hero" data-k="now"><p class="ep-no"><a href="#library">${NAME}</a>・第 ${d.no} 集</p><h1>${esc(d.zh)}</h1>${paras(d.lead)}
  ${g?`<div class="ep-guess"><b>${esc(g.q)}</b><div>${shuffle(g.o.map((o,i)=>[o,i])).map(([o,i])=>`<button data-g="${i}" aria-pressed="false">${esc(o)}</button>`).join('')}</div><p aria-live="polite" hidden>記住你的選擇。往下走，走到那一年就知道。</p></div>`:''}
  <h3>證據有多${fmt('[[硬い|かたい]]')}</h3><p>同一件事，有人當年寫下來，有人幾十年後才說。這個連載借博多人點麵的硬度，給每個講法打分：</p><ul class="ep-scale">${[4,3,2,1].map(i=>`<li>${meter(i)}<i>${HARD[i][1]}</i><span>${HARD[i][2]}</span></li>`).join('')}</ul></section>
  ${d.secs.map(sec).join('')}
  ${pk?`<section data-k="*pick"><h2>${esc(pk.h)}</h2><div class="ep-pick">${pk.list.map(([k,t])=>`<button data-p="${k}">${esc(t)}</button>`).join('')}</div><p class="ep-note" aria-live="polite"></p>${srcs(pk.src)}</section>`:''}
  <section class="ep-end" data-k="keep"><h2>收起這幾個字</h2><p>${d.words.length} 個字都在剛才的故事裡出現過。點一下聽讀音。</p><div class="vl w2">${d.words.map(([j,zh,h])=>`<button class="v hv" data-say="${esc(j)}" data-s="0.9"><span>${jp(j)}</span><b>${esc(zh)}</b><em>${esc(h)}</em></button>`).join('')}</div><div id="ep-keep"></div>
  <h2>還記得多少</h2><div id="ep-q"></div>
  <h2>哪些還未查實</h2>${paras(d.open)}</section></div></div>`;
  const keep=()=>{const got=!!C.S.reads[id],n=m.v.filter(i=>!C.S.cards[i]).length;$('#ep-keep',el).innerHTML=got?`<p class="ep-ok"><b>收好了。</b>${!n?'這些字都已經在你的複習卡裡。':!K.wordsOpen()?'等你學完平假名（課程第 4 天），它們就會在複習出現。':K.newPool().pile?'先還完積下的舊卡，它們就會在複習出現。':`還有 ${n} 個未學，會排在新卡的最前面。`} <a href="#review">去複習</a></p>`:`<div class="btns l"><button class="pri" data-keep>放進複習</button></div>`};keep();
  runQuiz($('#ep-q',el),d.qs,{quit:false,after:'<a class="btn" href="#library">回到貸本屋</a>',item:{noRecord:true}});
  let show=()=>{},pick=pk?.list[0][0];
  const choose=k=>{pick=k;$('.ep-note',el).innerHTML=fmt(pk.list.find(x=>x[0]===k)[2]);$$('[data-p]',el).forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===k))};if(pk)choose(pick);
  if(mod){const st=$('.ep-stage',el);$('.ep',el).style.setProperty('--hh',$('body>header').offsetHeight+'px');show=mod.default(st);show('now');
    const S=$$('.ep-text>section',el);let tick=0;const sync=()=>{tick=0;if(!st.isConnected){removeEventListener('scroll',on);removeEventListener('resize',on);return}
      const y=innerWidth>939?innerHeight*.5:st.getBoundingClientRect().bottom+innerHeight*.2;let a=S[0];for(const s of S)if(s.getBoundingClientRect().top<=y)a=s;const k=a.dataset.k;show(k==='*pick'||k==='keep'?pick||'now':k)};
    const on=()=>{if(!tick)tick=requestAnimationFrame(sync)};addEventListener('scroll',on,{passive:true});addEventListener('resize',on)}
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
    if(D.g!=null){guess=+D.g;$$('[data-g]',el).forEach(x=>x.setAttribute('aria-pressed',x===b));$('.ep-guess p',el).hidden=false;const p=$(`[data-k="${g.at}"] .ep-g`,el);p.textContent=guess===0?g.hit:g.miss;p.hidden=false}
    else if(D.p){choose(D.p);show(D.p)}
    else if(D.keep!=null){C.S.reads[id]=C.learnDay();C.save();keep();toast('收好了')}}}
/* 貸本屋裡的一欄 */
export function shelf(){const E=eps(),N=C.IX.series?.next||[],nx=nextEp();if(!E.length)return'';
  return`<h2>連載：${NAME}</h2><p class="mute">每集一樣東西的來歷，哪些查實、哪些未有定論都寫明。看完收起幾個日文字，進平時的複習。</p><ol class="menu books">${E.map(e=>`<li class="${C.S.reads[e.id]?'dn':''}${nx===e?' cur':''}"><a href="#ep/${e.id}">${thumb(e.id,!!C.S.reads[e.id])}<span><small>第 ${e.no} 集${nx===e?'　未看':''}</small><b>${esc(e.zh)}</b><u>${esc(e.intro)}</u></span></a></li>`).join('')}</ol>${N.length?`<p class="mute">準備中：${N.map(esc).join('、')}</p>`:''}`}
/* 今天頁的入口：有未看的一集才出現 */
export function teaser(){const e=nextEp();return e?`<a class="ep-tea" href="#ep/${e.id}">${thumb(e.id)}<span><small>連載第 ${e.no} 集</small><b>${esc(e.zh)}</b></span></a>`:''}
