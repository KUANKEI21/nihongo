// 題目元件：選擇題、排序題、聽力題；以及練習流程
import{$,esc,ruby,jp,jpp,plain,shuffle,toast}from'./util.js';
import{S,save,today,learnDay}from'./core.js';
import{play,voices,SPD,stop}from'./audio.js';
export function record(id,ok){const t=today(),o=S.qs[id]||{n:0,ok:0},x={n:o.n+1,ok:o.ok+(ok?1:0),w:o.w||0,c:o.c||0,d:t};if(!ok){x.w=1;x.c=0}else if(x.w){if(o.d!==t)x.c++;if(x.c>=2)x.w=0}S.qs[id]=x}
export const inWrong=id=>!!S.qs[id]?.w;
export const NAR=52;
const lvOf=q=>(q.id||'').match(/n\d/)?.[0].toUpperCase()||(q.id||'').match(/N\d/)?.[0]||'N4';
export const scUnits=(q,lv=lvOf(q))=>{const g=voices(q.sc,q.sx||{});return q.sc.map(([a,t])=>({v:g(a),s:SPD[lv],t}))};
const fz=(s,f)=>f?jp(s):jpp(s);
export const furi=()=>S.set.furi;
export const scriptHTML=(sc,f=true)=>sc.map(([a,t])=>`<div class="sl"><b>${esc(a)}</b>${fz(t,f)}</div>`).join('');
/* 畫一題。cb(ok) 作答後呼叫一次。opts:{ctxShown,noRecord,silent} */
export function quizItem(el,q,cb,o={}){let ended=false;const f=o.furi??furi();
  const fin=ok=>{if(ended)return;ended=true;if(!o.noRecord&&q.id){record(q.id,ok);save()}cb&&cb(ok)};
  const head=q.ctx&&!o.hideCtx?`<div class="passage">${fz(q.ctx,f)}</div>`:'';
  if(q.ord){const idx=shuffle(q.ord.map((_,i)=>i));let pick=[];
    const draw=()=>{el.innerHTML=`<div class="qz"><div class="sm mute">把片段排成正確的句子</div><div class="qzh">${esc(q.zh||'')}</div><div class="ordline">${q.pre?fz(q.pre,f):''}${[0,1,2,3].map(i=>pick[i]!=null?`<button class="slot on" data-un="${i}">${fz(q.ord[pick[i]],f)}</button>`:'<span class="slot">　</span>').join('')}${q.post?fz(q.post,f):''}</div><div class="parts">${idx.map(i=>`<button data-p="${i}" ${pick.includes(i)?'disabled':''}>${fz(q.ord[i],f)}</button>`).join('')}</div><div class="exp"></div></div>`};
    draw();el.onclick=e=>{const b=e.target.closest('button');if(!b||ended)return;if(b.dataset.p!=null){pick.push(+b.dataset.p);draw();if(pick.length===4){const txt=pick.map(i=>plain(q.ord[i])).join(''),ok=txt===q.ord.map(plain).join('');const full=(q.pre||'')+q.ord.join('')+(q.post||'');$('.exp',el).innerHTML=`<div class="fb ${ok?'ok':'no'}"><b>${ok?'答對':'再看一次順序'}</b><div class="lg">${jp(full)} <button class="mini" data-say="${esc(full)}" data-lv="${lvOf(q)}">▶</button></div><div class="sm">${esc(q.e||'')}</div></div>`;el.querySelectorAll('.parts button,.slot').forEach(x=>x.disabled=true);fin(ok)}}else if(b.dataset.un!=null){pick.splice(+b.dataset.un,1);draw()}};return}
  const ord=shuffle(q.o.map((_,i)=>i));
  el.innerHTML=`<div class="qz">${head}${q.sc&&q.sc.length?`<div class="aud"><button class="spk" data-au>▶ 播放</button><button class="txt" data-slow>慢速</button><span class="sm mute">先不看稿作答</span></div>`:''}${q.sit?`<div class="sit">${fz(q.sit,f)}</div>`:''}<div class="qtext">${fz(q.q,f)}</div><div class="opts">${ord.map((i,k)=>`<button data-o="${i}"><b>${k+1}</b><span>${fz(q.o[i],f)}</span></button>`).join('')}</div><div class="exp"></div></div>`;
  const playIt=(r=1)=>play(scUnits(q).map(u=>({...u})),{gap:350});if(q.sc&&q.sc.length&&!o.silent)playIt();
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.au!=null)return playIt();if(b.dataset.slow!=null){const r=S.set.rate;S.set.rate=.75;playIt().then(()=>S.set.rate=r);return}
    if(b.dataset.o!=null&&!ended){const i=+b.dataset.o,ok=i===0;el.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(x.dataset.o==='0')x.classList.add('ok');else if(+x.dataset.o===i)x.classList.add('no')});
      $('.exp',el).innerHTML=`<div class="fb ${ok?'ok':'no'}"><b>${ok?'答對':'答錯'}</b> ${esc(q.e||'')}${q.full?`<div class="lg">${jp(q.full)}</div>`:''}${q.sc&&q.sc.length?`<details open><summary>對話稿</summary>${scriptHTML(q.sc)}</details>`:''}</div>`;fin(ok)}}}
