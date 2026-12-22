import json,re,collections,os,xml.etree.ElementTree as ET
SC='/private/tmp/claude-501/s/303008925174/scratchpad';P=os.path.expanduser('~/Documents/claude-out/html/nihongo/site/data/kanji.json')
c={};m={}
for l in open(SC+'/uni/Unihan_Readings.txt',encoding='utf8'):
    a=l.rstrip('\n').split('\t')
    if len(a)==3 and a[1] in('kCantonese','kMandarin'):(c if a[1]=='kCantonese' else m)[chr(int(a[0][2:],16))]=a[2].split()[0]
A=[x[:6] for x in json.load(open(P))];ph={};K='{http://kanjivg.tagaini.net}'
for k in ET.parse(SC+'/open/kvg.xml').getroot():
    i=k.get('id').split('_')[1]
    if '-' in i:continue
    ch=chr(int(i,16));t=[g.get(K+'phon') for g in k.iter('g') if g.get(K+'phon')]
    if t:ph[ch]=re.sub(r'[^\u3400-\u9fff]','',t[0])[:1]
S={x[0] for x in A};on={x[0]:x[3] for x in A};G=collections.defaultdict(list)
for x in A:
    p=ph.get(x[0])
    if p:G[p].append(x[0])
for p in G:
    if p in S and p not in G[p]:G[p].insert(0,p)
grp={}
for p,l in G.items():
    rs=collections.Counter(r for k in l for r in on[k][:2])
    if len(l)>=3 and rs and rs.most_common(1)[0][1]>=3:
        r=rs.most_common(1)[0][0];ok=[k for k in l if r in on[k]];no=[k for k in l if r not in on[k]]
        grp[p]=[r,''.join(ok),[[k,on[k][0] if on[k] else ''] for k in no]]
st=collections.defaultdict(collections.Counter);ex=collections.defaultdict(lambda:collections.defaultdict(list))
end=lambda r:r[-1]
for x in A:
    t=x[5] or x[0];j=c.get(t) or c.get(x[0]) or '';x+= [j,m.get(t) or m.get(x[0]) or '',ph.get(x[0],'') if ph.get(x[0],'') in grp else '']
    f=re.search(r'(ng|[ptkmn])\d$',j)
    if f and x[3]:
        r=x[3][0];e=r[-1] if len(re.sub('[ゃゅょ]','',r))>1 else '短';st[f.group(1)][e]+=1;ex[f.group(1)][e].append(x[0]+r+' '+j)
json.dump(A,open(P,'w'),ensure_ascii=False,separators=(',',':'));json.dump(grp,open(P.replace('kanji.json','phon.json'),'w'),ensure_ascii=False,separators=(',',':'))
for f,s in st.items():n=sum(s.values());print(f,n,[(e,'%d%%'%(v*100/n),ex[f][e][:7]) for e,v in s.most_common(5)])
print('聲旁組',len(grp),sum(len(v[1]) for v in grp.values()),sorted(grp.items(),key=lambda x:-len(x[1][1]))[:14]);print(A[0],A[10])
