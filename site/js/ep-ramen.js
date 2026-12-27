// 連載第一集《一碗拉麵》的畫：一隻碗，跟著年代換湯、換麵、加料。mount(容器) 回傳 show(鍵)
const W=Math.PI*2;
const L=(t,x,y)=>({t,x,y});
// n: noodle [width, wave size, waves, colour, shade]
const thin=[4,2,3,'#f6dc93','#dcb455'],curl=[6,6,6,'#f8d873','#dca93a'],flat=[12,2,2,'#f3e2b8','#d6bc84'],udon=[11,3,2,'#fbf3e0','#ddceb0'],wide=[10,7,5,'#f8dc86','#d9ab43'],mid=[7,4,4,'#f8dc86','#d9ab43'],hak=[3.4,1,2,'#f9e9b9','#dfc37c'];
const S={
now:{y:'今日',p:'日本',n:'ラーメン',b:'red',soup:'#9a4f1c',nd:curl,sc:'city',k:['oil','nori','chashu','menma','naruto','negi'],l:[]},
s1488:{y:'1488',p:'京都・相國寺',n:'経帯麺',b:'lac',soup:'#e0c48b',nd:flat,sc:'temple',k:[],l:[L('加了鹼的扁麵',240,235),L('湯汁任意',430,345)]},
s1697:{y:'1697',p:'水戶・西山莊',n:'うんどん',b:'lac',soup:'#b98546',nd:udon,sc:'pine',k:['bits'],l:[L('像烏冬',248,235),L('各式配料',395,335)]},
s1884:{y:'1884',p:'函館・養和軒',n:'南京そば',pr:'一碗 15 錢',b:'ghost',soup:'#fff',nd:null,sc:'ship',k:[],l:[]},
s1900:{y:'1900 前後',p:'橫濱・遠芳樓',n:'ラウメン',pr:'一碗 5 錢',b:'blue',soup:'#d9a441',nd:thin,sc:'gate',k:['shred','bamboo'],l:[L('筍',190,335),L('豬肉絲',395,335)]},
s1910:{y:'1910',p:'東京・淺草來來軒',n:'らうめん',pr:'有人記得是 10 錢',b:'line',soup:'#7e3d14',nd:mid,sc:'tower',k:['oil'],l:[L('一條藍線',112,322),L('豬骨醬油湯',430,345)]},
s1922:{y:'1922',p:'札幌・竹家食堂',n:'ラーメン',b:'blue',soup:'#e2bd62',nd:mid,sc:'snow',k:['shred'],l:[L('肉絲',395,335)]},
s1937:{y:'1937',p:'久留米・南京千兩',n:'支那そば',b:'blue',soup:'#a87038',nd:hak,sc:'yatai',k:[],l:[L('茶色豬骨湯',430,345)]},
s1945:{y:'1945–50',p:'戰後黑市',n:'中華そば',b:'cel',soup:'#874a1f',nd:mid,sc:'market',k:['chashu'],l:[L('美國小麥',240,235),L('豬肉片',410,325)]},
s1947:{y:'1947',p:'久留米・三九',n:'ラーメン',b:'cel',soup:'#f4e6ca',nd:hak,sc:'yatai',k:[],l:[L('滾到奶白',430,345)]},
s1955:{y:'1955',p:'札幌・味之三平',n:'味噌味めん',b:'red',soup:'#bd7a2b',nd:wide,sc:'snow',k:['oil','sprout'],l:[L('味噌湯',190,350),L('炒芽菜',395,320)]},
s1958:{y:'1958',p:'大阪・日清',n:'チキンラーメン',pr:'一包 35 円',b:'blue',soup:'#d29a3c',nd:null,sc:'shed',k:['block','water'],l:[L('炸乾的麵',215,315),L('熱水，兩分鐘',345,200)]},
shio:{y:'今日',p:'函館',n:'塩ラーメン',b:'blue',soup:'#ecd48b',nd:mid,sc:'ship',k:['nori','chashu','menma','negi'],l:[]},
miso:{y:'今日',p:'札幌',n:'味噌ラーメン',b:'red',soup:'#b36e22',nd:wide,sc:'snow',k:['oil','chashu','sprout','negi'],l:[]},
kita:{y:'今日',p:'福島・喜多方',n:'喜多方ラーメン',b:'red',soup:'#b0702c',nd:[12,8,5,'#f8e09a','#d9b050'],sc:'pine',k:['chashu','menma','naruto','negi'],l:[]},
shoyu:{y:'今日',p:'東京',n:'醤油ラーメン',b:'red',soup:'#7e3d14',nd:curl,sc:'tower',k:['nori','chashu','menma','naruto','negi'],l:[]},
iekei:{y:'今日',p:'橫濱',n:'家系ラーメン',b:'red',soup:'#bd8646',nd:[10,3,2,'#f8dc86','#d9ab43'],sc:'gate',k:['oil','nori3','chashu','spin'],l:[]},
kuru:{y:'今日',p:'福岡・久留米',n:'久留米ラーメン',b:'cel',soup:'#e6cfa4',nd:hak,sc:'yatai',k:['nori','chashu','kiku','negi'],l:[]},
haka:{y:'今日',p:'福岡・博多',n:'博多ラーメン',b:'cel',soup:'#f6ead2',nd:hak,sc:'yatai',k:['chashu','kiku','beni','sesame','negi'],l:[]}
};
const el=(x,y,a,b,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const sticks=(cx,cy,sx,sy,n,len,w,cs)=>{let o='';for(let i=0;i<n;i++){const a=i*2.4,r=Math.sqrt((i+.5)/n),x=cx+Math.cos(a)*r*sx,y=cy+Math.sin(a)*r*sy,q=Math.sin(i*1.7)*.8;o+=`<path d="M${(x-len/2).toFixed(1)},${(y-q*8).toFixed(1)}q${len/2},${(q*10-5).toFixed(1)} ${len},${(q*14).toFixed(1)}" stroke="${cs[i%cs.length]}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`}return o};
const slice=(x,y)=>el(x,y+7,55,25,'#7b3a22')+el(x,y,55,25,'#d99a78')+el(x,y,46,19,'#f3cdb1')+el(x-2,y,36,14,'#c97e5c')+`<path d="M${x-26},${y}q13,-11 26,-2t24,1" stroke="#f3cdb1" stroke-width="4" fill="none"/>`;
const sheet=(x,y,r)=>`<g transform="translate(${x},${y}) rotate(${r})"><path d="M-30,0L-30,-108Q0,-114 30,-108L30,0Z" fill="#17331f"/><path d="M-30,-108Q0,-114 30,-108L30,-98Q0,-104 -30,-98Z" fill="#3d6343"/></g>`;
const T={
oil:()=>{let o='';for(let i=0;i<20;i++){const a=i*2.4,r=Math.sqrt((i+.5)/20),q=5+i%4*2;o+=el((300+Math.cos(a)*178*r).toFixed(1),(328+Math.sin(a)*54*r).toFixed(1),q,q*.42,'#ffcf6b','opacity=".55"')}return o},
chashu:()=>slice(420,312)+slice(398,337),
menma:()=>[[168,330,-12],[178,342,-6],[192,354,2]].map(([x,y,r])=>`<g transform="translate(${x},${y}) rotate(${r})"><rect x="-32" y="-3" width="66" height="12" rx="2" fill="#9a6526"/><rect x="-32" y="-7" width="66" height="12" rx="2" fill="#d9a24c"/></g>`).join(''),
naruto:()=>`<g transform="translate(250,366)">`+[...Array(12)].map((_,i)=>el((Math.cos(i*W/12)*24).toFixed(1),(Math.sin(i*W/12)*11).toFixed(1),7,4.5,'#fff')).join('')+el(0,0,25,12,'#fff')+`<path d="M0,0q7,-5 9,0t-9,6t-17,-6t17,-9t18,7" stroke="#ec5a86" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>`,
negi:()=>{let o='';for(let i=0;i<16;i++){const a=i*2.4,r=Math.sqrt((i+.5)/16);o+=el((330+Math.cos(a)*52*r).toFixed(1),(364+Math.sin(a)*15*r).toFixed(1),7,3.6,'none',`stroke="${i%3?'#55a03a':'#a9d36a'}" stroke-width="3.2"`)}return o},
nori:()=>sheet(452,318,9),
nori3:()=>sheet(405,300,0)+sheet(440,308,8)+sheet(470,320,17),
shred:()=>sticks(395,335,62,20,17,36,6,['#a9623f','#c98560','#8d4b2d']),
bamboo:()=>sticks(190,336,46,16,10,34,6,['#ecd08a','#d9b15c']),
bits:()=>[[380,325,'#7a4b2b'],[412,338,'#d9552c'],[430,320,'#8bab4a'],[395,345,'#f2e3bd'],[362,342,'#5a3a22'],[440,335,'#f2e3bd']].map(([x,y,c])=>el(x,y+4,15,8,'#0003')+el(x,y,15,8,c)).join(''),
sprout:()=>sticks(392,316,72,26,40,34,5,['#fbf4dc','#eadfb4','#fbf4dc','#f3c94e'])+sticks(385,310,50,18,7,30,7,['#8fb84a','#e07a2e']),
spin:()=>el(178,338,40,18,'#2f6b2c')+sticks(178,335,34,12,12,30,7,['#4c8f3a','#28592a']),
kiku:()=>sticks(192,340,44,15,14,30,6,['#33241f','#4c3a33']),
beni:()=>sticks(250,365,24,9,11,20,4.5,['#e2324b','#f0647a']),
sesame:()=>{let o='';for(let i=0;i<34;i++){const a=i*2.4,r=Math.sqrt((i+.5)/34);o+=el((300+Math.cos(a)*165*r).toFixed(1),(330+Math.sin(a)*50*r).toFixed(1),3,1.8,'#c99a4a')}return o},
block:()=>{let o=`<path d="M165,318Q300,262 435,318L435,346Q300,398 165,346Z" fill="#a8641c"/>`;for(let j=0;j<9;j++){let d='';for(let i=0;i<=54;i++){const x=172+i*4.75,k=1-((x-300)/150)**2;d+=(i?'L':'M')+x.toFixed(1)+','+(322+(j-4)*9*k*.75+Math.sin(i*1.25+j)*4.5).toFixed(1)}o+=`<path d="${d}" fill="none" stroke="${j%2?'#efb552':'#d99232'}" stroke-width="6" stroke-linejoin="round"/>`}return o},
water:()=>`<path d="M325,90Q318,200 322,318L342,318Q342,200 345,90Z" fill="#e9fbff" opacity=".85"/><path d="M322,84L352,84L430,40L418,14Z" fill="#8d9aa3"/><path d="M322,84L352,84L356,78L324,78Z" fill="#c9d3d9"/>`
};
const hill='M0,262V205Q90,150 190,205T400,190T600,205V262Z';
const roof=(x,y,w)=>`M${x-w},${y}Q${x-w*.5},${y-8} ${x-w*.36},${y-30}L${x+w*.36},${y-30}Q${x+w*.5},${y-8} ${x+w},${y}Z`;
const cart=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k})"><path d="M-80,-100L80,-100L94,-78L-94,-78Z M-74,-78h7v78h-7Z M67,-78h7v78h-7Z M-84,-34h168v40h-168Z"/><path d="M-66,-78h30v22h-30Z M-33,-78h30v22h-30Z M0,-78h30v22h-30Z M33,-78h30v22h-30Z" opacity=".6"/><circle cx="-46" cy="14" r="20"/><circle cx="46" cy="14" r="20"/></g>`;
const C={
city:`<path d="M40,262V170h40v-30h34v122Z M120,262v-70h50v70Z M440,262V150h46v40h30v-60h40v132Z M390,262v-60h44v60Z"/><path d="M196,262L300,120Q330,150 420,262Z" opacity=".6"/>`,
temple:`<path d="${roof(110,170,92)}${roof(110,215,108)}M60,170h100v45h-100Z M52,215h116v50h-116Z M104,98h12v45h-12Z"/><path d="${hill}" opacity=".5"/>`,
pine:`<path d="${hill}" opacity=".5"/><path d="M84,262V160h12v102Z M40,190Q90,120 140,190Z M52,160Q90,100 130,160Z M494,262V180h12v82Z M446,205Q500,130 556,205Z M462,172Q500,112 540,172Z"/>`,
ship:`<path d="M0,262V200Q120,90 260,190T420,262Z" opacity=".5"/><path d="M400,228H575L548,262H425Z M480,228V120h6v108Z M490,130L545,215H490Z M474,140L425,215H474Z"/>`,
gate:`<path d="${roof(110,150,100)}M46,150h14v112h-14Z M160,150h14v112h-14Z M46,166h128v16h-128Z M84,150h52v50h-52Z"/><path d="M420,262v-90h60v90Z M486,262v-120h50v120Z M542,262v-80h58v80Z"/>`,
tower:`<path d="M66,262L76,110H144L154,262Z M70,100h80v10h-80Z M84,100L110,64L136,100Z"/><path d="M420,262v-64h50v64Z M476,262v-84h54v84Z M536,262v-56h64v56Z M180,262v-50h44v50Z" opacity=".7"/>`,
snow:`<path d="M0,262V215Q150,170 300,210T600,200V262Z" opacity=".6"/><path d="M80,262V140h56v122Z M72,140L108,96L144,140Z"/>`+[...Array(26)].map((_,i)=>`<circle cx="${(i*97)%600}" cy="${70+(i*53)%170}" r="${3+i%3}" fill="#fff" opacity=".85"/>`).join(''),
yatai:cart(112,236,1)+`<path d="M470,262V130h6v132Z"/><ellipse cx="473" cy="150" rx="26" ry="34"/>`,
market:cart(90,240,.8)+cart(505,240,.8)+`<path d="M196,262v-60l30,-20l30,20v60Z M350,262v-60l30,-20l30,20v60Z" opacity=".6"/>`,
shed:`<path d="M40,262V170L120,120L200,170V262Z"/><path d="M96,262v-60h46v60Z" fill="var(--es)"/><path d="M440,262v-80h90v80Z M425,182L485,140L545,182Z" opacity=".6"/>`
};
const B={red:['#b71c14','#fdf4e4','#7f0f0b'],lac:['#241512','#a01d14','#0f0806'],blue:['#fbfdff','#fff','#c3d3e2'],line:['#fff','#fff','#d5d5d8'],cel:['#cfe3dc','#f2faf6','#99b9af'],ghost:['transparent','transparent','transparent']};
const deco={red:()=>{let o='';for(let i=0;i<15;i++){const a=(158-i*9.7)*Math.PI/180,x=300+Math.cos(a)*207,y=336+Math.sin(a)*74;o+=`<path transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(.35+.65*Math.sin(a)).toFixed(2)},1)" d="M-9,8V-8H9V6H-4V-3H4" fill="none" stroke="#f7c545" stroke-width="3"/>`}return o},
blue:()=>`<path d="M92,350C150,436 450,436 508,350" fill="none" stroke="#2c62a8" stroke-width="5"/><path d="M99,364C160,446 440,446 501,364" fill="none" stroke="#2c62a8" stroke-width="2"/>`,
lac:()=>`<path d="M98,362C150,436 230,446 300,446" fill="none" stroke="#6b4a40" stroke-width="4" stroke-linecap="round"/>`,line:()=>'',cel:()=>`<path d="M94,352C150,434 450,434 506,352" fill="none" stroke="#7fa89c" stroke-width="3"/>`,ghost:()=>''};
function lift([w,amp,wv,c,d]){let o='';const n=Math.round(110/(w+1.5));for(let i=0;i<n;i++){const u=i/(n-1),x0=246+u*94,y0=134-(x0-238)*.69,x1=228+u*140;let p='';for(let t=0;t<=30;t++){const k=t/30;p+=(t?'L':'M')+(x0+(x1-x0)*k**1.4+amp*Math.sin(k*wv*W+i*.55)).toFixed(1)+','+(y0+(338-y0)*k).toFixed(1)}o+=`<path d="${p}" fill="none" stroke="${i%2?c:d}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`}return o}
function lie([w,amp,wv,c,d]){let o='';const n=Math.round(96/(w+3));for(let i=0;i<n;i++){const y=282+i/(n-1)*92;let p='';for(let t=0;t<=40;t++){const k=t/40;p+=(t?'L':'M')+(110+k*380).toFixed(1)+','+(y+Math.sin(k*W*.8+i*.5)*9+amp*.6*Math.sin(k*wv*2.4*W+i)).toFixed(1)}o+=`<path d="${p}" fill="none" stroke="${i%2?c:d}" stroke-width="${w*.8}" opacity=".75"/>`}return o}
export default function mount(box){box.innerHTML=`<div class="ep-when"><b data-e="yr"></b><span data-e="pl"></span></div><div class="ep-sign" lang="ja"><div data-e="nm"></div><small data-e="pr"></small></div><svg data-e="sv" viewBox="0 0 600 480" role="img"></svg>`;const $=i=>box.querySelector(`[data-e="${i}"]`),sv=$('sv');
sv.innerHTML=`<defs><clipPath id="epcp"><ellipse cx="300" cy="327" rx="194" ry="62"/></clipPath></defs>
<g data-e="scn" fill="var(--ec)"></g><rect y="262" width="600" height="400" fill="var(--ec)"/><rect x="-900" y="262" width="2400" height="900" fill="var(--ec)"/>
<ellipse cx="322" cy="466" rx="190" ry="20" fill="#000" opacity=".22"/>
<path class="ep-f" data-e="foot" d="M222,446L230,468Q300,480 370,468L378,446Z"/><path class="ep-f" data-e="body" d="M85,324C90,400 160,450 225,457Q300,464 375,457C440,450 510,400 515,324Z"/>
<path data-e="shd" d="M515,324C510,400 440,450 375,457Q340,460 300,461C400,440 455,400 470,350Z" fill="#000" opacity=".13"/><g data-e="dec"></g>
<ellipse class="ep-f" data-e="rim" cx="300" cy="323" rx="215" ry="76"/><ellipse class="ep-f" data-e="inn" cx="300" cy="324" rx="206" ry="70"/><ellipse data-e="ink" cx="300" cy="325" rx="200" ry="66" fill="none" stroke="#2c62a8" stroke-width="3"/>
<ellipse class="ep-f" data-e="soup" cx="300" cy="327" rx="194" ry="62"/><path data-e="gl" d="M122,312Q170,276 250,270" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>
<g data-e="lie" clip-path="url(#epcp)"></g><g data-e="back"></g><g data-e="lift"></g><g data-e="tops"></g><g data-e="gh"></g>
<g class="ep-steam" data-e="stm" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"><path d="M160,262q-16,-24 0,-46t0,-44"/><path d="M405,250q16,-24 0,-46t0,-44"/></g><g class="ep-lb" data-e="lab"></g>`;
let cur='',shown=new Set();
return function show(id){if(id===cur||!S[id])return;cur=id;const s=S[id],[a,b,c]=B[s.b],g=s.b==='ghost';
$('yr').textContent=s.y;$('pl').textContent=s.p;$('nm').innerHTML=[...s.n].map(x=>`<i>${x}</i>`).join('');$('pr').textContent=s.pr||'';
$('scn').innerHTML=C[s.sc];$('body').style.fill=$('rim').style.fill=a;$('foot').style.fill=c;$('inn').style.fill=b;$('soup').style.fill=s.soup;$('soup').style.opacity=g?0:1;
for(const i of['shd','gl','stm'])$(i).style.display=g?'none':'';$('ink').style.display=s.b==='line'?'':'none';$('dec').innerHTML=deco[s.b]();
$('lie').innerHTML=s.nd?lie(s.nd):'';
$('lift').innerHTML=s.nd?`<path d="M232,146L704,-186" stroke="#7a1f14" stroke-width="11" stroke-linecap="round"/>${lift(s.nd)}<path d="M240,156L744,-196" stroke="#a5301f" stroke-width="11" stroke-linecap="round"/>`:'';
const bk=k=>k.startsWith('nori'),mk=k=>`<g class="${shown.has(k)?'':'ep-top'}">${T[k]()}</g>`;
$('back').innerHTML=s.k.filter(bk).map(mk).join('');$('tops').innerHTML=s.k.filter(k=>!bk(k)).map(mk).join('');shown=new Set(s.k);
$('gh').innerHTML=g?`<g fill="none" stroke="var(--ek)" stroke-width="4" stroke-dasharray="12 10"><ellipse cx="300" cy="323" rx="215" ry="76"/><path d="M85,324C90,400 160,450 225,457Q300,464 375,457C440,450 510,400 515,324"/></g><text x="300" y="348" text-anchor="middle" font-size="76" font-weight="900" fill="var(--ek)">？</text><text x="300" y="428" text-anchor="middle" font-size="24" font-weight="700" fill="var(--ek)">沒有食譜留下</text>`:'';
const f=box.clientWidth>560?17:21;$('lab').innerHTML=s.l.map(q=>{const r=q.x>300,y=r?232:q.y<300?190:248,w=q.t.length*f,x=r?590:10,e=r?590-w-6:16+w;return`<line x1="${e}" y1="${y-7}" x2="${q.x}" y2="${q.y}"/><circle cx="${q.x}" cy="${q.y}" r="5"/><text x="${x}" y="${y}" text-anchor="${r?'end':'start'}">${q.t}</text>`}).join('');
sv.setAttribute('aria-label',`${s.y}，${s.p}，${s.n}`)}
}
