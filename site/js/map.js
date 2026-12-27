// 全程地圖：由海邊旅館走到山門。一個單元一塊石板，走過的會亮
import{esc,$}from'./util.js';import*as C from'./core.js';import{R,P,L,C as O,G,many,person,rnd}from'./art.js';
const T=(x,y,z,f,t,a='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" ${a}>${t}</text>`;
/* 路線：五段，每段給控制點；石板平均鋪在曲線上 */
const WAY=[[[196,742],[300,770],[372,700],[420,612]],[[420,612],[500,520],[620,560],[660,640],[720,720]],[[720,720],[830,800],[960,760],[960,650],[930,560],[1010,500]],[[1010,500],[1120,440],[1200,520],[1180,610],[1250,680],[1350,640]],[[1350,640],[1470,580],[1450,480],[1340,440],[1250,380],[1310,300],[1420,270],[1400,190],[1310,150]]];
const line=ps=>{const o=[];for(let i=0;i<ps.length-1;i++){const a=ps[i-1]||ps[i],b=ps[i],c=ps[i+1],d=ps[i+2]||c;for(let t=0;t<1;t+=.04){const f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);o.push([f(0),f(1)])}}o.push(ps[ps.length-1]);return o};
const spread=(p,n)=>{const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const t=l[l.length-1];return Array.from({length:n},(_,k)=>{const d=t*(k+.5)/n;let i=l.findIndex(x=>x>=d);i=Math.max(1,i);const r=(d-l[i-1])/(l[i]-l[i-1]||1);return[p[i-1][0]+(p[i][0]-p[i-1][0])*r,p[i-1][1]+(p[i][1]-p[i-1][1])*r]})};
const SEG=u=>u.k==='kana'?0:{N5:1,N4:2,N3:3,N2:4}[u.lv];
const hut=(x,y,k,a,b)=>`<g transform="translate(${x} ${y}) scale(${k})">${R(-26,-26,52,26,a)}${R(-20,-20,12,12,'#ffd98a')}${R(8,-20,12,12,'#ffd98a')}${P('M-36-24Q-18-30-12-46H12Q18-30 36-24Z',b)}${P('M12-46Q18-30 36-24H8Z','#000','opacity=".18"')}</g>`;
const tree=(x,y,k,c)=>R(x-2*k,y-10*k,4*k,12*k,'#5a4232')+O(x,y-20*k,13*k,c[0])+O(x-7*k,y-15*k,9*k,c[1])+O(x+4*k,y-25*k,7*k,c[2]);
const pine=(x,y,k,c)=>P(`M${x} ${y-40*k}L${x+15*k} ${y}H${x-15*k}Z`,c)+P(`M${x} ${y-40*k}L${x+15*k} ${y}H${x}Z`,'#000','opacity=".14"');
export function journey(M){const r=rnd(88),s0='<defs>'+G('mpS',[[0,'#79aebf'],[1,'#2f6480']])+G('mpL',[[0,'#e4dcb8'],[1,'#c7d0a6']])+G('mpA',[[0,'#d98a52'],[1,'#c9a86a']])+G('mpW',[[0,'#e9eef0'],[1,'#c9d8d6']])+'</defs>';
  let s=s0+R(0,0,1600,900,'url(#mpL)');
  // 地勢：左冬海、中春野、右梅雨到秋山
  s+=P('M0 0H620Q560 120 380 150T0 260Z','url(#mpW)')+P('M860 0H1600V900H1240Q1160 780 1210 620T1090 330 860 0Z','#a9bd98')+P('M1120 0H1600V560Q1480 600 1380 520T1180 360 1120 0Z','url(#mpA)');
  s+=P('M0 560Q90 560 130 640T250 820 420 900H0Z','#efe6c8')+P('M0 600Q70 600 104 670T220 850 340 900H0Z','url(#mpS)')+many(11,i=>P(`M${10+r()*130|0} ${690+i*19}q9-9 18 0 9-9 18 0`,'none','stroke="#dff0f2" stroke-width="2.5" opacity=".6"'))+`<g transform="translate(84 800)">${P('M-26 0H28L18 13H-16Z','#3a2a22')}${P('M0-3V-40L22-8Z','#f7ecd0')}${L('M0 0V-42','#3a2a22',3)}</g>`;
  // 遠山
  s+=[[250,190,1.1],[390,140,.8],[120,230,.8]].map(([x,y,k])=>P(`M${x-110*k} ${y+90*k}L${x} ${y-60*k} ${x+110*k} ${y+90*k}Z`,'#8ea6ae')+P(`M${x} ${y-60*k}L${x+110*k} ${y+90*k}H${x+16*k}Z`,'#768f99')+P(`M${x-37*k} ${y-10*k}L${x} ${y-60*k} ${x+37*k} ${y-10*k} ${x+18*k} ${y-20*k} ${x+4*k} ${y-4*k} ${x-14*k} ${y-20*k}Z`,'#fff')).join('');
  s+=[[1500,250,1.5],[1190,190,1.2],[1390,110,1.5]].map(([x,y,k])=>P(`M${x-110*k} ${y+90*k}Q${x-40*k} ${y-60*k} ${x} ${y-62*k}T${x+110*k} ${y+90*k}Z`,'#a8552f')+P(`M${x} ${y-62*k}Q${x+46*k} ${y-50*k} ${x+110*k} ${y+90*k}H${x+20*k}Z`,'#843f2a')).join('');
  // 河，流進海
  s+=L('M1010 0Q900 150 960 270T860 470 800 640 640 800 520 900','#6fa3b5',46,'stroke-linecap="round"')+L('M1010 0Q900 150 960 270T860 470 800 640 640 800 520 900','#a9cfd6',20,'stroke-linecap="round" opacity=".6"');
  // 鐵路
  const rail='M398 262Q640 296 820 350T1010 455T1300 560 1600 500';s+=O(398,262,17,'#4b5a62')+O(398,264,11,'#1d2628')+L(rail,'#5b524f',9)+L(rail,'#e9e2cf',5,'stroke-dasharray="12 10"');
  // 樹
  const cold=['#6d8c86','#5d7c78','#8fa9a2'],sak=['#e79db0','#d98299','#f7cfd6'],gr=['#5f8a63','#4f7a58','#7ea67b'],mo=['#d9602f','#b8432b','#eda045'];
  s+=[[330,300],[210,400],[92,350],[292,470],[100,480],[420,370],[520,300]].map(([x,y])=>pine(x,y,1+r()*.4,'#5b7d78')).join('')+many(13,i=>tree(630+i%7*42+r()*20,i<7?600+r()*20-(i%2)*70:838+r()*24,.9+r()*.5,sak))+[[1090,380],[1130,400],[1080,720],[1130,760],[1060,800],[1290,790],[1390,770],[1500,740],[1170,830],[1440,830]].map(([x,y])=>tree(x,y,1.1+r()*.5,gr)).join('')+[[1500,430],[1540,470],[1240,300],[1200,320],[1510,370],[1470,150],[1220,120],[1250,240],[1540,300],[1370,360]].map(([x,y])=>tree(x,y,1.1+r()*.5,mo)).join('');
  // 田
  s+=[[500,700,0],[560,730,1],[470,770,1],[540,800,0]].map(([x,y,c])=>P(`M${x} ${y}l54-16 34 22-54 16Z`,c?'#a9bb74':'#d9c878')).join('');
  // 路與石板
  const U=C.UNITS,nu=C.nextUnit(),pts=[];WAY.forEach((w,i)=>{const p=line(w),us=U.filter(u=>SEG(u)===i),d='M'+p.map(q=>q.map(v=>v.toFixed(0)).join(' ')).join('L');s+=L(d,'#8b7350',19,'stroke-linecap="round" stroke-linejoin="round" opacity=".35" transform="translate(0 4)"')+L(d,'#f3e6c4',16,'stroke-linecap="round" stroke-linejoin="round"');spread(p,us.length).forEach((q,k)=>pts.push([q,us[k]]))});
  s+=P('M780 690l58 34-9 15-58-34Z','#a8392a')+L('M783 690l58 34','#7a2418',4);
  let me=[196,742];s+=pts.map(([[x,y],u])=>{const d=C.done(u.id),n=nu?.id===u.id;if(n)me=[x,y];const z=u.k==='rev'?6.5:5;return`<a href="${C.unitHref(u)}" aria-label="${esc(C.unitName(u))}"><title>${esc(C.unitName(u))}</title>${O(x.toFixed(1),y.toFixed(1),11,'#000','opacity="0"')}${O(x.toFixed(1),y.toFixed(1),z,d?'#e8a12c':'#c9b68c',d?'stroke="#8a4a1a" stroke-width="1.5"':'')}</a>`}).join('');if(!nu)me=[1310,150];
  // 地方
  s+=hut(150,716,1.35,'#5a3b3a','#3d4c66')+hut(206,690,1,'#5a3b3a','#3d4c66')+P('M92 718L97 640H103L108 718Z','#3a2a22')+[[100,694,30],[100,676,25],[100,659,19],[100,644,12]].map(([x,y,w])=>P(`M${x-w} ${y}Q${x} ${y-24} ${x+w} ${y}Q${x} ${y-7} ${x-w} ${y}Z`,'#2f5550')).join('');
  s+=[['#b95a3c',384],['#3f6f63',430],['#4d5f86',476]].map(([c,x],i)=>R(x-20,524-i*6,42,44,'#f3e6c9')+R(x-24,518-i*6,50,9,c)+P(`M${x-24} ${544-i*6}h50l4 9h-58Z`,c)+R(x-13,532-i*6,28,9,'#fffaf0')).join('');
  s+=L('M668 520Q760 566 850 520','#4a3344',2.5)+many(5,i=>R(684+i*36,530+[4,12,15,12,4][i],15,24,'#fff0c9')+R(686+i*36,527+[4,12,15,12,4][i],11,4,'#4a3344'));
  s+=`<g transform="translate(1010 452)">${R(-60,-14,130,10,'#3c474d')}${P('M-70-14L-52-32H62L80-14Z','#56646b')}${R(-46,-4,7,34,'#4a565c')}${R(48,-4,7,34,'#4a565c')}${R(-34,-2,74,17,'#151d23')}${many(3,i=>R(-29+i*23,2,18,9,'#ffe6a3'))}</g><g transform="translate(1120 494) rotate(19)">${R(0,-15,92,21,'#f2ead2','rx="4"')}${R(0,-4,92,5,'#3f7a63')}${many(6,i=>R(6+i*14,-12,9,7,'#4e6b78'))}</g>`;
  s+=`<g transform="translate(1350 616)">${R(-46,-56,11,62,'#3a2a22')}${R(35,-56,11,62,'#3a2a22')}${R(-60,-62,120,12,'#33241d')}${P('M-72-62L-54-82H54L72-62Z','#4a5566')}${T(0,-36,21,'#a8392a','関')}</g>`;
  s+=hut(1420,412,1,'#5a3b3a','#46506b')+hut(1474,390,.9,'#5a3b3a','#46506b')+hut(1388,378,.85,'#5a3b3a','#46506b')+P('M1440 350q-12-12 0-26t0-28M1400 330q-10-10 0-22t0-22','none','stroke="#fff" stroke-width="6" opacity=".7" stroke-linecap="round"');
  s+=`<g transform="translate(1310 134)">${R(-30,-50,8,54,'#c8402c')}${R(22,-50,8,54,'#c8402c')}${P('M-46-60Q0-50 46-60L43-50Q0-41-43-50Z','#c8402c')}${R(-36,-38,72,6,'#c8402c')}</g>`;
  // 題籤：地名、進度、預計到達
  const cnt=i=>{const a=U.filter(u=>SEG(u)===i);return a.filter(u=>C.done(u.id)).length+'／'+a.length},dm=d=>d?`${+d.slice(5,7)}/${+d.slice(8)}`:'';
  const lab=(x,y,n,a,b,on)=>{const w=Math.max(118,n.length*24+22,b?164:0);return`<g transform="translate(${x} ${y})">${R(3,4,w,58,'#000','opacity=".22" rx="3"')}${R(0,0,w,58,on?'#fff6df':'#f7eed6','rx="3"')}${R(0,0,7,58,on?'#d8432e':'#8a6a44')}${T(w/2+3,20,20,'#2a1d1a',n)}${T(w/2+3,43,15.5,'#6d4a30',a+(b?`　${b}`:''))}</g>`};
  const ex=C.S.set.exam,to=d=>ex?dm(d)+' 到':'';const c=nu?SEG(nu):5;s+=lab(24,540,'海邊旅館',cnt(0),'',c===0)+lab(326,436,'坡下商店街',cnt(1),c>0?'':to(M[0].d),c===1)+lab(560,752,'櫻花河堤',cnt(2),c>1?'':to(M[1].d),c===2)+lab(940,316,'雨中的車站',cnt(3),c>2?'':to(M[2].d),c===3)+(ex?lab(1376,676,'N3 考試',dm(C.S.set.exN3),''):'')+lab(1444,440,'山上溫泉街',cnt(4),'',c===4)+(ex?lab(1360,40,'N2 考試',dm(C.S.set.exN2),''):'');
  // 我在這裡
  s+=`<g pointer-events="none">${O(me[0].toFixed(0),me[1].toFixed(0),20,'none','class="ring" stroke="#e8452c" stroke-width="6"')}${person(me[0],me[1]-22,.78,'#2c4a6b')}${R(me[0]+3,me[1]-76,18,31,'#c8402c','rx="5"')}</g>`;
  return{svg:`<svg class="art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="全程地圖，由海邊旅館到山門">${s}</svg>`,x:me[0]/1600}}
export const centre=x=>{const v=$('.mapv');if(v)v.scrollLeft=v.scrollWidth*x-v.clientWidth/2};
