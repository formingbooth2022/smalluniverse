#!/usr/bin/env python3
"""찾기 목록의 작은 포스터(thumbs/<행사 id>.webp, 폭 180px)를 만든다. 이미 있는 것은 건너뛴다.
사용: python3 tools/thumbs.py No.02   (저장소 맨 위에서 실행). 못 받은 포스터가 있으면 오류로 끝난다."""
import io, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
os.makedirs('thumbs', exist_ok=True)


def make(e):
    i = e['id'].split('@')[0]
    d = f'thumbs/{i}.webp'
    if not i.startswith('KOPIS') or os.path.exists(d):
        return None
    raw = next((open(x, 'rb').read() for x in (e.get('img') or '', f'posters/{i}.jpg') if x and os.path.exists(x)), None)
    if raw is None and e.get('pi'):
        raw = subprocess.run(['curl', '-sfL', '--max-time', '40', '--retry', '5', '--retry-all-errors', e['pi']], capture_output=True).stdout
    try:
        im = Image.open(io.BytesIO(raw or b'')).convert('RGB')
    except Exception:
        return i
    if not os.path.exists(f'posters/{i}.jpg'):
        b = im.resize((600, round(im.height * 600 / im.width))) if im.width > 600 else im
        b.save(f'posters/{i}.jpg', quality=84)
    im = im.resize((180, round(im.height * 180 / im.width)))
    im.crop((0, 0, 180, min(im.height, 270))).save(d, quality=70)


bad = [x for x in ThreadPoolExecutor(3).map(make, json.load(open(f'data/all_{sys.argv[1]}.json'))['ev']) if x]
print('작은 포스터', len(os.listdir('thumbs')), '장')
if bad:
    sys.exit('받지 못한 포스터: ' + ', '.join(bad))
