/* ===========================================================
   전투 규칙 엔진 (순수 로직 — 연출/DOM과 분리)
   레이어가 겹치지 않도록 각 보정을 분리해서 곱한다:
     · 카테고리 상성(typeMul)            — 기존
     · 유대 보너스(ctx.atkBond/defBond)  — 시스템② 파티 시너지(전투 전 결정값)
     · 이벤트 페널티(ctx.atk/defStatMul) — 시스템③ 환경(능력치 배율)
     · 크기 판정(sizeDiff)               — 시스템④ 매 턴 즉석(명중/회피/치명/감쇄)
   ctx 는 모두 선택값. 없으면 보정 1배(야생끼리 등 안전).
   =========================================================== */
DG.Battle = {
  computeDamage(atkE, defE, skill, ctx) {
    ctx = ctx || {};
    const aMul = ctx.atkStatMul || { atk: 1, def: 1, spd: 1 };
    const dMul = ctx.defStatMul || { atk: 1, def: 1, spd: 1 };
    // 명중(스킬 기본 명중만) — 크기 체급 보정 제거
    if (skill.acc != null && !DG.rng.chance(skill.acc)) return { miss: true, dmg: 0 };

    const A = DG.Entity.effective(atkE), D = DG.Entity.effective(defE);
    const atk = A.atk * aMul.atk;
    const def = D.def * dMul.def;
    const spA = DG.DINO_MAP[atkE.id], spD = DG.DINO_MAP[defE.id];
    const typeMul = DG.typeMultiplier(spA.category, spD.category);
    const critMul = DG.rng.chance(skill.crit || 0.06) ? 1.8 : 1;

    let base = (skill.power * atk) / (def + 12);
    base = base * 0.65 + skill.power * 0.25;
    let dmg = base * typeMul * critMul * DG.rng.range(0.88, 1.0);

    // 유대 보너스(합연산 결과를 곱으로 1회 반영)
    dmg *= (1 + (ctx.atkBond || 0));
    dmg *= (1 - (ctx.defBond || 0));

    dmg = Math.max(1, Math.round(dmg));
    return { dmg, miss: false, dodged: false, crit: critMul > 1, mult: typeMul, resisted: false };
  },

  // 비공격 스킬 효과 적용. 반환 메시지 배열
  applyEffect(userE, targetE, skill) {
    const msgs = [];
    const nm = DG.Entity.fullName(userE), tn = DG.Entity.fullName(targetE);
    if (skill.heal) {
      const amt = Math.round(userE.maxHp * skill.heal);
      DG.Entity.heal(userE, amt);
      msgs.push({ text: `${nm} 이(가) 체력을 ${amt} 회복했다!`, heal: { side: 'user', amt } });
    }
    const bumpSelf = (stat, key) => { if (skill[key]) { userE.stages[stat] = Math.min(3, userE.stages[stat] + (skill[key] > 0.35 ? 2 : 1)); msgs.push({ text: `${nm} 의 ${DG.STAT_LABEL[stat]}이(가) 올랐다!` }); } };
    const bumpFoe = (stat, key) => { if (skill[key]) { targetE.stages[stat] = Math.max(-3, targetE.stages[stat] - (skill[key] > 0.3 ? 2 : 1)); msgs.push({ text: `${tn} 의 ${DG.STAT_LABEL[stat]}이(가) 떨어졌다!` }); } };
    bumpSelf('atk', 'self_atk'); bumpSelf('def', 'self_def'); bumpSelf('spd', 'self_spd');
    bumpFoe('atk', 'atk_down'); bumpFoe('def', 'def_down'); bumpFoe('spd', 'spd_down');
    if (skill.guard) { userE.guarding = skill.guard; msgs.push({ text: `${nm} 이(가) 방어 태세를 취했다!` }); }
    return msgs;
  },

  // 선공 판정: (속도 × 이벤트배율) 기준, 작은 크기일수록 약간의 선제 보정
  firstMover(a, b, ctx) {
    ctx = ctx || {};
    // 속도만으로 선공 판정 — 크기 체급 보정 제거
    const sa = DG.Entity.effective(a).spd * (ctx.aMul ? ctx.aMul.spd : 1);
    const sb = DG.Entity.effective(b).spd * (ctx.bMul ? ctx.bMul.spd : 1);
    if (Math.abs(sa - sb) < 0.5) return DG.rng.chance(0.5) ? 'a' : 'b';
    return sa > sb ? 'a' : 'b';
  },

  // 발굴(포획) 정확도 → 개체값/성공 판정은 UI(DG.Dig)에서 처리.
  // 먹이사슬 위치별 발굴 난이도 기준만 여기서 제공.
  digTuning(tier) {
    return ({
      herb: { width: 0.42, speed: 0.55, threshold: 0.22 },
      carn: { width: 0.27, speed: 0.85, threshold: 0.38 },
      apex: { width: 0.17, speed: 1.15, threshold: 0.46 }
    })[tier] || { width: 0.3, speed: 0.8, threshold: 0.4 };
  }
};

DG.STAT_LABEL = { atk: '공격', def: '방어', spd: '속도', hp: '체력' };
