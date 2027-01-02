// 由各內容檔產生 index.json 與 pool-*.json。node build.mjs
import fs from'fs';import path from'path';import{conj,klass}from'../site/js/conj.js';import{LEX as LX1}from'../site/js/vn-ch1.js';import{LEX as LX2}from'../site/js/vn-ch2.js';import{LEX as LX3}from'../site/js/vn-ch3.js';import{LEX as WLX}from'../site/js/ws-lex.js';const LEX={...LX1,...LX2,...LX3,...Object.fromEntries(Object.entries(WLX).map(([k,v])=>['s_'+k,v]))};   // s_＝〈終雪〉
const T=path.dirname(new URL(import.meta.url).pathname),D=T+'/../site/data/';
const J=f=>JSON.parse(fs.readFileSync(f,'utf8')),W=(f,o)=>{fs.writeFileSync(D+f,JSON.stringify(o));console.log(f,Math.round(fs.statSync(D+f).size/1024)+'KB')};
const RB=/\{([^{}|]+)\|([^{}|]+)\}/g,plain=s=>s.replace(RB,'$1'),kana=s=>s.replace(RB,'$2');
const SYL=J(T+'/syllabus.json'),V=J(D+'vocab.json');
const bySurf={};V.forEach((x,i)=>{const id='v:'+x[1]+':'+x[2],r=x[2]||x[1];(bySurf[x[1]+'|'+r]??=id);if(/動/.test(x[3])){const m=conj(x[1],r,x[3],'ます形');if(m)bySurf[m[0]+'|'+m[1]]??=id}
  if(klass(x[3])==='na')bySurf[x[1]+'な|'+r+'な']??=id});
const extra={},lessons=[],pool={N5:[],N4:[],N3:[],N2:[]};let hit=0,tot=0;
for(const s of SYL){const d=J(D+'lessons/'+s.id+'.json'),f=J(D+'fables/'+s.id+'.json');const vids=d.vocab.map(([j,zh,pos])=>{const w=plain(j).trim(),r=kana(j).trim(),k=w+'|'+r;tot++;if(bySurf[k]){hit++;return bySurf[k]}const id='l:'+w+':'+r;extra[id]??=[d.lv,w,w===r?'':r,zh,pos,s.id];return id});
  lessons.push({id:s.id,lv:s.lv,no:s.no,t:s.t,zh:s.zh,g:d.grammar.map(g=>[g.id,g.p,g.zh]),f:f.title,v:[...new Set(vids)]});
  const P=pool[s.lv];
  d.grammar.forEach((g,a)=>{g.q.forEach((q,b)=>P.push({id:`${s.id}#g${a}q${b}`,s:'g',t:'文法',l:s.id,q:q.q,o:q.o,e:q.e}));P.push({id:`${s.id}#g${a}ord`,s:'g',t:'排序',l:s.id,ord:g.ord.parts,pre:g.ord.pre||'',post:g.ord.post||'',zh:g.ord.zh,e:g.p+'：'+g.zh})});
  const mf=D+'more/'+s.id+'.json';if(fs.existsSync(mf)){const c={};J(mf).forEach(q=>{const k=q.g-1;c[k]=(c[k]||0)+1;P.push({id:`${s.id}#g${k}m${c[k]}`,s:'g',t:'文法',l:s.id,q:q.q,o:q.o,e:q.e})})}
  d.listen.forEach((q,a)=>P.push({id:`${s.id}#l${a}`,s:'l',t:q.t,l:s.id,q:q.q,o:q.o,e:q.e,sc:q.sc,sx:d.dialogue.speakers}));
  d.read.qs.forEach((q,a)=>P.push({id:`${s.id}#r${a}`,s:'r',t:'讀解',l:s.id,q:q.q,o:q.o,e:q.e,ctx:d.read.title+'\n'+d.read.text}))}
// 舊題庫 119 題
const old=T+'/old_qbank.js';
if(fs.existsSync(old)){const{QB,QP}=new Function(fs.readFileSync(old,'utf8')+';return{QB,QP}')();const n={};
  for(const q of QB){n[q.lv]=(n[q.lv]||0)+1;pool[q.lv].push({id:`old-${q.lv}#${n[q.lv]}`,s:q.s,t:q.t||'',q:q.q,o:q.o,e:q.e,...(q.sc?{sc:q.sc}:{}),...(q.p?{ctx:QP[q.p]}:{})})}}
for(const k in pool)W('pool-'+k.toLowerCase()+'.json',pool[k]);
const list=(d,f)=>fs.readdirSync(D+d).filter(x=>x.endsWith('.json')).map(x=>f(J(D+d+'/'+x)));
const o={N5:0,N4:1,N3:2,N2:3};
const len=s=>plain(s).replace(/\s/g,'').length;
W('index.json',{lessons,extra,stories:list('stories',d=>({id:d.id,lv:d.lv,no:d.no,t:d.title,zh:d.titleZh,kind:d.kind,intro:d.intro,n:d.paras.reduce((a,p)=>a+len(p[0]),0)})).sort((a,b)=>o[a.lv]-o[b.lv]||a.no-b.no),
 packs:list('packs',d=>({id:d.id,t:d.title,zh:d.titleZh,n:d.sections.reduce((a,s)=>a+s.items.length,0)})),papers:list('papers',d=>({id:d.id,lv:d.lv,no:d.no,n:d.v.length+d.g.length+d.r.length+d.l.length})).sort((a,b)=>o[a.lv]-o[b.lv]||a.no-b.no)});
console.log('課文生詞對到詞庫',hit,'/',tot,'；另加',Object.keys(extra).length);
// 單字記法：詞卡用。首次出現的課為準
const hooks={};lessons.forEach(l=>{const f=D+'memo/'+l.id+'.json';if(!fs.existsSync(f))return;const m=J(f),d=J(D+'lessons/'+l.id+'.json'),by={};m.groups.forEach(g=>g.w.forEach(x=>by[x[0]]=x[1]));
  d.vocab.forEach(([j])=>{const w=plain(j).trim(),r=kana(j).trim(),id=bySurf[w+'|'+r]||'l:'+w+':'+r;if(by[w])hooks[id]??=by[w]})});
// 連載：series.json＝集數清單＋詞；詞庫或課文已有的詞用原來的卡，沒有的才新增
const SD=D+'series/',eps=fs.readdirSync(SD).filter(x=>/^e-.*\.json$/.test(x)).map(x=>J(SD+x)).sort((a,b)=>a.no-b.no).map(d=>{const x={};const v=d.words.map(([j,zh,h])=>{const w=plain(j),r=kana(j),id=bySurf[w+'|'+r]||'l:'+w+':'+r;if(!bySurf[w+'|'+r]&&!extra[id])x[id]=[w,w===r?'':r,zh];hooks[id]??=h;return id});return{id:d.id,no:d.no,t:d.t,zh:d.zh,intro:d.intro,v,x}});
W('series.json',{eps,next:J(SD+'next.json')});
// 遊戲：vn.json＝學的字對到哪張卡；沒有現成卡的才新增
{const ids={},x={};for(const[k,{card:c}]of Object.entries(LEX)){if(!c)continue;const w=plain(c[0]),r=kana(c[0]),id=bySurf[w+'|'+r]||'l:'+w+':'+r;ids[k]=id;if(!bySurf[w+'|'+r]&&!extra[id])x[id]=[w,w===r?'':r,c[1]];hooks[id]??=c[2]}W('vn.json',{ids,x})}
W('hooks.json',hooks);console.log('有記法的詞',Object.keys(hooks).length);