/* 一連串題目。opt:{title,pass,onDone(score,wrong),retry} */
export function runQuiz(el,items,opt={}){let i=0,ok=0,wrong=[],first=items.length,round=1,lastCtx='';
  if(!items.length){el.innerHTML='<div class="empty">這個範圍還沒有題目。先去上課，或換一個級別。</div>';return}
  const next=()=>{if(i>=items.length)return end();const q=items[i];el.innerHTML=`<div class="rvtop"><span>${i+1} / ${items.length}</span><div class="pbar"><i style="width:${i/items.length*100}%"></i></div><span>✓ ${ok}</span>${opt.quit!==false?'<button class="txt" data-quit>離開</button>':''}</div><div class="qbox"></div><div class="btns"></div>`;
    $('[data-quit]',el)&&($('[data-quit]',el).onclick=()=>{stop();opt.onQuit?opt.onQuit():history.back()});
    quizItem($('.qbox',el),q,good=>{good?ok++:wrong.push(q);$('.btns',el).innerHTML=`${q.l?`<a class="btn" href="#lesson/${q.l}">看課文</a>`:''}<button class="pri" data-n>${i<items.length-1?'下一題':'看結果'}</button>`;const b=$('[data-n]',el);b.onclick=()=>{stop();i++;next();el.scrollIntoView({block:'start',behavior:'instant'})};b.focus({preventScroll:true})},opt.item||{})};
  const end=()=>{const pct=Math.round(ok/items.length*100),pass=pct>=(opt.pass||0);if(round===1)opt.onScore&&opt.onScore(pct,wrong);
    if(opt.pass&&pass)opt.onPass&&opt.onPass(pct);
    el.innerHTML=`<div class="face"><div class="big">${pct}%</div><div>${ok} / ${items.length} 題</div>${opt.pass?`<div class="${pass?'okc':'noc'}">${pass?'過關':'還沒到 '+opt.pass+'%，把錯的再做一次'}</div>`:''}${opt.item?.noRecord||!wrong.length?'':'<div class="sm mute">答錯的已放進錯題本，要在兩個不同的日子各答對一次才會移出。</div>'}</div><div class="btns">${wrong.length?'<button data-re>重做錯的 '+wrong.length+' 題</button>':''}${opt.after||'<a class="btn pri" href="#today">回到今天</a>'}</div>`;
    const re=$('[data-re]',el);if(re)re.onclick=()=>{const n=wrong.length;items=opt.pass&&!pass?shuffle(wrong.concat(shuffle(items.filter(q=>!wrong.includes(q))).slice(0,Math.max(0,5-n)))):shuffle(wrong);i=0;ok=0;wrong=[];round++;next()};opt.onDone&&opt.onDone(pct,round)};
  next()}
