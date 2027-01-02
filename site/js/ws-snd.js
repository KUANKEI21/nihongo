// 〈三秒〉的聲音：全部即場合成，沒有外部檔。bgm(mode)　sfx(name)　theme(mel,style)　key(i)　muffle(url)
// 音量分三條：曲 bm、效果 bs、人聲 bv。第一次手勢後才會出聲；頁面隱藏就停
let A=null,out,bm,bs,bv,rv,on=true,cur=null,tick=0,clip=null,tok=0,mel=null;
const hz=m=>440*2**((m-69)/12),R=(a,b)=>a+Math.random()*(b-a);
export const SCALE=[60,62,64,67,69,72,74,76],DEF=[2,4,5,3];   // 八粒鍵；未彈過時的四粒音
export const SFX=['door','steps','horn','bell','wind','click','shovel','string','clap','drip','knock','ting','temple','theme'];
export const BGM=['cold','warm','night','tense','song','off'];
const G=(v,to)=>{const g=A.createGain();g.gain.value=v;if(to)g.connect(to);return g};
/* 換一個 AudioContext（測試用離線的） */
export function use(ctx){A=ctx;nb=null;out=A.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=4;out.connect(A.destination);bm=G(on?1:0,out);bs=G(.8,out);bv=G(1,out);
  const n=A.sampleRate*2.6|0,b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(Math.random()*2-1-l)*(.5-.38*t);d[i]=l*(1-t)**3.2}}
  rv=A.createConvolver();rv.buffer=b;rv.connect(G(.5,out))}
const ac=()=>{if(!A){const X=window.AudioContext||window.webkitAudioContext;if(!X)return null;use(new X())}return A};
export const unlock=()=>{const a=ac();if(a&&a.state!=='running'&&document.visibilityState!=='hidden')a.resume().catch(()=>{})};
export const hush=h=>{if(!A)return;h?A.suspend().catch(()=>{}):A.resume().catch(()=>{})};
export const music=v=>{on=v;if(A)bm.gain.setTargetAtTime(v?1:0,A.currentTime,.3)};
const duck=s=>{if(!on||!A)return;const g=bm.gain,t=A.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.4,t,.12);g.setTargetAtTime(1,t+s,.6)};
/* ── 似鋼琴：幾個諧波，高的先散；槌聲一點點；輕混響 ── */
const PT=[[1,1,1],[2.001,.42,.62],[3.004,.2,.44],[4.01,.1,.3],[5.02,.05,.2]];
function piano(t,m,v=.5,to=bm,wet=.35){const f=hz(m),life=Math.max(1.1,5.4-(m-36)*.062),g=G(v*.2,to);g.connect(G(wet,rv));
  for(const[k,a,d]of PT){if(f*k>7500)continue;const o=A.createOscillator(),e=G(0,g),L=life*d,p=a*(k>1.5?.45+v*.8:1);o.frequency.value=f*k*(1+R(-.0006,.0006));e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(p,t+.006);e.gain.exponentialRampToValueAtTime(p*.42,t+L*.16);e.gain.exponentialRampToValueAtTime(.0004,t+L);o.connect(e);o.start(t);o.stop(t+L+.05)}
  hiss(t,.03,{f:Math.min(2600,f*3),q:.8,v:.05*v,to:g})}
