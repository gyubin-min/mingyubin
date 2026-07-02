/* ===========================================================
   화면(Screen) 로직 — 타이틀 / 시작공룡선택 / 전투 / 보상 / 게임오버
   통합된 차별화 시스템:
     ① 발굴 포획(DG.Dig)  ② 편성 시너지(DG.Synergy)
     ③ 멸종 이벤트(DG.EventSys) ④ 크기 판정(DG.Battle, 매 턴)
   각 시스템은 서로 다른 시점/위치에서만 작동해 간섭하지 않는다.
   화면은 항상 단순하게, 깊은 정보는 탭/도움말로.
   =========================================================== */
DG.Screens = (function () {
  const U = DG.UI;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const STARTERS = ['coelophysis', 'herrerasaurus', 'plateosaurus', 'dilophosaurus', 'eudimorphodon', 'nothosaurus'];

  /* =======================  스플래시(인트로)  ======================= */
  function splash() {
    const root = U.el('div', 'splash');
    root.innerHTML =
      '<canvas id="splashCanvas"></canvas>' +
      '<div class="splash-overlay">' +
        '<div class="logo">다이노<span class="b">로그</span></div>' +
        '<div class="logo-sub">D I N O R O G U E</div>' +
        '<div class="splash-start blink">터치하여 시작</div>' +
      '</div>';
    U.setScreen(root);
    const anim = startSplashAnim(root.querySelector('#splashCanvas'));

    let advanced = false;
    const go = () => {
      if (advanced) return; advanced = true;
      clearTimeout(timer); document.removeEventListener('keydown', go); anim.stop();
      DG.Audio.resume(); DG.Audio.sfx('troar');   // 티라노사우루스 울음과 함께 시작
      setTimeout(enter, 720);
    };
    root.addEventListener('click', go);
    document.addEventListener('keydown', go);
    const timer = setTimeout(go, 9000);
  }

  // 스플래시 이후: 로그인 상태면 타이틀, 아니면 로그인 화면
  function enter() {
    if (DG.Account.current()) title();
    else loginScreen();
  }

  /* =======================  로그인  ======================= */
  function loginScreen() {
    DG.Audio.bgm('home');
    const root = U.el('div', 'login');
    root.appendChild(U.el('div', 'logo login-logo', '다이노<span class="b">로그</span>'));

    const panel = U.el('div', 'login-panel panel');
    panel.appendChild(U.el('h2', '', '로그인'));

    const idIn = U.el('input', 'login-input'); idIn.type = 'text'; idIn.maxLength = 16; idIn.placeholder = '아이디';
    const pwIn = U.el('input', 'login-input'); pwIn.type = 'password'; pwIn.maxLength = 16; pwIn.placeholder = '비밀번호 (선택)';
    panel.appendChild(idIn); panel.appendChild(pwIn);

    const doLogin = () => {
      const r = DG.Account.login(idIn.value, pwIn.value);
      if (!r.ok) { U.toast(r.msg); return; }
      U.toast(r.msg); title();
    };
    pwIn.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
    idIn.addEventListener('keydown', e => { if (e.key === 'Enter') pwIn.focus(); });

    panel.appendChild(U.btn('로그인 / 가입', 'gold', doLogin));
    panel.appendChild(U.el('div', 'dim center login-note', '계정이 없으면 자동으로 가입됩니다.'));

    panel.appendChild(U.el('div', 'login-div', '— 또는 —'));
    panel.appendChild(U.btn('비회원으로 플레이', '', () => {
      DG.Account.guest();
      U.toast('⚠ 비회원: 진행이 저장되지 않습니다');
      title();
    }));
    panel.appendChild(U.el('div', 'login-warn', '⚠ 비회원은 진행 상황이 저장되지 않습니다. (새로고침 시 초기화)'));

    root.appendChild(panel);
    U.setScreen(root);
  }

  // 배경(정적) — 오프스크린에 한 번만 그림
  function drawSplashBg(x) {
    const W = 480, H = 300;
    DG.rng.seed(20260630);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#241634'); g.addColorStop(0.4, '#6e3247');
    g.addColorStop(0.66, '#d8693a'); g.addColorStop(1, '#f0a85a');
    x.fillStyle = g; x.fillRect(0, 0, W, H * 0.72);
    x.fillStyle = 'rgba(255,211,107,.28)'; x.beginPath(); x.arc(W * 0.52, H * 0.46, 70, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffd36b'; x.beginPath(); x.arc(W * 0.52, H * 0.46, 46, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(255,255,255,.5)';
    for (let i = 0; i < 30; i++) x.fillRect(DG.rng.float() * W, DG.rng.float() * H * 0.4, 2, 2);
    x.fillStyle = '#3a2233';
    for (let i = 0; i < 5; i++) { const cx = i * 120 - 20; x.beginPath(); x.ellipse(cx, H * 0.7, 110, 64, 0, Math.PI, 0); x.fill(); }
    x.fillStyle = '#2a1722'; x.beginPath(); x.moveTo(404, H * 0.7); x.lineTo(440, 150); x.lineTo(476, H * 0.7); x.closePath(); x.fill();
    x.fillStyle = '#ff7a3a'; x.beginPath(); x.moveTo(432, 150); x.lineTo(440, 138); x.lineTo(448, 150); x.lineTo(444, 176); x.lineTo(436, 176); x.closePath(); x.fill();
    const gg = x.createLinearGradient(0, H * 0.68, 0, H);
    gg.addColorStop(0, '#33481f'); gg.addColorStop(1, '#16240f');
    x.fillStyle = gg; x.fillRect(0, H * 0.68, W, H * 0.32);
    x.fillStyle = '#274016';
    for (let i = 0; i < 80; i++) x.fillRect(DG.rng.float() * W, H * 0.7 + DG.rng.float() * H * 0.3, 3, 4);
  }

  // 출연 공룡 + 각자 다른 모션 파라미터 (amp=흔들폭, sp=속도, ph=위상)
  const SPLASH_CAST = [
    { id: 'pteranodon', cx: 402, baseY: 96, h: 84, flip: true, shadow: false, amp: 9, sp: 2.6, ph: 0.0, fly: true },
    { id: 'parasaurolophus', cx: 312, baseY: 214, h: 118, flip: true, amp: 3, sp: 1.8, ph: 1.1 },
    { id: 'brachiosaurus', cx: 118, baseY: 220, h: 220, flip: false, amp: 2.4, sp: 1.1, ph: 0.4 },
    { id: 'stegosaurus', cx: 188, baseY: 252, h: 120, flip: false, amp: 2.6, sp: 1.6, ph: 2.0 },
    { id: 'plesiosaurus', cx: 66, baseY: 256, h: 104, flip: false, shadow: false, amp: 4, sp: 1.4, ph: 0.7, pond: true, swim: true },
    { id: 'triceratops', cx: 404, baseY: 272, h: 132, flip: true, amp: 2.6, sp: 1.7, ph: 3.0 },
    { id: 'tyrannosaurus', cx: 286, baseY: 278, h: 180, flip: false, amp: 3.2, sp: 1.5, ph: 0.2 },
    { id: 'velociraptor', cx: 206, baseY: 290, h: 86, flip: false, amp: 4, sp: 2.8, ph: 1.6 }
  ];

  // 공룡들이 살아 움직이는 인트로 애니메이션
  function startSplashAnim(cv) {
    const W = 480, H = 300;
    cv.width = W; cv.height = H;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
    drawSplashBg(bg.getContext('2d'));

    function pond() {
      x.save(); x.fillStyle = 'rgba(40,110,150,.85)'; x.beginPath(); x.ellipse(70, 264, 72, 16, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(150,220,255,.25)'; x.beginPath(); x.ellipse(70, 261, 60, 9, 0, 0, Math.PI * 2); x.fill(); x.restore();
    }
    function placeAnim(d, dx, dy) {
      const sp = DG.DINO_MAP[d.id]; if (!sp) return;
      const img = DG.Sprite.render(sp, 6);
      const sc = d.h / img.height, w = img.width * sc, hh = img.height * sc;
      if (d.shadow !== false) { x.save(); x.globalAlpha = 0.26; x.fillStyle = '#000'; x.beginPath(); x.ellipse(d.cx, d.baseY + 2, w * 0.3, 7, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
      x.save(); x.translate(d.cx + dx, d.baseY + dy); if (d.flip) x.scale(-1, 1); x.drawImage(img, -w / 2, -hh, w, hh); x.restore();
    }

    let raf = null; const start = performance.now();
    function frame(now) {
      const t = (now - start) / 1000;
      x.clearRect(0, 0, W, H);
      x.drawImage(bg, 0, 0);
      for (const d of SPLASH_CAST) {
        const bob = Math.sin(t * d.sp + d.ph) * d.amp;
        const dx = d.fly ? Math.cos(t * d.sp * 0.55 + d.ph) * 10 : 0;  // 비행은 좌우로 활강
        const dy = d.swim ? bob * 0.6 : bob;
        placeAnim(d, dx, dy);
        if (d.pond) pond();
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return { stop() { if (raf) cancelAnimationFrame(raf); } };
  }

  /* =======================  타이틀  ======================= */
  function title() {
    DG.Audio.bgm('home');
    const root = U.el('div', 'title2');
    const bg = U.el('canvas', 'title-bg'); root.appendChild(bg);
    root.appendChild(U.el('div', 'title2-veil'));

    const inner = U.el('div', 'title2-inner');
    // 왼쪽: 로고 + 거대한 시작 버튼
    const left = U.el('div', 'title2-left');
    left.appendChild(U.el('div', 'logo', '다이노<span class="b">로그</span>'));
    left.appendChild(U.el('div', 'logo-sub', 'D I N O R O G U E'));
    left.appendChild(U.btn('▶ 새 게임 시작', 'gold btn-huge', () => modeSelect()));
    if (DG.State.hasSave()) {
      const sv = DG.State.continueRun();
      const mlabel = sv.mode === 'endless' ? '무제한' : '일반';
      left.appendChild(U.btn(`이어하기 (${mlabel} · 스테이지 ${sv.stage})`, 'btn-big', () => startEncounter(true)));
    }
    inner.appendChild(left);

    // 오른쪽: 보조 메뉴
    const right = U.el('div', 'title2-right');
    right.appendChild(U.btn('🦴 공룡 꾸미기', '', () => customizeList()));
    right.appendChild(U.btn('🥚 공룡알 뽑기', '', () => DG.GachaUI.open()));
    right.appendChild(U.btn('📖 도감 보기', '', () => dexScreen()));
    right.appendChild(U.btn('❔ 도움말', '', () => helpOverlay()));
    right.appendChild(U.btn(DG.Account.isGuest() ? '🔑 로그인하기' : '🚪 로그아웃', '', () => { DG.Account.logout(); loginScreen(); }));
    const muteBtn = U.btn(DG.Audio.isMuted() ? '🔇 소리 켜기' : '🔊 소리 끄기', '', () => {
      const m = DG.Audio.toggleMute(); muteBtn.textContent = m ? '🔇 소리 켜기' : '🔊 소리 끄기'; if (!m) DG.Audio.bgm('home');
    });
    right.appendChild(muteBtn);
    inner.appendChild(right);
    root.appendChild(inner);

    const st = DG.State.get();
    const acc = DG.Account.name() || '게스트';
    const warn = DG.Account.isGuest() ? ' · <span style="color:var(--danger)">⚠ 저장 안 됨</span>' : '';
    root.appendChild(U.el('div', 'foot', `${acc}${warn} · 최고 일반 ${st.best || 0} · 무제한 ${st.bestEndless || 0} · 뽑기 ${st.points || 0}P`));
    U.setScreen(root);

    // 공룡 시대 배경 + 공룡들이 양옆으로 걸어/날아다니며 나타났다 사라짐
    startTitleAnim(bg);
  }

  // 홈 배경 애니메이션: 공룡들이 화면 양 끝에서 등장→가로지르기→퇴장(반복)
  const TITLE_LAND = ['tyrannosaurus', 'triceratops', 'stegosaurus', 'brachiosaurus', 'velociraptor',
    'parasaurolophus', 'ankylosaurus', 'gallimimus', 'pachycephalosaurus', 'diplodocus', 'therizinosaurus', 'carnotaurus'];
  const TITLE_SKY = ['pteranodon', 'quetzalcoatlus', 'pterodactylus', 'tapejara'];

  function startTitleAnim(cv) {
    const W = 480, H = 300;
    cv.width = W; cv.height = H;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const bg = document.createElement('canvas'); bg.width = W; bg.height = H; drawSplashBg(bg.getContext('2d'));

    function spawn(r, t, atEdge) {
      const fly = DG.rng.chance(0.3);
      r.id = fly ? DG.rng.pick(TITLE_SKY) : DG.rng.pick(TITLE_LAND);
      r.fly = fly;
      r.dir = DG.rng.chance(0.5) ? 1 : -1;               // 좌→우 / 우→좌
      r.speed = fly ? DG.rng.range(36, 58) : DG.rng.range(15, 30);
      r.h = (fly ? DG.rng.range(52, 74) : DG.rng.range(96, 150)) * (fly ? 1 : (DG.DINO_MAP[r.id].size || 1));
      r.y = fly ? DG.rng.range(52, 120) : DG.rng.range(212, 276);
      r.phase = DG.rng.range(0, 6);
      r.x = atEdge ? (r.dir > 0 ? -80 : W + 80) : DG.rng.range(30, W - 30);
      r.wait = atEdge ? t + DG.rng.range(0.4, 3.5) : 0;   // 잠깐 사라졌다 등장
    }
    const roamers = [];
    for (let i = 0; i < 5; i++) { const r = {}; spawn(r, 0, false); roamers.push(r); }

    function drawRoamer(r, bob) {
      const sp = DG.DINO_MAP[r.id]; const img = DG.Sprite.render(sp, 6);
      const sc = r.h / img.height, w = img.width * sc, hh = img.height * sc;
      if (!r.fly) { x.save(); x.globalAlpha = 0.22; x.fillStyle = '#000'; x.beginPath(); x.ellipse(r.x, r.y + 2, w * 0.3, 6, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
      x.save(); x.translate(r.x, r.y + bob); if (r.dir < 0) x.scale(-1, 1); x.drawImage(img, -w / 2, -hh, w, hh); x.restore();
    }
    function render(t) {
      x.clearRect(0, 0, W, H); x.drawImage(bg, 0, 0);
      for (const r of roamers) {
        if (r.wait > t) continue;                          // 대기(사라진 상태)
        const bob = r.fly ? Math.sin(t * 4 + r.phase) * 6 : Math.sin(t * 6 + r.phase) * 2;
        drawRoamer(r, bob);
      }
    }

    render(0);   // rAF가 늦어도 배경+공룡이 즉시 보이도록 초기 1회 동기 렌더

    let raf = null, start = performance.now(), last = start;
    function frame(now) {
      if (!cv.isConnected) { raf = null; return; }        // 화면이 바뀌면 자동 종료
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; const t = (now - start) / 1000;
      for (const r of roamers) {
        if (r.wait > t) continue;
        r.x += r.dir * r.speed * dt;                       // 이동(걷기/비행)
        if ((r.dir > 0 && r.x > W + 90) || (r.dir < 0 && r.x < -90)) spawn(r, t, true);
      }
      render(t);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  /* =======================  모드 선택  ======================= */
  function modeSelect() {
    const root = U.el('div', 'picker');
    const head = U.el('div', 'picker-head');
    head.appendChild(U.el('div', '', '<span class="title-deco">모드를 선택하세요</span>'));
    head.appendChild(U.btn('← 뒤로', 'sm', title));
    root.appendChild(head);

    const grid = U.el('div', 'mode-grid');
    const st = DG.State.get();
    const card = (mode, ico, name, desc, best, cls) => {
      const c = U.el('div', 'mode-card ' + (cls || ''));
      c.innerHTML =
        `<div class="mode-ico">${ico}</div><div class="mode-name">${name}</div>` +
        `<div class="mode-desc">${desc}</div><div class="mode-best">최고: 스테이지 ${best}</div>`;
      c.addEventListener('click', () => starterSelect(mode));
      return c;
    };
    grid.appendChild(card('normal', '🏁', '일반 모드',
      '100 스테이지를 모두 클리어하면 승리! 정해진 끝이 있는 정통 모드.', st.best || 0, ''));
    grid.appendChild(card('endless', '♾️', '무제한 모드',
      '스테이지가 끝없이 이어진다. 점점 강해지는 공룡 속에서 얼마나 멀리 갈 수 있을까?', st.bestEndless || 0, 'gold'));
    root.appendChild(grid);
    U.setScreen(root);
  }

  /* =======================  도움말  ======================= */
  function helpOverlay() {
    const m = U.el('div', 'modal');
    m.appendChild(U.el('h2', '', '플레이 가이드'));
    const b = U.el('div', 'tip-body scroll'); b.style.maxHeight = '64vh';
    b.innerHTML = `
      <p><b>🦴 발굴 포획</b><br>야생 공룡은 <b>발굴 미니게임</b>으로 포획합니다. 난이도는 <b>먹이사슬 위치</b>로만 정해져요 — 초식은 수월하고, 최상위 포식자는 먼저 전투로 약화시켜야 발굴이 열립니다. 정밀하게 캐낼수록 능력치(개체값)가 좋아집니다.</p>
      <p><b>🔗 편성 시너지</b><br>같은 <b>시대</b>나 <b>무리사냥</b> 동료를 함께 넣으면 <b>유대 보너스</b>(주는 피해↑·받는 피해↓). 두 보너스는 합산되며, 전투 중 🔗 칩을 탭하면 내역이 보입니다.</p>
      <p><b>🕰️ 시대 진행</b><br>트라이아스기 → 쥐라기 → 백악기 순으로 진행되며, 후반일수록 강한 공룡이 등장합니다.</p>`;
    m.appendChild(b);
    m.appendChild(U.btn('닫기', 'gold', U.closeOverlay));
    U.openOverlay(m);
  }

  /* =======================  시작 공룡 선택  ======================= */
  /* =======================  공룡 꾸미기 목록 (보유 종)  ======================= */
  function customizeList() {
    const root = U.el('div', 'picker');
    const head = U.el('div', 'picker-head');
    head.appendChild(U.el('div', '', '<span class="title-deco">공룡 꾸미기</span> <span class="dim">보유한 공룡을 골라 꾸며보세요</span>'));
    head.appendChild(U.btn('← 뒤로', 'sm', title));
    root.appendChild(head);

    // 보유 종 = 기본 시작 공룡 + 그동안 포획한 공룡
    const ids = STARTERS.slice();
    DG.State.caughtIds().forEach(id => { if (DG.DINO_MAP[id] && ids.indexOf(id) < 0) ids.push(id); });

    const grid = U.el('div', 'starter-grid grow scroll');
    ids.forEach(id => {
      const sp = DG.DINO_MAP[id];
      const card = U.el('div', 'starter-card');
      card.appendChild(U.spriteEntityEl({ id }, 84));
      card.appendChild(U.el('div', 'nm', DG.State.nickOf(id) || sp.name));
      card.appendChild(tierChip(sp));
      card.addEventListener('click', () => DG.Customize.open(id, { doneLabel: '완료', onDone: customizeList }));
      grid.appendChild(card);
    });
    root.appendChild(grid);
    U.setScreen(root);
  }

  function starterSelect(mode) {
    mode = (mode === 'endless') ? 'endless' : 'normal';
    const selected = [];   // 최대 2마리 선택
    const root = U.el('div', 'picker');
    const head = U.el('div', 'picker-head');
    head.appendChild(U.el('div', '', `<span class="title-deco">시작할 공룡을 선택하세요</span> <span class="dim">(최대 2마리 · ${mode === 'endless' ? '무제한' : '일반'} 모드)</span>`));
    head.appendChild(U.btn('← 뒤로', 'sm', modeSelect));
    root.appendChild(head);
    const counter = U.el('div', 'dim center starter-counter', '선택 0 / 2');
    root.appendChild(counter);

    const grid = U.el('div', 'starter-grid');
    const detail = U.el('div', 'detail-box grow scroll');
    detail.innerHTML = '<div class="dim center" style="padding:30px">공룡을 선택하면 상세 정보가 표시됩니다.</div>';

    // 기본 시작 공룡 + 그동안 포획한 공룡(해금)
    const caughtIds = DG.State.caughtIds();
    const ids = STARTERS.slice();
    caughtIds.forEach(id => { if (DG.DINO_MAP[id] && ids.indexOf(id) < 0) ids.push(id); });

    function refreshSel() {
      [...grid.children].forEach(c => {
        const on = selected.indexOf(c.dataset.id) >= 0;
        c.classList.toggle('sel', on);
        const ord = c.querySelector('.pick-order');
        if (on) { const n = selected.indexOf(c.dataset.id) + 1; if (ord) ord.textContent = n; else { const o = U.el('div', 'pick-order', String(n)); c.appendChild(o); } }
        else if (ord) ord.remove();
      });
      counter.textContent = `선택 ${selected.length} / 2` + (selected.length ? ' — ' + selected.map(id => DG.DINO_MAP[id].name).join(', ') : '');
      startBtn.textContent = selected.length >= 2 ? '이 2마리와 모험 시작!' : selected.length === 1 ? '이 공룡과 모험 시작!' : '공룡을 선택하세요 (1~2마리)';
      startBtn.disabled = selected.length === 0;
    }

    ids.forEach(id => {
      const sp = DG.DINO_MAP[id];
      const card = U.el('div', 'starter-card');
      card.dataset.id = id;
      card.appendChild(U.spriteEntityEl({ id }, 90));   // 커스텀한 모습으로 표시
      card.appendChild(U.el('div', 'nm', DG.State.nickOf(id) || sp.name));
      const chips = U.el('div', 'row'); chips.style.cssText = 'gap:4px;justify-content:center;flex-wrap:wrap';
      chips.appendChild(tierChip(sp)); chips.appendChild(U.catChip(sp));
      card.appendChild(chips);
      if (caughtIds.indexOf(id) >= 0) card.appendChild(U.el('div', 'dex-caught', '✓ 포획'));
      card.addEventListener('click', () => {
        const i = selected.indexOf(id);
        if (i >= 0) selected.splice(i, 1);
        else if (selected.length < 2) selected.push(id);
        else { U.toast('최대 2마리까지 선택할 수 있어요'); }
        refreshSel();
        renderDetail(sp, detail);
      });
      grid.appendChild(card);
    });

    const startBtn = U.btn('공룡을 선택하세요 (1~2마리)', 'gold', () => {
      if (!selected.length) { U.toast('공룡을 먼저 선택하세요'); return; }
      DG.State.newRun(selected.slice(), mode);
      U.toast(`${selected.map(id => DG.DINO_MAP[id].name).join(', ')} 와(과) 함께 모험 시작!`);
      startEncounter(true);
    });
    refreshSel();

    const body = U.el('div', 'row grow'); body.style.minHeight = '0';
    const left = U.el('div', 'col grow'); left.style.minHeight = '0'; left.appendChild(grid);
    body.appendChild(left); body.appendChild(detail);
    root.appendChild(body);
    root.appendChild(startBtn);
    U.setScreen(root);
  }

  function tierChip(sp) {
    const c = DG.tierOf(sp);
    const e = U.el('span', 'tier-chip', DG.TIER_LABEL[c]);
    e.style.color = DG.TIER_COLOR[c]; e.style.borderColor = DG.TIER_COLOR[c];
    return e;
  }

  function ecoTags(sp) {
    const t = U.el('div', 'row'); t.style.cssText = 'gap:6px;flex-wrap:wrap';
    t.appendChild(tierChip(sp));
    t.appendChild(U.catChip(sp));
    t.appendChild(U.el('span', 'hab', DG.HABITAT_LABEL[sp.habitat]));
    t.appendChild(U.el('span', 'eco-chip', `${DG.PERIOD_ICON[sp.period]} ${DG.PERIOD_LABEL[sp.period]}`));
    t.appendChild(U.el('span', 'eco-chip', DG.SOCIAL_LABEL[sp.social]));
    return t;
  }

  function renderDetail(sp, box) {
    U.clear(box);
    const top = U.el('div', 'row'); top.style.alignItems = 'center';
    top.appendChild(U.spriteEntityEl({ id: sp.id }, 120));
    const info = U.el('div', 'col');
    info.appendChild(U.el('div', '', `<b style="font-size:18px">${sp.name}</b>`));
    info.appendChild(U.el('div', '', `<i class="dim" style="font-size:12px">${sp.sci}</i>`));
    info.appendChild(ecoTags(sp));
    info.appendChild(U.el('div', 'dim', `먹이사슬: ${DG.FOODCHAIN_LABEL[DG.foodChain(sp)]}`));
    top.appendChild(info);
    box.appendChild(top);

    const lvStats = DG.Entity.stats(DG.Entity.create(sp.id, 5));
    box.appendChild(U.el('div', 'dim', '— 5레벨 기준 능력치 —'));
    box.appendChild(U.statBars(lvStats));

    box.appendChild(U.el('div', 'dim', '— 보유 스킬 —'));
    sp.skills.forEach(sid => {
      const sk = DG.SKILLS[sid];
      const r = U.el('div', '');
      r.style.cssText = 'font-size:12px;margin:3px 0;border-left:3px solid ' + sk.color + ';padding-left:8px';
      r.innerHTML = `<b>${sk.name}</b> <span class="dim">${sk.power ? '위력 ' + sk.power : '보조'}</span><br><span class="dim">${sk.desc}</span>`;
      box.appendChild(r);
    });
  }

  /* =======================  도감 (전체 화면)  ======================= */
  function dexScreen() {
    let filter = 'all';        // 카테고리 필터
    let tierFilter = 'all';    // 등급 필터
    const order = { triassic: 0, jurassic: 1, cretaceous: 2 };
    const CATS = [['all', '전체'], ['carnivore', '육식'], ['herbivore', '초식'], ['pterosaur', '익룡'], ['aquatic', '수생']];
    const TIERS = [['all', '전체'], ['common', '일반'], ['uncommon', '고급'], ['rare', '희귀'], ['legendary', '전설']];

    function build() {
      const root = U.el('div', 'dex');
      const head = U.el('div', 'dex-head');
      const total = DG.DINOS.length;
      const found = DG.DINOS.filter(d => DG.State.isDiscovered(d.id)).length;
      head.appendChild(U.el('div', '', `<span class="title-deco">공룡 도감</span> <span class="dim">발견 ${found} / ${total}</span>`));
      head.appendChild(U.btn('← 뒤로', 'sm', title));
      root.appendChild(head);

      const tabs = U.el('div', 'dex-tabs');
      CATS.forEach(([k, l]) => tabs.appendChild(U.btn(l, 'sm' + (k === filter ? ' gold' : ''), () => { filter = k; build(); })));
      root.appendChild(tabs);

      // 등급 필터 행
      const tierTabs = U.el('div', 'dex-tabs');
      TIERS.forEach(([k, l]) => {
        const b = U.btn(l, 'sm' + (k === tierFilter ? ' gold' : ''), () => { tierFilter = k; build(); });
        if (k !== 'all' && k === tierFilter) { b.style.color = DG.TIER_COLOR[k]; b.style.borderColor = DG.TIER_COLOR[k]; }
        tierTabs.appendChild(b);
      });
      root.appendChild(tierTabs);

      const grid = U.el('div', 'dex-grid scroll');
      DG.DINOS.slice()
        .filter(d => (filter === 'all' || d.category === filter) && (tierFilter === 'all' || DG.tierOf(d) === tierFilter))
        .sort((a, b) => (order[a.period] - order[b.period]) || a.minStage - b.minStage)
        .forEach(sp => {
          const disc = DG.State.isDiscovered(sp.id);
          const caught = DG.State.isCaught(sp.id);
          const card = U.el('div', 'dex-card' + (disc ? '' : ' undisc'));
          card.appendChild(disc ? U.spriteEl(sp, 80) : U.silhouetteEl(sp, 80));
          card.appendChild(U.el('div', 'dex-nm', disc ? sp.name : '???'));
          if (disc) {
            card.appendChild(tierChip(sp));
            card.appendChild(U.el('div', 'dim dex-cat', DG.CATEGORY_LABEL[sp.category]));
            if (caught) card.appendChild(U.el('div', 'dex-caught', '✓ 포획'));
            card.addEventListener('click', () => dexDetail(sp));
          } else {
            card.appendChild(U.el('span', 'tier-chip', '???'));
            card.appendChild(U.el('div', 'dim dex-cat', '미발견'));
          }
          grid.appendChild(card);
        });
      root.appendChild(grid);
      U.setScreen(root);
    }
    build();
  }

  // 전투 중 능력치 보기 (상대/내 공룡)
  function showStats(side) {
    const e = side === 'enemy' ? wild : DG.State.activeDino();
    if (!e) return;
    const sp = DG.DINO_MAP[e.id];
    const eff = DG.Entity.effective(e);
    const m = U.el('div', 'modal');
    m.appendChild(U.el('h2', '', (side === 'enemy' ? '상대 — ' : '내 공룡 — ') + DG.Entity.fullName(e)));
    const top = U.el('div', 'row'); top.style.alignItems = 'center';
    top.appendChild(side === 'enemy' ? U.spriteEl(sp, 110) : U.spriteEntityEl(e, 110));
    const info = U.el('div', 'col');
    info.appendChild(U.el('div', '', `<b style="font-size:16px">${sp.name}</b> <span class="dim">Lv.${e.level}</span>`));
    info.appendChild(ecoTags(sp));
    info.appendChild(U.el('div', 'dim', `먹이사슬: ${DG.FOODCHAIN_LABEL[DG.foodChain(sp)]}`));
    top.appendChild(info); m.appendChild(top);
    m.appendChild(U.el('div', 'dim', '— 현재 능력치 —'));
    m.appendChild(U.statBars({ hp: e.maxHp, atk: eff.atk, def: eff.def, spd: eff.spd }));
    m.appendChild(U.el('div', 'dim center', `HP ${Math.max(0, e.hp)} / ${e.maxHp}`));
    m.appendChild(U.btn('닫기', 'gold', U.closeOverlay));
    U.openOverlay(m);
  }

  // 발견한 공룡 상세(능력치/스킬) — 미발견은 열 수 없음
  function dexDetail(sp) {
    const m = U.el('div', 'modal');
    const box = U.el('div', 'scroll'); box.style.maxHeight = '70vh';
    renderDetail(sp, box);
    if (DG.State.isCaught(sp.id)) box.insertBefore(U.el('div', 'dex-caught', '✓ 포획한 공룡'), box.firstChild);
    m.appendChild(box);
    m.appendChild(U.btn('닫기', 'gold', U.closeOverlay));
    U.openOverlay(m);
  }

  /* =======================  전투  ======================= */
  let scene, wild, busy, ended, msgbox, actionbox, dom = {}, event = null, synergy = null;

  function updateSynergy() { synergy = DG.Synergy.compute(DG.State.get().party, DG.State.get().active); }
  function eventMul(entity) { return DG.EventSys.statMul(entity, event); }

  function startEncounter(reset) {
    const s = DG.State.get();
    if (reset) buildBattleDom();
    const active = DG.State.activeDino();
    const roll = DG.STAGE.rollWild(s.stage);
    wild = makeWild(roll);
    const wsp = DG.DINO_MAP[wild.id];
    DG.State.discoverSeen(wild.id);   // 상대한 공룡 → 도감 기록

    event = DG.EventSys.eventAt(s.stage);
    updateSynergy();

    const era = DG.STAGE.era(s.stage);
    const stg = s.mode === 'endless' ? `스테이지 ${s.stage} · ♾️` : `스테이지 ${s.stage}/${DG.STAGE.MAX}`;
    dom.stageTag.innerHTML = `${stg} · ${DG.PERIOD_ICON[era]}${DG.PERIOD_LABEL[era]}` + (roll.boss ? ' · <span style="color:var(--danger)">⚔BOSS</span>' : '');
    if (s.stage > 1 && DG.STAGE.era(s.stage) !== DG.STAGE.era(s.stage - 1)) U.toast(`◆ ${DG.PERIOD_LABEL[era]} 시대 진입`);

    scene.setBackground(wsp.habitat, s.stage);
    DG.Audio.bgm(wsp.habitat);   // 서식환경(육지/바다/하늘)별 BGM
    scene.setAlly(DG.DINO_MAP[active.id], active);
    scene.setEnemy(wsp);
    scene.start();
    renderEnemyCard(); renderAllyCard(); renderEventUI();

    ended = false; busy = true;
    setMsg(roll.boss ? `보스 ${wsp.name}이(가) 길을 막아섰다!` : `야생 ${wsp.name}이(가) 나타났다!`);
    wait(900).then(() => { busy = false; showMenu(); maybeTips(); });
  }

  function makeWild(roll) {
    const e = DG.Entity.create(roll.species.id, roll.level);
    // 초반 난이도 완화: 야생 공룡의 공격/체력을 하향(스테이지가 오를수록 원래대로)
    const stg = DG.State.get().stage;
    const ease = Math.min(1, 0.55 + stg * 0.022);   // 1스테이지 ≈ 0.57, 20스테이지 ≈ 0.99
    if (ease < 1) {
      const st0 = DG.Entity.stats(e);
      e.bonus.atk -= Math.round(st0.atk * (1 - ease));
      e.bonus.hp -= Math.round(st0.hp * (1 - ease) * 0.5);
      e.maxHp = DG.Entity.stats(e).hp; e.hp = e.maxHp;
    }
    if (roll.boss) {
      const m = DG.STAGE.bossMult(DG.State.get().stage);
      const st = DG.Entity.stats(e);
      e.bonus.hp += Math.round(st.hp * (m - 1));
      e.bonus.atk += Math.round(st.atk * (m - 1));
      e.bonus.def += Math.round(st.def * (m - 1));
      e.maxHp = DG.Entity.stats(e).hp; e.hp = e.maxHp; e.boss = true;
    }
    return e;
  }

  function buildBattleDom() {
    if (scene) scene.stop(); // 이전 전투 씬의 rAF 루프 정리(리소스 누수 방지)
    const b = U.el('div', 'battle');
    b.innerHTML =
      '<canvas id="bgCanvas"></canvas><canvas id="fieldCanvas"></canvas><canvas id="fxCanvas"></canvas>' +
      '<div class="event-veil" id="eventVeil"></div>' +
      '<div class="battle-stage-tag" id="stageTag"></div>' +
      '<div class="event-banner" id="eventBanner" style="display:none"></div>' +
      '<div class="hpcard enemy" id="enemyCard"></div>' +
      '<div class="hpcard ally" id="allyCard"></div>' +
      '<div class="battle-ui"><div class="msgbox" id="msgbox"></div><div class="actionbox" id="actionbox"></div></div>';
    U.setScreen(b);
    dom.battle = b;
    dom.stageTag = b.querySelector('#stageTag');
    dom.eventBanner = b.querySelector('#eventBanner');
    dom.eventVeil = b.querySelector('#eventVeil');
    dom.enemyCard = b.querySelector('#enemyCard');
    dom.allyCard = b.querySelector('#allyCard');
    // HP 카드 클릭/선택 → 능력치 보기
    dom.enemyCard.addEventListener('click', () => showStats('enemy'));
    dom.allyCard.addEventListener('click', () => showStats('ally'));
    dom.enemyCard.setAttribute('tabindex', '0'); dom.allyCard.setAttribute('tabindex', '0');
    dom.enemyCard.title = dom.allyCard.title = '클릭하여 능력치 보기';
    msgbox = b.querySelector('#msgbox');
    actionbox = b.querySelector('#actionbox');
    scene = new DG.Scene(b.querySelector('#bgCanvas'), b.querySelector('#fieldCanvas'), b.querySelector('#fxCanvas'));
  }

  function setMsg(t) { msgbox.innerHTML = t; }
  function hpClass(cur, max) { const r = cur / max; return r > 0.5 ? '' : r > 0.2 ? 'mid' : 'low'; }

  function renderEventUI() {
    const s = DG.State.get();
    const cur = event ? DG.EVENTS[event] : null;
    const tele = DG.EventSys.nextTelegraph(s.stage);
    dom.eventVeil.className = 'event-veil' + (cur ? ' ' + cur.veil : '');
    if (cur) {
      dom.eventBanner.style.display = 'block';
      dom.eventBanner.className = 'event-banner active';
      dom.eventBanner.innerHTML = `${cur.ico} <b>${cur.name}</b> 발생! <span class="dim">${cur.note}</span>`;
    } else if (tele) {
      const t = DG.EVENTS[tele];
      dom.eventBanner.style.display = 'block';
      dom.eventBanner.className = 'event-banner telegraph';
      dom.eventBanner.innerHTML = `⚠ 다음: ${t.ico} <b>${t.name}</b> 예고 <span class="dim">(${t.note})</span>`;
    } else { dom.eventBanner.style.display = 'none'; }
  }

  function renderEnemyCard() {
    const sp = DG.DINO_MAP[wild.id];
    const mal = event && DG.EventSys.isMaladapted(wild, event);
    dom.enemyCard.innerHTML =
      `<div class="nm"><span>${sp.name}${wild.boss ? ' ⚔' : ''}${mal ? ' <span class="mal-mark">⚠</span>' : ''}</span><span class="lv">Lv.${wild.level}</span></div>` +
      `<div class="hpbar-track"><div class="hpbar-fill ${hpClass(wild.hp, wild.maxHp)}" id="enemyHp"></div></div>` +
      `<div class="hpnum" id="enemyHpNum"></div>`;
    updateEnemyHp();
  }
  function updateEnemyHp() {
    const f = dom.enemyCard.querySelector('#enemyHp');
    f.style.width = Math.max(0, wild.hp / wild.maxHp * 100) + '%';
    f.className = 'hpbar-fill ' + hpClass(wild.hp, wild.maxHp);
    dom.enemyCard.querySelector('#enemyHpNum').textContent = `${Math.max(0, wild.hp)} / ${wild.maxHp}`;
  }

  function renderAllyCard() {
    const a = DG.State.activeDino(); const sp = DG.DINO_MAP[a.id];
    const bond = synergy ? Math.round(synergy.total * 100) : 0;
    const mal = event && DG.EventSys.isMaladapted(a, event);
    dom.allyCard.innerHTML =
      `<div class="nm"><span>${DG.Entity.fullName(a)}${mal ? ' <span class="mal-mark">⚠</span>' : ''}</span><span class="lv">Lv.${a.level}</span></div>` +
      `<div class="hpbar-track"><div class="hpbar-fill ${hpClass(a.hp, a.maxHp)}" id="allyHp"></div></div>` +
      `<div class="hpnum" id="allyHpNum"></div>` +
      `<div class="xpbar-track"><div class="xpbar-fill" id="allyXp"></div></div>` +
      (bond > 0 ? `<div class="bond-chip" id="bondChip">🔗 유대 +${bond}%</div>` : '');
    updateAllyHp();
    const chip = dom.allyCard.querySelector('#bondChip');
    if (chip) chip.addEventListener('click', toggleBondPop);
  }
  function updateAllyHp() {
    const a = DG.State.activeDino();
    const f = dom.allyCard.querySelector('#allyHp');
    if (!f) return;
    f.style.width = Math.max(0, a.hp / a.maxHp * 100) + '%';
    f.className = 'hpbar-fill ' + hpClass(a.hp, a.maxHp);
    dom.allyCard.querySelector('#allyHpNum').textContent = `${Math.max(0, a.hp)} / ${a.maxHp}`;
    dom.allyCard.querySelector('#allyXp').style.width = (a.xp / DG.Entity.xpToNext(a) * 100) + '%';
  }
  function toggleBondPop() {
    const ex = dom.allyCard.querySelector('#bondPop');
    if (ex) { ex.remove(); return; }
    const pop = U.el('div', 'bond-pop'); pop.id = 'bondPop';
    const pp = Math.round(synergy.periodPct * 100), kp = Math.round(synergy.packPct * 100);
    pop.innerHTML = `시대(${DG.PERIOD_LABEL[synergy.period]}) +${pp}%<br>무리 ${synergy.isPack ? '+' + kp + '%' : '— (단독)'}`;
    dom.allyCard.appendChild(pop);
  }

  function floatText(side, text, cls) {
    const f = U.el('div', 'float-dmg ' + (cls || ''), text);
    if (side === 'enemy') { f.style.left = '72%'; f.style.top = '26%'; }
    else { f.style.left = '26%'; f.style.top = '58%'; }
    dom.battle.appendChild(f);
    setTimeout(() => f.remove(), 1000);
  }

  /* ---------- 1회성 안내 ---------- */
  function tip(title, html, after) {
    const m = U.el('div', 'modal tip-modal');
    m.appendChild(U.el('h2', '', title));
    const b = U.el('div', 'tip-body'); b.innerHTML = html; m.appendChild(b);
    m.appendChild(U.btn('확인', 'gold', () => { U.closeOverlay(); if (after) after(); }));
    U.openOverlay(m);
  }
  function maybeTips() {
    if (document.getElementById('overlay').classList.contains('on')) return;
    if (synergy && synergy.total > 0 && !DG.State.seen('tut_synergy')) {
      DG.State.markSeen('tut_synergy');
      tip('🔗 편성 시너지',
        `<p>같은 <b>시대</b>나 <b>무리사냥</b> 동료를 함께 편성하면 <b>유대 보너스</b>가 붙습니다 (주는 피해↑·받는 피해↓).</p>
         <p>전투 화면의 <b>🔗 칩을 탭</b>하면 시대/무리 내역을 볼 수 있어요.</p>`);
    }
  }

  /* ---------- 액션 메뉴 ---------- */
  function showMenu() {
    if (ended) return;
    U.clear(actionbox);
    actionbox.className = 'actionbox';
    actionbox.style.display = 'flex'; actionbox.style.flexDirection = 'column'; actionbox.style.gap = '8px';

    const active = DG.State.activeDino();
    if (event && DG.EventSys.isMaladapted(active, event)) {
      const ev = DG.EVENTS[event];
      actionbox.appendChild(U.el('div', 'warn-line',
        `⚠ ${ev.name}에 취약 — ${ev.penalty === 'seal' ? '특수 스킬 봉인' : '능력 저하'}. 교체 고려!`));
    }
    const top = U.el('div', 'menu-grid');
    top.style.gridTemplateColumns = '1fr 1fr 1fr';
    top.appendChild(U.btn('🦴 파티', 'sm', partyMenu));
    top.appendChild(U.btn('🎒 가방', 'sm', bagMenu));
    top.appendChild(U.btn('🏠 홈', 'sm', confirmExit));
    // 공격 = 스킬을 골라 공격 (기술/공격 통합)
    const atk = U.btn('⚔ 공격', '', skillMenu);
    const sub = U.el('div', 'menu-grid');
    sub.appendChild(U.btn('발굴', 'gold', captureMenu));
    sub.appendChild(U.btn('도망', 'danger', () => doAction({ kind: 'flee' })));
    actionbox.appendChild(top); actionbox.appendChild(atk); actionbox.appendChild(sub);
    setMsg(`${DG.Entity.fullName(active)} 은(는) 무엇을 할까?`);
  }

  function skillMenu() {
    U.clear(actionbox);
    actionbox.style.display = 'flex'; actionbox.style.flexDirection = 'column'; actionbox.style.gap = '8px';
    setMsg('어떤 스킬로 공격할까?');
    const active = DG.State.activeDino();
    const sealed = DG.EventSys.isSealed(active, event);
    const grid = U.el('div', 'menu-grid skills');
    DG.Entity.skills(active).forEach((sk, i) => {
      const locked = sealed && i > 0;
      const b = U.el('button', 'btn skill-btn');
      b.innerHTML = `<span><span class="mark" style="background:${sk.color}"></span>${sk.name}${locked ? ' 🔒' : ''}</span>` +
        `<span class="sp">${locked ? '봉인됨' : (sk.power ? '위력 ' + sk.power : '보조') + ' · ' + typeLabel(sk.type)}</span>`;
      if (locked) b.disabled = true;
      else b.addEventListener('click', () => doAction({ kind: 'skill', skill: sk }));
      grid.appendChild(b);
    });
    actionbox.appendChild(grid);
    if (sealed) actionbox.appendChild(U.el('div', 'dim center', '화산재로 특수 스킬이 봉인되었다 (기본 공격만 가능).'));
    actionbox.appendChild(U.btn('← 뒤로', 'sm', showMenu));
  }

  function typeLabel(t) { return ({ physical: '물리', ranged: '원거리', roar: '포효', buff: '강화', guard: '방어', heal: '회복' })[t] || t; }

  function captureMenu() {
    if (!DG.State.nets().length) { U.toast('발굴 도구가 없습니다!'); return; }
    if (!DG.State.seen('tut_capture')) {
      DG.State.markSeen('tut_capture');
      tip('🦴 발굴 포획',
        `<p>야생 공룡은 <b>발굴 미니게임</b>으로 포획합니다.</p>
         <p>난이도는 <b>먹이사슬 위치</b>로만 정해져요:</p>
         <ul style="text-align:left;margin:6px 0 6px 18px">
           <li>🌿 <b>초식</b> — 발굴이 수월</li>
           <li>🥩 <b>중간 포식자</b> — 보통</li>
           <li>🦖 <b>최상위 포식자</b> — 먼저 약화시켜야 발굴 가능</li>
         </ul>
         <p>정밀하게 캐낼수록 <b>개체값</b>이 좋아집니다.</p>`,
        openCaptureChoices);
      return;
    }
    openCaptureChoices();
  }
  function openCaptureChoices() {
    U.clear(actionbox);
    actionbox.style.display = 'flex'; actionbox.style.flexDirection = 'column'; actionbox.style.gap = '8px';
    const wsp = DG.DINO_MAP[wild.id]; const tier = DG.foodChain(wsp);
    actionbox.appendChild(U.el('div', 'dim center', `이 공룡: ${DG.FOODCHAIN_LABEL[tier]}`));
    if (tier === 'apex' && wild.hp > wild.maxHp * 0.35)
      actionbox.appendChild(U.el('div', 'warn-line', '⚠ 최상위 포식자 — 더 약화시켜야 발굴 가능'));
    DG.State.nets().forEach(id => {
      const it = DG.ITEMS[id];
      actionbox.appendChild(U.btn(`${it.ico} ${it.name} (${DG.State.itemCount(id)})`, 'gold sm',
        () => doAction({ kind: 'capture', tool: Object.assign({ id }, it) })));
    });
    actionbox.appendChild(U.btn('← 뒤로', 'sm', showMenu));
  }

  function bagMenu() {
    const heals = ['herb_full', 'herb_big', 'herb_small'].filter(id => DG.State.itemCount(id) > 0);
    U.clear(actionbox);
    actionbox.style.display = 'flex'; actionbox.style.flexDirection = 'column'; actionbox.style.gap = '8px';
    if (!heals.length) actionbox.appendChild(U.el('div', 'dim center', '회복 아이템이 없습니다.'));
    heals.forEach(id => {
      const it = DG.ITEMS[id];
      actionbox.appendChild(U.btn(`${it.ico} ${it.name} (${DG.State.itemCount(id)})`, 'sm', () => doAction({ kind: 'item', id })));
    });
    actionbox.appendChild(U.btn('← 뒤로', 'sm', showMenu));
  }

  function partyMenu() {
    const m = U.el('div', 'modal');
    m.appendChild(U.el('h2', '', '파티 (선두 교체 · 꾸미기)'));
    const list = U.el('div', 'party-list');
    DG.State.get().party.forEach((e, i) => {
      const sp = DG.DINO_MAP[e.id];
      const mal = event && DG.EventSys.isMaladapted(e, event);
      const row = U.el('div', 'party-row' + (i === DG.State.get().active ? ' active' : '') + (DG.Entity.isFainted(e) ? ' fainted' : ''));
      row.appendChild(U.spriteEntityEl(e, 48));
      const c = U.el('div', 'col grow'); c.style.gap = '3px';
      const nameTxt = DG.Entity.fullName(e) === sp.name ? sp.name : `${DG.Entity.fullName(e)} <span class="dim">(${sp.name})</span>`;
      c.appendChild(U.el('div', 'nm', `${nameTxt} <span class="lv" style="color:var(--amber)">Lv.${e.level}</span>${mal ? ' <span class="mal-mark">⚠취약</span>' : ''}`));
      const tg = U.el('div', 'row'); tg.style.cssText = 'gap:5px';
      tg.appendChild(U.el('span', 'eco-chip', `${DG.PERIOD_ICON[sp.period]}${DG.PERIOD_LABEL[sp.period]}`));
      tg.appendChild(U.el('span', 'eco-chip', sp.social === 'pack' ? '무리' : '단독'));
      tg.appendChild(U.el('span', 'eco-chip', DG.Entity.ivGrade(e.iv)));
      c.appendChild(tg);
      const hp = U.el('div', 'mini-hp'); const i2 = U.el('i'); i2.style.width = (e.hp / e.maxHp * 100) + '%';
      if (e.hp / e.maxHp <= 0.2) i2.style.background = 'var(--hp-low)'; hp.appendChild(i2);
      c.appendChild(hp);
      row.appendChild(c);
      const btns = U.el('div', 'col'); btns.style.gap = '5px';
      btns.appendChild(U.btn('꾸미기', 'sm', () => DG.Customize.open(e, { doneLabel: '완료', onDone: partyMenu })));
      if (i !== DG.State.get().active && !DG.Entity.isFainted(e))
        btns.appendChild(U.btn('교체', 'sm gold', () => { U.closeOverlay(); doAction({ kind: 'switch', index: i }); }));
      row.appendChild(btns);
      list.appendChild(row);
    });
    m.appendChild(list);
    m.appendChild(U.btn('닫기', '', U.closeOverlay));
    U.openOverlay(m);
  }

  /* ---------- 액션 처리 ---------- */
  async function doAction(act) {
    if (busy || ended) return;
    busy = true; U.clear(actionbox);
    if (act.kind === 'skill') await resolveAttackTurn(act.skill);
    else if (act.kind === 'capture') await resolveExcavate(act.tool);
    else if (act.kind === 'flee') await resolveFlee();
    else if (act.kind === 'item') await resolveItem(act.id);
    else if (act.kind === 'switch') await resolveSwitch(act.index);
    if (!ended) { busy = false; showMenu(); }
  }

  function buildCtx(side) {
    const active = DG.State.activeDino();
    if (side === 'ally')
      return { atkBond: synergy ? synergy.total : 0, defBond: 0, atkStatMul: eventMul(active), defStatMul: eventMul(wild) };
    return { atkBond: 0, defBond: synergy ? synergy.total : 0, atkStatMul: eventMul(wild), defStatMul: eventMul(active) };
  }

  async function resolveAttackTurn(playerSkill) {
    const ally = DG.State.activeDino();
    const enemySkill = pickEnemySkill();
    const order = DG.Battle.firstMover(ally, wild, { aMul: eventMul(ally), bMul: eventMul(wild) });
    const seq = order === 'a' ? [['ally', playerSkill], ['enemy', enemySkill]] : [['enemy', enemySkill], ['ally', playerSkill]];
    for (const [side, sk] of seq) {
      const user = side === 'ally' ? DG.State.activeDino() : wild;
      if (DG.Entity.isFainted(user)) continue;
      await performSkill(side, sk);
      if (DG.Entity.isFainted(wild)) { await onEnemyDefeated(); return; }
      if (DG.Entity.isFainted(DG.State.activeDino())) { await handleAllyFaint(); return; }
    }
  }

  async function performSkill(side, skill) {
    const user = side === 'ally' ? DG.State.activeDino() : wild;
    const target = side === 'ally' ? wild : DG.State.activeDino();
    const tgtSide = side === 'ally' ? 'enemy' : 'ally';
    setMsg(`${DG.Entity.fullName(user)} 의 ${skill.name}!`);
    DG.Audio.skill(skill);   // 스킬 모션에 맞는 효과음
    await scene.attack(side, skill.motion, skill.color);

    if (skill.type === 'physical' || skill.type === 'ranged') {
      const r = DG.Battle.computeDamage(user, target, skill, buildCtx(side));
      if (r.miss) { floatText(tgtSide, 'MISS', 'miss'); setMsg('하지만 빗나갔다!'); }
      else if (r.dodged) { floatText(tgtSide, '회피!', 'miss'); setMsg('재빠르게 피했다!'); sizeTip(); }
      else {
        let dmg = r.dmg;
        if (target.guarding) { dmg = Math.round(dmg * (1 - target.guarding)); target.guarding = 0; }
        target.hp = Math.max(0, target.hp - dmg);
        floatText(tgtSide, String(dmg), r.crit ? 'crit' : '');
        if (r.crit) setMsg('급소에 맞았다!');
        else if (r.resisted) { setMsg('거구에 막혀 잘 통하지 않는다!'); sizeTip(); }
        else if (r.mult > 1) setMsg('효과는 굉장했다!');
        else if (r.mult < 1) setMsg('효과가 별로인 듯하다...');
        if (skill.recoil) {
          const rc = Math.max(1, Math.round(dmg * skill.recoil));
          user.hp = Math.max(0, user.hp - rc); floatText(side, String(rc), '');
        }
      }
      refreshBars();
    } else {
      DG.Battle.applyEffect(user, target, skill).forEach(mm => { setMsg(mm.text); if (mm.heal) floatText(side, '+' + mm.heal.amt, 'heal'); });
      refreshBars();
    }
    await wait(620);
  }

  function sizeTip() {
    if (DG.State.seen('tut_size')) return;
    DG.State.markSeen('tut_size');
    U.toast('💡 크기 차이! 대형은 소형의 약한 공격을 막고, 소형은 회피·약점에 능해요');
  }

  function refreshBars() { updateEnemyHp(); updateAllyHp(); }

  function pickEnemySkill() {
    const skills = DG.Entity.skills(wild);
    if (DG.EventSys.isSealed(wild, event)) return skills[0];
    const damaging = skills.filter(s => s.power > 0);
    if (damaging.length && DG.rng.chance(0.82)) return DG.rng.pick(damaging);
    return DG.rng.pick(skills);
  }

  async function onEnemyDefeated() {
    DG.Audio.sfx('faint');
    await scene.faint('enemy');
    setMsg(`${DG.Entity.fullName(wild)} 을(를) 쓰러뜨렸다!`);
    await wait(600);
    DG.State.addRunPoints(5);   // 상대 처치 → 회복 포인트(회복 상점 전용)
    const active = DG.State.activeDino();
    let xp = DG.Entity.xpReward(wild); if (wild.boss) xp = Math.round(xp * 1.6);
    const res = DG.Entity.gainXp(active, xp);
    // 파티 경험치 공유: 나머지 동료도 절반 획득(사용 안 한 공룡도 성장)
    const shareXp = Math.max(1, Math.round(xp * 0.5));
    let sharedLv = 0;
    DG.State.get().party.forEach(e => {
      if (e !== active && !DG.Entity.isFainted(e)) { sharedLv += DG.Entity.gainXp(e, shareXp).levels.length; }
    });
    DG.State.save();
    refreshBars();
    setMsg(`${DG.Entity.fullName(active)} 경험치 +${res.gained} · 동료들 +${shareXp} · 회복P +5`);
    await wait(800);
    for (const lv of res.levels) {
      DG.Audio.sfx('levelup');
      setMsg(`${DG.Entity.fullName(active)} 은(는) 레벨 ${lv.level} 이(가) 되었다!`);
      U.toast(`Lv.${lv.level}! HP+${lv.diff.hp} 공+${lv.diff.atk} 방+${lv.diff.def} 속+${lv.diff.spd}`);
      refreshBars(); await wait(800);
    }
    if (sharedLv > 0) U.toast(`동료 ${sharedLv}회 레벨업!`);
    stageClear();
  }

  async function handleAllyFaint() {
    DG.Audio.sfx('faint');
    setMsg(`${DG.Entity.fullName(DG.State.activeDino())} 이(가) 쓰러졌다!`);
    await scene.faint('ally');
    await wait(500);
    if (DG.State.switchToAlive()) {
      updateSynergy();
      const next = DG.State.activeDino();
      renderAllyCard();
      await scene.appear('ally', DG.DINO_MAP[next.id], next);
      setMsg(`가라, ${DG.Entity.fullName(next)}!`);
      await wait(600);
      busy = false; showMenu();
    } else gameOver();
  }

  /* ----- 발굴 포획 ----- */
  async function resolveExcavate(tool) {
    const wsp = DG.DINO_MAP[wild.id];
    const tier = DG.foodChain(wsp);
    if (tier === 'apex' && wild.hp > wild.maxHp * 0.35) {
      setMsg(`${wsp.name}은(는) 최상위 포식자다! 더 약화시킨 뒤에야 발굴할 수 있다.`);
      await wait(1200); busy = false; showMenu(); return; // 턴/도구 소모 없음
    }
    setMsg(`${tool.name}(으)로 발굴을 시작한다...`);
    await wait(300);
    const res = await DG.Dig.open({ species: wsp, tier, tool });
    if (res.cancelled) { busy = false; showMenu(); return; }
    DG.State.useItem(tool.id);
    if (res.success) {
      DG.Audio.sfx('capture');
      setMsg(`복원 성공! ${wsp.name}을(를) 동료로 만들었다! (${DG.Entity.ivGrade(res.accuracy)})`);
      await wait(800);
      await onCaptured(res.accuracy);
    } else {
      setMsg(`발굴 실패! ${wsp.name}이(가) 격렬히 저항한다!`);
      await wait(700);
      await enemyTurnThenContinue();
    }
  }

  async function onCaptured(accuracy) {
    const newDino = wild;
    DG.State.discoverCaught(newDino.id);   // 포획 → 도감/시작 공룡 해금
    if (accuracy != null) newDino.iv = Math.max(0.3, accuracy);
    newDino.maxHp = DG.Entity.stats(newDino).hp; newDino.hp = newDino.maxHp;
    newDino.stages = { atk: 0, def: 0, spd: 0 }; newDino.boss = false;
    if (!DG.State.partyFull()) {
      DG.State.addToParty(newDino);
      updateSynergy();
      U.toast(`${DG.Entity.fullName(newDino)} 이(가) 파티에 합류!`);
      stageClear();
    } else {
      const m = U.el('div', 'modal');
      m.appendChild(U.el('h2', '', '파티가 가득 찼습니다'));
      m.appendChild(U.el('div', 'dim', `${DG.Entity.fullName(newDino)} (${DG.Entity.ivGrade(newDino.iv)})와(과) 교체할 동료를 선택하거나 놓아주세요.`));
      const list = U.el('div', 'party-list');
      DG.State.get().party.forEach((e, i) => {
        const sp = DG.DINO_MAP[e.id];
        const row = U.el('div', 'party-row');
        row.appendChild(U.spriteEl(sp, 44));
        row.appendChild(U.el('div', 'nm', `${sp.name} <span class="dim">Lv.${e.level} · ${DG.Entity.ivGrade(e.iv)}</span>`));
        row.appendChild(U.btn('교체', 'sm gold', () => {
          DG.State.releaseAndAdd(i, newDino); updateSynergy();
          U.toast(`${sp.name} 을(를) 놓아주고 ${DG.Entity.fullName(newDino)} 합류!`);
          U.closeOverlay(); stageClear();
        }));
        list.appendChild(row);
      });
      m.appendChild(list);
      m.appendChild(U.btn(`${DG.Entity.fullName(newDino)} 놓아주기`, 'danger', () => { U.closeOverlay(); stageClear(); }));
      U.openOverlay(m);
    }
  }

  async function resolveItem(id) {
    const it = DG.ITEMS[id];
    DG.State.useItem(id);
    const a = DG.State.activeDino();
    DG.Entity.heal(a, it.amount);
    setMsg(`${it.name} 을(를) 사용했다! ${DG.Entity.fullName(a)} 회복!`);
    floatText('ally', '+' + Math.min(it.amount, a.maxHp), 'heal');
    refreshBars();
    await wait(700);
    await enemyTurnThenContinue();
  }

  async function resolveSwitch(index) {
    DG.State.setActive(index);
    updateSynergy();
    const a = DG.State.activeDino();
    renderAllyCard();
    await scene.appear('ally', DG.DINO_MAP[a.id], a);
    setMsg(`가라, ${DG.Entity.fullName(a)}!`);
    await wait(500);
    await enemyTurnThenContinue();
  }

  async function resolveFlee() {
    if (wild.boss) { setMsg('보스에게서는 도망칠 수 없다!'); await wait(800); return; }
    const a = DG.State.activeDino();
    const sa = DG.Entity.effective(a).spd, se = DG.Entity.effective(wild).spd;
    const rate = Math.min(0.95, Math.max(0.25, 0.55 + (sa - se) * 0.03));
    if (DG.rng.chance(rate)) {
      setMsg('무사히 도망쳤다! 새로운 야생 공룡을 찾는다...');
      await scene.fleeEnemy();
      await wait(700);
      startEncounter(false);
    } else { setMsg('도망치지 못했다!'); await wait(600); await enemyTurnThenContinue(); }
  }

  async function enemyTurnThenContinue() {
    if (DG.Entity.isFainted(wild)) { await onEnemyDefeated(); return; }
    await performSkill('enemy', pickEnemySkill());
    if (DG.Entity.isFainted(DG.State.activeDino())) { await handleAllyFaint(); return; }
  }

  /* ---------- 스테이지 클리어 / 보상 ---------- */
  function stageClear() {
    ended = true;
    // 무제한 모드는 끝이 없다 — 100을 넘겨도 계속 진행
    if (DG.State.get().mode !== 'endless' && DG.State.get().stage >= DG.STAGE.MAX) { victory(); return; }
    showReward();
  }

  // 성장 위주 보상 풀 (회복은 이제 상점에서 구매 → 여기선 낮은 확률)
  function rollRewards() {
    const s = DG.State.get();
    const boss = DG.STAGE.isBoss(s.stage);
    const pool = [
      { w: 6, type: 'boost', id: 'boost_atk' },
      { w: 6, type: 'boost', id: 'boost_def' },
      { w: 6, type: 'boost', id: 'boost_spd' },
      { w: 5, type: 'boost', id: 'boost_hp' },
      { w: 3, type: 'item', id: 'net_good', qty: 2 },
      { w: boss ? 3 : 1, type: 'item', id: 'net_super', qty: 1 },
      { w: boss ? 1 : 0.2, type: 'item', id: 'net_master', qty: 1 },
      { w: 1.2, type: 'item', id: 'herb_small', qty: 2 },   // 회복은 낮은 확률
      { w: 0.8, type: 'item', id: 'herb_big', qty: 1 }
    ].filter(p => p.w > 0);
    const out = [], work = pool.slice();
    for (let i = 0; i < 3 && work.length; i++) { const pick = DG.rng.weighted(work); out.push(pick); work.splice(work.indexOf(pick), 1); }
    return out;
  }

  function showReward() {
    const s = DG.State.get();
    const m = U.el('div', 'modal reward-modal');
    m.appendChild(U.el('h2', '', `스테이지 ${s.stage} 클리어!`));

    // 회복 포인트 잔액(뽑기 포인트와 별개)
    const bal = U.el('div', 'reward-points center', `보유 회복 포인트 ${DG.State.runPoints()} P`);
    m.appendChild(bal);

    // ── 회복 상점 (회복 포인트로 구매, 여러 번 가능) ──
    m.appendChild(U.el('div', 'dim reward-sec', '— 회복 상점 (회복 포인트) —'));
    const shop = U.el('div', 'heal-shop');
    const HEALS = [
      { name: '중간 회복', cost: 5, act: () => DG.State.healActive(0.5), desc: '선두 체력 50%' },
      { name: '전체 회복', cost: 15, act: () => DG.State.healActive(1), desc: '선두 체력 전부' },
      { name: '팀원 전체 회복', cost: 30, act: () => DG.State.healAll(), desc: '파티 전원 완전' }
    ];
    const shopBtns = [];
    const refreshShop = () => { bal.textContent = `보유 회복 포인트 ${DG.State.runPoints()} P`; shopBtns.forEach(x => x.b.disabled = DG.State.runPoints() < x.c); };
    HEALS.forEach(h => {
      const b = U.btn(`${h.name} · ${h.cost}P`, 'sm', () => {
        if (!DG.State.spendRunPoints(h.cost)) { U.toast('회복 포인트가 부족합니다'); return; }
        h.act(); DG.Audio.sfx('heal'); U.toast(`${h.name}!`); refreshShop(); refreshBars();
      });
      const row = U.el('div', 'heal-item'); row.appendChild(b); row.appendChild(U.el('div', 'dim heal-desc', h.desc));
      shop.appendChild(row); shopBtns.push({ b, c: h.cost });
    });
    m.appendChild(shop); refreshShop();

    // ── 성장 보상 (하나 선택 → 다음 스테이지) ──
    m.appendChild(U.el('div', 'dim reward-sec', '— 성장 보상 (하나 선택) —'));
    const grid = U.el('div', 'reward-grid');
    const rewards = rollRewards();
    if (DG.rng.chance(0.005)) rewards[DG.rng.int(0, rewards.length - 1)] = { type: 'legendTicket' };
    rewards.forEach(rw => {
      const card = U.el('div', 'reward-card');
      let ico, nm, dd;
      if (rw.type === 'legendTicket') { ico = '🥚'; nm = '전설 뽑기권'; dd = '전설 공룡알 뽑기 1회! (희귀)'; card.classList.add('legend'); }
      else { const it = DG.ITEMS[rw.id]; ico = it.ico; nm = it.name + (rw.qty > 1 ? ' ×' + rw.qty : ''); dd = it.desc; }
      card.innerHTML = `<div class="ico">${ico}</div><div class="rn">${nm}</div><div class="rd">${dd}</div>`;
      card.addEventListener('click', () => applyReward(rw));
      grid.appendChild(card);
    });
    m.appendChild(grid);
    U.openOverlay(m);
  }

  function applyReward(rw) {
    U.closeOverlay();
    DG.Audio.sfx('reward');
    if (rw.type === 'heal') { DG.State.healAll(); U.toast('파티 전원 회복!'); nextStage(); }
    else if (rw.type === 'legendTicket') { DG.State.addLegendTicket(1); U.toast('★ 전설 뽑기권 획득!'); nextStage(); }
    else if (rw.type === 'item') { DG.State.addItem(rw.id, rw.qty || 1); U.toast(`${DG.ITEMS[rw.id].name} 획득!`); nextStage(); }
    else if (rw.type === 'boost') chooseBoostTarget(rw);
  }

  function chooseBoostTarget(rw) {
    const it = DG.ITEMS[rw.id];
    const m = U.el('div', 'modal');
    m.appendChild(U.el('h2', '', it.name));
    m.appendChild(U.el('div', 'dim', `${DG.STAT_LABEL[it.stat]} +${it.amount} 를 적용할 동료를 선택하세요.`));
    const list = U.el('div', 'party-list');
    DG.State.get().party.forEach((e) => {
      const sp = DG.DINO_MAP[e.id];
      const st = DG.Entity.stats(e);
      const row = U.el('div', 'party-row');
      row.appendChild(U.spriteEl(sp, 44));
      row.appendChild(U.el('div', 'nm', `${sp.name} <span class="dim">Lv.${e.level} · ${DG.STAT_LABEL[it.stat]} ${st[it.stat]}</span>`));
      row.appendChild(U.btn('적용', 'sm gold', () => {
        DG.Entity.applyBoost(e, it.stat, it.amount);
        U.toast(`${sp.name} ${DG.STAT_LABEL[it.stat]} +${it.amount}!`);
        U.closeOverlay(); nextStage();
      }));
      list.appendChild(row);
    });
    m.appendChild(list);
    U.openOverlay(m);
  }

  function nextStage() {
    const cleared = DG.State.get().stage;     // 방금 클리어한 스테이지
    DG.State.advanceStage();
    // 스테이지 클리어 회복: 10단위(보스)마다 완전 회복, 그 외엔 일부 회복
    if (cleared % 10 === 0) { DG.State.healAll(); DG.Audio.sfx('heal'); U.toast('🏥 ' + cleared + '스테이지 돌파! 파티 전원 완전 회복!'); }
    else { DG.State.healParty(0.3); U.toast('💚 스테이지 클리어 — 파티 체력 일부 회복'); }
    startEncounter(false);
  }

  /* ---------- 홈으로 나가기 (게임 중) ---------- */
  function confirmExit() {
    const m = U.el('div', 'modal');
    m.appendChild(U.el('h2', '', '홈으로 나가기'));
    m.appendChild(U.el('div', 'dim', DG.Account.isGuest()
      ? '⚠ 비회원은 진행이 저장되지 않습니다. 정말 홈으로 나가시겠습니까?'
      : '현재까지의 진행이 저장됩니다. 홈으로 나가시겠습니까?'));
    const row = U.el('div', 'row');
    row.appendChild(U.btn('나가기', 'danger grow', () => { U.closeOverlay(); exitToHome(); }));
    row.appendChild(U.btn('취소', 'grow', U.closeOverlay));
    m.appendChild(row);
    U.openOverlay(m);
  }
  function exitToHome() {
    ended = true; busy = true;
    DG.State.save();              // 현재 진행 저장(회원) — 게스트는 무효
    if (scene) scene.stop();
    title();
  }

  /* ---------- 게임 오버 / 승리 ---------- */
  function gameOver() {
    ended = true; scene && scene.stop(); DG.Audio.stopBgm();
    const s = DG.State.get();
    const reached = s.stage;
    const endless = s.mode === 'endless';
    DG.State.endRun();
    const best = endless ? DG.State.get().bestEndless : DG.State.get().best;
    const root = U.el('div', 'gameover');
    root.appendChild(U.el('h1', '', 'GAME OVER'));
    root.appendChild(U.el('div', '', `${endless ? '무제한 모드 · ' : ''}스테이지 <span class="title-deco">${reached}</span> 에서 모든 동료가 쓰러졌다.`));
    root.appendChild(U.el('div', 'dim', `${endless ? '무제한' : '일반'} 최고 기록: 스테이지 ${best || 0}`));
    const menu = U.el('div', 'title-menu');
    menu.appendChild(U.btn('새 게임 시작', 'gold', modeSelect));
    menu.appendChild(U.btn('타이틀로', '', title));
    root.appendChild(menu);
    U.setScreen(root);
  }

  function victory() {
    ended = true; scene && scene.stop();
    DG.State.endRun();
    const root = U.el('div', 'gameover');
    root.appendChild(U.el('h1', '', '🏆 클리어!'));
    root.appendChild(U.el('div', '', '100 스테이지를 모두 정복했다! 진정한 공룡의 지배자!'));
    root.appendChild(U.el('div', 'dim', `포획한 동료 ${DG.State.get().party.length}마리와 함께.`));
    const menu = U.el('div', 'title-menu');
    menu.appendChild(U.btn('새 게임 시작', 'gold', modeSelect));
    menu.appendChild(U.btn('타이틀로', '', title));
    root.appendChild(menu);
    U.setScreen(root);
  }

  return { splash, title, starterSelect, startEncounter };
})();
