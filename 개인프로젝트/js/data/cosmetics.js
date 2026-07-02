/* ===========================================================
   커스터마이즈(꾸미기) 코스메틱 데이터
   - 카테고리: 머리(head) / 상의(top) / 하의(bottom) / 신발(shoes)
   - 각 옵션은 픽셀로 그려지는 draw(p, a) 함수 보유 (이모지 미사용)
       p : 스프라이트와 동일한 painter { R(x,y,w,h,color) } (그리드 단위)
       a : 부착 기준점 {x,y} (바디플랜별 앵커, sprite.js 의 ANCHORS)
   - 순수 시각 효과이며 능력치에는 전혀 영향 없음.
   확장: 각 배열에 항목만 추가하면 커스텀 화면/전투에 자동 반영.
   =========================================================== */
DG.COSMETIC_CATS = [
  { key: 'head', label: '머리' },
  { key: 'top', label: '상의' },
  { key: 'bottom', label: '하의' },
  { key: 'shoes', label: '신발' }
];

DG.COSMETICS = {
  head: [
    { id: 'none', name: '없음' },
    { id: 'cap', name: '빨간 모자', draw(p, a) {
      p.R(a.x - 3, a.y - 1.5, 6, 2, '#e85b4b'); p.R(a.x - 2.4, a.y - 3, 4.8, 2, '#e85b4b');
      p.R(a.x + 2.4, a.y - 0.2, 3, 1.2, '#c0392b');
    } },
    { id: 'straw', name: '밀짚모자', draw(p, a) {
      p.R(a.x - 4.6, a.y - 0.2, 9.2, 1.3, '#caa86b'); p.R(a.x - 2.3, a.y - 2.8, 4.6, 2.8, '#b9956b');
      p.R(a.x - 2.3, a.y - 1.1, 4.6, 0.8, '#7a3324');
    } },
    { id: 'crown', name: '왕관', draw(p, a) {
      p.R(a.x - 3, a.y - 1.2, 6, 1.6, '#e8b94a');
      p.R(a.x - 3, a.y - 3.2, 1.5, 2.2, '#e8b94a'); p.R(a.x - 0.75, a.y - 3.7, 1.5, 2.7, '#e8b94a'); p.R(a.x + 1.5, a.y - 3.2, 1.5, 2.2, '#e8b94a');
      p.R(a.x - 0.4, a.y - 0.5, 1, 1, '#ff6b6b');
    } },
    { id: 'bow', name: '분홍 리본', draw(p, a) {
      p.R(a.x - 3, a.y - 2.2, 2.6, 2.6, '#ff6b9b'); p.R(a.x + 0.4, a.y - 2.2, 2.6, 2.6, '#ff6b9b');
      p.R(a.x - 0.6, a.y - 1.6, 1.4, 1.4, '#d84a7a');
    } },
    { id: 'leaf', name: '새싹', draw(p, a) {
      p.R(a.x - 0.4, a.y - 3.4, 0.9, 3.4, '#3c6b2a');
      p.R(a.x - 2.4, a.y - 3.2, 2.2, 1.5, '#6bd66b'); p.R(a.x + 0.6, a.y - 4, 2.2, 1.5, '#6bd66b');
    } },
    { id: 'tophat', name: '실크햇', draw(p, a) {
      p.R(a.x - 2.4, a.y - 0.4, 4.8, 1.1, '#1f1f24'); p.R(a.x - 1.7, a.y - 4.2, 3.4, 4, '#2a2a30');
      p.R(a.x - 1.7, a.y - 1.6, 3.4, 0.9, '#e85b4b');
    } }
  ],
  top: [
    { id: 'none', name: '없음' },
    { id: 'cape', name: '망토', draw(p, a) {
      p.R(a.x - 5, a.y - 0.5, 4, 8, '#7a3a8a'); p.R(a.x - 5, a.y - 0.6, 7, 1.6, '#9a4aaa');
    } },
    { id: 'scarf', name: '스카프', draw(p, a) {
      p.R(a.x - 1, a.y, 5.5, 1.6, '#e85b4b'); p.R(a.x + 3, a.y + 1.2, 1.4, 3, '#c0392b');
    } },
    { id: 'bowtie', name: '나비넥타이', draw(p, a) {
      p.R(a.x - 0.6, a.y + 0.4, 1.4, 1.7, '#5b9be8'); p.R(a.x + 1.2, a.y + 0.4, 1.4, 1.7, '#5b9be8');
      p.R(a.x + 0.6, a.y + 0.7, 1, 1.1, '#3a5a8a');
    } },
    { id: 'armor', name: '갑옷', draw(p, a) {
      p.R(a.x - 2, a.y - 0.5, 5.2, 3.2, '#9bb0c0'); p.R(a.x - 2, a.y - 0.5, 5.2, 1, '#c6d6e0');
      p.R(a.x - 1, a.y + 0.6, 0.8, 0.8, '#6a7d8a'); p.R(a.x + 1.6, a.y + 0.6, 0.8, 0.8, '#6a7d8a');
    } }
  ],
  bottom: [
    { id: 'none', name: '없음' },
    { id: 'belt', name: '벨트', draw(p, a) {
      p.R(a.x - 4, a.y - 0.6, 9, 1.5, '#4a3623'); p.R(a.x, a.y - 0.8, 1.8, 1.8, '#e8b94a');
    } },
    { id: 'spots', name: '반점무늬', draw(p, a) {
      const c = '#2f2114';
      p.R(a.x - 3, a.y - 1, 1.4, 1.4, c); p.R(a.x, a.y, 1.4, 1.4, c);
      p.R(a.x + 2.5, a.y - 1.5, 1.4, 1.4, c); p.R(a.x - 1.5, a.y + 1.5, 1.4, 1.4, c);
    } },
    { id: 'stripes', name: '줄무늬', draw(p, a) {
      for (let i = 0; i < 4; i++) p.R(a.x - 3 + i * 2, a.y - 1.5, 0.9, 4, '#5a3a24');
    } }
  ],
  // 신발류는 '발 하나'를 anchor 중심에 그린다 → 발 개수(2/4)·꼬리에 자동 반복 적용
  shoes: [
    { id: 'none', name: '없음' },
    { id: 'boots', name: '빨간 부츠', draw(p, a) {
      p.R(a.x - 1.3, a.y - 1.1, 2.6, 2.2, '#e85b4b'); p.R(a.x - 1.3, a.y + 0.7, 2.6, 0.7, '#7a2a22');
    } },
    { id: 'sneakers', name: '운동화', draw(p, a) {
      p.R(a.x - 1.3, a.y - 1, 2.6, 1.9, '#3a8ac0'); p.R(a.x - 1.3, a.y + 0.5, 2.6, 0.7, '#fff');
    } },
    { id: 'socks', name: '양말', draw(p, a) {
      p.R(a.x - 1.2, a.y - 1.6, 2.4, 2.6, '#e8c24a'); p.R(a.x - 1.2, a.y - 0.7, 2.4, 0.6, '#e85b4b');
    } }
  ]
};

// 코스메틱 조회
DG.cosmeticOpt = function (cat, id) {
  return (DG.COSMETICS[cat] || []).find(o => o.id === id) || null;
};
