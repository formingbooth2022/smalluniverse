#!/usr/bin/env python3
"""data/<호>.json의 기사로 news/*.html 본문과 기사 목록, data/feed.json을 다시 만든다.
사용: python3 tools/gen_news.py No.02   (저장소 맨 위에서 실행)
본문에 [[행사 id]]만 적은 줄은 그 행사의 포스터 카드가 된다."""
import html, json, os, re, sys
E = lambda s: html.escape(str(s or ''))
no = sys.argv[1]
D = json.load(open(f'data/{no}.json'))
ev = {e['id']: e for e in json.load(open(f'data/all_{no}.json'))['ev']}
for e in D['ev']:
    ev[e['id']] = {**ev.get(e['id'], {}), **e}
feed = json.load(open('data/feed.json'))
miss = []


def md(d):
    y, m, x = d.split('-')
    return ('' if y == D['date'][:4] else f'{y}. ') + f'{int(m)}. {int(x)}.'


def when(e):
    if e.get('kind') == '참여·모집' and e.get('apply'):
        return '신청 ' + e['apply']
    a, b = e.get('sd'), e.get('ed')
    d = md(a) if a and a == b else f'{md(b)}까지' if a and b and a <= D['date'] else f'{md(a)} – {md(b)}' if a and b else ''
    return ' · '.join(x for x in (d, ', '.join(e.get('t') or [])) if x)


def card(i, cls='ecard'):
    e = ev.get(i)
    if not e:
        miss.append(i)
        return ''
    p = e.get('img') if (e.get('img') or '').startswith('posters/') and os.path.exists(e['img']) else ''
    v = re.sub(r'\s*\(.*$', '', e.get('v') or '')
    c = e.get('c') or e.get('r') or ''
    pl = v if v.startswith(c) else f'{c} {v}'
    ch = ''.join(f'<i>{E(x)}</i>' for x in (e.get('a'), f"{e['len']}분" if e.get('len') else '', e.get('p')) if x)
    im = f'<img src="../{E(p)}" alt="{E(e["n"])} 포스터" loading="lazy">' if p else f'<span class="syml">{E((e.get("g") or "").split("·")[0])}</span>'
    return (f'<a class="{cls}" href="../index.html#e={E(i)}"><span class="eimg">{im}</span><span class="etx"><b>{E(e["n"])}</b>'
            f'<span class="ewh">{E(when(e))}</span><span class="epl">{E(pl)}</span><span class="ech">{ch}</span></span></a>')


def body(a):
    out, run, used = [], [], set()

    def flush():
        if run:
            out.append(f'<div class="egrid">{"".join(run)}</div>')
            run.clear()
    for b in a['b']:
        m = re.fullmatch(r'\[\[(.+)\]\]', b)
        if m:
            run.append(card(m[1]))
            used.add(m[1])
            continue
        flush()
        out.append(f'<h2>{E(b[3:])}</h2>' if b.startswith('## ') else f'<p class="nt">{E(b)}</p>' if b.startswith('(임시 기사)') else f'<p>{E(b)}</p>')
    flush()
    rest = [i for i in a.get('ids', []) if i not in used]
    if rest:
        out.append(f'<section class="ecards"><h3>이 기사에 나온 곳</h3><div class="egrid">{"".join(card(i) for i in rest)}</div></section>')
    return ''.join(out)


CSS = ('<style id="nv2">:root{--m:#5c5a55;--hi:#A94409}.kick,.by,figcaption,.list small,.box h3{font-family:inherit!important;font-size:14px!important}'
       '.top nav a{font-size:15.5px;font-weight:800;min-height:44px;display:inline-flex;align-items:center}.egrid{margin:18px 0 26px}.ecard .syml{font-weight:900;font-size:14px;text-align:center}'
       '.ecard .ewh,.ecard .epl,.ecard .ech i{font-size:14px!important}.list .syml{font-weight:900;font-size:15px}footer{font-size:14px}h2.rg{font-size:22px}</style>')
