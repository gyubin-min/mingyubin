/* ===========================================================
   스테이지 / 진행 구조  (총 100 스테이지)
   - 시대 진행: 트라이아스기(1~33) → 쥐라기(34~66) → 백악기(67~100)
     (진화 순서 = 약→강. 최상위 포식자가 자연히 후반에 등장)
   - 야생 공룡 레벨/강함이 점진적으로 상승, 10마다 보스
   - 등장 풀은 해당 시대 종에 가중치를 더 줘서 "시대 분위기"를 만든다
   =========================================================== */
DG.STAGE = {
  MAX: 100,
  PARTY_SLOTS: 6,

  wildLevel(stage) { return Math.max(1, Math.round(1 + (stage - 1) * 0.9)); },
  isBoss(stage) { return stage % 10 === 0; },
  // 초반 보스는 약하게, 후반으로 갈수록 강해짐
  bossMult(stage) { return 1.12 + Math.floor(stage / 10) * 0.05; },

  // 스테이지의 시대
  era(stage) { return stage <= 33 ? 'triassic' : stage <= 66 ? 'jurassic' : 'cretaceous'; },

  // 시대별 등장 윈도(겹침 허용 → 전환이 매끄럽게)
  _win: { triassic: [1, 40], jurassic: [12, 78], cretaceous: [40, 100] },

  pool(stage) {
    const sEff = Math.min(stage, this.MAX);   // 무제한 모드(100 초과)는 백악기 풀 유지
    const era = this.era(sEff);
    const boss = this.isBoss(stage);
    const cands = DG.DINOS.filter(d => {
      if (d.minStage > stage) return false;
      const w = this._win[d.period] || [1, 100];
      return sEff >= w[0] && sEff <= w[1];
    });
    const list = cands.map(d => {
      let w = boss ? (d.rarity * d.rarity) : Math.max(1, (6 - d.rarity) * (6 - d.rarity));
      if (d.period === era) w *= 2.5;          // 현재 시대 종 우대
      return { d, w };
    });
    // 안전장치: 후보가 비면 전체에서 minStage 만족하는 것
    return list.length ? list : DG.DINOS.filter(d => d.minStage <= stage).map(d => ({ d, w: 1 }));
  },

  rollWild(stage) {
    const picked = DG.rng.weighted(this.pool(stage)).d;
    let level = this.wildLevel(stage);
    // 보스 레벨 보정: 초반엔 +1, 후반으로 갈수록 최대 +3
    if (this.isBoss(stage)) level += Math.min(3, 1 + Math.floor(stage / 30));
    return { species: picked, level, boss: this.isBoss(stage) };
  }
};
