# 用本機 VOICEVOX 合成全站音檔。python3 tts.py <port> <phase…>   （檔名＝聲音|語速|注音文 的雜湊，內容沒變就不重做）
import json,glob,re,os,sys,subprocess,urllib.request as u,urllib.parse as up,time
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));D=H+'/../site/data';A=H+'/../site/audio'
op=u.build_opener(u.ProxyHandler({}))
SP={'N5':.9,'N4':.95,'N3':1,'N2':1.05}
M=0xffffffff
def imul(a,b):return (a*b)&M
def key(s):
    h1=0xdeadbeef;h2=0x41c6ce57;b=s.encode('utf-16-le')
    for i in range(0,len(b),2):
        c=b[i]|b[i+1]<<8;h1=imul(h1^c,2654435761);h2=imul(h2^c,1597334677)
    h1=imul(h1^(h1>>16),2246822507)^imul(h2^(h2>>13),3266489909);h2=imul(h2^(h2>>16),2246822507)^imul(h1^(h1>>13),3266489909)
    n=4294967296*(2097151&h2)+h1;o=''
    while n:n,r=divmod(n,36);o='0123456789abcdefghijklmnopqrstuvwxyz'[r]+o
    return o or '0'
VO={'リン':11,'林':11,'田中':2,'佐藤':16,'鈴木':13,'マリア':8,'山本':53,'先生':16,'アナウンス':52,'店長':53}
def voices(sc,sex={}):
    p=int(key(sc[0][1]),36)%2 if sc else 0
    m,f=((13,11),(11,13))[p],((2,8),(8,2))[p]
    def g(n):
        if n=='男':return m[0]
        if n=='男2':return m[1]
        if n=='女':return f[0]
        if n=='女2':return f[1]
        if n in VO:return VO[n]
        return 52 if sex.get(n)=='m' else 8
    return g
SENT=re.compile(r'[^。！？\n]+[。！？]*[」』）]*')
def sents(t):return [x.strip() for x in SENT.findall(t) if re.search(r'[\u3040-\u30ff\u4e00-\u9fff]',x)]
units=[];seen=set();RBK=r'\{([^{}|]+)\|([^{}|]+)\}'
def add(v,s,t):
    k=key('%d|%s|%s'%(v,('%g'%s),t))
    if k not in seen and t.strip():seen.add(k);units.append((k,v,s,t))
def load(d):return [json.load(open(f)) for f in sorted(glob.glob(D+'/'+d+'/*.json'),key=lambda f:({'n5':0,'n4':1,'n3':2,'n2':3}.get(re.search(r'n\d',os.path.basename(f)).group() if re.search(r'n\d',os.path.basename(f)) else '',4),f))]
def script(sc,sp,sex={}):
    g=voices(sc,sex)
    for a,t in sc:add(g(a),sp,t)
for ph in sys.argv[2:]:
    if ph=='talk':
        for d in load('lessons'):
            s=SP[d['lv']];sx=d['dialogue']['speakers']
            for a,t,_ in d['dialogue']['lines']:add(voices([],sx)(a),s,t)
            for q in d['listen']:
                script(q['sc'],s,sx);add(52,s,q['q'])
                if q['t']=='即時應答':[add(52,s,o) for o in q['o']]
    if ph=='exam':
        for n in 'いち','に','さん','よん':add(52,1,n)
        for d in load('papers'):
            s=SP[d['lv']]
            for q in d['l']:
                if q['t']!='發話表現' and q.get('sit'):add(52,s,q['sit'])
                script(q['sc'],s);add(52,s,q['q'])
                if q['t'] in('即時應答','發話表現','概要理解'):[add(52,s,o) for o in q['o']]
    if ph=='eg':
        for d in load('lessons'):
            s=SP[d['lv']]
            for g in d['grammar']:[add(2,s,e[0]) for e in g['eg']]
            for x in d['say']:add(2,s,x['ja'])
            for v in d['vocab']:add(2,.9,v[0])
    if ph=='read':
        for d in load('lessons'):[add(8,SP[d['lv']],x) for x in sents(d['read']['text'])]
    if ph=='pack':
        for d in load('packs'):
            for x in d['sections']:
                for i in x['items']:add(2,.95,i['ja']);add(2,.95,i['eg'])
    if ph=='story':
        for d in load('stories'):
            for p in d['paras']:[add(11 if d['no']%2 else 8,SP[d['lv']],x) for x in sents(p[0])]
    if ph=='qb':
        for lv in 'n5','n4','n3','n2':
            for q in json.load(open(D+'/pool-%s.json'%lv)):
                if q['id'].startswith('old') and q.get('sc'):script(q['sc'],SP[lv.upper()])
        for k in 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ':add(2,.9,k)
        for a in 'きしちにひみりぎじびぴ':
            for b in 'ゃゅょ':add(2,.9,a+b)
    if ph=='kana':
        for t in json.load(open(H+'/kana_words.json')):add(2,.9,t)
        for t in 'ふぁ ふぃ ふぇ ふぉ てぃ でぃ うぃ うぇ しぇ じぇ ちぇ ゔ'.split():add(2,.9,t)
    if ph=='ep':
        for d in load('series'):
            if isinstance(d,dict):[add(2,.9,w[0]) for w in d['words']]+[add(2,.9,'{%s|%s}'%(re.sub(RBK,r'\1',w[0]),re.sub(RBK,r'\2',w[0]))) for w in d['words'] if '{' in w[0]]
    if ph=='vn':
        for v,s,t in json.loads(subprocess.run(['node','--input-type=module','-e',"const o=[];for(const f of '%s'.split(','))o.push(...(await import(f)).lines());console.log(JSON.stringify(o))"%','.join('file://'+f for f in sorted(glob.glob(os.path.abspath(H+'/../site/js')+'/vn-ch*.js')+[os.path.abspath(H+'/../site/js/shorts.js'),H+'/wslines.mjs']))],capture_output=True,text=True,check=True).stdout):add(v,s,t)
    if ph=='vocab':
        for x in json.load(open(D+'/vocab.json')):add(2,.9,'{%s|%s}'%(x[1],x[2]) if x[2] else x[1])
