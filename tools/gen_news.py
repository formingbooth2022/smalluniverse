#!/usr/bin/env python3
"""data/<호>.json의 기사로 news/*.html 본문과 기사 목록, data/feed.json을 다시 만든다.
사용: python3 tools/gen_news.py No.02   (저장소 맨 위에서 실행)
본문에 [[행사 id]]만 적은 줄은 그 행사의 포스터 카드가 된다."""
import html, json, os, re, sys
import doubt
doubt.gate('data')
E = lambda s: html.escape(str(s or ''))
no = sys.argv[1]
D = json.load(open(f'data/{no}.json'))
ev = {e['id']: e for e in json.load(open(f'data/all_{no}.json'))['ev']}
for e in D['ev']:
    ev[e['id']] = {**ev.get(e['id'], {}), **e}
feed = json.load(open('data/feed.json'))
miss, bare = [], []
PH = json.load(open('data/photos.json')) if os.path.exists('data/photos.json') else {}
TMP = re.compile(r'^\s*\[임시\]\s*')


def md(d):
    y, m, x = d.split('-')
    return ('' if y == D['date'][:4] else f'{y}. ') + f'{int(m)}. {int(x)}.'


def when(e):
    if e.get('kind') == '참여·모집' and e.get('apply'):
        return '신청 ' + e['apply']
    a, b = e.get('sd'), e.get('ed')
    d = md(a) if a and a == b else f'{md(b)}까지' if a and b and a <= D['date'] else f'{md(a)} – {md(b)}' if a and b else ''
    return ' · '.join(x for x in (d, ', '.join(e.get('t') or [])) if x)


def fee(p):
    """카드에는 가장 낮은 요금만 적는다. '성인 15,000원 / 유아 5,000원'처럼 길면 칸이 깨진다."""
    p = p or ''
    if p.startswith('무료 ('):
        return '무료'  # 괄호 안은 곁들이 체험 값이다
    n = sorted(int(x.replace(',', '')) for x in re.findall(r'([\d,]{3,})\s*원', p))
    return p if len(p) <= 12 or not n else f'{n[0]:,}원' + ('~' if n[-1] > n[0] else '')


def pick(i):
    """행사의 대표 그림: 포스터가 있으면 포스터, 없으면 photos.json 첫 사진. (주소, 출처, 출처 주소)"""
    e = ev.get(i) or {}
    p = e.get('img') or ''
    if p.startswith('posters/') and os.path.exists(p):
        return p, '', ''
    x = (PH.get(i) or PH.get(i.split('@')[0]) or [None])[0]
    return (x['f'], x['cr'], x.get('u', '')) if x and os.path.exists(x['f']) else ('', '', '')


def lead(a):
    """기사 대표 그림. 적어 둔 img가 없으면 ids 순서로 사진을 먼저, 없으면 포스터를 쓴다."""
    if a.get('img'):
        return a['img']
    got = [pick(i)[0] for i in a.get('ids', [])]
    return next((g for g in got if g.startswith('photos/')), next((g for g in got if g), ''))


def card(i, cls='ecard'):
    e = ev.get(i)
    if not e:
        miss.append(i)
        return ''
    p, cr, _ = pick(i)
    if not p:
        bare.append(i)
    v = re.sub(r'\s*\(.*$', '', e.get('v') or '')
    c = e.get('c') or e.get('r') or ''
    pl = v if v.startswith(c) else f'{c} {v}'
    ch = ''.join(f'<i>{E(x)}</i>' for x in (e.get('a'), f"{e['len']}분" if e.get('len') else '', fee(e.get('p'))) if x)
    im = f'<img src="../{E(p)}" alt="{E(cr or e["n"] + " 포스터")}" loading="lazy">' if p else f'<span class="syml">{E((e.get("g") or "").split("·")[0])}</span>'
    return (f'<a class="{cls}" href="../index.html#e={E(i)}"><span class="eimg">{im}</span><span class="etx"><b>{E(e["n"])}</b>'
            f'<span class="ewh">{E(when(e))}</span><span class="epl">{E(pl)}</span><span class="ech">{ch}</span></span></a>')


SEEN = set()  # 한 기사 안에서 같은 사진을 두 번 크게 싣지 않는다


def photo(i, pre):
    """행사 사진 한 장과 출처. 이용 조건이 확인된 것만 data/photos.json에 있다."""
    x = (PH.get(i) or PH.get(i.split('@')[0]) or [None])[0]
    if not x or x['f'] in SEEN:
        return ''
    SEEN.add(x['f'])
    cr = f'<a href="{E(x["u"])}" target="_blank" rel="noopener">{E(x["cr"].removeprefix("사진: "))}</a>' if x.get('u') else E(x['cr'].removeprefix('사진: '))
    v = ' v' if x.get('h', 0) > x.get('w', 1) else ''
    return f'<figure class="pho{v}"><img src="{pre}{E(x["f"])}" alt="" loading="lazy"><figcaption>사진 {cr}</figcaption></figure>'


