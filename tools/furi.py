# 全站注音對詞典。先在 venv 裝 fugashi unidic-lite sudachipy sudachidict_core；結果寫到 $TMPDIR/furi.txt。約 5 秒
import json,glob,re,sys,os,collections,time
from multiprocessing import Pool
ROOT=os.path.expanduser('~/Documents/claude-out/html/nihongo/site/data')
RB=re.compile(r'\{([^{}|]+)\|([^{}|]+)\}')
hira=lambda s:''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s)
def walk(o,p=''):
    if isinstance(o,str):
        if RB.search(o): yield p,o
    elif isinstance(o,list):
        for i,x in enumerate(o): yield from walk(x,f'{p}.{i}')
    elif isinstance(o,dict):
        for k,x in o.items(): yield from walk(x,f'{p}.{k}')
def init():
    global S,M,C
    import sudachipy,fugashi
    S=sudachipy.Dictionary().create(); C=sudachipy.SplitMode.C; M=fugashi.Tagger()
def toks(engine,t):
    if engine=='s':
        for m in S.tokenize(t,C): yield m.begin(),m.end(),hira(m.reading_form())
    else:
        i=0
        for w in M(t):
            b=t.index(w.surface,i); i=b+len(w.surface)
            yield b,i,hira(getattr(w.feature,'kana',None) or w.surface)
def check(a):
    f,p,s=a
    text='';spans=[];pos=0;full=''
    segs=[]
    for m in RB.finditer(s):
        text+=s[pos:m.start()]; b=len(text); text+=m[1]; spans.append((b,len(text),m[1],hira(m[2]))); pos=m.end()
    text+=s[pos:]
    # 每個字位置上我們的讀音
    def ours(b,e):
        out='';i=b
        while i<e:
            sp=next((x for x in spans if x[0]==i),None)
            if sp:
                if sp[1]>e: return None
                out+=sp[3];i=sp[1]
            elif any(x[0]<i<x[1] for x in spans): return None
            else: out+=hira(text[i]);i+=1
        return out
    res={}
    for en in 'sm':
        T=list(toks(en,text)); i=0
        while i<len(T):
            b,e,r=T[i];j=i
            while ours(b,e) is None and j+1<len(T): j+=1; e=T[j][1]; r+=T[j][2]
            o=ours(b,e)
            if o is not None and o!=r and re.search(r'[一-鿿々0-9]',text[b:e]):
                for x in spans:
                    if x[0]<e and x[1]>b: res.setdefault((x[0],x[2],x[3]),{})[en]=(text[b:e],o,r)
            i=j+1
    return [(f,p,k[1],k[2],v,text) for k,v in res.items()]
if __name__=='__main__':
    t=time.time();jobs=[];n=0
    for f in sorted(glob.glob(ROOT+'/**/*.json',recursive=True)):
        rel=os.path.relpath(f,ROOT)
        if rel.split('/')[0] not in('lessons','papers','stories','packs','more'):continue
        for p,s in walk(json.load(open(f))):
            jobs.append((rel,p,s)); n+=len(RB.findall(s))
    with Pool(4,init) as po: out=[x for r in po.imap_unordered(check,jobs,200) for x in r]
    both=[x for x in out if len(x[4])==2]
    json.dump(both,open(os.environ.get('TMPDIR','/tmp')+'/furi.json','w'),ensure_ascii=False)
    g=collections.defaultdict(list)
    for x in both: g[(x[2],x[3],x[4]['s'][2],x[4]['m'][2])].append(x)
    with open(os.environ.get('TMPDIR','/tmp')+'/furi.txt','w') as o:
        for k,v in sorted(g.items(),key=lambda z:len(z[1])):
            o.write(f"{len(v)}\t{k[0]}|{k[1]}\tS:{v[0][4]['s'][0]}={k[2]}\tM:{k[3]}\t{v[0][0]}{v[0][1]}\t{v[0][5][:60]}\n")
    print('字串',len(jobs),'注音',n,'兩部詞典都不同意',len(both),'種類',len(g),'秒',round(time.time()-t))
