/* ===========================================================
   멸종 리스크 이벤트 (시스템 ③)
   - 스테이지 진행 중 "예고" 후 발생하는 환경 이벤트.
   - 적응 못 하는 공룡(생태 특성 1가지 기준)만 페널티.
   - 한 번에 하나의 이벤트만 적용 → 누적 없음, 피로 없음.
   - 예고 시점에 파티를 바꿔 회피 가능 → 일방적 불이익이 아닌 전략 요소.

   penalty 종류:
     seal   : 특수 스킬 봉인(기본 공격만 가능)
     atkspd : 공격·속도 감소
     atkdef : 공격·방어 감소
     defspd : 방어·속도 감소
     atk    : 공격 감소
   adapt(species) === false 인 종만 페널티 대상.
   =========================================================== */
DG.EVENTS = {
  volcano: { name: '화산 활동', ico: '🌋', veil: 'ev-volcano',
    desc: '화산재가 하늘을 뒤덮는다. 하늘을 나는 공룡은 특수 스킬이 봉인된다.',
    note: '하늘 서식 공룡이 부적응',
    affects: sp => sp.habitat === 'sky', penalty: 'seal' },

  ice_age: { name: '한랭화', ico: '❄️', veil: 'ev-ice',
    desc: '기온이 급강하한다. 변온 공룡은 몸이 둔해진다(공격·속도 감소).',
    note: '변온 공룡이 부적응', affects: sp => sp.thermo === 'ecto', penalty: 'atkspd' },

  meteor: { name: '운석 충돌', ico: '☄️', veil: 'ev-meteor',
    desc: '충돌의 여파로 먹이가 급감한다. 대형 공룡은 약해진다(공격·방어 감소).',
    note: '대형/초대형 공룡이 부적응', affects: sp => DG.sizeClass(sp) >= 4, penalty: 'atkdef' },

  flood: { name: '대홍수', ico: '🌊', veil: 'ev-flood',
    desc: '물이 차오른다. 육지 공룡은 발이 묶인다(방어·속도 감소).',
    note: '육지 서식 공룡이 부적응', affects: sp => sp.habitat === 'land', penalty: 'defspd' },

  drought: { name: '가뭄', ico: '☀️', veil: 'ev-drought',
    desc: '식물이 말라붙는다. 초식 공룡은 기력이 떨어진다(공격 감소).',
    note: '초식 공룡이 부적응', affects: sp => sp.category === 'herbivore', penalty: 'atk' }
};

DG.EventSys = (function () {
  const IDS = Object.keys(DG.EVENTS);
  const DOWN = 0.7;     // 일반 감소 배율
  const DOWN_HARD = 0.65;

  // [비활성화] 멸종 리스크 이벤트 기능 제거됨 — 일정 생성하지 않음
  function buildSchedule() { return {}; }

  function sp(entity) { return DG.DINO_MAP[entity.id]; }

  return {
    buildSchedule,
    // [비활성화] 어떤 스테이지에서도 멸종 이벤트가 발생하지 않음
    eventAt(stage) { return null; },
    nextTelegraph(stage) {                   // 다음 스테이지 예고
      return this.eventAt(stage + 1);
    },
    def(id) { return id ? DG.EVENTS[id] : null; },

    // 개체가 이 이벤트에 부적응인가
    isMaladapted(entity, id) {
      if (!id) return false;
      return DG.EVENTS[id].affects(sp(entity));
    },
    // 특수 스킬 봉인 여부
    isSealed(entity, id) {
      return !!id && DG.EVENTS[id].penalty === 'seal' && this.isMaladapted(entity, id);
    },
    // 능력치 배율 {atk,def,spd}
    statMul(entity, id) {
      const m = { atk: 1, def: 1, spd: 1 };
      if (!id || !this.isMaladapted(entity, id)) return m;
      switch (DG.EVENTS[id].penalty) {
        case 'atkspd': m.atk = DOWN; m.spd = DOWN; break;
        case 'atkdef': m.atk = DOWN; m.def = DOWN; break;
        case 'defspd': m.def = DOWN; m.spd = DOWN; break;
        case 'atk':    m.atk = DOWN_HARD; break;
        // seal 은 스킬 봉인이라 수치 변화 없음
      }
      return m;
    }
  };
})();
