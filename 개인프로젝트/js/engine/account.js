/* ===========================================================
   계정 / 세션 (로컬 전용 — 백엔드 없음)
   - 아이디로 로그인(없으면 자동 가입). 계정별로 세이브가 분리됨.
   - 비회원(게스트) 로그인 가능하나, 게스트는 진행이 저장되지 않음.
   ※ 순수 클라이언트 게임이라 비밀번호는 localStorage에 평문 보관(보안용 아님).
   =========================================================== */
DG.Account = (function () {
  const SESS = 'dinorogue_session';   // 마지막 로그인 {id}
  const ACCTS = 'dinorogue_accounts'; // {id:{pw}}

  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  let cur = null; // {id} | {guest:true} | null

  return {
    accounts() { return readJSON(ACCTS) || {}; },
    exists(id) { return !!this.accounts()[id]; },

    // 로그인(계정 없으면 가입). 반환 {ok,msg,isNew}
    login(id, pw) {
      id = (id || '').trim();
      pw = pw || '';
      if (!id) return { ok: false, msg: '아이디를 입력하세요' };
      if (id.length > 16) return { ok: false, msg: '아이디는 16자 이하' };
      const accs = this.accounts();
      let isNew = false;
      if (accs[id]) {
        if ((accs[id].pw || '') !== pw) return { ok: false, msg: '비밀번호가 일치하지 않습니다' };
      } else {
        accs[id] = { pw: pw }; writeJSON(ACCTS, accs); isNew = true;
      }
      cur = { id: id };
      writeJSON(SESS, { id: id });
      DG.State.useAccount(id, false);
      return { ok: true, isNew: isNew, msg: (isNew ? '가입 완료! 환영합니다, ' : '다시 오셨군요, ') + id };
    },

    // 비회원 로그인 — 저장 비활성화
    guest() {
      cur = { guest: true };
      try { localStorage.removeItem(SESS); } catch (e) {}
      DG.State.useAccount(null, true);
      return { ok: true };
    },

    // 부팅 시 이전 로그인 복원(게스트는 복원하지 않음 — 저장이 없으므로)
    restore() {
      const s = readJSON(SESS);
      if (s && s.id && this.exists(s.id)) { cur = { id: s.id }; DG.State.useAccount(s.id, false); return cur; }
      return null;
    },

    logout() { cur = null; try { localStorage.removeItem(SESS); } catch (e) {} },
    current() { return cur; },
    isGuest() { return !!(cur && cur.guest); },
    name() { return cur ? (cur.guest ? '비회원' : cur.id) : null; }
  };
})();
