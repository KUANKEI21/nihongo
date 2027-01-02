// 〈三秒〉劇本靜態檢查：node tools/wscheck.mjs [1 3 …]　✕＝要改，！＝留意
import fs from'fs';import path from'path';import{LEX,CAST}from'../site/js/ws-lex.js';import{SFX,BGM,has}from'../site/js/ws-snd.js';
const D=path.dirname(new URL(import.meta.url).pathname)+'/../site/',pick=process.argv.slice(2).map(Number);
const BG=['black','station','lobby','stage','room','window','pier','cape','bus','stairs','diner','front','yard','slope','sloped','piern','boat','shore','studio','studiod','shrine','kotatsu','loft'],CG=['keys','phones','ticket','scarf','bench','crowd','breakfast','reel','window2'],FACE={chi:'nhsabc',mio:'nhsabez',min:'nhsw',yae:'nhsabc'},FK=/^\w{1,12}$/;
const CMD=['bg','cg','m','snd','show','hide','set','iff','go','un','unx','t','rec','n','learn','by','pick','q','sec','non','plan','nights','tape','fog','pool','ans','a','bad','hint','notes','pause','end'];
const len=s=>[...String(s)].length,flags=new Set(),used=[],imgs=new Set();let bad=0,warn=0,learnt=new Set();
for(let no=1;no<=11;no++){const f=D+`js/ws-e${no}.js`;if(!fs.existsSync(f)){console.log(`！第 ${no} 集未有檔案`);warn++;continue}const e=(await import(f)).EP,show=!pick.length||pick.includes(no);let at='';
  const X=m=>{if(show){bad++;console.log(`✕ w${no} ${at} ${m}`)}},W=m=>{if(show){warn++;console.log(`！w${no} ${at} ${m}`)}};
  const txt=(s,w='旁白')=>{if(typeof s!=='string'||!s.trim())return X(w+'是空的');if(len(s)>60)X(`${w} ${len(s)} 字：${s.slice(0,18)}…`);if(/——|──/.test(s))W('破折號：'+s.slice(0,18));if(/兄妹|妹妹|哥哥/.test(s))X('禁字：'+s.slice(0,24))};
  const flag=(o,w)=>{for(const[k,v]of Object.entries(o||{})){if(!FK.test(k)||!(typeof v==='number'||FK.test(v)))X(`${w}旗標不合格 ${k}=${v}`);flags.add(k+'='+v)}};
  const jp=(j,a,w='日文')=>{if(typeof j!=='string')return X(w+'不是文字');const s=j.replace(/\{[はをへ]\}/g,'').replace(/\[(\w+)(?:\|([^\]]+))?\]/g,(_,k,t)=>{if(!LEX[k])X('字表沒有 '+k);return t||''}).replace(/<([^<>]+)>/g,'$1');if(/[\u3400-\u9fff]/.test(s))X(`${w}有漢字：${j}`);if(/[\[\]<>{}|]/.test(s))X(`${w}標記未閂好：${j}`);if(/は(?= )/.test(s.replace(/\{は\}/g,''))&&/\S は /.test(j))W('は 可能要寫 {は}：'+j)};
  const face=(w,f='n')=>{if(!FACE[w])return;if(!FACE[w].includes(f))X(`${w} 沒有表情 ${f}`);imgs.add(w+'_'+f)};
  for(const k of['id','no','t','ld','start','nodes','cliff'])if(!e[k])X('欠 '+k);if(e.id!=='w'+no||e.no!==no)X('id／no 不符');if(!e.nodes[e.start])X('開頭節點不存在');flag(e.f0,'f0 ');const edge={},recs=new Set();
  for(const[n,L]of Object.entries(e.nodes)){at=n;const E=edge[n]=[];if(!FK.test(n))X('節點名不合格');const to=g=>{if(!e.nodes[g])X('go 去了不存在的 '+g);else E.push(g)};
    L.forEach((c,i)=>{at=n+'.'+i;const last=i===L.length-1;if(typeof c==='string')return txt(c);if(!c||typeof c!=='object')return X('不明的一行');
      if(c.s){if(c.j==null)txt(c.t,c.s);else{jp(c.j);if(/^(chi|mio|min)$/.test(c.s)&&!c.a)X('欠錄音文字 '+c.j);if(len(c.j)>60)X('日文太長')}if(/^[a-z]+$/.test(c.s)&&!CAST[c.s])X('誰 '+c.s);return face(c.s,c.f)}
      for(const k in c)if(!CMD.includes(k))X('不明指令 '+k);if(c.bg&&(BG.includes(c.bg)?c.bg!=='black'&&imgs.add('bg_'+c.bg):X('沒有景 '+c.bg)));if(c.cg)CG.includes(c.cg)?imgs.add('cg_'+c.cg):X('沒有插圖 '+c.cg);if(c.m&&!BGM.includes(c.m))X('沒有音樂 '+c.m);if(c.snd&&!SFX.includes(c.snd))X('沒有聲 '+c.snd);if(c.show)FACE[c.show[0]]?face(c.show[0],c.show[1]):X('立繪 '+c.show);
      flag(c.set,'');if(c.un){if(!FK.test(c.un)||!c.t||len(c.t)>60)X('未答不合格 '+c.un)}if(c.unx&&!FK.test(c.unx))X('unx 不合格');if(c.iff){used.push([no,at,c.iff.join('=')]);if(!c.go)X('iff 沒有 go')}
      if(c.rec){recs.add(c.rec);if(!/^\w{1,10}$/.test(c.rec))X('錄音名不合格 '+c.rec);if(!c.n)X('錄音沒有名');txt(c.t,'錄音旁白');if(!has(c.rec))W('沒有對應的聲，只錄到當時音樂：'+c.rec);flags.add('r_'+c.rec+'=1')}
      if(c.learn){c.learn.forEach(k=>{if(!LEX[k])X('字表沒有 '+k);learnt.add(k)});txt(c.t,'學字')}
      if(c.pick){if(!last)X('pick 之後還有行');if(c.pick.length<2||c.pick.length>5)X('選項數目 '+c.pick.length);if(c.q)txt(c.q,'問題');c.pick.forEach(p=>{if(p.j){jp(p.j);if(!p.a)X('日文選項欠錄音')}else if(!p.t)X('選項沒有字');if(len(p.t||'')>30)W('選項長 '+p.t);flag(p.set,'');to(p.go)});if(c.sec&&!c.non)X('有 sec 沒有 non');if(c.non){flag(c.non.set,'');to(c.non.go)}}
      if(c.plan){if(!FK.test(c.plan+'_0'))X('plan 名太長');c.nights?.forEach((t,k)=>{if(t.o?.length!==2)X('每晚要兩個');t.o.forEach(o=>{flag({[c.plan+'_'+k]:o.k},'plan ');if(o.go)to(o.go)})});if(last&&!c.nights.at(-1).o.every(o=>o.go))X('plan 之後沒有去向')}
      if(c.tape){if(!c.tape.t||!c.tape.lines?.length)X('帶是空的');if(c.q)txt(c.q,'帶旁白');c.tape.lines.forEach(l=>l.j!=null?(jp(l.j),CAST[l.s]?.[1]&&!l.a&&X('帶欠錄音文字 '+l.j)):txt(l.t,'帶'))}
      if(c.pool){const P=c.pool.slice();if(c.q)txt(c.q,'砌句');for(const a of[].concat(c.ans)){const i=P.indexOf(a);if(i<0)X('砌不出 '+a);else P.splice(i,1)}if(typeof[].concat(c.bad)[0]!=='string')X('bad 要是文字');if(!c.a)W('砌句沒有錄音')}else if(c.fog)X('fog 沒有 pool');
      if(c.go&&!c.iff&&!last&&!c.end)X('go 之後還有行');if(c.go)to(c.go);if(last&&!(c.go&&!c.iff)&&!c.end&&!c.pick&&!c.plan)X('節點沒有去向')});const z=L.at(-1);if(typeof z==='string'||z?.s)X('節點沒有去向')}
  at='';const seen=new Set([e.start]),q=[e.start];while(q.length)for(const g of edge[q.pop()]||[])if(!seen.has(g)){seen.add(g);q.push(g)}for(const n in e.nodes)if(!seen.has(n))X('去不到的節點 '+n);
  if(!Object.values(e.nodes).flat().some(c=>c?.end))X('沒有結尾');for(const[k,o]of e.paths||[])for(const v in o)if(!flags.has(k+'='+v))X(`paths 的 ${k}=${v} 從來沒有設`);for(const k in e.miss||{})if(!recs.has(k))X('miss 的 '+k+' 沒有錄音格');for(const r of recs)if(!e.miss?.[r])W('錄音 '+r+' 不在 miss');
  // 最短和最長一條路的字數
  const sz=L=>L.reduce((a,c)=>a+(typeof c==='string'?len(c):len(c?.t||'')+(c?.tape?c.tape.lines.reduce((x,l)=>x+len(l.t||l.j||''),0):0)),0),m={},lo=(n,f,st)=>{if(st.has(n))return 0;const k=n+f;if(m[k]!=null)return m[k];st.add(n);const g=edge[n]||[],r=sz(e.nodes[n])+(g.length?(f?Math.max:Math.min)(...g.map(x=>lo(x,f,st))):0);st.delete(n);return m[k]=r};if(show)console.log(`w${no} ${e.t}：節點 ${Object.keys(e.nodes).length}，一條路約 ${lo(e.start,0,new Set())} 至 ${lo(e.start,1,new Set())} 字`)}
for(const[no,at,k]of used)if(!flags.has(k)&&(!pick.length||pick.includes(no))){bad++;console.log(`✕ w${no} ${at} iff ${k} 從來沒有設過`)}
if(!pick.length){const no=Object.keys(LEX).filter(k=>!learnt.has(k));if(no.length){warn++;console.log('！字表有字沒有學過：'+no.join(' '))}const m=[...imgs,'key','key-m','key-home'].filter(n=>!fs.existsSync(D+`img/ws/${n}.webp`));if(m.length)console.log(`欠圖 ${m.length}：${m.join(' ')}`)}
console.log(bad?`✕ ${bad} 處要改`:'OK 〈三秒〉劇本',`留意 ${warn}`);process.exit(bad?1:0);
