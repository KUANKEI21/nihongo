// 音檔播放：先用預錄音檔，沒有就用瀏覽器日語語音
import{key,plain,k2h}from'./util.js';
import{S}from'./core.js';
export const SPD={N5:.9,N4:.95,N3:1,N2:1.05};
const VO={リン:11,林:11,田中:2,佐藤:16,鈴木:13,マリア:8,山本:53,先生:16,アナウンス:52,店長:53};
export function voices(sc,sex={}){
  const m=[[13,11],[11,13]][par(sc)],f=[[2,8],[8,2]][par(sc)];
  return n=>n==='男'?m[0]:n==='男2'?m[1]:n==='女'?f[0]:n==='女2'?f[1]:n in VO?VO[n]:sex[n]==='m'?52:8}
// 與 tts.py 相同：int(key,36)%2（36 是偶數，看最後一位即可）
const par=sc=>sc&&sc.length?parseInt(key(sc[0][1]).slice(-1),36)%2:0;
const MALE=[11,13,52,53];
const el=new Audio();el.preload='auto';let tok=0,cur=null;
export const url=u=>{const t=/^[\u30a1-\u30f6]{1,2}$/.test(u.t)?k2h(u.t):u.t,k=key(`${u.v}|${u.s}|${t}`);return`audio/${k.slice(0,2)}/${k}.mp3`};
let vs=[];const pv=()=>{try{vs=speechSynthesis.getVoices().filter(v=>/^ja/i.test(v.lang))}catch(e){}};if('speechSynthesis'in window){pv();speechSynthesis.onvoiceschanged=pv}
export const hasTTS=()=>vs.length>0;
export function speak(t,rate=.9,male=false){return new Promise(r=>{if(!('speechSynthesis'in window))return r();const u=new SpeechSynthesisUtterance(plain(t).replace(/[〜～【】★＿]/g,''));u.lang='ja-JP';const m=vs.find(v=>/Otoya|Hattori|Ichiro|Keita/i.test(v.name)),f=vs.find(v=>/Kyoko|O-ren|Haruka|Nanami|Google/i.test(v.name))||vs[0];u.voice=(male?m:f)||vs[0]||null;if(male&&!m)u.pitch=.6;u.rate=rate*(S.set.rate||1);let d=false;const end=()=>{if(!d){d=true;r()}};u.onend=u.onerror=end;setTimeout(end,1500+plain(t).length*450);speechSynthesis.speak(u)})}
export function stop(){tok++;el.pause();el.onended=el.onerror=null;try{speechSynthesis.cancel()}catch(e){}cur&&cur(-1);cur=null}
function one(u,my){return new Promise(res=>{let fin=false;const end=()=>{if(!fin){fin=true;el.onended=el.onerror=null;res()}};
  const fb=()=>{if(my!==tok)return end();speak(u.t,u.s,MALE.includes(u.v)).then(end)};
  el.onended=end;el.onerror=fb;el.src=url(u);el.playbackRate=S.set.rate||1;el.preservesPitch=true;const p=el.play();p&&p.catch(e=>{if(e.name==='NotAllowedError')end();else if(e.name!=='AbortError'&&!fin){el.onerror=null;fb()}})})}
// 依序播放；onAt(i) 回報現在播第幾句，-1 表示結束
export async function play(list,{onAt,gap=250}={}){stop();const my=++tok;cur=onAt||null;list=list.filter(u=>u&&u.t);
  for(let i=0;i<list.length;i++){if(my!==tok)return false;onAt&&onAt(i);if(list[i+1]){const a=new Audio();a.preload='auto';a.src=url(list[i+1])}await one(list[i],my);if(my!==tok)return false;if(i<list.length-1)await new Promise(r=>setTimeout(r,list[i].gap??gap))}
  cur=null;onAt&&onAt(-1);return true}
export const U=(t,lv='N4',v=2)=>({v,s:SPD[lv]||1,t});
export const wordU=(w,r)=>({v:2,s:.9,t:r?`{${w}|${r}}`:w});
// data-say（注音文）＋ data-lv／data-v 的通用按鈕
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(!b)return;e.preventDefault();const s=+b.dataset.s||SPD[b.dataset.lv]||.9;b.classList.add('playing');play([{v:+b.dataset.v||2,s,t:b.dataset.say}],{onAt:i=>{if(i<0)b.classList.remove('playing')}}).then(()=>b.classList.remove('playing'))});