if sys.argv[1]=='dump':json.dump(units,open(sys.argv[2] if sys.argv[2].endswith('.json') else H+'/units.json','w'),ensure_ascii=False);sys.exit()
if sys.argv[1]=='prune':
    n=0
    for f in glob.glob(A+'/*/*.mp3'):
        if os.path.basename(f)[:-4] not in seen:os.remove(f);n+=1
    print('pruned',n);sys.exit()
units=[x for x in units if not os.path.exists('%s/%s/%s.mp3'%(A,x[0][:2],x[0]))]
if os.environ.get('SHARD'):
    i,n=map(int,os.environ['SHARD'].split('/'));units=units[i::n]
if sys.argv[1]=='list':print(len(units));sys.exit()
TMAX=float(os.environ.get('TMAX','1e9'))
B='http://127.0.0.1:'+sys.argv[1]
RB=re.compile(r'\{([^{}|]+)\|([^{}|]+)\}')
def h2k(s):return ''.join(chr(ord(c)+0x60) if 0x3041<=ord(c)<=0x3096 else c for c in s)
ROW={}
for v,cs in {'ア':'アカサタナハマヤラワガザダバパャァヮ','イ':'イキシチニヒミリギジヂビピィ','ウ':'ウクスツヌフムユルグズヅブプュゥヴ','エ':'エケセテネヘメレゲゼデベペェ','オ':'オコソトノホモヨロヲゴゾドボポョォ'}.items():
    for c in cs:ROW[c]=v
def norm(s):
    s=re.sub(r'[^\u30a1-\u30ffー]','',h2k(s)).replace('ヂャ','ジャ').replace('ヂュ','ジュ').replace('ヂョ','ジョ')
    s=s.translate(str.maketrans('ヅヂヲハヘ','ズジオワエ'));o=''
    for c in s:
        if c=='ー':c=ROW.get(o[-1:],'')
        elif o and c=='ウ' and ROW.get(o[-1])=='オ':c='オ'
        elif o and c=='イ' and ROW.get(o[-1])=='エ':c='エ'
        o+=c
    return re.sub(r'トユ|トイウ','トイウ',o).replace('イウ','ユウ')
def clean(t):return re.sub(r'[〜～]','',re.sub(r'[【】★＿]','',t)).replace('／','、').replace('/','、').replace('・','、' if len(t)<30 else '')
def q(t,v):return json.load(op.open(u.Request(B+'/audio_query?speaker=%d&text=%s'%(v,up.quote(t)),method='POST'),timeout=120))
log=open(H+'/tts_mismatch.jsonl','a')
def query(t,v):
    t=clean(t);W=RB.findall(t);want=norm(RB.sub(r'\2',t));base=RB.sub(r'\1',t);a=q(base,v)
    if norm(a['kana'])==want or not W:return a,None
    miss=[]
    # 逐詞改成假名，找出引擎讀法和注音不同的詞
    cur=t
    for i,(x,r) in enumerate(W):
        t2=cur.replace('{%s|%s}'%(x,r),r,1);b=q(RB.sub(r'\1',t2),v)
        if norm(b['kana'])==want:miss.append(x+'='+r);return b,miss
        def sc(k):
            import difflib;return difflib.SequenceMatcher(None,norm(k),want).ratio()
        if sc(b['kana'])>sc(a['kana']):cur=t2;a=b;miss.append(x+'='+r)
    if norm(a['kana'])!=want:
        b=q(RB.sub(r'\2',t),v)
        if norm(b['kana'])==want:return b,miss+['ALL']
        miss.append('NG '+a['kana'].replace("'",'').replace('/','').replace('_',''))
    return a,miss
done=0;aud=0;T0=time.time()
def work(x):
    global done,aud
    k,v,s,t=x;f='%s/%s/%s.mp3'%(A,k[:2],k)
    if os.path.exists(f) or time.time()-T0>TMAX:return
    try:
        a,m=query(t,v)
        a['speedScale']=s*(1.12 if v==16 else 1);a['prePhonemeLength']=.08;a['postPhonemeLength']=.12
        w=op.open(u.Request(B+'/synthesis?speaker=%d'%v,data=json.dumps(a).encode(),headers={'Content-Type':'application/json'}),timeout=300).read()
        os.makedirs(os.path.dirname(f),exist_ok=True)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i','-','-ac','1','-ar','24000','-b:a','32k','-f','mp3',f+'.tmp'],input=w,check=True);os.rename(f+'.tmp',f)
        aud+=len(w)/48000
        if m:log.write(json.dumps({'t':t,'m':m},ensure_ascii=False)+'\n');log.flush()
    except Exception as e:print('ERR',t[:40],repr(e)[:120],flush=True)
    done+=1
    if done%200==0:print(done,'/',len(units),'x%.2f'%(aud/(time.time()-T0)),flush=True)
print('units',len(units),flush=True)
with ThreadPoolExecutor(3) as ex:list(ex.map(work,units))
print('DONE',done,round(aud),flush=True)
