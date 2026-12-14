'use strict';
/* 대화형 HS코드 찾기 — 시제품 (관세청 HSK 2026-01-01 기준 품목표) */

const CATEGORIES = {
  food: { label: '식품·음료', chapters: ['02','03','04','07','08','09','16','17','18','19','20','21','22'], examples: ['원두커피', '냉동 만두', '김', '과자', '녹차'] },
  living: { label: '화장품·생활용품', chapters: ['33','34','39','48','96'], examples: ['립스틱', '샴푸', '비누', '물티슈', '플라스틱 용기'] },
  fashion: { label: '의류·잡화', chapters: ['42','61','62','63','64','65','66'], examples: ['티셔츠', '운동화', '핸드백', '모자', '우산'] },
  digital: { label: '전자·IT기기', chapters: ['84','85','90'], examples: ['블루투스 이어폰', '스마트폰', '보조배터리', '노트북', '스마트워치'] }
};

// 일상어 → 관세율표 용어. 키는 공백 없이 쓴다.
const SYNONYMS = {
  '텀블러': ['보온병', '진공용기', '플라스크', '식탁용', '가정용'],
  '보온병': ['진공용기', '보온병', '플라스크'],
  '머그컵': ['컵', '도자기', '식탁용'],
  '휴대폰': ['스마트폰', '전화기'],
  '핸드폰': ['스마트폰', '전화기'],
  '스마트폰': ['스마트폰', '전화기'],
  '아이폰': ['스마트폰'],
  '이어폰': ['이어폰', '헤드폰'],
  '에어팟': ['이어폰', '헤드폰'],
  '헤드폰': ['이어폰', '헤드폰'],
  '블루투스': ['무선'],
  '충전기': ['변환기', '충전기'],
  '보조배터리': ['축전지', '리튬'],
  '배터리': ['축전지'],
  '케이스': ['케이스', '휴대전화용'],
  '전기자전거': ['전기추진', '자전거'],
  '노트북': ['자동자료처리기계', '휴대용'],
  '컴퓨터': ['자동자료처리기계'],
  '키보드': ['입력장치', '자동자료처리기계'],
  '마우스': ['입력장치'],
  '스마트워치': ['손목시계', '스마트'],
  '카메라': ['카메라'],
  '모니터': ['모니터', '표시장치'],
  '립스틱': ['입술'],
  '마스카라': ['눈', '화장'],
  '파운데이션': ['메이크업', '화장용'],
  '샴푸': ['샴푸'],
  '비누': ['비누'],
  '선크림': ['자외선', '선스크린'],
  '로션': ['스킨케어', '피부'],
  '향수': ['향수', '화장수'],
  '물티슈': ['물티슈', '습윤', '티슈'],
  '티셔츠': ['티셔츠'],
  '운동화': ['신발', '운동'],
  '구두': ['신발', '가죽'],
  '가방': ['핸드백', '가방'],
  '백팩': ['배낭', '가방'],
  '지갑': ['지갑'],
  '모자': ['모자'],
  '양말': ['양말'],
  '청바지': ['바지', '데님'],
  '원두': ['커피', '볶은'],
  '커피': ['커피'],
  '녹차': ['차', '녹차'],
  '과자': ['비스킷', '과자', '베이커리'],
  '라면': ['파스타'],
  '김': ['해초류'],
  '만두': ['소를채운', '파스타'],
  '간식': ['사료'],
  '강아지': ['애완동물', '개나고양이'],
  '고양이': ['애완동물', '개나고양이'],
  '사료': ['사료', '애완동물'],
  '초콜릿': ['초콜릿', '코코아'],
  '사탕': ['당과', '캔디'],
  '와인': ['포도주'],
  '맥주': ['맥아', '맥주'],
  '소주': ['증류주', '주류'],
  '생수': ['물', '광천수'],
  '의자': ['의자', '좌석'],
  '책상': ['가구', '책상'],
  '장난감': ['완구', '장난감'],
  '레고': ['완구', '조립'],
  '자전거': ['자전거'],
  '마스크': ['마스크'],
  '비타민': ['비타민'],
  '유산균': ['프로바이오틱스', '미생물']
};

const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[\sㆍ·・,./\-_()\[\]]/g, '');

function buildIndex(records) {
  const ch = {}, h4 = {}, h6 = {}, items = [];
  for (const [t, k, v] of records) {
    if (t === 'c') ch[k] = v; else if (t === 'h') h4[k] = v; else if (t === 's') h6[k] = v;
    else items.push({ code: k, name: v });
  }
  const byHeading = {};
  for (const it of items) {
    it.c2 = it.code.slice(0, 2); it.c4 = it.code.slice(0, 4); it.c6 = it.code.slice(0, 6);
    it.nName = norm(it.name); it.nSub = norm(h6[it.c6] || ''); it.nHead = norm(h4[it.c4]); it.nCh = norm(ch[it.c2]);
    (byHeading[it.c4] = byHeading[it.c4] || []).push(it);
  }
  return { ch, h4, h6, items, byHeading };
}

