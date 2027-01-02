// 〈三秒〉要錄的句子：[聲, 語速, 文字]。tts.py 的 vn 段會讀。沒有錄音的角色（聲 0）跳過
import fs from'fs';import path from'path';import{LEX,CAST}from'../site/js/ws-lex.js';
const D=path.dirname(new URL(import.meta.url).pathname)+'/../site/js/',EP=await Promise.all(fs.readdirSync(D).filter(f=>/^ws-e\d+\.js$/.test(f)).sort().map(f=>import(D+f).then(m=>m.EP)));
const v=s=>CAST[s]?CAST[s][1]:13,RB=/\{([^{}|]+)\|([^{}|]+)\}/g;
export const lines=()=>{const o=[],add=(s,a)=>{if(a&&v(s))o.push([v(s),.9,a])};
  for(const e of EP)for(const c of Object.values(e.nodes).flat()){if(!c||typeof c!=='object')continue;if(c.s&&c.j!=null)add(c.s,c.a);c.pick?.forEach(p=>p.j&&add('you',p.a));if(c.pool)add('you',c.a);c.tape?.lines.forEach(l=>l.j&&add(l.s,l.a))}
  for(const x of Object.values(LEX)){o.push([2,.9,x.j],[2,.9,x.card[0]]);if(RB.test(x.card[0]))o.push([2,.9,`{${x.card[0].replace(RB,'$1')}|${x.card[0].replace(RB,'$2')}}`]);RB.lastIndex=0}return o};
