# 單個假名：指定讀音（避免 は/へ/を 被當助詞唸）、統一音量。python3 kana_audio.py <port>
import json,re,sys,subprocess,os,urllib.request as u,urllib.parse as up,time
H=os.path.dirname(os.path.abspath(__file__));s=open(H+'/tts.py').read();a=s.index('M=0xffffffff');b=s.index('VO={');exec(s[a:b])
op=u.build_opener(u.ProxyHandler({}));B='http://127.0.0.1:'+sys.argv[1]
for _ in range(60):
    try:op.open(B+'/version',timeout=2);break
    except Exception:time.sleep(1)
post=lambda p,d=None:op.open(u.Request(B+p,data=json.dumps(d).encode() if d is not None else b'',headers={'Content-Type':'application/json'}),timeout=60).read()
K=list('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ')+[x+y for x in 'きしちにひみりぎじびぴ' for y in 'ゃゅょ']
kata=lambda t:''.join(chr(ord(c)+0x60) for c in t).replace('ヂ','ジ').replace('ヅ','ズ').replace('ヲ','オ');n=0;low=[]
for k in K+['{絵|え}']:
    r=re.sub(r'\{.*\|(.*)\}',r'\1',k);q=json.loads(post('/audio_query?speaker=2&text='+up.quote('あ')));q['accent_phrases']=json.loads(post('/accent_phrases?speaker=2&is_kana=true&text='+up.quote(kata(r)+"'")))
    for ph in q['accent_phrases']:
        for m in ph['moras']:m['vowel_length']=max(m['vowel_length'],.24)
    q['speedScale']=.9;q['prePhonemeLength']=.1;q['postPhonemeLength']=.15
    w=post('/synthesis?speaker=2',q);v=subprocess.run(['ffmpeg','-hide_banner','-i','-','-af','volumedetect','-f','null','-'],input=w,capture_output=True).stderr.decode();mx=float(re.search(r'max_volume: (-?[\d.]+)',v).group(1))
    f='%s/../site/audio/%s/%s.mp3'%(H,key('2|0.9|'+k)[:2],key('2|0.9|'+k));os.makedirs(os.path.dirname(f),exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','-','-af','volume=%.1fdB'%(-5-mx),'-ac','1','-ar','24000','-b:a','48k',f],input=w,check=True);n+=1
    if mx<-22:low.append((r,mx))
print('重錄',n,'原始偏小聲',low)