/* ── 噪音：一段現成的白噪音，每次由不同位置讀 ── */
let nb=null;const nbuf=()=>{if(nb)return nb;nb=A.createBuffer(1,A.sampleRate*3,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return nb};
function hiss(t,d,{f=1000,f2,q=1,v=.3,a=.002,type='bandpass',to=bs,wet=0}={}){const s=A.createBufferSource(),b=A.createBiquadFilter(),e=G(0,to);s.buffer=nbuf();s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0003,t+d);s.connect(b);b.connect(e);if(wet)e.connect(G(wet,rv));s.start(t,Math.random()*2.5);s.stop(t+d+.05);return e}
function tone(t,d,f,{v=.2,f2,type='sine',a=.004,to=bs,wet=.2}={}){const o=A.createOscillator(),e=G(0,to);o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0003,t+d);o.connect(e);if(wet)e.connect(G(wet,rv));o.start(t);o.stop(t+d+.05)}
/* 一下踩雪：先壓實，再有碎粒 */
const crunch=(t,v)=>{hiss(t,.16,{f:520,f2:260,q:.7,v:.5*v});for(let i=0;i<14;i++)hiss(t+.01+R(0,.2),R(.012,.04),{f:R(1800,5200),q:2.5,v:R(.08,.3)*v})};
const thud=(t,f,v)=>{tone(t,.2,f,{v,f2:f*.55,wet:.15});hiss(t,.05,{f:f*5,q:1.2,v:v*.5})};
const S={
 // 錄音機掣：手指壓落、彈簧、卡榫扣住，之後馬達行一陣
 click(t){hiss(t,.012,{f:3200,q:1.4,v:.5});hiss(t+.004,.03,{f:900,q:2,v:.35});hiss(t+.062,.016,{f:4300,q:2,v:.75});tone(t+.062,.06,210,{v:.34,f2:120,wet:.05});tone(t+.064,.035,2350,{v:.07,wet:.05});hiss(t+.1,.5,{f:420,q:3,v:.03,a:.1})},
 // 斷弦：一下扯斷，音高即刻跌，弦尾打到鐵框，整部琴嗡嗡響
 string(t){hiss(t,.02,{f:5200,q:.7,v:.9});tone(t,.1,1480,{v:.3,f2:240,type:'sawtooth',wet:.4});for(const[f,v,d]of[[196,.24,2.8],[523,.14,1.7],[1187,.12,1.1],[1873,.08,.8],[2791,.06,.55],[4127,.035,.35]])tone(t+.012,d,f,{v,f2:f*.985,wet:.6});for(let i=0;i<5;i++)hiss(t+.09+i*i*.022,.03,{f:R(2600,4800),q:8,v:.3/(i+1),wet:.3});for(const m of[43,50,55,62])tone(t+.05,3.4,hz(m),{v:.035,a:.3,wet:.8})},
 door(t){const o=A.createOscillator(),b=A.createBiquadFilter(),e=G(0,bs);o.type='sawtooth';b.type='bandpass';b.frequency.value=760;b.Q.value=5;o.frequency.setValueAtTime(62,t);for(let i=1;i<16;i++)o.frequency.linearRampToValueAtTime(R(48,96)+i*2,t+i*.045);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.22,t+.12);e.gain.linearRampToValueAtTime(.1,t+.5);e.gain.linearRampToValueAtTime(0,t+.72);o.connect(b);b.connect(e);e.connect(G(.3,rv));o.start(t);o.stop(t+.8);thud(t+.86,92,.6);hiss(t+.9,.05,{f:2400,q:3,v:.18})},
 steps(t){for(let i=0;i<4;i++)thud(t+i*.56+R(0,.05),i%2?88:98,.34+(i%2)*.06),hiss(t+i*.56+.05,.09,{f:300,q:1,v:.06})},
 snow(t){for(let i=0;i<5;i++)crunch(t+i*.52+R(-.03,.03),.7+(i%2)*.2)},
 horn(t){for(const[f,v]of[[98,.2],[98.7,.18],[147,.11],[196,.06]]){const o=A.createOscillator(),b=A.createBiquadFilter(),e=G(0,bs);o.type='sawtooth';o.frequency.value=f;b.type='lowpass';b.frequency.setValueAtTime(180,t);b.frequency.linearRampToValueAtTime(620,t+.5);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.35);e.gain.setValueAtTime(v,t+2);e.gain.exponentialRampToValueAtTime(.0004,t+2.9);o.connect(b);b.connect(e);e.connect(G(.9,rv));o.start(t);o.stop(t+3)}hiss(t,2.4,{f:400,q:.6,v:.03,a:.4})},
 bell(t){const st=(u,f,v)=>{for(const[k,a,d]of[[1,1,2.4],[2.76,.5,1.3],[5.4,.24,.6],[8.9,.1,.3]])tone(u,d,f*k,{v:v*a,wet:.5})};st(t,659,.22);st(t+.72,523,.24);st(t+2,659,.14);st(t+2.72,523,.16)},
 wind(t,d=4.5,v=1){for(const[f,g]of[[340,.34],[760,.12]]){const s=A.createBufferSource(),b=A.createBiquadFilter(),e=G(0,bs);s.buffer=nbuf();s.loop=true;b.type='bandpass';b.Q.value=2.6;b.frequency.setValueAtTime(f,t);let u=t;e.gain.setValueAtTime(0,t);while(u<t+d-1){u+=R(.5,1);b.frequency.linearRampToValueAtTime(f*R(.75,1.6),u);e.gain.linearRampToValueAtTime(g*v*R(.45,1),u)}e.gain.linearRampToValueAtTime(0,t+d);s.connect(b);b.connect(e);s.start(t,Math.random());s.stop(t+d+.1)}},
 shovel(t){for(let i=0;i<2;i++){const u=t+i*1.25;hiss(u,.42,{f:1300,f2:3100,q:1.1,v:.3,a:.09});hiss(u,.4,{f:5200,q:6,v:.09,a:.05});tone(u+.02,.3,2130,{v:.018,wet:.1});hiss(u+.74,.2,{f:420,f2:180,q:.7,v:.5,a:.02})}},
 clap(t,d=4){for(let i=0;i<d*62;i++){const u=t+R(0,1)**1.3*d;hiss(u,R(.012,.03),{f:R(850,2100),q:1.5,v:R(.05,.24)*(1-(u-t)/d*.75),wet:.16})}},
 drip(t){for(const[u,f]of[[0,880],[.92,1010],[2.05,840]]){tone(t+u,.09,f,{v:.2,f2:f*2.1,wet:.9});tone(t+u+.055,.05,f*1.7,{v:.08,f2:f*2.9,wet:.7})}},
 knock(t){[0,.24,.5].forEach((u,i)=>{thud(t+u,168,.55-i*.05);hiss(t+u,.07,{f:780,q:5,v:.5,wet:.2})})},
 rice(t){for(let i=0;i<4;i++){const u=t+i*.5;hiss(u,.3,{f:2100,f2:3600,q:4,v:.24,a:.04});tone(u+.02,.5,1710+i*40,{v:.03,wet:.2});for(let j=0;j<5;j++)hiss(u+R(0,.28),.014,{f:R(3000,6000),q:4,v:.14})}},
 foam(t){for(let i=0;i<2;i++){hiss(t+i*2.1,2.3,{f:500,f2:1900,q:.5,v:.34,a:.9});hiss(t+i*2.1+.9,1.7,{f:5200,q:.6,v:.07,a:.3})}S.wind(t,4.6,.7)},
 laugh(t){for(let p=0;p<4;p++){let u=t+R(0,.5),f=[210,330,120,290][p];for(let i=0;i<6;i++,u+=R(.15,.22)){const o=A.createOscillator(),b=A.createBiquadFilter(),e=G(0,bs);o.type='sawtooth';o.frequency.setValueAtTime(f*(1.25-i*.05),u);o.frequency.linearRampToValueAtTime(f*(1-i*.04),u+.12);b.type='bandpass';b.frequency.value=f>200?1050:760;b.Q.value=2.4;e.gain.setValueAtTime(0,u);e.gain.linearRampToValueAtTime(.16,u+.025);e.gain.exponentialRampToValueAtTime(.0005,u+.14);o.connect(b);b.connect(e);e.connect(G(.4,rv));o.start(u);o.stop(u+.16);hiss(u,.09,{f:1500,q:1,v:.05})}}},
 hiss(t,d=2.4){hiss(t,d,{f:3800,q:.4,v:.045,a:.2});hiss(t,d,{f:90,q:2,v:.05,a:.2})}};
