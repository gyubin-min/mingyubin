/* ===========================================================
   공룡알 뽑기(가챠) — 4종류
   - 일반/고급/희귀/전설. 각 알 색은 등급 색과 동일.
   - 비용: 일반 1P, 고급 10P, 희귀 50P, 전설 = 전설 뽑기권 1장.
   - 포인트는 스테이지 클리어마다 +1, 전설권은 보상에서 0.5% 확률 드랍.
   - 뽑으면 해당 등급(소량 상위 확률) 공룡 1종을 도감/시작공룡으로 해금.
   =========================================================== */
DG.GACHA = {
  types: [
    { key: 'common',    label: '일반', tier: 'common',    cost: 50,  currency: 'point',  color: '#b9c0a8' },
    { key: 'uncommon',  label: '고급', tier: 'uncommon',  cost: 100, currency: 'point',  color: '#6bd66b' },
    { key: 'rare',      label: '희귀', tier: 'rare',      cost: 300, currency: 'point',  color: '#5b9be8' },
    { key: 'legendary', label: '전설', tier: 'legendary', cost: 1,  currency: 'ticket', color: '#e8b94a' }
  ],
  // 뽑기별 등급 확률(가중치) — 주로 해당 등급, 일부 상위 등급
  rates: {
    common:    [{ tier: 'common', w: 85 }, { tier: 'uncommon', w: 15 }],
    uncommon:  [{ tier: 'uncommon', w: 82 }, { tier: 'rare', w: 18 }],
    rare:      [{ tier: 'rare', w: 85 }, { tier: 'legendary', w: 15 }],
    legendary: [{ tier: 'legendary', w: 100 }]
  }
};

DG.Gacha = (function () {
  let pools = null;
  function buildPools() {
    pools = { common: [], uncommon: [], rare: [], legendary: [] };
    DG.DINOS.forEach(d => pools[DG.tierOf(d)].push(d));
  }
  return {
    typeOf(key) { return DG.GACHA.types.find(t => t.key === key); },
    poolOf(tier) { if (!pools) buildPools(); return pools[tier]; },
    // 뽑기 1회 → 공룡 종(species) 반환
    roll(typeKey) {
      const rates = DG.GACHA.rates[typeKey];
      const tier = DG.rng.weighted(rates.map(r => ({ w: r.w, tier: r.tier }))).tier;
      let pool = this.poolOf(tier);
      if (!pool || !pool.length) pool = this.poolOf('common'); // 안전장치
      return DG.rng.pick(pool);
    }
  };
})();
