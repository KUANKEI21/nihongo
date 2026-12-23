// 假名故事裡的詞 → tools/kana_words.json（tts.py 的 kana 階段用）
import fs from'fs';import{DAYS}from'../site/js/kanastory.js';
const o=[...new Set(Object.values(DAYS).flatMap(d=>d.s.flatMap(s=>s.words.map(([k,,j])=>j&&j!==k?`{${j}|${k}}`:k))))];
fs.writeFileSync(new URL('./kana_words.json',import.meta.url),JSON.stringify(o));console.log(o.length);
