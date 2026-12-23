// 寫記憶素材用的摘要：node tools/memobrief.mjs <id>
import fs from'fs';import path from'path';const D=path.dirname(new URL(import.meta.url).pathname)+'/../site/data/',J=f=>JSON.parse(fs.readFileSync(D+f+'.json','utf8'));
const S=JSON.parse(fs.readFileSync(D+'../../tools/syllabus.json','utf8'));const p=s=>s.replace(/\{([^{}|]+)\|([^{}|]+)\}/g,'$1（$2）'),q=s=>s.replace(/\{([^{}|]+)\|([^{}|]+)\}/g,'$1').trim();
const seen={};for(const s of S)for(const v of J('lessons/'+s.id).vocab)(seen[q(v[0])]??=s.id);
for(const id of process.argv.slice(2)){const l=J('lessons/'+id),f=J('fables/'+id);console.log(`\n### ${id} ${l.t}（${l.zh}）\n會話場景：${l.dialogue.scene}\n生詞：`);l.vocab.forEach(v=>console.log(`- ${q(v[0])} ｜${p(v[0])}｜${v[1]}｜${v[2]}${seen[q(v[0])]!==id?'｜在 '+seen[q(v[0])]+' 學過':''}`));
 l.grammar.forEach((g,i)=>console.log(`文法${i+1}${g.id===f.target?'【寓言目標】':''} ${g.p}＝${g.zh}｜${g.conn}\n  ${g.ex.join(' ')}\n  注意：${g.warn}${g.cmp?'\n  比較：'+g.cmp:''}`));console.log(`寓言《${f.title}》：${f.story.join('')}\n謎底：${f.reveal.join('')}`)}
