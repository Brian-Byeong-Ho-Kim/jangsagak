"""공식 HSK 엑셀(2026 시트)에서 대화형 HS코드 찾기용 데이터(hs-data.json)를 만든다.

사용법: python3 tools/build_hs_data.py [엑셀 경로] [출력 경로]
  기본값: data/hsk/hsk-2026-01-01.xlsx -> prototype/hs-chat/hs-data.json
필요: pip install openpyxl

출력은 한 줄에 한 레코드인 JSON 배열이다.
  ["c","01","제1류 ..."]  장(2자리)  /  ["h","0101","..."] 호(4자리)
  ["s","010121","..."]    소호(6자리) /  ["i","0101211000","..."] 10자리 품목
엑셀 원본에 깨진 글자 "？"가 있어 알려진 경우만 바로잡고 나머지는 "ㆍ"로 바꾼다.
"""
import json, sys
import openpyxl

src = sys.argv[1] if len(sys.argv) > 1 else 'data/hsk/hsk-2026-01-01.xlsx'
dst = sys.argv[2] if len(sys.argv) > 2 else 'prototype/hs-chat/hs-data.json'

wb = openpyxl.load_workbook(src, read_only=True)
ws = next(w for w in wb if w.title.startswith('2026'))
fixes = [(' ？ ', 'ㆍ'), ('하소(？燒)', '하소(煆燒)'), ('黃？', '黃芪')]

def fx(s):
    s = (s or '').strip()
    for a, b in fixes:
        s = s.replace(a, b)
    return s.replace('？', 'ㆍ')

ch, h4, h6, items = {}, {}, {}, []
for r in list(ws.iter_rows(values_only=True))[1:]:
    code = str(r[1]).strip()
    if len(code) != 10:
        continue
    ch.setdefault(code[:2], fx(r[2]))
    h4.setdefault(code[:4], fx(r[3]))
    n6 = fx(r[4])
    if n6 and code[:6] not in h6:
        h6[code[:6]] = n6
    items.append((code, fx(r[5])))
items.sort()

lines = [['c', k, v] for k, v in sorted(ch.items())]
lines += [['h', k, v] for k, v in sorted(h4.items())]
lines += [['s', k, v] for k, v in sorted(h6.items())]
lines += [['i', k, v] for k, v in items]
with open(dst, 'w', encoding='utf-8') as o:
    o.write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in lines) + '\n]\n')
print(f'장 {len(ch)} / 호 {len(h4)} / 소호 {len(h6)} / 품목 {len(items)}')
