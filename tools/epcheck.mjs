// 連載格式檢查：node epcheck.mjs
import fs from'fs';import path from'path';
const D=path.dirname(new URL(import.meta.url).pathname)+'/../site/data/series/';let bad=0;const RB=/\{([^{}|]+)\|([^{}|]+)\}/g;
const F=fs.readdirSync(D).filter(f=>/^e-.*\.json$/.test(f)),nos=new Set();
for(const f of F){const d=JSON.parse(fs.readFileSync(D+f,'utf8')),E=[],e=(p,m)=>E.push(p+'：'+m),need=(o,ks,p)=>ks.forEach(k=>{if(o[k]==null||o[k]==='')e(p,'缺 '+k)});
  if(d.id+'.json'!==f)e('id','要和檔名一樣');if(nos.has(d.no))e('no','集數重複');nos.add(d.no);
  need(d,['no','t','zh','intro','lead','secs','open','words','qs'],'頂層');
  if(!d.open?.length)e('open','一定要寫哪些未查實');
  const all=JSON.stringify([d.lead,d.secs]),can=JSON.stringify(d).match(/[嘅咗唔冇嘢啲喺嚟哋睇畀嗰咁]/g);if(can)e('用字','廣東話字 '+[...new Set(can)].join(''));
  (d.secs||[]).forEach(s=>{need(s,['k','h','t','m','mt'],s.k);if(![1,2,3,4].includes(s.m))e(s.k,'m 要 1–4');if(!s.src?.length)e(s.k,'沒有出處');(s.src||[]).forEach(x=>{if(!/^https?:\/\//.test(x[1]))e(s.k,'出處網址 '+x[1])});if(s.told&&!s.verdict)e(s.k,'有流傳講法就要寫 verdict');if(s.told&&!s.found)e(s.k,'有流傳講法就要寫 found')});
  if(d.words?.length<4||d.words?.length>6)e('words','4–6 個');
  const chips=new Set([...all.matchAll(/\[\[([^|\]]+)\|([^\]]*)\]\]/g)].map(m=>m[1]));chips.add('硬い');
  (d.words||[]).forEach(([j,zh,h])=>{const w=j.replace(RB,'$1');if(!zh||!h)e(w,'缺中文或記法');if(!chips.has(w))e(w,'正文沒有 [[ ]] 標出這個字');if(/[\u4e00-\u9fff]/.test(j.replace(RB,'')))e(w,'漢字沒注音')});
  for(const c of chips)if(c!=='硬い'&&!d.words.some(x=>x[0].replace(RB,'$1')===c))e(c,'正文標了，但不在 words');
  (d.qs||[]).forEach((q,i)=>{if(new Set(q.o).size!==4)e('qs'+i,'要 4 個不同選項');if(!q.e)e('qs'+i,'缺解說');if(/第[一二三四1-4]個|第[一二三四1-4]項/.test(q.e))e('qs'+i,'解說不可寫第幾個')});
  if(d.guess&&!d.secs.some(s=>s.k===d.guess.at))e('guess','at 找不到那一節');
  if(d.art&&!fs.existsSync(D+'../../js/'+d.art+'.js'))e('art','沒有這個檔');
  if(E.length){bad++;console.log('✕ '+f);E.forEach(x=>console.log('   '+x))}else console.log('OK '+f)}
process.exit(bad?1:0);