S.tick=t=>{hiss(t,.02,{f:2600,q:3,v:.12});tone(t,.05,620,{v:.05,wet:.1})};S.squeak=t=>{tone(t,.13,R(820,980),{v:.03,f2:R(1250,1500),wet:.1});hiss(t,.14,{f:2900,q:5,v:.05,a:.03})};
S.mute=t=>{[0,.3,.45,.9,1.2,1.35,1.8,2.25].forEach((u,i)=>thud(t+u,i%3?300:240,.2))};S.chop=t=>{for(let i=0;i<9;i++){const u=t+i*.27+R(0,.12);tone(u,.05,R(1500,2300),{v:.06,wet:.15});hiss(u,.02,{f:3000,q:4,v:.16})}};
S.reh=S.show=t=>{hiss(t,1.1,{f:900,f2:2400,q:.8,v:.16,a:.8,wet:.3});hiss(t+1.35,1.5,{f:1900,f2:600,q:.7,v:.14,a:.12,wet:.4})};S.plat=t=>{for(let i=0;i<12;i++)hiss(t+i*.22,.19,{f:R(380,900),q:1.6,v:R(.1,.24),a:.04});crunch(t+.4,.5);crunch(t+1.5,.5)};
S.echo=t=>{S.wind(t,4,.5);[0,.55,1.05].forEach((u,i)=>{const v=.15/(i*1.8+1);tone(t+.2+u,.3,175,{v,f2:160,type:'triangle',wet:.9});tone(t+.62+u,.34,196,{v,f2:150,type:'triangle',wet:.9})})};
S.driver=t=>{[0,2,4,5,4,2,0].forEach((n,i)=>{const o=A.createOscillator(),l=A.createOscillator(),g=G(5),b=A.createBiquadFilter(),e=G(0,bs),u=t+i*.48,f=hz(50+[0,3,5,7,10,12][n]);o.type='sawtooth';o.frequency.value=f;l.frequency.value=5.6;l.connect(g);g.connect(o.frequency);b.type='bandpass';b.frequency.value=640;b.Q.value=1.6;e.gain.setValueAtTime(0,u);e.gain.linearRampToValueAtTime(.16,u+.1);e.gain.linearRampToValueAtTime(0,u+.5);o.connect(b);b.connect(e);e.connect(G(.3,rv));for(const x of[o,l]){x.start(u);x.stop(u+.52)}});hiss(t,3.6,{f:120,q:1,v:.2,a:.4})};
S.ting=t=>{tone(t,.9,3140,{v:.1,wet:.5});tone(t+.002,.5,4730,{v:.05,wet:.4});tone(t+.07,.35,3390,{v:.03,wet:.3})};
S.temple=(t,v=1)=>{for(const[f,a,d]of[[92,.34,6],[93.1,.26,6],[184,.16,4],[251,.1,2.6],[367,.06,1.6]])tone(t,d,f,{v:a*v,a:.012,wet:.7});thud(t,120,.3*v)};S.joya=t=>{S.temple(t);hiss(t+3.1,.25,{f:1600,f2:3200,q:2,v:.08,a:.05})};
S.soba=t=>{for(let i=0;i<9;i++)hiss(t+R(0,2.6),R(.35,.8),{f:R(700,1100),f2:R(2200,3800),q:3,v:R(.08,.2),a:.08})};
S.boat=t=>{for(let i=0;i<14;i++)tone(t+i*.24,.2,58,{v:.1,type:'triangle',wet:0});[0,3,5,3,7,5,2,0].forEach((n,i)=>{const f=hz(57+n);tone(t+.3+i*.34,.3,f,{v:.05,f2:f*.94,type:'sawtooth',a:.05,wet:.3})})};
S.chik=t=>{const m=MEL();[0,1,2,0,1,2].forEach((k,i)=>{const f=hz(SCALE[m[k]]);tone(t+i*.62+(i>2?.7:0),.6,f,{v:.07,f2:f*.99,type:'triangle',a:.09,wet:.8})})};
S.kidmo=t=>{for(let i=0;i<11;i++){const u=t+i*.24+R(0,.1),f=R(330,520);tone(u,.13,f,{v:.05,f2:f*1.2,type:'sawtooth',a:.02,wet:.5});tone(u+.15,.2,f*1.3,{v:.06,f2:f*.9,type:'sawtooth',a:.02,wet:.5})}};
export const has=n=>n in S;
export function sfx(n){if(!ac()||!S[n])return false;S[n](A.currentTime+.02);return true}
export const key=i=>{if(ac())piano(A.currentTime+.01,SCALE[i]+12,.75,bs,.5)};
/* 你彈的四粒音：音樂盒咁行一次，再落一個和弦 */
export const setMel=m=>{mel=m};
const MEL=()=>mel||DEF;
export function theme(m,style='plain'){if(!ac())return 0;const t=A.currentTime+.05,n=(m||MEL()).map(i=>SCALE[i]+12),b=style==='bare'?.42:.62;n.forEach((x,i)=>piano(t+i*b,x,.72,bs,.6));if(style!=='bare'){[[0,48],[0,55],[2,53],[2,57],[4,48],[4,55],[4,64]].forEach(([i,x])=>piano(t+i*b,x,.3,bs,.5));piano(t+4*b,n[3]-12,.35,bs,.6)}return 4*b+1.4}
/* ── 小曲。每小節：[左手],[拍,音,力]… 每行一次會漏幾粒、換八度，中間停一小節 ── */
const P={
 cold:{bpm:50,n:4,b:[[[45,52,59],[0,76,.5],[2.5,72,.34]],[[41,48,55],[1,69,.4]],[[48,55,64],[0,67,.42],[3,71,.3]],[[43,50,59],[1.5,74,.44]],[[45,52,60]],[[38,45,53],[0,76,.46],[1,77,.4],[2.5,72,.4]],[[40,47,55],[.5,71,.42]],[[45,52],[2,64,.26]],
  [[41,48,57],[0,81,.44],[1.5,79,.34],[3,76,.34]],[[43,50,57],[1,74,.4]],[[40,47,55],[0,79,.42],[2,76,.34]],[[45,52,59],[2,72,.34]],[[38,45,53],[.5,74,.42],[1.5,72,.36],[2.5,69,.36]],[[41,48,55],[1,67,.38]],[[40,47,56],[0,71,.44],[3,68,.26]],[[45,52],[1,69,.36],[3,76,.2]]]},
 warm:{bpm:74,n:3,pad:.016,b:[[[48,55,64],[0,76,.46],[2,74,.34]],[[47,55,62],[0,79,.46]],[[45,52,60],[0,76,.42],[1,72,.34],[2,74,.34]],[[40,52,59],[0,71,.42]],[[41,53,60],[0,69,.42],[1.5,72,.36]],[[40,48,55],[0,76,.44],[2,79,.34]],[[38,50,57],[0,77,.42],[1,76,.34],[2,72,.34]],[[43,53,59],[0,74,.4]],
  [[41,53,57],[1,81,.4],[2,79,.34]],[[43,50,59],[0,79,.44],[2,74,.32]],[[40,52,55],[0,76,.44],[1.5,71,.34]],[[45,52,60],[0,72,.44]],[[38,50,53],[0,74,.42],[1,77,.36],[2,76,.36]],[[43,50,59],[0,71,.4],[2,74,.34]],[[48,55,64],[0,72,.46]],[[48,55],[1,67,.26],[2,64,.22]]]},
 night:{bpm:44,n:4,b:[[[38,45,53],[0,69,.34]],[[38,45],[2,65,.26]],[[34,46,53],[0,74,.36],[3,72,.26]],[[41,48,57],[1,69,.32]],[[36,43,52],[0,67,.34],[2,64,.28]],[[38,45]],[[31,43,50],[0,70,.34],[1.5,69,.3],[3,65,.26]],[[33,45,52],[1,64,.34]],[[34,41,50],[0,77,.32],[2.5,74,.26]],[[41,48,57],[.5,72,.32]],[[33,45,49],[0,69,.3],[2,64,.28]],[[38,45,50],[2,62,.26]]]},
 tense:{bpm:42,n:4,drone:1,b:[[[33]],[[],[1,75,.3]],[[32],[2.5,76,.24]],[[],[0,69,.22]],[[33],[3,81,.2]],[[]],[[31,37],[1,75,.28],[1.5,74,.24]],[[]],[[33],[2,68,.28]],[[],[3.5,76,.2]],[[32,38]],[[],[0,63,.26]]]},
 song:{bpm:66,n:4,pad:.02,mel:1}};
