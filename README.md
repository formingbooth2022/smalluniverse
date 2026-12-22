# 작은 우주 (smalluniverse.co.kr)

- 메뉴는 찾기 `#all`, 신청 받는 곳 `#all?c=apply`, 기사 `news/` 세 개다. 목록과 검색은 찾기 화면 한 곳에서만 그린다.
- 주소 조건: `#all?q=검색어&c=free,cheap,sat,last,apply&g=전시&t=am|pm|ev&age=a1&reg=서울:강남&m=1`. 행사 상세는 `#e=<행사 id>`.
- `guide/*.html`은 같은 조건이 켜진 찾기로 넘긴다(`guide/guide.js`).
- 호 날짜가 지나고 다음 호가 없으면 `data/all_No.(다음 번호).json`을 읽고 끝난 행사를 뺀다.
- 기사는 `data/<호>.json`의 `art`를 고친 뒤 `python3 tools/gen_news.py <호>`로 만든다. 본문의 `[[행사 id]]` 줄은 포스터 카드가 된다.
- 목록의 작은 포스터는 `python3 tools/thumbs.py <호>`로 만든다. 행사 목록을 새로 올릴 때마다 돌린다.

- 사진은 `data/photos.json`에 `{"행사ID":[{"f":"photos/파일.jpg","cr":"출처","u":"출처 주소","w":1200,"h":800}]}`로 적는다. 셋이 넘으면 메인에 '이미지로 보는 소식' 칸이 열린다. 이용 조건이 확인된 사진만 넣는다.
- 행사 상세를 열면 주소 기록이 하나 쌓여, 휴대폰의 뒤로 가기로 상세만 닫힌다.