function expandTerms(query) {
  const words = String(query || '').normalize('NFKC').split(/[\s,/+]+/).map(norm).filter(Boolean);
  const groups = words.map((w, i) => {
    const alts = new Map();
    const add = (t, wt) => { if (t && (alts.get(t) || 0) < wt) alts.set(t, wt); };
    if (w.length >= 2) add(w, 1); // 한 글자 단어는 그대로 찾으면 너무 많이 걸려서 동의어로만 찾는다
    for (const key of Object.keys(SYNONYMS)) if (w.includes(key)) for (const t of SYNONYMS[key]) add(norm(t), 0.8);
    return { alts, weight: i === words.length - 1 && words.length > 1 ? 1.4 : 1 }; // 마지막 단어가 상품명인 경우가 많다
  }).filter(g => g.alts.size);
  return { words, groups };
}

const partScore = (it, t) => it.nName.includes(t) ? 3 : it.nSub.includes(t) ? 2 : it.nHead.includes(t) ? 2 : 0;

// 항목 하나의 점수: 단어마다 가장 잘 맞는 표현 하나만 센다
function scoreItem(it, q) {
  let total = 0, hit = false, hitGroups = 0;
  for (const g of q.groups) {
    let best = 0;
    for (const [t, w] of g.alts) {
      let p = partScore(it, t);
      if (p) { if (it.nHead.startsWith(t)) p += 1; best = Math.max(best, p * w); }
      else if (it.nCh.includes(t)) best = Math.max(best, 0.4 * w);
    }
    if (best >= 1) { hit = true; hitGroups++; }
    total += best * g.weight;
  }
  if (hitGroups === q.groups.length && q.groups.length > 1) total *= 1.6; // 모든 단어가 맞으면 가산
  return hit ? total : 0;
}

function withBigrams(q) {
  // 어떤 단어도 직접 맞지 않을 때만 쓰는 보조 검색
  const groups = [];
  for (const w of q.words) if (w.length >= 3) for (let i = 0; i < w.length - 1; i++) groups.push({ alts: new Map([[w.slice(i, i + 2), 0.3]]), weight: 1 });
  return { words: q.words, groups };
}

function searchHeadings(idx, query, scope, limit = 4) {
  const q = expandTerms(query);
  if (!q.groups.length) return [];
  const run = qq => {
    const res = [];
    for (const [c4, list] of Object.entries(idx.byHeading)) {
      if (scope && !scope.includes(c4.slice(0, 2))) continue;
      let best = 0, n = 0; const top = [];
      for (const it of list) {
        const s = scoreItem(it, qq);
        if (s > 0) { n++; if (s > best) best = s; top.push([s, it]); }
      }
      if (best > 0) { top.sort((a, b) => b[0] - a[0]); res.push({ c4, score: best + 0.15 * Math.min(n, 10), n, top: top.slice(0, 2).map(x => x[1]) }); }
    }
    return res.sort((a, b) => b.score - a.score);
  };
  let r = run(q);
  if (!r.length) r = run(withBigrams(q));
  return r.slice(0, limit);
}

// 호 안의 소호(6자리) 묶음 — 질문 단계에서 보여 줄 선택지
function subGroups(idx, c4, query) {
  const terms = expandTerms(query);
  const map = new Map();
  for (const it of idx.byHeading[c4]) {
    const g = map.get(it.c6) || { c6: it.c6, name: idx.h6[it.c6] || '', items: [], score: 0 };
    g.items.push(it); g.score = Math.max(g.score, scoreItem(it, terms)); map.set(it.c6, g);
  }
  return [...map.values()].sort((a, b) => b.score - a.score || (a.c6 < b.c6 ? -1 : 1));
}

function fmt10(c) { return c.slice(0, 4) + '.' + c.slice(4, 6) + '-' + c.slice(6); }

if (typeof module !== 'undefined') module.exports = { buildIndex, searchHeadings, subGroups, expandTerms, scoreItem, CATEGORIES, norm, fmt10 };