def body(a):
    out, run, used, ids = [], [], set(), []
    SEEN.clear()
    SEEN.add(lead(a))

    def flush():
        if run:
            out.append(next((f for f in (photo(i, '../') for i in ids) if f), ''))
            ids.clear()
            out.append(f'<div class="egrid">{"".join(run)}</div>')
            run.clear()
    for b in a['b']:
        m = re.fullmatch(r'\[\[(.+)\]\]', b)
        if m:
            run.append(card(m[1]))
            ids.append(m[1])
            used.add(m[1])
            continue
        flush()
        out.append(f'<h2>{E(b[3:])}</h2>' if b.startswith('## ') else f'<p class="nt">{E(b)}</p>' if b.startswith('(임시 기사)') else f'<p>{E(b)}</p>')
    flush()
    if not used:  # 본문에 행사 카드가 없으면 소제목 아래에 사진을 나눠 넣는다
        fs = [f for f in (photo(i, '../') for i in a.get('ids', [])) if f]
        for n in [n for n, x in enumerate(out) if x.startswith('<h2>')][1:]:
            if fs:
                out[n] = fs.pop(0) + out[n]
    rest = [i for i in a.get('ids', []) if i not in used]
    if rest:
        out.append(f'<section class="ecards"><h3>이 기사에 나온 곳</h3><div class="egrid">{"".join(card(i) for i in rest)}</div></section>')
    return ''.join(out)


CSS = ('<style id="nv2">:root{--m:#5c5a55;--hi:#A94409}.kick,.by,figcaption,.list small,.box h3{font-family:inherit!important;font-size:14px!important}'
       '.top nav a{font-size:15.5px;font-weight:800;min-height:44px;display:inline-flex;align-items:center}.egrid{margin:18px 0 26px}.ecard .syml{font-weight:900;font-size:14px;text-align:center}'
       ':root{--exr:99px;--exh:#A94409}.ecard .ewh,.ecard .epl,.ecard .ech i{font-size:14px!important}.ecard .ech i{border-radius:12px;padding:3px 10px;line-height:1.45}.list .syml{font-weight:900;font-size:15px}footer{font-size:14px}h2.rg{font-size:22px}b,h1,h2,h3,p,li,a{overflow-wrap:anywhere}header.top nav{white-space:nowrap}.wm{white-space:nowrap}@media(max-width:374px){header.top{gap:6px!important;padding:0 12px!important}.top nav a{font-size:13.5px!important;margin-left:8px!important}}'
       '''.k3{margin:0 0 28px;padding:18px 20px;background:#FBF8F1;border-radius:20px}.k3 h3{font-size:15px;font-weight:900;margin:0 0 10px}.k3 dl{display:grid;grid-template-columns:auto 1fr;gap:8px 16px;margin:0}.k3 dt{font-weight:800;color:var(--hi);white-space:nowrap;font-size:15.5px;line-height:1.6}.k3 dd{margin:0;font-size:16px;line-height:1.6}@media(max-width:600px){.k3 dl{grid-template-columns:1fr;gap:0}.k3 dd{margin-bottom:10px}.k3 dd:last-child{margin-bottom:0}}.qb{margin:36px 0 0;padding:22px 20px;background:#F6C445;color:#171717;border-radius:20px}.qb small{display:block;font-size:14px;font-weight:800;margin-bottom:6px;opacity:.85}.qb b{display:block;font-size:21px;font-weight:850;line-height:1.45;letter-spacing:-.02em}.trb{margin:30px 0 0;border-top:3px solid var(--k);padding-top:14px}.trb h3{font-size:19px;font-weight:900;margin:0 0 6px}.trb p{margin:0 0 10px;font-size:15.5px;line-height:1.6}.trb a{display:block;padding:10px 0;border-top:1px solid #0002;font-weight:800;font-size:16px;line-height:1.45;color:var(--k);text-decoration:none}.trb a:hover{text-decoration:underline}'''
       '.pho img{width:100%!important;max-width:none;aspect-ratio:16/9;object-fit:cover}.pho.v img{object-fit:contain;background:#f4efe4}.next{margin:44px 0 0;border-top:3px solid var(--k);padding-top:16px}.next h3{font-size:19px;font-weight:900;margin:0 0 10px}.next .n{display:grid;grid-template-columns:72px 1fr;gap:14px;padding:12px 0;border-bottom:1px solid #0002;color:var(--k);text-decoration:none;font-weight:800;line-height:1.45}.next .n:hover{color:var(--hi)}.next .n img,.next .n i{width:72px;aspect-ratio:3/4;object-fit:cover;background:#f4efe4;display:block}.next small{display:block;font-size:14px;color:var(--hi)}'
       '.bt{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}.bt a{flex:1 1 150px;display:flex;align-items:center;justify-content:center;min-height:50px;border:1.5px solid var(--k);color:var(--k);font-weight:800;text-decoration:none}.bt a:first-child{background:var(--k);color:#fff}</style>')
