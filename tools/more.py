# 用 Hermes DeepSeek 為課文加練習題：python3 more.py gen <id…>；python3 more.py check <id…>（盲做＋格式）→ 合格的寫進 site/data/more/<id>.json
import json,sys,os,re,subprocess,random
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));D=H+'/../site/data/';W=os.environ.get('WK','/tmp/more');os.makedirs(W,exist_ok=True);os.makedirs(D+'more',exist_ok=True)
RB=re.compile(r'\{([^{}|]+)\|([^{}|]+)\}');st=lambda s:RB.sub(r'\1',s)
def ds(p):
    for _ in range(3):
        try:
            r=subprocess.run(['hermes','--ignore-rules','-t','','-z',p],capture_output=True,text=True,timeout=400)
            if r.stdout.strip():return r.stdout
        except subprocess.TimeoutExpired:pass
    return ''
def good(q):
    if not(isinstance(q,dict) and q.get('g') in(1,2,3,4) and isinstance(q.get('q'),str) and len(re.findall('（　）',q['q']))==1 and isinstance(q.get('o'),list) and len(q['o'])==4 and len(set(map(st,q['o'])))==4 and isinstance(q.get('e'),str) and len(q['e'])>8):return False
    for s in[q['q']]+q['o']:
        r=RB.sub('',s)
        if re.search(r'[{}|\u3400-\u9fff]',r) or any(not re.fullmatch(r'[\u3040-\u30ffー]+',k) for _,k in RB.findall(s)):return False
    return '|' not in q['e']
def gen(i):
    d=json.load(open(D+'lessons/%s.json'%i));src='\n'.join('文型%d：%s｜接續 %s｜%s\n%s\n注意：%s\n例句：%s\n已有題目：%s'%(n+1,g['p'],g['conn'],g['zh'],''.join(g['ex']),g['warn'],' / '.join(st(e[0]) for e in g['eg']),' / '.join(st(q['q']) for q in g['q'])) for n,g in enumerate(d['grammar']))
    t=ds(open(H+'/more_prompt.txt').read().replace('{LV}',d['lv'])+src);m=re.search(r'\[.*\]',t,re.S)
    try:a=json.loads(m.group())
    except Exception as e:return i,0,0,'JSON'
    ok=[q for q in a if good(q)];json.dump(ok,open(W+'/%s.raw.json'%i,'w'),ensure_ascii=False);return i,len(a),len(ok),''
CR='''你是嚴格的日本人國語校對。下面是給外國人的練習題，已把正確答案填進空格（【】內）。逐句判斷：日本人會不會真的這樣說？
特別注意：授受動詞的人稱（「AさんはわたしにXをもらいました」這種把說話者當給予者的句子要剔除）、助詞、時態、敬語、情境是否合理、對話是否答非所問、句子是否只是為了出題而硬造。
每題輸出一行：編號|OK 或 編號|NG|理由（繁中 20 字內）。只輸出這些行。

'''
def critic(i,a):
    t=ds(CR+'\n'.join('%d. %s'%(n,st(q['q']).replace('（　）','【'+st(q['o'][0])+'】')) for n,q in enumerate(a)));ng={int(m.group(1)):m.group(2) for m in re.finditer(r'^\s*(\d+)\s*[|｜]\s*NG\s*[|｜]?(.*)$',t,re.M)};seen=len(re.findall(r'^\s*\d+\s*[|｜]',t,re.M))
    return ng if seen>=len(a)*.9 else None
def check(i):
    a=json.load(open(W+'/%s.raw.json'%i));T=[];K=[]
    for n,q in enumerate(a):
        o=list(range(4));random.Random(i+str(n)).shuffle(o);K.append(o.index(0)+1);T.append('[%s#%d] %s\n%s'%(i,n,st(q['q']),'  '.join('%d.%s'%(j+1,st(q['o'][x])) for j,x in enumerate(o))))
    t=ds(open(H+'/blind_prompt.txt').read()+'\n\n'.join(T));R={}
    for l in t.split('\n'):
        m=re.match(r'\s*\[?[\w-]+#(\d+)\]?\s*[|｜]\s*(\d)\s*[|｜]?(.*)',l)
        if m:R[int(m.group(1))]=(int(m.group(2)),m.group(3).strip())
    keep=[q for n,q in enumerate(a) if R.get(n,(0,''))==(K[n],'')];bad=[(st(q['q']),st(q['o'][0]),R.get(n)) for n,q in enumerate(a) if q not in keep]
    c=critic(i,keep)
    if c is None:c=critic(i,keep)
    if c is None:return i,0,'審稿沒回應'
    bad+=[(st(q['q']),st(q['o'][0]),c[n]) for n,q in enumerate(keep) if n in c];keep=[q for n,q in enumerate(keep) if n not in c]
    json.dump(keep,open(D+'more/%s.json'%i,'w'),ensure_ascii=False);return i,len(keep),bad
if __name__=='__main__':
    with ThreadPoolExecutor(int(os.environ.get('PAR','8'))) as e:
        for r in e.map(gen if sys.argv[1]=='gen' else check,sys.argv[2:]):print(r,flush=True)