/* ------------------------- 화면 ------------------------- */
if (typeof document !== 'undefined') {
  const chat = document.getElementById('chat');
  const form = document.getElementById('form');
  const input = document.getElementById('q');
  const scopeBar = document.getElementById('scope');
  let idx = null;
  const S = { stage: 'ask', query: '', scope: null, scopeLabel: '', c4: null, c6: null, history: [] };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const scrollDown = () => requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));

  function bubble(who, content) {
    const row = el('div', 'row ' + who);
    const b = el('div', 'bubble');
    if (typeof content === 'string') b.textContent = content; else b.appendChild(content);
    row.appendChild(b); chat.appendChild(row); scrollDown();
    return b;
  }
  const bot = c => bubble('bot', c);
  const me = c => bubble('me', c);

  function choices(list, cls) {
    const wrap = el('div', 'choices ' + (cls || ''));
    for (const c of list) {
      const b = el('button', 'choice' + (c.ghost ? ' ghost' : ''));
      b.type = 'button';
      const t = el('span', 'c-title', c.title); b.appendChild(t);
      if (c.sub) b.appendChild(el('span', 'c-sub', c.sub));
      b.addEventListener('click', () => {
        wrap.querySelectorAll('button').forEach(x => x.disabled = true);
        b.classList.add('picked');
        c.on();
      });
      wrap.appendChild(b);
    }
    chat.appendChild(wrap); scrollDown();
  }

  function setScope(key) {
    if (key) { S.scope = CATEGORIES[key].chapters; S.scopeLabel = CATEGORIES[key].label; } else { S.scope = null; S.scopeLabel = ''; }
    scopeBar.replaceChildren();
    if (S.scope) {
      const tag = el('span', 'tag', '범위: ' + S.scopeLabel);
      const x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', '범위 해제');
      x.addEventListener('click', () => { setScope(null); bot('범위를 풀었어요. 전체 품목에서 찾을게요.'); });
      tag.appendChild(x); scopeBar.appendChild(tag);
    }
  }

  function startMessage() {
    S.stage = 'ask'; S.c4 = null; S.c6 = null;
    bot('안녕하세요! 수입하려는 상품이 무엇인지 편하게 적어 주세요. 이름이든 쓰임새든 괜찮아요. 몇 가지 물어보며 HS코드를 같이 좁혀 볼게요.');
    const cats = Object.entries(CATEGORIES).map(([k, c]) => ({ title: c.label, sub: '이 분류에서만 찾기', ghost: true, on: () => { me(c.label); setScope(k); bot('좋아요, ' + c.label + ' 안에서 찾을게요. 어떤 상품인가요? 예: ' + c.examples.slice(0, 3).join(', ')); } }));
    choices(cats, 'cats');
    const ex = ['스테인리스 텀블러', '블루투스 이어폰', '립스틱', '티셔츠', '강아지 간식'].map(e => ({ title: e, ghost: true, on: () => submit(e) }));
    choices(ex, 'chips');
  }

  function restart(announce) {
    if (announce) me('처음부터 다시');
    startMessage();
  }

  function submit(text) {
    text = text.trim(); if (!text) return;
    me(text);
    if (S.stage === 'sub' || S.stage === 'item') { refine(text); return; }
    S.query = text; findHeadings();
  }

  function findHeadings() {
    const res = searchHeadings(idx, S.query, S.scope, 4);
    if (!res.length) {
      bot('비슷한 품목을 찾지 못했어요. 상품의 재질, 용도, 완제품인지 부품인지를 덧붙여서 다시 적어 주시겠어요? 예: “실리콘 재질 주방용 뒤집개”');
      S.stage = 'ask'; return;
    }
    S.stage = 'head';
    bot('이런 항목들이 가까워 보여요. 어느 쪽에 가장 가까운가요?');
    const list = res.map(r => ({
      title: r.c4 + ' ' + idx.h4[r.c4],
      sub: r.top.map(t => t.name).join(' / ').slice(0, 90) + ' · 장: ' + idx.ch[r.c4.slice(0, 2)].replace(/^제\d+류\s*/, ''),
      on: () => { me(r.c4 + ' ' + idx.h4[r.c4]); S.c4 = r.c4; askSub(); }
    }));
    list.push({ title: '여기엔 없는 것 같아요', sub: '다른 말로 다시 설명할게요', ghost: true, on: () => { me('여기엔 없는 것 같아요'); bot('그럼 다른 표현으로 적어 주세요. 재질(스테인리스, 플라스틱), 용도(주방용, 아기용), 형태(완제품, 부품, 원료)를 알려 주시면 더 잘 찾아요.'); S.stage = 'ask'; } });
    choices(list);
  }

  function askSub() {
    const groups = subGroups(idx, S.c4, S.query);
    const named = groups.filter(g => g.name);
    if (named.length <= 1) { S.c6 = groups[0] ? groups[0].c6 : null; askItem(); return; }
    S.stage = 'sub';
    bot('“' + idx.h4[S.c4] + '” 중에서 더 구체적으로 어떤 쪽인가요? (추가로 적어 주시면 선택지를 다시 정렬해요)');
    const list = groups.slice(0, 8).map((g, i) => ({
      title: g.name || '(세부 구분 없음)',
      sub: g.items.length + '개 세부 품목 · ' + g.c6.slice(0, 4) + '.' + g.c6.slice(4),
      on: () => { me(g.name || g.c6); S.c6 = g.c6; askItem(); }
    }));
    if (groups.length > 8) list.push({ title: '더 보기 (' + (groups.length - 8) + '개)', ghost: true, on: () => { showAllSubs(groups); } });
    list.push({ title: '← 이전 단계', ghost: true, on: () => { me('이전 단계'); findHeadings(); } });
    choices(list);
  }

  function showAllSubs(groups) {
    const list = groups.slice(8).map(g => ({ title: g.name || '(세부 구분 없음)', sub: g.items.length + '개 세부 품목 · ' + g.c6.slice(0, 4) + '.' + g.c6.slice(4), on: () => { me(g.name || g.c6); S.c6 = g.c6; askItem(); } }));
    choices(list);
  }

  function askItem() {
    const terms = expandTerms(S.query);
    let items = S.c6 ? idx.byHeading[S.c4].filter(i => i.c6 === S.c6) : idx.byHeading[S.c4].slice();
    items = items.map(i => [scoreItem(i, terms), i]).sort((a, b) => b[0] - a[0] || (a[1].code < b[1].code ? -1 : 1)).map(x => x[1]);
    if (items.length === 1) { return result(items[0]); }
    S.stage = 'item';
    bot('마지막이에요. 이 중 상품에 해당하는 것을 골라 주세요. “기타”는 위의 구체적인 항목에 해당하지 않을 때 쓰는 마지막 항목이에요.');
    const shown = items.slice(0, 10);
    const list = shown.map(i => ({
      title: i.name || '(품명 없음)',
      sub: fmt10(i.code) + (S.c6 ? '' : ' · ' + (idx.h6[i.c6] || '')),
      on: () => { me(i.name); result(i); }
    }));
    if (items.length > shown.length) list.push({ title: '더 보기 (' + (items.length - shown.length) + '개)', ghost: true, on: () => choices(items.slice(10).map(i => ({ title: i.name || '(품명 없음)', sub: fmt10(i.code), on: () => { me(i.name); result(i); } }))) });
    list.push({ title: '← 이전 단계', ghost: true, on: () => { me('이전 단계'); S.c6 = null; askSub(); } });
    choices(list);
  }

  function refine(text) {
    S.query = (S.query + ' ' + text).trim();
    if (S.stage === 'sub') { bot('말씀해 주신 내용을 반영해 다시 정렬했어요.'); askSub(); }
    else { bot('말씀해 주신 내용을 반영해 다시 정렬했어요.'); askItem(); }
  }

  function result(it) {
    S.stage = 'done';
    const card = el('div', 'card');
    card.appendChild(el('div', 'k', 'HS코드 후보'));
    card.appendChild(el('div', 'code', fmt10(it.code)));
    card.appendChild(el('div', 'name', it.name));
    const path = [idx.ch[it.c2], it.c4 + ' ' + idx.h4[it.c4]];
    if (idx.h6[it.c6]) path.push(it.c6.slice(0, 4) + '.' + it.c6.slice(4) + ' ' + idx.h6[it.c6]);
    const ol = el('ol', 'path'); path.forEach(p => ol.appendChild(el('li', null, p))); card.appendChild(ol);
    const row = el('div', 'actions');
    const cp = el('button', 'btn', '코드 복사'); cp.type = 'button';
    cp.addEventListener('click', async () => { try { await navigator.clipboard.writeText(it.code); cp.textContent = '복사됨 ✓'; } catch (e) { cp.textContent = it.code; } });
    const again = el('button', 'btn ghost', '다른 상품 찾기'); again.type = 'button'; again.addEventListener('click', () => restart(true));
    const unipass = el('a', 'btn ghost', '관세청에서 세율 확인'); unipass.href = 'https://unipass.customs.go.kr/clip/hsinfosrch/openULS0201002Q.do'; unipass.target = '_blank'; unipass.rel = 'noopener';
    row.append(cp, unipass, again); card.appendChild(row);
    bot(card);
    bot('참고용 안내예요. 최종 품목분류는 상품의 재질·용도·구조에 따라 달라질 수 있어서, 수입 전에 관세청 품목분류 사전심사로 확정하는 것을 권해요.');
  }

  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; submit(v); });

  fetch('hs-data.json').then(r => { if (!r.ok) throw new Error('data'); return r.json(); }).then(data => {
    idx = buildIndex(data);
    document.getElementById('status').textContent = '관세청 HSK 2026-01-01 기준 · 품목 ' + idx.items.length.toLocaleString('ko-KR') + '개';
    input.disabled = false; form.querySelector('button').disabled = false; input.focus();
    startMessage();
  }).catch(() => { bot('품목 데이터를 불러오지 못했어요. 새로고침해 주세요.'); });
}
