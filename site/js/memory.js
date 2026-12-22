// 記憶法：五十音聯想、粵音→音讀、同聲旁、屢錯卡
import{$,$$,esc,load,shuffle}from'./util.js';import*as C from'./core.js';import*as K from'./cards.js';import{runQuiz}from'./quiz.js';
const T=`あ|「安」的草書。安心地「啊～」一聲
い|「以」的左右兩筆。兩個人並排，露牙笑「咿」
う|「宇」的寶蓋頭。縮著身子「嗚」
え|「衣」。像人提著衣擺跑，回頭問「诶？」
お|「於」。右上多一點，像張嘴「哦！」時飛出的口水
か|「加」。左邊的力加上一點，力氣很大「咔」一聲劈開
き|「幾」。像一把鑰匙（kagi 的 ki），兩道齒
く|「久」。像鳥嘴張開「咕」
け|「計」。左邊一豎、右邊像十，用計數器「ke」一下
こ|「己」。上下兩條，像兩條小鯉魚（koi）並排
さ|「左」。き少一橫，朝左「撒」出去
し|「之」。一條魚鉤，釣魚要安靜「噓 shi」
す|「寸」。中間打一個圈，像吸麵「su」時捲起來
せ|「世」。像一個人抱著另一個人說悄悄話「誰 se」
そ|「曾」的上半。Z 字形縫線，縫（so）衣服
た|「太」。左邊十字、右邊こ：t 加 a
ち|「知」。像數字 5，臉頰鼓起「七 chi」
つ|「川」壓扁。像海嘯（tsunami）的浪頭
て|「天」。像伸出去的手，手就是 te
と|「止」。腳趾（toe）上插了一根刺
な|「奈」。右下打結，奈何解不開「哪」
に|「仁」。左一豎右兩橫，「二 ni」就在裡面
ぬ|「奴」。め加尾巴打圈，像滑滑的麵「奴」
ね|「祢」。尾巴捲起來的貓，貓就是 neko
の|「乃」。一筆轉圈，像禁止標誌「no」
は|「波」。右邊下面打圈，笑「哈」
ひ|「比」。大大的笑嘴「嘻 hi」
ふ|「不」。像富士山冒煙，Fuji 的 fu
へ|「部」的右耳。小山坡，往上走喘氣「嘿 he」
ほ|「保」。は上面多一橫，保險多蓋一層「呵 ho」
ま|「末」。兩橫一圈，媽媽（mama）綁頭髮
み|「美」。像數字 21，21 歲正「美 mi」
む|「武」。右上一點，武士練功「呣 mu」
め|「女」的草書。眼睛就是 me；沒有尾巴的ぬ
も|「毛」。魚鉤加兩條蟲，釣到更多 more
や|「也」。像犛牛（yak）的角
ゆ|「由」。一條魚的形狀；熱水也是 yu
よ|「与」。像伸手叫「喲 yo！」
ら|「良」。上面一點，像兔子（rabbit）豎耳
り|「利」的立刀旁。兩根蘆葦在河（ri-ver）邊
る|「留」。結尾有圈，留住了；沒圈的是ろ
れ|「礼」。最後往外翹，敬禮後離開（re-turn）
ろ|「呂」。結尾沒圈，路（ro-ad）是通的
わ|「和」。最後往內收，像肚子「哇」好飽
を|「遠」。人跳進水坑「喔」；只當助詞
ん|「无」。像英文 n
ア|「阿」的左耳旁。あ的硬朗版
イ|「伊」的人字旁。一個人站著「咿」
ウ|「宇」的寶蓋頭。う加直角
エ|「江」的工。電梯門（elevator）關上
オ|「於」的左邊。像唱歌劇的人張開手「哦」
カ|「加」的力。就是か去掉那一點
キ|「幾」的部分。就是き的上半
ク|「久」的部分。廚師帽（cook）
ケ|「介」。像英文 K 倒過來
コ|「己」的上半。兩個直角 corner
サ|「散」的左上角。像草字頭
シ|「之」。點排在左邊由下往上挑；水往上噴「shi」
ス|「須」的右下。像衣架掛西裝 suit
セ|「世」的部分。就是せ拉直
ソ|「曾」的頭兩筆。點在上面由上往下「so」
タ|「多」的上半。夕陽的夕
チ|「千」。一千的千，chi
ツ|「川」。三點排在上面往下落：海嘯 tsu
テ|「天」。電話天線，te-lephone
ト|「止」的部分。圖騰柱 to-tem
ナ|「奈」的部分。一把刀 na-ife
ニ|「二」。就是數字二，ni
ヌ|「奴」的右邊。筷子夾麵 noodle
ネ|「祢」的左邊。示字旁，貓坐著 neko
ノ|「乃」的一撇。一撇 no
ハ|「八」。八，ha
ヒ|「比」的一邊。像湯匙坐著，he 的 hi
フ|「不」的部分。ふ剩一道山坡
ヘ|「部」。和へ一樣
ホ|「保」的右下木。十字架發光 ho-ly
マ|「末」的部分。媽媽低頭 ma
ミ|「三」。三枝飛彈 missile
ム|「牟」的上半。牛 moo 的鼻子
メ|「女」的部分。打叉的眼睛 me
モ|「毛」。も少了彎鉤
ヤ|「也」。や去掉一點
ユ|「由」的部分。潛水艇（U-boat）
ヨ|「与」的部分。反過來的 E，yo-ga 疊三層
ラ|「良」的上半。拉麵碗冒煙 ra
リ|「利」的立刀旁。和り幾乎一樣
ル|「流」的右下。樹根 ru，分兩條走 route
レ|「礼」的右邊。一道勾，re-d 勾
ロ|「呂」的一個口。口就是 ro
ワ|「和」的口去底。酒杯 wine
ヲ|「乎」的部分。ワ加一橫；很少用
ン|「尔」的部分。一點在下、往上挑：n 是鼻音往上走`;
export const KM=Object.fromEntries(T.split('\n').map(l=>l.split('|')));
export const PAIRS=[['シ','ツ','シ的點靠左、筆由下往上；ツ的點靠上、筆由上往下。對照平假名し、つ的走向。'],['ソ','ン','ソ的點在上、筆往下；ン的點在左、筆往上。'],['ぬ','め','有尾巴打圈的是ぬ（麵 noodle），沒有的是め（眼）。'],['る','ろ','有圈留住的是る，沒圈通行的是ろ。'],['わ','れ','わ往內收，れ往外翹；ね尾巴打圈。'],['さ','ち','さ開口向左下，ち像數字 5。'],['ク','タ','タ比ク多中間一撇。'],['は','ほ','ほ上面多蓋一橫。']];
export const kanaMemo=g=>KM[g]?`<div class="mm">${esc(KM[g])}</div>`:'';
let KJ=null,PH=null;export async function ready(){if(!KJ){const[a,p]=await Promise.all([load('kanji'),load('phon')]);KJ={};a.forEach(k=>KJ[k[0]]=k);PH=p}return KJ}
const fin=j=>(j.match(/(ng|[ptkmn])\d$/)||[])[1]||'',FT={k:'-k → 多半是く、き',t:'-t → 多半是つ、ち',p:'-p → 多半是長音う（十じゅう），少數つ',n:'-n → ん',m:'-m → ん',ng:'-ng → 長音う或い'};
export function soundHint(w){if(!KJ)return'';const L=[...new Set([...w])].map(c=>KJ[c]).filter(k=>k&&k[6]);return L.length?`<div class="mm">粵音提示：${L.map(k=>`${k[5]||k[0]} ${k[6].replace(/\d/,'')}（音讀 <span lang="ja">${k[3].slice(0,2).join('、')||'無'}</span>）`).join('　')}</div>`:''}
export function kanjiSound(ch){const k=KJ?.[ch];if(!k)return'';const f=fin(k[6]||''),g=k[8]&&PH[k[8]];return`<div class="note"><b>讀音線索</b><br>粵語 ${esc(k[6]||'—')}・普通話 ${esc(k[7]||'—')}${f?`<br>${FT[f]}`:''}${g?`<br>同聲旁「${k[8]}」一起記：<span class="jp lg" lang="ja">${[...g[1]].map(c=>`<a href="#kanji/${encodeURIComponent(c)}">${c}</a>`).join(' ')}</span> 都讀 <b lang="ja">${g[0]}</b>${g[2].length?`；例外：<span lang="ja">${g[2].slice(0,5).map(x=>x[0]+x[1]).join('、')}</span>`:''}`:''}</div>`}
/* 屢錯卡：錯滿 3 次就請學生寫自己的聯想，之後每次出現都顯示 */
export const leech=c=>(C.S.cards[c.id]?.l||0)>=3;
export function memoBox(c){const m=C.S.memo[c.id]||'';if(!m&&!leech(c))return'';return`<div class="memo">${leech(c)?`<b>這張已經錯 ${C.S.cards[c.id].l} 次。</b>寫一句自己的聯想，越怪越好記（50 字內）：`:'<b>你的聯想</b>'}<input data-memo="${esc(c.id)}" maxlength="50" value="${esc(m)}" placeholder="例：心配（しんぱい）→ 心在排隊等消息，很擔心"></div>`}
document.addEventListener('change',e=>{const i=e.target.dataset?.memo;if(i){const v=e.target.value.trim();v?C.S.memo[i]=v:delete C.S.memo[i];C.save()}});
export async function page(el){await ready();const st={};Object.values(KJ).forEach(k=>{const f=fin(k[6]||'');if(!f||!k[3][0])return;(st[f]=st[f]||[]).push([k[5]||k[0],k[3][0],k[6],k[0]])});
  const R=[['n','ん',r=>/ん$/.test(r),'新聞 しんぶん（san man）'],['m','ん',r=>/ん$/.test(r),'三 さん（saam）、心 しん（sam）'],['k','く、き',r=>/[くき]$/.test(r),'学 がく（hok）、駅 えき（jik）'],['ng','長音 う、い',r=>/[うい]$/.test(r),'東 とう（dung）、英 えい（jing）'],['t','つ、ち',r=>/[つち]$/.test(r),'出 しゅつ（ceot）、一 いち（jat）'],['p','長音 う',r=>/う$/.test(r),'十 じゅう（sap）、集 しゅう（zaap）']];
  const bad=Object.values(K.WORDS).filter(leech),ms=Object.entries(C.S.memo);
  el.innerHTML=`<div class="wrap nar"><a class="back" href="#tools">← 練習</a><h1>記憶法</h1><p class="lead">記憶法只幫你「第一次記住」。真正記牢靠的是隔幾天再想起來，也就是複習卡。每個詞最多花十秒想聯想，想不到就跳過。</p>
  <h2>1. 用粵語猜音讀</h2><p>日語的漢字音讀，是一千多年前從中國傳過去的，粵語保留了當時的字尾，普通話已經丟了。下面的命中率，是用本站 N5–N2 的漢字實際算出來的：</p><div class="tbl"><table><thead><tr><th>粵語字尾</th><th>日語音讀結尾</th><th>命中率</th><th>例</th></tr></thead><tbody>${R.map(([f,to,ok,eg])=>{const a=st[f],n=a.filter(x=>ok(x[1])).length;return`<tr><td><b>-${f}</b></td><td lang="ja">${to}</td><td>${Math.round(n/a.length*100)}%<small class="mute">（${a.length} 字）</small></td><td lang="ja">${eg}</td></tr>`}).join('')}</tbody></table></div>
  <div class="note warn"><b>四個陷阱</b><ul class="goal"><li>只適用<b>音讀</b>（多半是兩個漢字以上的詞）。單獨一個字常用訓讀：水 みず、山 やま，猜不到。</li><li>一個字可能有兩個音讀：日 にち／じつ，生 せい／しょう，要跟著詞記。</li><li>-p 最不穩：立 りつ、接 せつ、雑 ざつ 都是つ。</li><li>く、つ、ち 後面接 k、s、t、p 的音常變成小っ：学校 がっこう、一回 いっかい。</li></ul>猜完一定要聽原音確認。規律是尋寶地圖，單字本身才是寶藏。</div><div id="gq"><button class="pri">練習：看粵音猜音讀（10 題）</button></div>
  <h2>2. 同聲旁，一次記一組</h2><p>聲旁相同的字，音讀常常一樣。記住一個，其他幾個就送你。</p>${Object.entries(PH).sort((a,b)=>b[1][1].length-a[1][1].length).slice(0,30).map(([p,g])=>`<div class="gl"><b class="jp" lang="ja">${[...g[1]].map(c=>`<a href="#kanji/${encodeURIComponent(c)}">${c}</a>`).join(' ')}</b><span lang="ja">→ ${g[0]}</span>${g[2].length?`<small class="mute" lang="ja">例外 ${g[2].slice(0,4).map(x=>x[0]+x[1]).join('、')}</small>`:''}</div>`).join('')}
  <h2>3. 最容易看錯的假名</h2>${PAIRS.map(p=>`<div class="gl"><b class="jp" lang="ja" style="font-size:30px">${p[0]} ${p[1]}</b><span style="flex:1 1 240px">${p[2]}</span></div>`).join('')}<p class="sm mute">每個假名的聯想，在<a href="#kana">五十音</a>點一下就看得到。大約一週後，看到字要能直接出聲，不用再經過聯想。</p>
  <h2>4. 規律比死背快</h2><div class="cards"><a class="card" href="#pack/p-transitive"><b>自動詞・他動詞</b><span>45 對，附成對的規律</span></a><a class="card" href="#pack/p-counters"><b>助數詞</b><span>一本、三本為什麼讀音會變</span></a><a class="card" href="#tool/conj"><b>動詞變化</b><span>練到不用想</span></a></div>
  <h2>5. 睡前五分鐘</h2><p>關燈前不看任何東西，心裡回想：今天的寓言在講哪個文法？會話裡的一句話？三個新單字？想不起來的，明天早上第一個看。</p>
  <h2>6. 你的難詞</h2>${bad.length?bad.map(c=>`<div class="note"><span class="jp lg" lang="ja">${esc(c.w)}</span>（${esc(c.r)}）${esc(c.m)}${soundHint(c.w)}${memoBox(c)}</div>`).join(''):'<p class="mute">同一張卡錯滿 3 次會出現在這裡，請你寫一句自己的聯想，之後每次看到這張卡都會提醒你。</p>'}${ms.length?`<p class="sm mute">你已經寫了 ${ms.length} 句聯想。</p>`:''}</div>`;
  $('#gq button').onclick=async()=>{const A=shuffle(Object.values(st).flat().filter(x=>x[1].length>1)).slice(0,10);const{fake}=await import('./course.js');const all=Object.values(st).flat().map(x=>x[1]);runQuiz($('#gq'),A.map(x=>{const o=new Set(fake(x[1]));const ini=all.filter(r=>r!==x[1]&&r[0]===x[1][0]);shuffle(ini).forEach(r=>{if(o.size<5)o.add(r)});return{q:`「${x[0]}」粵語 ${x[2].replace(/\d/,'')}，音讀是？`,o:[x[1],...shuffle([...o]).slice(0,3)],e:`${x[3]}＝${x[1]}。${FT[fin(x[2])]||''}`}}),{quit:false,after:' '})}}
