/* ===========================================================
   아이템 / 발굴 도구 데이터
   - net 류: 발굴 도구. bonus 가 높을수록 발굴 미니게임의 "정밀 구역"이
             넓어져 포획(복원) 성공과 높은 개체값을 얻기 쉬워진다.
   - heal 류: 전투 중 체력 회복
   - boost 류: 영구 능력치 강화 (보상에서 즉시 적용)
   ※ id 는 세이브 호환을 위해 유지(net_* ), 표기만 발굴 테마로 통일.
   =========================================================== */
DG.ITEMS = {
  /* 발굴 도구 (포획) */
  net_basic:  { name:'발굴 키트',   kind:'net', bonus:1.0, ico:'⛏', desc:'기본 발굴 도구. 표준 정밀 구역.' },
  net_good:   { name:'정밀 끌',     kind:'net', bonus:1.6, ico:'🔧', desc:'정밀 구역이 넓어져 발굴이 쉬워진다.' },
  net_super:  { name:'진동 탐지기', kind:'net', bonus:2.4, ico:'📡', desc:'화석 위치를 알려줘 발굴이 크게 쉬워진다.' },
  net_master: { name:'시간의 결정', kind:'net', bonus:6.0, ico:'💎', desc:'거의 완벽하게 복원해 낸다.' },

  /* 회복 */
  herb_small: { name:'양치식물',   kind:'heal', amount:40,  ico:'🌿', desc:'체력을 40 회복한다.' },
  herb_big:   { name:'영양 열매',   kind:'heal', amount:90,  ico:'🍐', desc:'체력을 90 회복한다.' },
  herb_full:  { name:'생명의 수액', kind:'heal', amount:9999,ico:'🧪', desc:'체력을 모두 회복한다.' },

  /* 영구 강화 (즉시 적용형 — 보상 선택 시 사용) */
  boost_atk:  { name:'육식의 정수', kind:'boost', stat:'atk', amount:4, ico:'🔺', desc:'동료 1마리의 공격력 영구 +4.' },
  boost_def:  { name:'골판 조각',   kind:'boost', stat:'def', amount:4, ico:'🛡', desc:'동료 1마리의 방어력 영구 +4.' },
  boost_spd:  { name:'바람의 깃털', kind:'boost', stat:'spd', amount:4, ico:'🪶', desc:'동료 1마리의 속도 영구 +4.' },
  boost_hp:   { name:'태고의 알',   kind:'boost', stat:'hp',  amount:14,ico:'🥚', desc:'동료 1마리의 최대 체력 영구 +14.' }
};
