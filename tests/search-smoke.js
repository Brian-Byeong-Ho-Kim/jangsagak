const fs=require('fs');const path=require('path');const base=path.join(__dirname,'..','prototype','hs-chat');const m=require(path.join(base,'app.js'));
const idx=m.buildIndex(JSON.parse(fs.readFileSync(path.join(base,'hs-data.json'),'utf8')));
const qs=[['스테인리스 텀블러'],['블루투스 이어폰'],['립스틱'],['티셔츠'],['강아지 간식'],['원두커피'],['스마트폰 케이스'],['보조배터리'],['운동화'],['핸드백'],['냉동 만두'],['샴푸'],['물티슈'],['노트북'],['스마트워치'],['김'],['라면'],['화분'],['유모차'],['전기자전거']];
for(const [q,scope] of qs){const r=m.searchHeadings(idx,q,null,4);console.log('■',q,'→',r.map(x=>x.c4+' '+idx.h4[x.c4].slice(0,26)).join(' | '));}
console.log('--- 범위 테스트');
console.log(m.searchHeadings(idx,'커피',m.CATEGORIES.food.chapters,2).map(x=>x.c4+' '+idx.h4[x.c4]));
console.log(m.searchHeadings(idx,'이어폰',m.CATEGORIES.digital.chapters,2).map(x=>x.c4+' '+idx.h4[x.c4]));
const g=m.subGroups(idx,'8518','블루투스 이어폰');console.log(g.slice(0,4).map(x=>x.c6+' '+x.name.slice(0,30)+' '+x.score));
