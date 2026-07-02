/* ===========================================================
   공룡 개체(Entity)
   - 종(species) + 레벨 → 실제 능력치 산출
   - 경험치/레벨업/성장, 영구 강화(boost) 보너스 반영
   =========================================================== */
DG.Entity = {
  // 새 개체 생성. iv(개체값) 0~1, 미지정 시 0.5(중립)
  create(speciesId, level, iv) {
    const sp = DG.DINO_MAP[speciesId];
    const e = {
      uid: 'e' + (DG._uid = (DG._uid || 0) + 1),
      id: sp.id,
      nick: sp.name,
      level: level || 1,
      xp: 0,
      iv: (iv == null ? 0.5 : Math.max(0, Math.min(1, iv))), // 발굴 정확도 기반 개체값
      cos: { head: 'none', top: 'none', bottom: 'none', shoes: 'none' }, // 커스터마이즈(시각 전용)
      bonus: { hp: 0, atk: 0, def: 0, spd: 0 }, // 영구 강화 누적
      stages: { atk: 0, def: 0, spd: 0 },       // 전투 중 임시 버프 단계
      hp: 0
    };
    const st = this.stats(e);
    e.maxHp = st.hp; e.hp = st.hp;
    return e;
  },

  species(e) { return DG.DINO_MAP[e.id]; },

  // 레벨/개체값/보너스 반영 최종 능력치(전투 임시버프 제외)
  // 개체값은 -12% ~ +12% 범위로 작용(0.5 중립). 부담 없는 보너스 수준.
  stats(e) {
    const sp = DG.DINO_MAP[e.id];
    const lv = e.level - 1;
    const ivf = 1 + ((e.iv == null ? 0.5 : e.iv) - 0.5) * 0.24;
    return {
      hp:  Math.round((sp.base.hp  + sp.grow.hp  * lv) * ivf) + e.bonus.hp,
      atk: Math.round((sp.base.atk + sp.grow.atk * lv) * ivf) + e.bonus.atk,
      def: Math.round((sp.base.def + sp.grow.def * lv) * ivf) + e.bonus.def,
      spd: Math.round((sp.base.spd + sp.grow.spd * lv) * ivf) + e.bonus.spd
    };
  },

  // 개체값 등급 라벨
  ivGrade(iv) {
    iv = (iv == null ? 0.5 : iv);
    return iv >= 0.88 ? '완벽한 복원' : iv >= 0.66 ? '정밀한 복원' : iv >= 0.42 ? '양호한 복원' : '거친 복원';
  },

  // 전투 임시 버프 단계까지 반영한 실효 능력치
  effective(e) {
    const s = this.stats(e);
    const mul = stage => Math.max(0.4, 1 + stage * 0.25);
    return {
      hp: s.hp,
      atk: Math.round(s.atk * mul(e.stages.atk)),
      def: Math.round(s.def * mul(e.stages.def)),
      spd: Math.round(s.spd * mul(e.stages.spd))
    };
  },

  skills(e) { return DG.DINO_MAP[e.id].skills.map(id => Object.assign({ id }, DG.SKILLS[id])); },

  xpToNext(e) { return Math.round(12 + e.level * e.level * 3.2); },

  // 경험치 획득 → 레벨업 결과 반환 {levels:[{level, gained:{...}}]}
  gainXp(e, amount) {
    const result = { gained: amount, levels: [] };
    e.xp += amount;
    while (e.level < 100 && e.xp >= this.xpToNext(e)) {
      e.xp -= this.xpToNext(e);
      const before = this.stats(e);
      e.level++;
      const after = this.stats(e);
      const diff = { hp: after.hp - before.hp, atk: after.atk - before.atk, def: after.def - before.def, spd: after.spd - before.spd };
      e.maxHp = after.hp;
      e.hp = Math.min(e.maxHp, e.hp + diff.hp); // 레벨업 시 늘어난 만큼 회복
      result.levels.push({ level: e.level, diff });
    }
    return result;
  },

  // 적이 줄 경험치
  xpReward(enemy) {
    const sp = DG.DINO_MAP[enemy.id];
    return Math.round((6 + sp.rarity * 4) * enemy.level * 0.6);
  },

  applyBoost(e, stat, amount) {
    e.bonus[stat] += amount;
    if (stat === 'hp') { e.maxHp = this.stats(e).hp; e.hp += amount; }
  },

  heal(e, amount) { e.hp = Math.min(e.maxHp, e.hp + amount); },
  isFainted(e) { return e.hp <= 0; },
  // 종 스킨의 별명 > 개체 별명 > 종 이름
  fullName(e) {
    const sk = (DG.State && DG.State.nickOf) ? DG.State.nickOf(e.id) : '';
    if (sk && sk.trim()) return sk;
    if (e.nick && e.nick.trim()) return e.nick;
    return DG.DINO_MAP[e.id].name;
  },
  speciesName(e) { return DG.DINO_MAP[e.id].name; }
};
