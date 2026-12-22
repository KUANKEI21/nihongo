# 錄音檢查。python3 audio_check.py files        ：每個檔的長度、音量
#          python3 audio_check.py hear <數量> [種子]：抽樣用本機 Whisper 聽寫比對
import json,os,re,sys,subprocess,random,difflib,array,math
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));A=H+'/../site/audio'
U=[u for u in json.load(open(H+'/units.json')) if os.path.exists('%s/%s/%s.mp3'%(A,u[0][:2],u[0]))]
RB=re.compile(r'\{([^{}|]+)\|([^{}|]+)\}');f=lambda u:'%s/%s/%s.mp3'%(A,u[0][:2],u[0])
def pcm(p):return array.array('h',subprocess.run(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar','8000','-'],capture_output=True).stdout)
def mora(t):return len(re.sub(r'[^\u3041-\u3096\u30a1-\u30faー]|[ゃゅょャュョァィゥェォぁぃぅぇぉ]','',RB.sub(r'\2',t)))
if sys.argv[1]=='files':
    def one(u):
        a=pcm(f(u));d=len(a)/8000
        if not a:return(u,'解不開',0)
        r=math.sqrt(sum(x*x for x in a[::7])/max(1,len(a[::7])));m=mora(u[3]);sp=m/max(.05,d-.2)/u[2]
        bad='太小聲' if r<250 else '太短' if m>=4 and sp>13 else '太長' if m>=4 and sp<3 and not re.search('[A-Za-z0-9]',u[3]) else ''
        return(u,bad,sp)
    with ThreadPoolExecutor(8) as e:R=list(e.map(one,U))
    B=[x for x in R if x[1]];S=sorted(x[2] for x in R if x[2]);print('檔案',len(R),'有問題',len(B),'語速中位（拍/秒）%.1f'%S[len(S)//2]);[print(x[1],round(x[2],1),x[0][1],x[0][3][:60],x[0][0]) for x in B[:40]]
else:
    import mlx_whisper
    random.seed(int(sys.argv[3]) if len(sys.argv)>3 else 1);L=[u for u in U if mora(u[3])>=8];by={}
    for u in L:by.setdefault(u[1],[]).append(u)
    n=int(sys.argv[2]);P=[u for v in by for u in random.sample(by[v],min(len(by[v]),n//len(by)+1))][:n]
    nm=lambda s:re.sub(r'[^\u3041-\u3096\u30a1-\u30faー\u3400-\u9fffA-Za-z0-9]','',s);low=[];tot=0
    for u in P:
        t=mlx_whisper.transcribe(f(u),path_or_hf_repo='mlx-community/whisper-large-v3-mlx',language='ja',condition_on_previous_text=False)['text']
        s=max(difflib.SequenceMatcher(None,nm(RB.sub(r'\1',u[3])),nm(t)).ratio(),difflib.SequenceMatcher(None,nm(RB.sub(r'\2',u[3])),nm(t)).ratio());tot+=s
        if s<.85:low.append((round(s,2),u[1],RB.sub(r'\1',u[3]),t,u[0]))
    print('聽寫',len(P),'句，平均相似',round(tot/len(P),3),'；低於 0.85：',len(low));[print(x) for x in sorted(low)]
