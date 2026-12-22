# 盲測：python3 blind.py make <outdir> <tag> <檔案…> ；python3 blind.py score <outdir>
import json,sys,re,random,glob,os
def st(s):return re.sub(r'\{([^{}|]+)\|([^{}|]+)\}',r'\1',s or '')
def items(f):
    d=json.load(open(f));i=d['id'];L=[]
    def mc(k,q,ctx='',extra=''):L.append(dict(k=i+'#'+k,q=st(q['q']),o=[st(x) if '【' not in q['q'] or not re.search('讀音|寫法',q.get('t','')) else x for x in q['o']],ctx=st(ctx),t=q.get('t','')+extra))
    if '/lessons/' in f:
        for a,g in enumerate(d['grammar']):
            for b,q in enumerate(g['q']):mc('g%dq%d'%(a,b),q)
            o=g['ord'];L.append(dict(k=i+'#g%dord'%a,ord=[st(x) for x in o['parts']],pre=st(o.get('pre')),post=st(o.get('post')),zh=o['zh']))
        for a,q in enumerate(d['listen']):mc('l%d'%a,q,'\n'.join(x+'：'+y for x,y in q['sc']))
        for a,q in enumerate(d['read']['qs']):mc('r%d'%a,q,d['read']['text'])
    elif '/papers/' in f:
        for s in 'vgrl':
            for a,q in enumerate(d[s]):
                c=''
                if q.get('p'):c=d['passages'][q['p']]['text']
                if s=='l':c=(q.get('sit') or '')+'\n'+'\n'.join(x+'：'+y for x,y in q['sc'])
                mc(s+str(a),q,c)
    elif '/stories/' in f:
        t='\n'.join(p[0] for p in d['paras'])
        for a,q in enumerate(d['qs']):mc('q%d'%a,q,t)
    else:
        for a,q in enumerate(d['quiz']):mc('q%d'%a,q)
    return L
if sys.argv[1]=='make':
    out,tag=sys.argv[2:4];os.makedirs(out,exist_ok=True);key={};txt=[];last='';n=0;part=0
    def flush():
        global txt,part,last
        if txt:open('%s/%s-%02d.txt'%(out,tag,part),'w').write('\n'.join(txt));part+=1;txt=[];last=''
    for f in sys.argv[4:]:
        for x in items(f):
            if x.get('ctx') and x['ctx']!=last:txt.append('\n〔文〕\n'+x['ctx']);last=x['ctx']
            if 'ord' in x:
                p=x['ord'][:];r=random.Random(x['k']);
                while p==x['ord']:r.shuffle(p)
                key[x['k']]=''.join(str(p.index(y)+1) for y in x['ord']);txt.append('\n[%s] 排序 %s〔　〕%s（意思：%s） %s'%(x['k'],x['pre'],x['post'],x['zh'],'  '.join('%d.%s'%(j+1,y) for j,y in enumerate(p))))
            else:
                p=list(range(len(x['o'])));random.Random(x['k']).shuffle(p);key[x['k']]=str(p.index(0)+1);txt.append('\n[%s] %s %s\n%s'%(x['k'],x['t'],x['q'],'  '.join('%d.%s'%(j+1,x['o'][y]) for j,y in enumerate(p))))
            n+=1
            if sum(map(len,txt))>26000:flush()
    flush();json.dump(key,open('%s/%s.key.json'%(out,tag),'w'),ensure_ascii=False);print(n,'題',part,'份')
else:
    out=sys.argv[2];key={}
    for f in glob.glob(out+'/*.key.json'):key.update(json.load(open(f)))
    got={};bad=[]
    for f in sorted(glob.glob(out+'/*.ans')):
        for l in open(f):
            m=re.match(r'\s*\[?([\w-]+#\w+)\]?\s*[|｜]\s*([\d/ ,]+)\s*[|｜]?(.*)',l)
            if m and m.group(1) in key:
                k=m.group(1);a=m.group(2).strip();got[k]=1
                if a.replace(' ','')!=key[k]:bad.append((k,'標準'+key[k],'作答'+a,m.group(3).strip()))
                elif m.group(3).strip():bad.append((k,'答案一致','',m.group(3).strip()))
    print('作答',len(got),'/',len(key),'有疑問',len(bad))
    for b in bad:print(' | '.join(b))