NAV = '<nav><a href="../index.html#all">찾기</a><a href="../index.html#all?c=apply">신청 받는 곳</a><a href="../news/index.html">기사</a></nav></header>'
base = open(f'news/{no}-cover.html').read()


def page(a, src):
    u = f'https://smalluniverse.co.kr/news/{no}-{a["id"]}.html'
    s = src
    s = re.sub(r'<title>.*?</title>', lambda m: f'<title>{E(a["t"])} | 작은 우주</title>', s, count=1)
    for k, v in (('name="description"', a['d']), ('property="og:title"', a['t']), ('property="og:description"', a['d']), ('property="og:url"', u),
                 ('property="og:image"', 'https://smalluniverse.co.kr/' + (a.get('img') or 'og.png'))):
        s = re.sub(rf'<meta {k} content="[^"]*">', lambda m: f'<meta {k} content="{E(v)}">', s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{u}">', s)
    fig = f'<figure><img src="../{E(a["img"])}" alt="{E(a["imgcap"])} 포스터"><figcaption>{E(a["imgcap"])} 포스터 · KOPIS 공연예술통합전산망</figcaption></figure>' if a.get('img') else ''
    fix = f'<div class="box"><h3>고친 내용</h3>{"".join(f"<p>{E(x)}</p>" for x in a["fix"])}</div>' if a.get('fix') else ''
    src_ = ''.join('<li>' + re.sub(r'(https?://\S+)', r'<a href="\1" target="_blank" rel="noopener">\1</a>', E(x)) + '</li>' for x in a.get('src', []))
    rel = ''.join(f'<a href="{no}-{x["id"]}.html">{E(x["t"])}</a>' for x in D['art'] if x['id'] != a['id'])
    art = (f'<main><article><p class="kick">{no} · {E(a["s"])}</p><h1>{E(a["t"])}</h1>\n<p class="dek">{E(a["d"])}</p>'
           f'<p class="by">글 작은 우주 편집부 · AI 초안, 편집부 검토 · 입력 {E(a["at"])}{" · 수정 " + E(a["up"]) if a.get("up") else ""}</p>\n{fig}{body(a)}{fix}'
           f'<div class="box"><h3>자료</h3><ol>{src_}</ol></div><div class="box rel"><h3>함께 읽기</h3>{rel}</div>'
           '<div class="box"><h3>정정·반론</h3><p>사실과 다른 내용은 <a href="../pages/correction.html">정정·반론 보도 절차</a>에 따라 접수한다.</p></div></article></main>')
    return s[:s.index('<main>')] + art + s[s.index('</main>') + 7:]


for a in D['art']:
    open(f'news/{no}-{a["id"]}.html', 'w').write(page(a, base))
old = {x['id']: x for x in feed['items']}
new = [{**old.get(f'{no}-{a["id"]}', {}), 'id': f'{no}-{a["id"]}', 'no': no, 'aid': a['id'], 's': a['s'], 't': a['t'], 'd': a['d'], 'img': a.get('img', ''), 'at': a['at']} for a in D['art']]
new = [x for x in new if x['aid'] == 'cover'] + sorted((x for x in new if x['aid'] != 'cover'), key=lambda x: x['at'], reverse=True)
feed['items'] = new + [x for x in feed['items'] if x['no'] != no]
json.dump(feed, open('data/feed.json', 'w'), ensure_ascii=False)
li = ''.join(f'<li>{"<img src=%s alt=%s loading=lazy>" % (chr(34) + "../" + E(x["img"]) + chr(34), chr(34) * 2) if x.get("img") else "<span class=syml>기사</span>"}'
             f'<span><a href="{x["id"]}.html">{E(x["t"])}</a><small>{x["no"]} · {E(x["s"])} · {E(x["at"][:10])}</small><p>{E(x["d"])}</p></span></li>' for x in feed['items'])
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
            open(p, 'w').write(s.replace('</head>', CSS + '</head>', 1))
if miss:
    sys.exit('행사 목록에 없는 id: ' + ', '.join(miss))
print(f'기사 {len(D["art"])}편')
