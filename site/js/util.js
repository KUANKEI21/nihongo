// 共用小工具
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const p2=n=>String(n).padStart(2,'0');
export const fmt=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
export const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
export const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return fmt(d)};
export const diffD=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
export const wd=s=>pd(s).getDay();
export const toM=t=>{const[h,m]=String(t||'0:0').split(':').map(Number);return(h||0)*60+(m||0)};
export const hm=m=>{m=((Math.round(m)%1440)+1440)%1440;return p2(Math.floor(m/60))+':'+p2(m%60)};
export const WD='日一二三四五六';
export const dlabel=s=>{const d=pd(s);return`${d.getMonth()+1} 月 ${d.getDate()} 日（${WD[d.getDay()]}）`};
export const hrs=m=>(m/60).toFixed(m<600?1:0);
export const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// 注音格式 {漢字|かな}
const RB=/\{([^{}|]+)\|([^{}|]+)\}/g;
export const plain=s=>String(s??'').replace(RB,'$1');
export const kanaOf=s=>String(s??'').replace(RB,'$2');
export const ruby=s=>esc(s).replace(RB,'<ruby>$1<rt>$2</rt></ruby>').replace(/【(.+?)】/g,'<u class="tgt">$1</u>').replace(/\n/g,'<br>');
export const jp=(s,c='')=>`<span class="jp ${c}" lang="ja">${ruby(s)}</span>`;
export const jpp=(s,c='')=>`<span class="jp ${c}" lang="ja">${esc(plain(s)).replace(/【(.+?)】/g,'<u class="tgt">$1</u>').replace(/\n/g,'<br>')}</span>`;
export const h2k=s=>String(s).replace(/[\u3041-\u3096]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60));
export const k2h=s=>String(s).replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
export const hasKanji=s=>/[\u3400-\u9fff々]/.test(s);
// 和 tools/tts.py 相同的雜湊（音檔檔名）
export function key(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return(4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
export const sents=t=>(String(t).match(/[^。！？\n]+[。！？]*[」』）]*/g)||[]).map(x=>x.trim()).filter(x=>/[\u3040-\u30ff\u4e00-\u9fff]/.test(x));
const cache={};
export function load(path){return cache[path]||(cache[path]=fetch('data/'+path+'.json').then(r=>{if(!r.ok)throw Error('載入失敗：'+path);return r.json()}).catch(e=>{delete cache[path];throw e}))}
export function toast(t,ms=2600){let e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms)}
export function confirmBox(text,yes='確定',no='取消'){return new Promise(r=>{const d=$('#dlg');$('#dlg-t').textContent=text;$('#dlg-y').textContent=yes;$('#dlg-n').textContent=no;$('#dlg-n').hidden=!no;d.showModal();const f=v=>{d.close();$('#dlg-y').onclick=$('#dlg-n').onclick=d.oncancel=null;r(v)};$('#dlg-y').onclick=()=>f(true);$('#dlg-n').onclick=()=>f(false);d.oncancel=()=>f(false)})}
