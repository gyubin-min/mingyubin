/* ===========================================================
   게임 전역 상태 / 런(run) 관리 / 저장
   - party: 동료 공룡 개체 배열 (최대 PARTY_SLOTS)
   - bag: 아이템 보유 수량 {itemId: qty}
   - stage: 현재 진행 스테이지
   - localStorage 자동 저장으로 새로고침 후에도 이어하기 가능
   =========================================================== */
DG.State = (function () {
  const BASE = 'dinorogue_save_v1';
  let KEY = BASE;            // 계정별 세이브 키
  let guestMode = false;     // 비회원: 저장 비활성화
  let s = null;

  function fresh() {
    const d = load() || {};
    return {
      started: false,
      mode: 'normal',            // 'normal'(100스테이지) | 'endless'(무제한)
      stage: 1,
      party: [],
      active: 0,                 // 현재 선두 인덱스
      bag: { net_basic: 5, herb_small: 3 },
      cleared: 0,                // 클리어한 스테이지 수(통계)
      events: {},                // 멸종 이벤트 일정 {stage: eventId}
      flags: {},                 // 1회성 튜토리얼 표시 여부
      best: d.best || 0,         // 일반 모드 최고 스테이지
      bestEndless: d.bestEndless || 0,
      seen: d.seen || {},        // 도감: 상대한(목격) 종 {id:true} — 런 간 유지
      caught: d.caught || {},    // 도감: 포획한 종 {id:true} — 런 간 유지(시작 공룡 해금)
      points: d.points || 0,         // 뽑기 포인트(스테이지 클리어마다 +1) — 런 간 유지
      legendTickets: d.legendTickets || 0,  // 전설 뽑기권 — 런 간 유지
      runPoints: 0,                  // 회복 포인트(런 중 상대 처치마다 +5) — 회복 상점 전용, 런마다 초기화
      skins: d.skins || {}           // 종별 커스터마이즈 {id:{cos,nick}} — 런 간 유지
    };
  }

  function load() {
    if (guestMode) return null;   // 게스트는 저장본을 불러오지 않음(항상 새로)
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }

  // 현재 모드의 최고기록 키
  function bestKey() { return (s && s.mode === 'endless') ? 'bestEndless' : 'best'; }
  function save() {
    if (guestMode) return;        // 비회원: 진행 저장 안 함
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  return {
    get() { return s; },
    init() { s = load() || fresh(); if (!s.bag) s = fresh(); return s; },

    // 계정 전환(로그인/게스트). 게스트는 저장 비활성화.
    useAccount(id, guest) {
      KEY = id ? (BASE + '::' + id) : BASE;
      guestMode = !!guest;
      // 신규 계정이고 레거시(로그인 이전) 세이브가 있으면 1회 이전
      if (id && !guestMode) {
        try {
          if (!localStorage.getItem(KEY)) {
            const legacy = localStorage.getItem(BASE);
            if (legacy) localStorage.setItem(KEY, legacy);
          }
        } catch (e) {}
      }
      this.init();
      return s;
    },
    isGuest() { return guestMode; },
    hasSave() { const d = load(); return d && d.started && d.party && d.party.length; },
    continueRun() { s = load(); return s; },

    newRun(starters, mode) {
      s = fresh();
      s.mode = (mode === 'endless') ? 'endless' : 'normal';
      s.started = true;
      // 시작 공룡 1~2마리(양호한 개체값). 문자열/배열 모두 허용
      const ids = Array.isArray(starters) ? starters : [starters];
      s.party = ids.slice(0, DG.STAGE.PARTY_SLOTS).map(id => DG.Entity.create(id, 5, 0.7));
      s.active = 0;
      s.events = DG.EventSys.buildSchedule();
      save();
      return s;
    },

    // 1회성 튜토리얼 플래그
    seen(key) { return !!(s.flags && s.flags[key]); },
    markSeen(key) { if (!s.flags) s.flags = {}; s.flags[key] = true; save(); },

    // 도감 발견(상대/포획) — 런이 끝나도 유지
    discoverSeen(id) { if (!s.seen) s.seen = {}; if (!s.seen[id]) { s.seen[id] = true; save(); } },
    discoverCaught(id) { if (!s.seen) s.seen = {}; if (!s.caught) s.caught = {}; s.seen[id] = true; if (!s.caught[id]) { s.caught[id] = true; } save(); },
    isSeen(id) { return !!(s.seen && s.seen[id]); },
    isCaught(id) { return !!(s.caught && s.caught[id]); },
    isDiscovered(id) { return this.isSeen(id) || this.isCaught(id); },
    caughtIds() { return Object.keys(s.caught || {}); },
    discoveredCount() { return Object.keys(s.seen || {}).length; },

    activeDino() { return s.party[s.active]; },
    aliveParty() { return s.party.filter(e => !DG.Entity.isFainted(e)); },
    partyFull() { return s.party.length >= DG.STAGE.PARTY_SLOTS; },

    addToParty(entity) {
      if (s.party.length >= DG.STAGE.PARTY_SLOTS) return false;
      s.party.push(entity); save(); return true;
    },
    releaseAndAdd(index, entity) { s.party[index] = entity; save(); },

    setActive(i) { s.active = i; save(); },

    // 선두가 기절했을 때 살아있는 다음 개체로 교체. 없으면 false
    switchToAlive() {
      const i = s.party.findIndex(e => !DG.Entity.isFainted(e));
      if (i < 0) return false;
      s.active = i; save(); return true;
    },

    addItem(id, qty) { s.bag[id] = (s.bag[id] || 0) + (qty || 1); save(); },
    useItem(id) { if (s.bag[id] > 0) { s.bag[id]--; if (s.bag[id] <= 0) delete s.bag[id]; save(); return true; } return false; },
    itemCount(id) { return s.bag[id] || 0; },
    nets() { return ['net_master', 'net_super', 'net_good', 'net_basic'].filter(id => s.bag[id] > 0); },

    advanceStage() {
      s.cleared++;
      s.points = (s.points || 0) + 1;   // 뽑기 포인트: 스테이지 클리어마다 +1
      const k = bestKey();
      if (s.stage > (s[k] || 0)) s[k] = s.stage;
      s.stage++;
      save();
    },

    // 종별 커스터마이즈(스킨) — 시작 공룡/전투에 자동 반영
    skin(id) {
      if (!s.skins) s.skins = {};
      if (!s.skins[id]) s.skins[id] = { cos: { head: 'none', top: 'none', bottom: 'none', shoes: 'none' }, nick: '' };
      return s.skins[id];
    },
    cosOf(id) { return (s && s.skins && s.skins[id]) ? s.skins[id].cos : null; },
    nickOf(id) { return (s && s.skins && s.skins[id]) ? (s.skins[id].nick || '') : ''; },

    // 뽑기 재화(런 간 유지) — 뽑기 전용
    points() { return s.points || 0; },
    legendTickets() { return s.legendTickets || 0; },
    addPoints(n) { s.points = (s.points || 0) + n; save(); },
    spendPoints(n) { if ((s.points || 0) >= n) { s.points -= n; save(); return true; } return false; },
    // 회복 포인트(런 전용) — 회복 상점에서만 사용, 뽑기 불가
    runPoints() { return s.runPoints || 0; },
    addRunPoints(n) { s.runPoints = (s.runPoints || 0) + n; save(); },
    spendRunPoints(n) { if ((s.runPoints || 0) >= n) { s.runPoints -= n; save(); return true; } return false; },
    addLegendTicket(n) { s.legendTickets = (s.legendTickets || 0) + (n || 1); save(); },
    spendLegendTicket() { if ((s.legendTickets || 0) >= 1) { s.legendTickets--; save(); return true; } return false; },

    healAll() { s.party.forEach(e => { e.hp = e.maxHp; e.stages = { atk: 0, def: 0, spd: 0 }; }); save(); },
    // 파티 전원을 최대 체력의 일정 비율만큼 회복(스테이지 클리어 보상)
    healParty(frac) { s.party.forEach(e => { e.hp = Math.min(e.maxHp, e.hp + Math.round(e.maxHp * frac)); }); save(); },
    // 선두 공룡 회복(회복 상점). frac>=1 이면 완전 회복
    healActive(frac) { const a = s.party[s.active]; if (a) { a.hp = frac >= 1 ? a.maxHp : Math.min(a.maxHp, a.hp + Math.round(a.maxHp * frac)); save(); } },

    endRun() {
      const k = bestKey();
      if (s.stage - 1 > (s[k] || 0)) s[k] = s.stage - 1;
      const data = load() || {};
      data.best = s.best || 0;
      data.bestEndless = s.bestEndless || 0;
      data.seen = s.seen || {};
      data.caught = s.caught || {};
      data.points = s.points || 0;
      data.legendTickets = s.legendTickets || 0;
      data.skins = s.skins || {};
      data.started = false;
      if (!guestMode) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
      s.started = false;
    },

    save
  };
})();