NAV = '<nav><a href="../index.html#all">찾기</a><a href="../index.html#all?c=apply">신청 받는 곳</a><a href="../news/index.html">기사</a><a href="../about.html">소개</a></nav></header>'
base = open(f'news/{no}-cover.html').read()


TR = json.load(open('data/trends.json'))['items'] if os.path.exists('data/trends.json') else []


def trend_images():
    """첫 화면 '요즘 흐름'은 흐름마다 큰 사진(img)이 하나씩 있어야 하고 서로 겹치면 안 된다"""
    p = 'data/trends.json'
    if not os.path.exists(p):
        return
    seen = {}
    for t in json.load(open(p))['items']:
        g = t.get('img')
        if not g or not os.path.exists(g):
            sys.exit(f'흐름 사진 없음: {t["t"]}. data/trends.json의 img에 가로로 넓은 사진 경로를 적는다.')
        if g in seen:
            sys.exit(f'흐름 사진 겹침: {t["t"]} / {seen[g]}. 서로 다른 사진을 쓴다.')
        seen[g] = t['t']


trend_images()


def key_box(a):
    """긴 기사 앞의 요점. 기사 JSON의 k: [[이름, 한 줄], ...]"""
    return '<section class="k3"><h3>알고 가면 더 재미있어요</h3><dl>' + ''.join(f'<dt>{E(x)}</dt><dd>{E(y)}</dd>' for x, y in a['k']) + '</dl></section>' if a.get('k') else ''


def ed_box(a):
    """기사 끝의 에디터의 한마디. 기사 JSON의 ed"""
    return f'<aside class="qb"><small>에디터의 한마디</small><b>{E(a["ed"])}</b></aside>' if a.get('ed') else ''


def trend_box(a):
    """이 기사가 들어간 흐름(data/trends.json)과 그 흐름의 다른 기사"""
    me = f'{no}-{a["id"]}'
    T = {x['id']: x['t'] for x in feed['items']}
    T.update({f'{no}-{x["id"]}': x['t'] for x in D['art']})
    for t in TR:
        if me in t['ids'] and (L := [i for i in t['ids'] if i != me and i in T]):
            return (f'<section class="trb"><h3>요즘 흐름 · {E(t["t"])}</h3><p>{E(t["d"])}</p>'
                    + ''.join(f'<a href="{i}.html">{E(TMP.sub("", T[i]))}</a>' for i in L) + '</section>')
    return ''


