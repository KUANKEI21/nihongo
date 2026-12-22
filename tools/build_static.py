# 產生 漢字、筆順、單字（加重音）資料。用法: python3 build_static.py <open資料夾> <舊 vocab.json>
import json,re,sys,os,collections,xml.etree.ElementTree as ET
OP,VOC=sys.argv[1],sys.argv[2];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/data')
import opencc
cc=opencc.OpenCC('jp2t')
K=json.load(open(OP+'/kanji.json'))
acc=collections.defaultdict(dict)
for l in open(OP+'/accents.txt',encoding='utf8'):
    p=l.rstrip('\n').split('\t')
    if len(p)>=3:acc[p[0]].setdefault(p[1] or p[0],p[2])
def h2k(s):return ''.join(chr(ord(c)+0x60) if 0x3041<=ord(c)<=0x3096 else c for c in s)
def pitch(w,r):
    a=acc.get(w)
    if not a:return ''
    for k,v in a.items():
        if h2k(k)==h2k(r or w):
            m=re.search(r'\d+',v);return int(m.group()) if m else ''
    return ''
V=json.load(open(VOC));n=0
for x in V:
    p=pitch(x[1],x[2]);x[:]=x[:8]+[p];n+=p!=''
json.dump(V,open(OUT+'/vocab.json','w'),ensure_ascii=False,separators=(',',':'))
print('vocab',len(V),'pitch',n)
use=collections.Counter(c for x in V for c in x[1])
kj=[]
for c,d in K.items():
    lv=d.get('jlpt_new')
    if lv in(5,4,3,2):
        t=cc.convert(c);kj.append([c,'N%d'%lv,d['strokes'],[r for r in d['readings_on']][:5],[r for r in d['readings_kun']][:7],t if t!=c else '',d.get('freq') or 9999])
    elif use[c]>=2 : kj.append([c,'N2+',d['strokes'],d['readings_on'][:5],d['readings_kun'][:7],(cc.convert(c) if cc.convert(c)!=c else ''),d.get('freq') or 9999])
o={'N5':0,'N4':1,'N3':2,'N2':3,'N2+':4};kj.sort(key=lambda x:(o[x[1]],x[6]))
json.dump([x[:6] for x in kj],open(OUT+'/kanji.json','w'),ensure_ascii=False,separators=(',',':'))
print('kanji',collections.Counter(x[1] for x in kj),kj[0],[x for x in kj if x[5]][:8])
want={x[0]:x[1] for x in kj}
st={}
ns='{http://kanjivg.tagaini.net}'
for k in ET.parse(OP+'/kvg.xml').getroot():
    ch=chr(int(k.get('id').split('_')[1],16)) if '-' not in k.get('id') else ''
    if ch and (ch in want or 0x3041<=ord(ch)<=0x30fc):
        st[ch]=[re.sub(r'(\d+\.\d)\d+',r'\1',p.get('d')).replace(' ','') if False else re.sub(r'(\d+\.\d)\d+',r'\1',p.get('d')) for p in k.iter('path')]
kana={c:s for c,s in st.items() if c not in want}
g={'kana':kana,'n5':{},'n4':{},'n3':{},'n2':{}}
for c,s in st.items():
    if c in want:g[want[c].lower().replace('+','')][c]=s
os.makedirs(OUT+'/strokes',exist_ok=True)
for k,v in g.items():
    json.dump(v,open(OUT+'/strokes/%s.json'%k,'w'),ensure_ascii=False,separators=(',',':'));print(k,len(v),os.path.getsize(OUT+'/strokes/%s.json'%k)//1024,'KB')
print('missing strokes',[c for c in want if c not in st][:20])
