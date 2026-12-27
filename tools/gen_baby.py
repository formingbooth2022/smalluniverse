"""아기와 볼 수 있는 공연 목록(baby/index.html이 읽는 data/baby.json)을 만든다.
python3 tools/gen_baby.py            행사 목록(all_No)에서 새로 들어온 공연을 더하고 끝난 공연을 뺀다
기준: KOPIS에 '전체 관람가' 또는 24개월(만 2세) 이하부터라고 적힌 공연. 어른 대상 공연은 SKIP에 적어 뺀다."""
import json,glob,os,datetime as dt,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
SKIP=set('309332 309021 308532 305735 266985 242666 237479 282357 309582 307171 307999 309458 283834'.split())
RG={'서울':'서울','경기':'경기','인천':'인천','강원':'강원','대전':'대전','세종':'세종','충북':'충북','충남':'충남','충청북':'충북','충청남':'충남','부산':'부산','울산':'울산','대구':'대구','경남':'경남','경북':'경북','경상남':'경남','경상북':'경북','전북':'전북','전라북':'전북','전남광주':'광주·전남','광주':'광주·전남','전라남':'광주·전남','제주':'제주'}
def age(a):
    m=re.search(r'(\d+)\s*개월',a)
    if m:return int(m[1])
    return 0 if '전체' in a else 24 if re.search(r'만 ?2세',a) else 99
def main():
    P=R+'data/baby.json';D={e['id']:e for e in (json.load(open(P))['ev'] if os.path.exists(P) else [])};n0=set(D)
    for f in sorted(glob.glob(R+'data/all_No.*.json')):
        for e in json.load(open(f))['ev']:
            i=str(e['id']).split('@')[0]
            if e.get('g')!='공연' or not i.startswith('KOPIS-PF') or i[8:] in SKIP:continue
            m=age(e.get('a') or '')
            if m>24:continue
            D[i]=dict(id=i,n=re.sub(r'\s*(\[[^\]]*\]|\(\d+(월|시)\))','',e['n']),sd=e['sd'],ed=e['ed'],r=e['r'],c=re.sub(r'^전남광주통합 ?','',e['c']) or '전남',v=re.sub(r'\s*\(.*$','',e['v']).strip(),am=m,p=(e['p'] or '').replace(', ',' / '),u=e['u'],img=f'thumbs/{i}.webp' if os.path.exists(R+f'thumbs/{i}.webp') else e['img'])
    t=dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date().isoformat()
    
    for e in D.values():e['c']={'광산구':'광주 광산구','영광':'영광'}.get(e['c'],e['c'])
    L=sorted((e for e in D.values() if e['ed']>=t and e['id'][8:] not in SKIP),key=lambda e:(max(e['sd'],t),e['ed'],e['n']))
    json.dump(dict(date=t,ev=L),open(P,'w'),ensure_ascii=False,separators=(',',':'))
    print(len(L),'편, 새로',len({e['id'] for e in L}-n0))
if __name__=='__main__':main()
