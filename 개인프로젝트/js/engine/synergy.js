/* ===========================================================
   파티 편성 시너지 (시스템 ②) — 전투 "전" 단계에서 결정.
   - 시대 시너지: 선두와 같은 시대를 가진 파티원 수에 비례 (최대 +20%)
   - 무리 시너지: 선두가 무리사냥 종일 때, 파티 내 무리 종 수에 비례 (최대 +15%)
   - 두 보너스는 곱연산이 아닌 "합연산" → 수치가 과도하게 커지지 않음.
   - 결과 total 은 "유대 보너스" 한 수치로 전투에 반영(주는 피해 ↑ / 받는 피해 ↓).
   화면에는 total 만 표시하고, 탭하면 내역(시대/무리)을 펼친다.
   =========================================================== */
DG.Synergy = {
  compute(party, activeIdx) {
    const active = DG.DINO_MAP[party[activeIdx].id];
    let periodCount = 0, packCount = 0;
    party.forEach(e => {
      const s = DG.DINO_MAP[e.id];
      if (s.period === active.period) periodCount++;
      if (s.social === 'pack') packCount++;
    });
    const periodPct = Math.min(0.20, (periodCount - 1) * 0.05);
    const isPack = active.social === 'pack';
    const packPct = isPack ? Math.min(0.15, Math.max(0, packCount - 1) * 0.05) : 0;
    return {
      periodPct, packPct,
      total: periodPct + packPct,            // 합연산
      periodCount, packCount,
      period: active.period, isPack
    };
  }
};
