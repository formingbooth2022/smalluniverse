#!/usr/bin/env python3
"""법정동 목록으로 data/dong.json(시군구마다 읍·면·동 이름)을 만든다. 찾기에서 동네 이름을 칠 때 쓴다.
사용: python3 tools/gen_dong.py <legal-dong.json> <나갈 파일>
원본: npm cronozen-region-codes(Apache-2.0)에 든 행정안전부 법정동 코드"""
import collections, json, re, sys
SIDO = {'서울특별시': '서울', '부산광역시': '부산', '대구광역시': '대구', '인천광역시': '인천', '광주광역시': '광주·전남', '대전광역시': '대전', '울산광역시': '울산',
        '세종특별자치시': '세종', '경기도': '경기', '강원특별자치도': '강원', '강원도': '강원', '충청북도': '충북', '충청남도': '충남', '전북특별자치도': '전북', '전라북도': '전북',
        '전라남도': '광주·전남', '전남광주통합특별시': '광주·전남', '경상북도': '경북', '경상남도': '경남', '제주특별자치도': '제주'}
out, miss = collections.defaultdict(set), collections.Counter()
for d in json.load(open(sys.argv[1])):
    r = SIDO.get(d['sido'])
    # 원본이 청주시 서원구·청원구를 폐지로 잘못 적어 두어 충북은 그대로 쓴다
    if not r or (not d.get('isActive', True) and r != '충북'):
        miss[d['sido']] += 1
        continue
    # '화성시 동탄구', '화천군 화천읍'처럼 읍·면이 시군구 칸에 붙어 있으면 떼어 낸다
    sg = (d.get('sigungu') or '').split()
    names = ([sg.pop()] if sg and re.search(r'[읍면]$', sg[-1]) else []) + (d.get('umd') or '').split()
    for w in names:
        w = re.sub(r'\d+가$', '', w)
        if re.fullmatch(r'[가-힣]+(동|읍|면|로)', w):
            out[' '.join([r] + sg)].add(w)
# 법정동에 없지만 많이 쓰는 동네 이름
for k, v in {'서울 관악구': '대학동 서원동 신원동 서림동 난곡동 난향동 조원동 미성동 은천동 성현동 청룡동 청림동 행운동 낙성대동 인헌동 보라매동 신림역 서울대입구', '서울 마포구': '홍대 홍대입구', '서울 종로구': '대학로 광화문 북촌 서촌',
             '서울 용산구': '이태원 해방촌', '서울 성동구': '서울숲', '서울 강남구': '강남역 가로수길 코엑스', '서울 송파구': '위례 위례동 잠실역 롯데월드타워', '서울 구로구': '신도림 수궁동', '서울 강북구': '삼양동 삼각산동 송중동 송천동',
             '서울 성북구': '성신여대', '서울 서대문구': '신촌 이대', '서울 강서구': '마곡', '서울 금천구': '가산디지털단지', '경기 화성시 동탄구': '동탄 동탄동', '경기 화성시 병점구': '병점', '경기 수원시 영통구': '광교 광교동', '경기 성남시 분당구': '판교 서현',
             '경기 고양시 일산동구': '일산 마두 백석', '경기 고양시 일산서구': '일산 주엽 대화', '인천 연수구': '송도', '인천 서구': '청라', '부산 부산진구': '서면', '부산 해운대구': '센텀 센텀시티'}.items():
    if k not in out:
        print('목록에 없는 시군구:', k)
    out[k] |= set(v.split())
json.dump({k: ' '.join(sorted(v)) for k, v in sorted(out.items())}, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), '시군구', sum(map(len, out.values())), '이름, 뺀 것', dict(miss))
