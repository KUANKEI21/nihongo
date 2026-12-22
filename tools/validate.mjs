import fs from 'fs';import path from 'path';
const here=path.dirname(new URL(import.meta.url).pathname);
const SYL=JSON.parse(fs.readFileSync(here+'/syllabus.json','utf8'));
const KJ=/[\u3400-\u9fff々〆ヶ]/;
const SIMP=/[们这个说话时间还没对吗谁东车马鸟鱼见讲课题读写练习词语]/; // 只抓高頻簡體
const SIMPX=/[们这说话时间对吗谁东车马鸟鱼见讲课题读写练习词语为会来过进边样处级单双关于应该经现发变难]/;
const TRUE_SIMP=/[们这说话时间对吗谁东车马鸟鱼见讲课题读练习词语为过进边样处级单双关应该经现发变难长门问闻开头买卖觉观欢汉让认识请谢错误钱银铁险随阳阴队际]/;
const SONLY=new Set([...'们这说话时间吗谁东车马鸟鱼见讲课题读练习词语为过进边样处级单双关应经现发变难长门问闻开头买卖觉观欢汉让认识请谢错误钱银铁险随阳阴队际动态实顺从众飞气电视听业务员产总结给绝统计订记许设证评译试诉详该调谈论']);
// 日文新字體與繁體共用者移除
for(const c of '习为会来当点体国学医声号台万与余区旧画双'.split(''))SONLY.delete(c);
const strip=s=>s.replace(/\{([^{}|]+)\|([^{}|]+)\}/g,'$1');
let bad=0,files=process.argv.slice(2);
for(const f of files){const E=[];let d;const err=(p,m)=>E.push(p+': '+m);
 const ja=(s,p,o={})=>{if(typeof s!=='string'||!s.trim())return err(p,'空或非文字');
   if(o.plain)return;
   const rest=s.replace(/\{([^{}|]+)\|([^{}|]+)\}/g,(m,a,b)=>{if(!/^[\u3040-\u30ffー・〜～]+$/.test(b))err(p,'讀音不是假名 '+m);if(!KJ.test(a)&&!/[0-9０-９A-Za-z％%]/.test(a))err(p,'注音底字沒有漢字 '+m);return''}).replace(/【[^】]*】/g,'');
   if(/[{}|]/.test(rest))err(p,'注音格式壞掉 '+s.slice(0,40));
   const m=rest.match(/[\u3400-\u9fff々]+/);if(m)err(p,'漢字沒有注音「'+m[0]+'」← '+s.slice(0,50))};
 const zh=(s,p,min=1)=>{if(typeof s!=='string'||s.trim().length<min)return err(p,'中文太短或缺');if(/\{[^}]*\|/.test(s))err(p,'中文說明不可有注音格式');const x=[...s.replace(/「[^」]*」/g,'')].filter(c=>SONLY.has(c));if(x.length)err(p,'疑似簡體字 '+[...new Set(x)].join(''))};
 const opts=(q,p,n=4,o={})=>{if(!Array.isArray(q.o)||q.o.length!==n)return err(p,'選項要 '+n+' 個');if(new Set(q.o.map(strip)).size!==n)err(p,'選項重複');q.o.forEach((x,i)=>ja(x,p+'.o'+i,o));zh(q.e,p+'.e',8)};
 const n=(a,lo,hi,p)=>{if(!Array.isArray(a)||a.length<lo||a.length>hi){err(p,`數量 ${a?.length} 應 ${lo}–${hi}`);return[]}return a};
 const len=s=>strip(String(s||'')).replace(/\s/g,'').length;
 try{d=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){console.log('✕ '+f+' JSON 壞：'+e.message);bad++;continue}
 const kind=f.includes('/lessons/')?'L':f.includes('/papers/')?'P':f.includes('/stories/')?'S':f.includes('/fables/')?'F':'K';
 if(path.basename(f,'.json')!==d.id)err('id','和檔名不同');
 if(kind==='L'){const s=SYL.find(x=>x.id===d.id);if(!s){err('id','不在 syllabus');}else{for(const k of['lv','no','t','zh'])if(d[k]!==s[k])err(k,'和 syllabus 不同');}
  n(d.goals,3,3,'goals').forEach((x,i)=>zh(x,'goals'+i));zh(d.intro,'intro',30);
  n(d.vocab,12,18,'vocab').forEach((v,i)=>{ja(v[0],'vocab'+i);zh(v[1],'vocab'+i);if(!v[2])err('vocab'+i,'缺詞性')});
  const R={N5:[8,11],N4:[10,13],N3:[12,17],N2:[12,18]}[d.lv]||[8,18];zh(d.dialogue?.scene,'scene');
  n(d.dialogue?.lines,...R,'dialogue').forEach((l,i)=>{if(!/^[mf]$/.test(d.dialogue.speakers?.[l[0]]||''))err('dialogue'+i,'speakers 沒有 '+l[0]);ja(l[1],'dialogue'+i);zh(l[2],'dialogue'+i)});
  n(d.grammar,4,4,'grammar').forEach((g,i)=>{const p='g'+(i+1);if(s&&(g.id!==s.g[i].id||g.p!==s.g[i].p))err(p,'id/p 和 syllabus 不同');if(!g.conn)err(p,'缺 conn');zh(g.zh,p+'.zh');
   if(!Array.isArray(g.ex)||g.ex.join('').length<100)err(p,'ex 要是陣列且至少 100 字');else g.ex.forEach(x=>zh(x,p+'.ex'));zh(g.warn,p+'.warn',10);if(typeof g.cmp!=='string')err(p,'cmp 要是文字');
   n(g.eg,4,5,p+'.eg').forEach((e,j)=>{ja(e[0],p+'.eg'+j);zh(e[1],p+'.eg'+j)});
   if(g.table){const w=g.table[0]?.length;g.table.forEach((r,j)=>{if(r.length!==w)err(p+'.table'+j,'欄數不一');r.forEach(c=>{if(/[{}|]/.test(String(c).replace(/\{[^{}|]+\|[^{}|]+\}/g,'')))err(p+'.table'+j,'注音格式壞')})})}
   n(g.q,2,3,p+'.q').forEach((q,j)=>{ja(q.q,p+'.q'+j);if((q.q?.match(/（　）/g)||[]).length!==1)err(p+'.q'+j,'要剛好一個（　）');opts(q,p+'.q'+j)});
   const o=g.ord||{};if(!Array.isArray(o.parts)||o.parts.length!==4)err(p+'.ord','parts 要 4 段');else{o.parts.forEach((x,j)=>ja(x,p+'.ord'+j));if(o.pre)ja(o.pre,p+'.pre');if(o.post)ja(o.post,p+'.post');zh(o.zh,p+'.ord.zh')}});
  n(d.listen,2,2,'listen').forEach((q,i)=>{const p='listen'+i,im=q.t==='即時應答';if(!['課題理解','重點理解','概要理解','即時應答'].includes(q.t))err(p,'t 不對');n(q.sc,im?1:3,im?1:9,p+'.sc').forEach((l,j)=>{if(!/^[男女]$/.test(l[0])&&!d.dialogue?.speakers?.[l[0]])err(p,'不明說話者 '+l[0]);ja(l[1],p+'.sc'+j)});ja(q.q,p+'.q');opts(q,p,im?3:4)});
  const rr={N5:[55,180],N4:[140,300],N3:[260,480],N2:[420,720]}[d.lv]||[0,9999],r=d.read||{};ja(r.title,'read.title');ja(r.text,'read.text');zh(r.zh,'read.zh',20);const ln=len(r.text);if(ln<rr[0]||ln>rr[1])err('read','長度 '+ln+' 應 '+rr.join('–'));n(r.qs,2,3,'read.qs').forEach((q,i)=>{ja(q.q,'read.q'+i);opts(q,'read.q'+i)});
  n(d.say,4,6,'say').forEach((x,i)=>{zh(x.zh,'say'+i);ja(x.ja,'say'+i)});zh(d.culture,'culture',50);const h=d.hw||{};zh(h.prompt,'hw');n(h.tips,2,4,'hw.tips');ja(h.model,'hw.model');zh(h.zh,'hw.zh',10)}
 if(kind==='P'){const C={N5:{'漢字讀音':7,'漢字寫法':5,'前後文':6,'近義':3,'文法形式':9,'排序':4,'文章文法':4,'短文':2,'中文':2,'資訊檢索':1,'課題理解':7,'重點理解':6,'發話表現':5,'即時應答':6},N4:{'漢字讀音':7,'漢字寫法':5,'前後文':8,'近義':4,'用法':4,'文法形式':13,'排序':4,'文章文法':4,'短文':3,'中文':3,'資訊檢索':2,'課題理解':8,'重點理解':7,'發話表現':5,'即時應答':8},N3:{'漢字讀音':8,'漢字寫法':6,'前後文':11,'近義':5,'用法':5,'文法形式':13,'排序':5,'文章文法':5,'短文':4,'中文':6,'長文':4,'資訊檢索':2,'課題理解':6,'重點理解':6,'概要理解':3,'發話表現':4,'即時應答':9},N2:{'漢字讀音':5,'漢字寫法':5,'語形成':3,'前後文':7,'近義':5,'用法':5,'文法形式':12,'排序':5,'文章文法':5,'短文':5,'中文':8,'長文':3,'比較':2,'資訊檢索':2,'課題理解':5,'重點理解':5,'概要理解':5,'即時應答':11,'綜合理解':3}}[d.lv];
  const got={};for(const k of['v','g','r','l'])(d[k]||[]).forEach((q,i)=>{const p=k+i+'('+q.t+')';got[q.t]=(got[q.t]||0)+1;ja(q.q,p+'.q');
    const im=q.t==='即時應答'||q.t==='發話表現';opts(q,p,im?3:4,{plain:q.t==='漢字寫法'||q.t==='漢字讀音'});
    if(['漢字讀音','漢字寫法','近義'].includes(q.t)&&!/【.+】/.test(q.q))err(p,'缺【】');if(q.t==='漢字讀音')q.o.forEach(x=>{if(!/^[\u3040-\u30ff]+$/.test(x))err(p,'選項要假名')});
    if(['文法形式','前後文','語形成'].includes(q.t)&&!/（　）/.test(q.q))err(p,'缺（　）');
    if(q.t==='排序'){if(!/＿＿ ＿＿ ★ ＿＿/.test(q.q))err(p,'排序格式 ＿＿ ＿＿ ★ ＿＿');ja(q.full,p+'.full');q.o.forEach(x=>{if(!strip(q.full||'').includes(strip(x)))err(p,'full 不含片段 '+x)})}
    if(k==='r'||q.t==='文章文法'){const a=d.passages?.[q.p];if(!a)err(p,'找不到文章 '+q.p)}
    if(k==='l'){if(['課題理解','重點理解'].includes(q.t))ja(q.sit,p+'.sit');if(q.t==='發話表現')zh(q.sit,p+'.sit',8);if(!Array.isArray(q.sc))err(p,'缺 sc');else{if(q.t!=='發話表現'&&!q.sc.length)err(p,'sc 空');q.sc.forEach((l,j)=>ja(l[1],p+'.sc'+j))}}});
  for(const k in C)if(got[k]!==C[k])err('題數',`${k} ${got[k]||0} 應 ${C[k]}`);for(const k in got)if(!C[k])err('題型','多出 '+k);
  for(const[k,a]of Object.entries(d.passages||{})){ja(a.text,'passage '+k);if(a.title)ja(a.title,'passage '+k);zh(a.zh,'passage '+k,20)}}
 if(kind==='S'){ja(d.title,'title');zh(d.titleZh,'titleZh');zh(d.intro,'intro');n(d.paras,4,60,'paras').forEach((x,i)=>{ja(x[0],'para'+i);zh(x[1],'para'+i)});n(d.words,8,14,'words').forEach((x,i)=>{ja(x[0],'word'+i);zh(x[1],'word'+i)});n(d.qs,4,4,'qs').forEach((q,i)=>{ja(q.q,'q'+i);opts(q,'q'+i)});const ln=(d.paras||[]).reduce((a,x)=>a+len(x[0]),0),R={N5:[280,520],N4:[550,950],N3:[900,1500],N2:[1350,2300]}[d.lv];if(!R||ln<R[0]||ln>R[1])err('長度',ln+' 應 '+R)}
 if(kind==='K'){ja(d.title,'title');zh(d.titleZh,'titleZh');n(d.intro,2,5,'intro').forEach(x=>zh(x,'intro'));let c=0;n(d.sections,2,12,'sections').forEach((s,i)=>{zh(s.h,'h'+i);(s.items||[]).forEach((x,j)=>{c++;const p=`s${i}.${j}`;ja(x.ja,p);zh(x.zh,p);ja(x.eg,p+'.eg');zh(x.egzh,p+'.egzh')})});if(c<35||c>70)err('items',c+' 應 35–60');n(d.quiz,12,14,'quiz').forEach((q,i)=>{ja(q.q,'quiz'+i);opts(q,'quiz'+i)})}
 if(kind==='F'){const l=SYL.find(x=>x.id===d.id);if(!l||!l.g.some(g=>g.id===d.target))err('target','要是本課的文型 id');n(d.story,4,8,'story').forEach((x,i)=>{zh(x,'story'+i,20);if(/[\u3041-\u309f]{2,}/.test(x))err('story'+i,'故事裡不可出現日文文型')});const L=(d.story||[]).join('').length;if(L<330||L>800)err('story','長度 '+L+' 應 350–600');zh(d.title,'title',2);zh(d.ask,'ask',10);n(d.reveal,2,4,'reveal').forEach((x,i)=>zh(x,'reveal'+i,20));n(d.deep,2,3,'deep').forEach((x,i)=>zh(x,'deep'+i,30));zh(d.limit,'limit',30)}
 if(E.length){bad++;console.log('✕ '+f+'  '+E.length+' 個問題');E.slice(0,25).forEach(x=>console.log('   '+x))}else console.log('OK '+path.basename(f))}
process.exit(bad?1:0);