def page(a, src):
    u = f'https://smalluniverse.co.kr/news/{no}-{a["id"]}.html'
    s = src
    s = re.sub(r'<title>.*?</title>', lambda m: f'<title>{E(a["t"])} | 작은 우주</title>', s, count=1)
    for k, v in (('name="description"', a['d']), ('property="og:title"', a['t']), ('property="og:description"', a['d']), ('property="og:url"', u),
                 ('property="og:image"', 'https://smalluniverse.co.kr/' + (lead(a) or 'og.png'))):
        s = re.sub(rf'<meta {k} content="[^"]*">', lambda m: f'<meta {k} content="{E(v)}">', s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{u}">', s)
    g = lead(a)
    x = next((x for L in PH.values() for x in L if x['f'] == g), None)
    if x:
        cr = f'<a href="{E(x["u"])}" target="_blank" rel="noopener">{E(x["cr"].removeprefix("사진: "))}</a>' if x.get('u') else E(x['cr'].removeprefix('사진: '))
        v = ' v' if x.get('h', 0) > x.get('w', 1) else ''
        fig = f'<figure class="pho{v}"><img src="../{E(g)}" alt="{E(x["cr"].split(" | ")[0])}"><figcaption>사진 {cr}</figcaption></figure>'
    elif g:
        fig = f'<figure><img src="../{E(g)}" alt="{E(a["imgcap"])} 포스터"><figcaption>{E(a["imgcap"])} 포스터 · KOPIS 공연예술통합전산망</figcaption></figure>'
    else:
        sys.exit(f'사진 없는 기사: {no} {a["id"]} {a["t"]}. 기사에는 반드시 사진이 있어야 한다. data/photos.json에 사진을 먼저 넣는다.')
    fix = f'<div class="box"><h3>고친 내용</h3>{"".join(f"<p>{E(x)}</p>" for x in a["fix"])}</div>' if a.get('fix') else ''
    src_ = ''.join('<li>' + re.sub(r'(https?://\S+)', r'<a href="\1" target="_blank" rel="noopener">\1</a>', E(x)) + '</li>' for x in a.get('src', []))
    more = [x for x in D['art'] if x['id'] != a['id']]
    more = [dict(id=f'{no}-{x["id"]}', t=x['t'], s=x['s'], img=lead(x)) for x in more] + [x for x in feed['items'] if x['no'] != no]
    rel = ''.join(f'<a class="n" href="{x["id"]}.html">' + (f'<img src="../{E(x["img"])}" alt="" loading="lazy">' if x.get('img') else '<i></i>')
                  + f'<span><small>{E(x["s"])}</small>{E(TMP.sub("", x["t"]))}</span></a>' for x in more[:4])
    rel = f'<nav class="next" aria-label="이어서 읽을 기사"><h3>이어서 읽을 기사</h3>{rel}<div class="bt"><a href="../index.html">메인으로</a><a href="index.html">기사 모두 보기</a><a href="../index.html#all">갈 곳 찾기</a></div></nav>'
    art = (f'<main><article><p class="kick">{no} · {E(a["s"])}{" · 임시 기사" if TMP.match(a["t"]) else ""}</p><h1>{E(TMP.sub("", a["t"]))}</h1>\n<p class="dek">{E(a["d"])}</p>'
           f'<p class="by">글 작은 우주 편집부 · 입력 {E(a["at"])}{" · 수정 " + E(a["up"]) if a.get("up") else ""}</p>\n{fig}{key_box(a)}{body(a)}{ed_box(a)}{trend_box(a)}{fix}'
           f'<div class="box"><h3>자료</h3><ol>{src_}</ol></div>'
           '<div class="box"><h3>정정·반론</h3><p>사실과 다른 내용은 <a href="../pages/correction.html">정정·반론 보도 절차</a>에 따라 접수합니다.</p></div>' + rel + '</article></main>')
    return s[:s.index('<main>')] + art + s[s.index('</main>') + 7:]


for a in D['art']:
    open(f'news/{no}-{a["id"]}.html', 'w').write(page(a, base))
old = {x['id']: x for x in feed['items']}
new = [{**old.get(f'{no}-{a["id"]}', {}), 'id': f'{no}-{a["id"]}', 'no': no, 'aid': a['id'], 's': a['s'], 't': a['t'], 'd': a['d'], 'img': lead(a), 'at': a['at']} for a in D['art']]
new = [x for x in new if x['aid'] == 'cover'] + sorted((x for x in new if x['aid'] != 'cover'), key=lambda x: x['at'], reverse=True)
feed['items'] = new + [x for x in feed['items'] if x['no'] != no]
json.dump(feed, open('data/feed.json', 'w'), ensure_ascii=False)
li = ''.join(f'<li>{"<img src=%s alt=%s loading=lazy>" % (chr(34) + "../" + E(x["img"]) + chr(34), chr(34) * 2) if x.get("img") else "<span class=syml>기사</span>"}'
             f'<span><a href="{x["id"]}.html">{E(TMP.sub("", x["t"]))}</a><small>{x["no"]} · {E(x["s"])}{" · 임시 기사" if TMP.match(x["t"]) else ""} · {E(x["at"][:10])}</small><p>{E(x["d"])}</p></span></li>' for x in feed['items'])
s = open('news/index.html').read()
s = s[:s.index('<ul class="list">')] + f'<ul class="list">{li}</ul></main>' + s[s.index('</main>') + 7:]
open('news/index.html', 'w').write(s)
# 모든 글 페이지의 메뉴와 글자 크기를 메인과 맞춘다
for d in ('news', 'pages'):
    for f in os.listdir(d):
        if f.endswith('.html'):
            p = f'{d}/{f}'
            s = re.sub(r'<style id="nv2">.*?</style>', '', open(p).read(), flags=re.S)
            s = re.sub(r'<nav><a href=.*?</nav></header>', NAV, s, count=1, flags=re.S)
            if f != 'workbook.html' and 'exit.js' not in s:
                s = s.replace('</head>', '<script src="/exit.js?v=1" defer></script></head>', 1)
            if 'count.js' not in s:
                s = s.replace('</head>', '<script src="/count.js?v=2" defer></script></head>', 1)
            open(p, 'w').write(s.replace('</head>', CSS + '</head>', 1))
if bare:
    print('사진도 포스터도 없는 행사 칸:', ', '.join(dict.fromkeys(bare)))
if miss:
    sys.exit('행사 목록에 없는 id: ' + ', '.join(miss))
print(f'기사 {len(D["art"])}편')