const songBar=(i,pass)=>{const m=MEL(),up=pass%2?12:0,L=[[41,53,60],[43,50,59],[40,52,59],[45,52,60],[38,50,57],[43,53,59],[48,55,64],[48,55,62]][i%8],sh=[0,0,-1,0,1,0,0,0][i%8],x=(k,d=sh)=>SCALE[Math.max(0,Math.min(7,m[k]+d))]+12+(i>7?up:0);
  return[L,...[[[0,x(0),.58],[1,x(1),.5],[2,x(2),.54],[3,x(3),.5]],[[0,x(3),.5],[2.5,x(1),.3]],[[0,x(0),.5],[1,x(1),.46],[2,x(2),.5],[3.5,x(3),.4]],[[1,x(2),.42]],[[0,x(0),.56],[.5,x(1),.46],[1,x(2),.5],[2,x(3),.56],[3,x(2),.4]],[[0,x(1),.46],[2,x(0),.4]],[[0,x(0),.56],[1,x(1),.5],[2,x(2),.52],[3,x(3),.56]],[[2,x(3)-12,.3]]][i%8]]};
function pad(t,d,ms,v,to){for(const m of ms){const o=A.createOscillator(),e=G(0,to);o.type='triangle';o.frequency.value=hz(m+12);o.detune.value=R(-5,5);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+d*.45);e.gain.linearRampToValueAtTime(0,t+d*1.25);o.connect(e);e.connect(G(.5,rv));o.start(t);o.stop(t+d*1.3)}}
function bar(c){const p=P[c.mode],N=p.mel?16:p.b.length,q=60/p.bpm,d=q*p.n,t=c.t;if(c.i<N){const[l,...r]=p.mel?songBar(c.i,c.pass):p.b[c.i];
    l.forEach((m,k)=>piano(t+(k*(p.n===3?1:.5)+R(0,.02))*q,m,(k?.2:.3)+R(-.03,.03),c.g,.4));
    for(const[b,m,v]of r){if(!p.mel&&c.pass&&Math.random()<.18)continue;piano(t+b*q+R(0,.03),m+(!p.mel&&c.pass%3===2&&c.i%4<2?12:0),v+R(-.05,.05),c.g,.5)}
    if(p.pad)pad(t,d,l,p.pad,c.g);if(p.drone&&c.i%3===0)pad(t,d*3,[33,34,45],.03,c.g)}
  c.t+=d;if(++c.i>N){c.i=0;c.pass++}}
