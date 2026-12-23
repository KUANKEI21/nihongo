// 檢查記憶素材：node tools/memocheck.mjs [id…]（不給 id 就全部）
import fs from'fs';import path from'path';
const D=path.dirname(new URL(import.meta.url).pathname)+'/../site/data/',J=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const SYL=J(D+'../../tools/syllabus.json'),plain=s=>s.replace(/\{([^{}|]+)\|([^{}|]+)\}/g,'$1').trim();
const SIMP=/[们这说话时间对吗谁东车马鸟鱼见讲课题读练习词语为过进边样处级单双关应该经现发变难长门问闻开头买卖觉观欢汉让认识请谢错误钱银铁险随阳阴队际]/,CANT=/[嘅咗唔喺冇嘢啲哋咁佢嗰俾嚟]/;
const ZH=s=>s.replace(/「[^」]*」|（[^）]*）/g,'').replace(/[々\u3040-\u30ff]*[\u4e00-\u9fff]+[\u3040-\u309f]+/g,'');
let bad=0;const ids=process.argv.slice(2).length?process.argv.slice(2):SYL.map(s=>s.id);
for(const id of ids){const E=[];try{const m=J(D+'memo/'+id+'.json'),l=J(D+'lessons/'+id+'.json'),want=l.vocab.map(v=>plain(v[0])),got=m.groups.flatMap(g=>g.w.map(x=>x[0]));
  if(m.id!==id)E.push('id 不符');if(m.groups.length<2||m.groups.length>4)E.push('要 2–4 組');
  want.forEach(w=>{if(!got.includes(w))E.push('漏了 '+w)});got.forEach((w,i)=>{if(!want.includes(w))E.push('多了 '+w);if(got.indexOf(w)!==i)E.push('重複 '+w)});
  if(!Array.isArray(m.g)||m.g.length!==4)E.push('g 要 4 段');else m.g.forEach((x,i)=>{if(x.length<40||x.length>170)E.push(`g${i+1} 長度 ${x.length}`)});
  const all=[...m.groups.flatMap(g=>[g.h,g.n,...g.w.map(x=>x[1])]),...m.g];m.groups.forEach(g=>g.w.forEach(x=>{if(x[1].length<8||x[1].length>110)E.push(x[0]+' 記法長度 '+x[1].length)}));
  all.forEach(s=>{if(typeof s!=='string'||!s.trim())return E.push('空欄');if(/[{}|]/.test(s))E.push('有注音符號 '+s.slice(0,20));const a=ZH(s).match(SIMP);if(a)E.push('疑似簡體「'+a[0]+'」 '+s.slice(0,24));const c=s.match(CANT);if(c)E.push('廣東話字「'+c[0]+'」')})
 }catch(e){E.push(e.message)}
 if(E.length){bad++;console.log('✕',id,E.join('；'))}else console.log('OK',id)}
process.exit(bad?1:0)
