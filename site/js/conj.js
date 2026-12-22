// 動詞・形容詞變化。輸入 {w,r,pos}，輸出各形 [漢字形, 假名形]
const U='うくぐすつぬぶむる',A='わかがさたなばまら',I='いきぎしちにびみり',E='えけげせてねべめれ',O='おこごそとのぼもろ';
const TE={う:'って',つ:'って',る:'って',む:'んで',ぶ:'んで',ぬ:'んで',く:'いて',ぐ:'いで',す:'して'};
export function klass(pos){pos=String(pos||'').replace(/[①-⑩⓪]/g,'');if(/動3/.test(pos))return'suru';if(/動2/.test(pos))return'ichi';if(/動1/.test(pos))return'go';if(/イ形/.test(pos))return'i';if(/ナ形/.test(pos))return'na';return''}
export const FORMS={go:['ます形','て形','た形','ない形','可能形','意向形','ば形','命令形','受身形','使役形','使役受身'],i:['否定','過去','過去否定','て形','ば形','副詞形'],na:['否定','過去','て形','接名詞']};
export function conj(w,r,pos,form){let k=klass(pos);if(!k)return null;r=r||w;
  if(k==='suru'&&w!=='来る'&&!/する$/.test(w)){w+='する';r+='する'}
  const cut=(s,n)=>s.slice(0,-n);
  if(w==='来る'){const M={ます形:['来ます','きます'],て形:['来て','きて'],た形:['来た','きた'],ない形:['来ない','こない'],可能形:['来られる','こられる'],意向形:['来よう','こよう'],ば形:['来れば','くれば'],命令形:['来い','こい'],受身形:['来られる','こられる'],使役形:['来させる','こさせる'],使役受身:['来させられる','こさせられる']};return M[form]||null}
  if(k==='suru'){const M={ます形:'します',て形:'して',た形:'した',ない形:'しない',可能形:'できる',意向形:'しよう',ば形:'すれば',命令形:'しろ',受身形:'される',使役形:'させる',使役受身:'させられる'};if(!M[form])return null;return[cut(w,2)+M[form],cut(r,2)+M[form]]}
  if(k==='ichi'){const M={ます形:'ます',て形:'て',た形:'た',ない形:'ない',可能形:'られる',意向形:'よう',ば形:'れば',命令形:'ろ',受身形:'られる',使役形:'させる',使役受身:'させられる'};if(!M[form]||!/る$/.test(w))return null;return[cut(w,1)+M[form],cut(r,1)+M[form]]}
  if(k==='go'){const u=r.slice(-1),i=U.indexOf(u);if(i<0||w.slice(-1)!==u)return null;const iku=/(行く|いく)$/.test(w)&&/いく$/.test(r),aru=w==='ある'||w==='有る';const t=iku?'って':TE[u];let e;
    const hon=/^(いらっしゃる|おっしゃる|なさる|くださる|下さる|ござる)$/.test(w);
    switch(form){case'ます形':e=(hon?'い':I[i])+'ます';break;case'て形':e=t;break;case'た形':e=t.replace('て','た').replace('で','だ');break;case'ない形':if(aru)return['ない','ない'];e=A[i]+'ない';break;
      case'可能形':if(aru||hon)return null;e=E[i]+'る';break;case'意向形':e=O[i]+'う';break;case'ば形':e=E[i]+'ば';break;case'命令形':if(aru)return null;e=hon?'い':E[i];break;
      case'受身形':if(aru||hon)return null;e=A[i]+'れる';break;case'使役形':if(aru||hon)return null;e=A[i]+'せる';break;case'使役受身':if(aru||hon)return null;e=u==='す'?'させられる':A[i]+'される';break;default:return null}
    return[cut(w,1)+e,cut(r,1)+e]}
  if(k==='i'){if(!/い$/.test(w))return null;const ii=/^(いい|良い|よい)$/.test(w);const bw=ii?(w==='良い'?'良':'よ'):cut(w,1),br=ii?'よ':cut(r,1);const M={否定:'くない',過去:'かった',過去否定:'くなかった',て形:'くて',ば形:'ければ',副詞形:'く'};return M[form]?[bw+M[form],br+M[form]]:null}
  if(k==='na'){w=w.replace(/な$/,'');r=r.replace(/な$/,'');const M={否定:'じゃない',過去:'だった',て形:'で',接名詞:'な'};return M[form]?[w+M[form],r+M[form]]:null}
  return null}
export const RULE={go:{ます形:'最後的 u 段音改 i 段＋ます（書く→書きます）',て形:'う・つ・る→って；む・ぶ・ぬ→んで；く→いて；ぐ→いで；す→して（行く→行って）',た形:'て形的て改た、で改だ',ない形:'u 段改 a 段＋ない（う→わ）',可能形:'u 段改 e 段＋る',意向形:'u 段改 o 段＋う',ば形:'u 段改 e 段＋ば',命令形:'u 段改 e 段',受身形:'u 段改 a 段＋れる',使役形:'u 段改 a 段＋せる',使役受身:'u 段改 a 段＋される（す結尾用 させられる）'},ichi:{ます形:'去る＋ます',て形:'去る＋て',た形:'去る＋た',ない形:'去る＋ない',可能形:'去る＋られる',意向形:'去る＋よう',ば形:'去る＋れば',命令形:'去る＋ろ',受身形:'去る＋られる',使役形:'去る＋させる',使役受身:'去る＋させられる'},suru:{ます形:'する→します',て形:'する→して',た形:'する→した',ない形:'する→しない',可能形:'する→できる',意向形:'する→しよう',ば形:'する→すれば',命令形:'する→しろ',受身形:'する→される',使役形:'する→させる',使役受身:'する→させられる'},i:{否定:'い→くない',過去:'い→かった',過去否定:'い→くなかった',て形:'い→くて',ば形:'い→ければ',副詞形:'い→く（いい→よく）'},na:{否定:'＋じゃない',過去:'＋だった',て形:'＋で',接名詞:'＋な'}};