const pump=()=>{if(cur&&A)while(cur.t<A.currentTime+1.4)bar(cur)};
export function bgm(mode){if(!ac())return;if(cur?.mode===mode&&mode!=='song')return;const t=A.currentTime;if(cur){const g=cur.g;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+(mode==='off'?.7:1.8));setTimeout(()=>g.disconnect(),2600)}cur=null;clearInterval(tick);if(!P[mode])return;
  const g=G(0,bm);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(mode==='song'?.62:.42,t+2.2);cur={mode,g,i:0,pass:0,t:t+.3};pump();tick=setInterval(pump,300)}
/* ── 聽得到語氣、聽不清字：原音過低通，加一層底噪。失敗就回傳 false ── */
export function stopClip(){tok++;try{clip?.stop()}catch(e){}clip=null}
export async function muffle(url,rate=1){stopClip();const my=tok;if(!ac()||A.state!=='running')return false;try{const r=await fetch(url);if(!r.ok)return false;const b=await A.decodeAudioData(await r.arrayBuffer());if(my!==tok)return true;
    const s=A.createBufferSource(),f=A.createBiquadFilter(),f2=A.createBiquadFilter(),t=A.currentTime+.03,d=b.duration/rate;s.buffer=b;s.playbackRate.value=rate;f.type=f2.type='lowpass';f.frequency.value=430;f2.frequency.value=620;f.Q.value=f2.Q.value=.6;s.connect(f);f.connect(f2);f2.connect(G(1.9,bv));clip=s;s.start(t);duck(d+.3);
    hiss(t,d+.5,{f:2400,q:.35,v:.05,a:.12,to:bv});return await new Promise(k=>{s.onended=()=>k(true)})}catch(e){return false}}
export const voice=s=>duck(s);
