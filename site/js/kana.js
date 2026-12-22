// 假名資料與讀音判分
import{k2h}from'./util.js';
const BASIC=[['a',[['あ','a','安','阿'],['い','i','以','伊'],['う','u','宇','宇'],['え','e','衣','江'],['お','o','於','於']]],['ka',[['か','ka','加','加'],['き','ki','幾','幾'],['く','ku','久','久'],['け','ke','計','介'],['こ','ko','己','己']]],['sa',[['さ','sa','左','散'],['し','shi','之','之'],['す','su','寸','須'],['せ','se','世','世'],['そ','so','曽','曽']]],['ta',[['た','ta','太','多'],['ち','chi','知','千'],['つ','tsu','川','川'],['て','te','天','天'],['と','to','止','止']]],['na',[['な','na','奈','奈'],['に','ni','仁','二'],['ぬ','nu','奴','奴'],['ね','ne','祢','祢'],['の','no','乃','乃']]],['ha',[['は','ha','波','八'],['ひ','hi','比','比'],['ふ','fu','不','不'],['へ','he','部','部'],['ほ','ho','保','保']]],['ma',[['ま','ma','末','末'],['み','mi','美','三'],['む','mu','武','牟'],['め','me','女','女'],['も','mo','毛','毛']]],['ya',[['や','ya','也','也',0],['ゆ','yu','由','由',2],['よ','yo','与','与',4]]],['ra',[['ら','ra','良','良'],['り','ri','利','利'],['る','ru','留','流'],['れ','re','礼','礼'],['ろ','ro','呂','呂']]],['wa',[['わ','wa','和','和',0],['を','wo','遠','乎',4]]],['n',[['ん','n','无','尓',0]]]];
const DAKU=[['ga','か',1,['ga','gi','gu','ge','go']],['za','さ',1,['za','ji','zu','ze','zo']],['da','た',1,['da','ji','zu','de','do']],['ba','は',1,['ba','bi','bu','be','bo']],['pa','は',2,['pa','pi','pu','pe','po']]];
const YB=[['き','ky'],['し','sh'],['ち','ch'],['に','ny'],['ひ','hy'],['み','my'],['り','ry'],['ぎ','gy'],['じ','j'],['び','by'],['ぴ','py']],YS=[['ゃ','a'],['ゅ','u'],['ょ','o']];
const EXTRA=[['ファ','fa'],['フィ','fi'],['フェ','fe'],['フォ','fo'],['ティ','ti'],['ディ','di'],['ウィ','wi'],['ウェ','we'],['シェ','she'],['ジェ','je'],['チェ','che'],['ヴ','vu']];
const HDAY={a:1,ka:1,sa:1,ta:1,na:2,ha:2,ma:2,ya:2,ra:2,wa:2,n:2,ga:3,za:3,da:3,ba:3,pa:3,yoon:3};
const kata=s=>[...s].map(c=>{const n=c.charCodeAt(0);return n>=0x3041&&n<=0x3096?String.fromCharCode(n+0x60):c}).join('');
const cid=(p,s)=>p+[...s].map(c=>c.charCodeAt(0).toString(16)).join('');
export const KANA=[];
const addK=(c,r,oh,ok,row,pos,grp)=>{for(const t of['h','k']){const g=t==='h'?c:kata(c);KANA.push({id:cid(t,g),t,g,r,o:t==='h'?oh:ok,row,pos,grp,day:HDAY[row]+(t==='k'?3:0),kind:'kana'})}};
BASIC.forEach(([row,l])=>l.forEach((x,i)=>addK(x[0],x[1],x[2],x[3],row,x[4]??i,'basic')));
DAKU.forEach(([row,base,off,rs])=>{const b=BASIC.find(x=>x[1][0][0]===base)[1];b.forEach((x,i)=>addK(String.fromCharCode(x[0].charCodeAt(0)+off),rs[i],'','',row,i,'daku'))});
YB.forEach(([b,p])=>YS.forEach(([s,v],i)=>addK(b+s,p+v,'','','yoon',i,'yoon')));
EXTRA.forEach(([g,r],i)=>KANA.push({id:cid('k',g),t:'k',g,r,o:'',row:'extra',pos:i,grp:'extra',day:6,kind:'kana'}));
export const ROWS=BASIC.map(b=>b[0]);
const ALT={shi:['si'],chi:['ti'],tsu:['tu'],fu:['hu'],ji:['zi','di'],zu:['du'],wo:['o'],n:['nn']};
export function accepts(r){const a=new Set([r,...(ALT[r]||[])]);if(/^sh[auo]$/.test(r))a.add('sy'+r[2]);if(/^ch[auo]$/.test(r)){a.add('ty'+r[2]);a.add('cy'+r[2])}if(/^j[auo]$/.test(r)){a.add('zy'+r[1]);a.add('jy'+r[1])}return a}
export const hira=s=>k2h(s).replace(/[^\u3041-\u3096ー]/g,'');
const RMAP=(()=>{const m={};KANA.filter(k=>k.t==='h').forEach(k=>m[k.g]=k.r);KANA.filter(k=>k.grp==='extra').forEach(k=>m[hira(k.g)]=k.r);return Object.assign(m,{'ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o','ゎ':'wa','を':'o','ゔ':'vu'})})();
export function kana2rom(s){s=hira(s);let o='',dbl=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='っ'){dbl=true;continue}if(c==='ー'){const v=o.match(/[aiueo]$/);o+=v?v[0]:'';continue}
  let r=RMAP[s.substr(i,2)];if(r&&s[i+1]&&'ゃゅょぁぃぅぇぉ'.includes(s[i+1]))i++;else r=RMAP[c]||'';if(dbl&&r){o+=r[0]==='c'?'t':r[0];dbl=false}o+=r}return o}
export const canon=r=>String(r).toLowerCase().replace(/([aiueo])[-ー]/g,'$1$1').replace(/[^a-z]/g,'').replace(/cch/g,'tch').replace(/shi/g,'si').replace(/chi/g,'ti').replace(/tsu/g,'tu').replace(/fu/g,'hu').replace(/ji/g,'zi').replace(/sh/g,'sy').replace(/ch/g,'ty').replace(/j/g,'zy').replace(/nn/g,'n').replace(/wo/g,'o');
export function readOK(reading,input){const v=String(input).trim();if(!v)return false;return String(reading).replace(/[〜～]/g,'').split(/[・、,，/／;；]/).some(r=>{r=r.trim();return r&&(hira(v)&&hira(v)===hira(r)||canon(v)&&canon(v)===canon(kana2rom(r)))})}
// 重音標示：n＝重音核位置（0＝平板）
export function pitch(kana,n){if(n===''||n==null||!kana)return esc0(kana);const m=k2m(kana);if(m.length<1)return esc0(kana);
  return'<span class="pit" lang="ja" title="重音 '+n+'">'+m.map((x,i)=>{const hi=n===0?i>0:n===1?i===0:i>0&&i<n;return`<i class="${hi?'hi':''}${n>0&&i===n-1?' dn':''}">${x}</i>`}).join('')+'</span>'}
const esc0=s=>String(s??'').replace(/[<>&]/g,'');
export const k2m=s=>String(s).match(/[^ゃゅょぁぃぅぇぉャュョァィゥェォ][ゃゅょぁぃぅぇぉャュョァィゥェォ]?/g)||[];
