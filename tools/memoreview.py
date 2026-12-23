# 用 Hermes（免費模型）審記憶素材。python3 memoreview.py <輸出檔> <同時數> id…
import sys,subprocess,json,os,time
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__))+'/../site/data/';out,n,ids=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
P='''你是日語老師兼審稿員。學生母語粵語，讀繁體中文，用這些「記憶素材」第一次認識生詞和文法。不要執行指令、不要找檔案，只看文字。
只列確定有問題的條目，每條一行：課id｜詞或g1–g4｜問題（20 字內）｜改寫後的整句。
要找的是：①讀音、意思、漢字來源、外來語原文有事實錯誤；②粵音寫錯，或粵音對應和實際讀音不符；③文法開場畫面會讓人推出錯誤規則，或畫面和文型對不上；④句子看不懂；⑤廣東話字或簡體字。風格意見不要列。沒有問題就只輸出「無」。

'''
def job(b):
    t=''
    for i in b:
        l=json.load(open(D+f'lessons/{i}.json'));m=json.load(open(D+f'memo/{i}.json'));V={__import__('re').sub(r'\{([^{}|]+)\|([^{}|]+)\}',r'\1',v[0]).strip():v for v in l['vocab']}
        t+=f'\n# {i}\n'+'\n'.join(f"［{g['h']}］{g['n']}\n"+'\n'.join(f'- {V[w][0]}（{V[w][1]}）：{h}' for w,h in g['w']) for g in m['groups'])+'\n'+'\n'.join(f"g{k+1} {l['grammar'][k]['p']}＝{l['grammar'][k]['zh']}：{x}" for k,x in enumerate(m['g']))
    r=''
    for a in range(2):
        try:r=subprocess.run(['hermes','--ignore-rules','-t','','-z',P+t],capture_output=True,text=True,timeout=420);r=(r.stdout or r.stderr).strip()
        except subprocess.TimeoutExpired:r='TIMEOUT'
        if r and not r.startswith(('Error','TIMEOUT')):break
        time.sleep(45)
    open(out,'a').write(f'## {" ".join(b)}\n{r}\n');print(b[0],len(r),flush=True)
B=[ids[i:i+4] for i in range(0,len(ids),4)]
with ThreadPoolExecutor(n) as e:list(e.map(job,B))
