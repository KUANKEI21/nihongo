// 鎮上短篇的頁面。內容在 shorts.js；讀過只寫 S.reads[id]，不改任何複習卡
import{$,esc,shuffle}from'./util.js';import*as C from'./core.js';import{play}from'./audio.js';import{runQuiz}from'./quiz.js';
import{SHORTS,LEX,markup,keysOf}from'./shorts.js';import{bg,cast}from'./vn-art.js';
const NAME={maru:'まる'};
const mk=t=>markup(esc(t),(k,w)=>`<button class="sw" data-w="${k}" aria-expanded="false"><b lang="ja">${w}</b></button>`);
export const shelf=()=>`<h2>鎮上短篇</h2><p class="mute">一篇約三分鐘，主角是帆待町的人。寫的是鎮上平常的日子，和主線發生在哪一天無關。讀過可以重讀。</p><ol class="vn-chs shl2">${SHORTS.map(s=>`<li class="${C.S.reads[s.id]?'dn':''}"><b><a href="#short/${s.id}">${esc(s.t)}</a></b><span>${keysOf(s).length} 個日文字${C.S.reads[s.id]?'・讀過':''}</span></li>`).join('')}</ol>`;
export function page(el,id){const s=SHORTS.find(x=>x.id===id);if(!s){location.hash='#library';return}
  const opened=new Set(),K=keysOf(s);let upto=s.p.findIndex(c=>c.hold);if(upto<0)upto=s.p.length;
  const line=c=>typeof c==='string'?`<p>${mk(c)}</p>`:c.hold?`<div class="sh-hold"><p>${mk(c.hold)}</p><button class="pri" data-go>估完，睇落去</button></div>`:`<div class="sh-say"><span class="sh-face">${cast(c[0],c[1])}</span><p><small>${NAME[c[0]]||''}</small>「${mk(c[2])}」</p></div>`;
  const a=s.p.slice(0,upto+1),b=s.p.slice(upto+1);
  el.innerHTML=`<header class="ban sh-ban"><div class="view">${bg(s.bg)}</div><div class="sh-who">${cast(...s.who)}</div><div class="bt"><p>鎮上短篇・約三分鐘</p><h1>${esc(s.t)}</h1></div></header>
  <div class="wrap nar short"><p class="mute">有底線嘅係日文。先估下係咩意思，再撳開對答案。</p>${a.map(line).join('')}<div id="sh2" hidden>${b.map(line).join('')}
  <div class="sh-last"><small>最尾一句，全日文。你應該睇得明：</small><p lang="ja">${markup(s.last.j,(k,w)=>w)}</p><div class="btns l"><button data-play>▶ 聽</button><button data-zh>睇中文</button></div><p class="zh" hidden>${esc(s.last.zh)}</p></div><p>${esc(s.end)}</p><h2>認返三個字</h2><div id="sq"><button class="pri" data-q>開始</button></div></div></div>`;
  el.onclick=e=>{const t=e.target.closest('button');if(!t)return;const D=t.dataset;
    if(D.w){const x=LEX[D.w];play([{v:2,s:.9,t:x.j}]);if(t.getAttribute('aria-expanded')==='true')return;opened.add(D.w);t.setAttribute('aria-expanded','true');t.insertAdjacentHTML('beforeend',`<i>${esc(x.ro)}　${esc(x.zh)}</i>`)}
    else if(D.go!=null){$('#sh2').hidden=false;t.remove();$('#sh2').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}
    else if(D.play!=null)play([{v:s.v,s:.9,t:s.last.a}]);
    else if(D.zh!=null){$('.sh-last .zh').hidden=false;t.remove()}
    else if(D.q!=null){const ks=[...shuffle(K.filter(k=>opened.has(k))),...shuffle(K.filter(k=>!opened.has(k)))].slice(0,3);   // 撳開過的先問
      const it=ks.map(k=>({q:`「${LEX[k].j}」係咩意思？`,o:[LEX[k].zh,...shuffle(K.filter(x=>x!==k&&LEX[x].zh!==LEX[k].zh)).slice(0,3).map(x=>LEX[x].zh)],e:`${LEX[k].j}（${LEX[k].ro}）＝${LEX[k].zh}`}));
      const np=C.modeOf(C.learnDay())==='easy'&&!C.partsOn(C.learnDay()).length&&C.nextPart();
      runQuiz($('#sq'),it,{quit:false,item:{noRecord:1},onScore:()=>{C.S.reads[id]=C.learnDay();C.save();C.tickHref('#short/'+id)},after:`<a class="btn${np?'':' pri'}" href="#today">回到今天</a>${np?`<a class="btn pri" href="${np.p.href}">去今天這一份課</a>`:''}`})}}}
