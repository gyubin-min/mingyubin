/* ===========================================================
   전투 씬 렌더러
   - 배경: 상대 공룡의 서식 환경(land/sea/sky)에 맞춰 동적 전환
       land  : 스테이지에 따라 초원→숲→사막 변주
       sea   : 해양 배경(수면/심해)
       sky   : 하늘 배경(구름/노을)
   - 필드: 아군(앞·큼)과 적(뒤·작음) 스프라이트를 그리고
           돌진/피격/기절 등 애니메이션을 트윈으로 처리.
   - 이펙트: DG.Effects 가 만든 객체를 fx 캔버스에 갱신/그림.
   =========================================================== */
DG.Scene = function (bg, field, fx) {
  const W = 480, H = 300;
  [bg, field, fx].forEach(c => { c.width = W; c.height = H; });
  const bctx = bg.getContext('2d'), fctx = field.getContext('2d'), xctx = fx.getContext('2d');
  bctx.imageSmoothingEnabled = false; fctx.imageSmoothingEnabled = false;

  const CELL = 6;
  const ally = { sp: null, entity: null, x: 132, y: 268, scale: 0.62, flip: false, dx: 0, dy: 0, flash: 0, alpha: 1, bob: 0 };
  const enemy = { sp: null, entity: null, x: 356, y: 176, scale: 0.5, flip: true, dx: 0, dy: 0, flash: 0, alpha: 1, bob: 0 };
  // 아군은 코스메틱 포함 개체 스프라이트, 적은 종 스프라이트
  function actorImg(a) { return a.entity ? DG.Sprite.renderEntity(a.entity, CELL) : DG.Sprite.render(a.sp, CELL); }
  let habitat = 'land', stage = 1;
  let effects = [];
  let shake = 0;
  let last = 0, raf = null;
  const tweens = [];

  /* ---------- 배경 ---------- */
  function drawBackground() {
    bctx.clearRect(0, 0, W, H);
    if (habitat === 'sea') drawSea();
    else if (habitat === 'sky') drawSky();
    else drawLand();
  }

  function vgrad(c0, c1) {
    const g = bctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    return g;
  }

  // 픽셀 헬퍼
  function bpx(x, y, w, h, c) { bctx.fillStyle = c; bctx.fillRect(x | 0, y | 0, Math.ceil(w), Math.ceil(h)); }
  function ridge(yBase, amp, freq, ph, color) { // 픽셀 능선(아래로 채움)
    bctx.fillStyle = color;
    for (let x = 0; x <= W; x += 6) bctx.fillRect(x, (yBase + Math.sin(x * freq + ph) * amp) | 0, 6, H);
  }
  function pixCloud(cx, cy, s, c) {
    bctx.fillStyle = c;
    [[-4, 1, 9, 2], [-3, 0, 5, 2], [-1, -1, 4, 2], [2, 0, 4, 2], [0, 1, 5, 2]].forEach(b => bctx.fillRect((cx + b[0] * s) | 0, (cy + b[1] * s) | 0, (b[2] * s) | 0, (b[3] * s) | 0));
  }
  function tree(x, baseY, sc) {
    const h = 64 * sc;
    bpx(x, baseY - h * 0.42, 8, h * 0.42, '#3a2a16');
    bctx.fillStyle = '#13290d';
    [[-20, -h, 34, 18], [-26, -h + 14, 52, 18], [-16, -h + 28, 34, 16]].forEach(b => bctx.fillRect(x + b[0], baseY + b[1], b[2], b[3]));
    bpx(x - 16, baseY - h, 22, 9, '#1f4015');
  }
  function fern(x, baseY, c) { bctx.fillStyle = c; for (let i = 0; i < 5; i++) { bctx.save(); bctx.translate(x, baseY); bctx.rotate((-1 + i * 0.5) * 0.4); bctx.fillRect(0, -32, 3, 32); bctx.restore(); } }
  function cactus(x, baseY) { bpx(x, baseY - 52, 10, 52, '#3a6a3a'); bpx(x - 12, baseY - 36, 12, 8, '#3a6a3a'); bpx(x - 12, baseY - 46, 8, 14, '#3a6a3a'); bpx(x + 10, baseY - 30, 12, 8, '#3a6a3a'); bpx(x + 18, baseY - 42, 8, 16, '#3a6a3a'); }
  function coral(x, baseY, c) { bctx.fillStyle = c; bctx.fillRect(x - 2, baseY - 16, 4, 16); bctx.fillRect(x - 8, baseY - 10, 4, 10); bctx.fillRect(x + 4, baseY - 12, 4, 12); bctx.fillRect(x - 11, baseY - 13, 3, 6); bctx.fillRect(x + 8, baseY - 16, 3, 8); }
  function kelp(x, baseY) { bctx.fillStyle = '#1f5a3a'; for (let i = 0; i < 6; i++) bctx.fillRect((x + Math.sin(i * 1.1 + stage) * 4) | 0, baseY - i * 11, 4, 11); }

  function drawLand() {
    const phase = stage <= 33 ? 0 : stage <= 66 ? 1 : 2;
    const P = [
      { sky: ['#a6cdda', '#dcecc6'], far: '#5e7e6e', hill: '#3c5e3c', g: ['#4c7030', '#2a401a'], tex: '#5e8e38' },
      { sky: ['#2c3c2c', '#5c7c4c'], far: '#1f3a24', hill: '#142a14', g: ['#26401e', '#10200c'], tex: '#2f5a22' },
      { sky: ['#e8a85a', '#f2d79c'], far: '#9a6638', hill: '#7a4a28', g: ['#caa86b', '#7a5230'], tex: '#dcbb7c' }
    ][phase];
    bctx.fillStyle = vgrad(P.sky[0], P.sky[1]); bctx.fillRect(0, 0, W, H * 0.66);
    // 태양/햇무리
    const sx = phase === 2 ? 360 : 100;
    bctx.fillStyle = 'rgba(255,243,205,.45)'; bctx.beginPath(); bctx.arc(sx, 66, 44, 0, 7); bctx.fill();
    bctx.fillStyle = phase === 2 ? '#ffe1a2' : '#fff7e2'; bctx.beginPath(); bctx.arc(sx, 66, 25, 0, 7); bctx.fill();
    // 먼 산 + 가까운 언덕
    DG.rng.seed(stage * 7 + 11);
    ridge(H * 0.5, 18, 0.03, stage, P.far);
    ridge(H * 0.6, 13, 0.05, stage * 1.3, P.hill);
    // 화산(사막)
    if (phase === 2) {
      bctx.fillStyle = '#5a3320'; bctx.beginPath(); bctx.moveTo(300, H * 0.6); bctx.lineTo(360, 150); bctx.lineTo(420, H * 0.6); bctx.closePath(); bctx.fill();
      bpx(351, 150, 18, 9, '#ff7a3a');
      bctx.fillStyle = 'rgba(120,112,102,.5)'; for (let i = 0; i < 5; i++) bpx(352 - i * 2, 150 - 18 - i * 16, 16 + i * 4, 12, 'rgba(120,112,102,.5)');
    }
    // 지면
    bctx.fillStyle = vgrad(P.g[0], P.g[1]); bctx.fillRect(0, H * 0.6, W, H * 0.4);
    bpx(0, H * 0.6, W, 4, P.tex);
    // 텍스처
    bctx.fillStyle = P.tex;
    for (let i = 0; i < 150; i++) { const x = DG.rng.float() * W, y = H * 0.62 + DG.rng.float() * H * 0.36; if (phase === 2) bctx.fillRect(x | 0, y | 0, 2, 2); else bctx.fillRect(x | 0, y | 0, 2, DG.rng.range(3, 6) | 0); }
    // 식생
    if (phase === 0) { fern(66, H * 0.64, '#3a6a2a'); fern(W - 86, H * 0.68, '#2f5a22'); for (let i = 0; i < 9; i++) bpx(28 + i * 52, H * 0.7 + (i % 2) * 6, 3, 3, '#ff7aa0'); }
    else if (phase === 1) { for (let i = 0; i < 7; i++) tree(14 + i * 70, H * 0.6, 0.8 + (i % 3) * 0.18); }
    else { cactus(60, H * 0.6); cactus(W - 80, H * 0.62); bpx(W * 0.5, H * 0.72, 44, 16, '#6b4d2e'); bpx(W * 0.5 + 6, H * 0.7, 26, 10, '#7d5e38'); }
  }

  function drawSea() {
    bctx.fillStyle = vgrad('#1c5478', '#04101c'); bctx.fillRect(0, 0, W, H);
    bctx.globalAlpha = 0.10; bctx.fillStyle = '#bfe8ff';
    for (let i = 0; i < 7; i++) { bctx.beginPath(); bctx.moveTo(50 + i * 70, 0); bctx.lineTo(20 + i * 70, H); bctx.lineTo(82 + i * 70, H); bctx.closePath(); bctx.fill(); }
    bctx.globalAlpha = 1;
    // 수면 잔물결
    for (let x = 0; x < W; x += 8) bpx(x, 6 + Math.sin(x * 0.1 + stage) * 3, 6, 2, 'rgba(190,232,255,.25)');
    // 거품
    DG.rng.seed(stage * 13 + 3);
    for (let i = 0; i < 54; i++) { const s = DG.rng.range(1, 3) | 0; bpx(DG.rng.float() * W, DG.rng.float() * H, s, s, 'rgba(200,238,255,.5)'); }
    // 해저
    bctx.fillStyle = '#0c2638'; bctx.beginPath(); bctx.moveTo(0, H); bctx.lineTo(0, H * 0.8);
    for (let x = 0; x <= W; x += 20) bctx.lineTo(x, H * 0.8 + Math.sin(x * 0.04 + stage) * 10);
    bctx.lineTo(W, H); bctx.closePath(); bctx.fill();
    bpx(0, H * 0.8, W, 3, '#16364a');
    // 바위 + 산호 + 해초 + 물고기
    bpx(40, H * 0.86, 46, 44, '#0a1e2c'); bpx(W - 92, H * 0.84, 62, 50, '#0a1e2c');
    coral(122, H * 0.86, '#e8728a'); coral(W - 150, H * 0.85, '#e8a24a'); coral(W * 0.5, H * 0.88, '#9a6be8');
    for (let i = 0; i < 6; i++) kelp(30 + i * 80, H * 0.93);
    bctx.fillStyle = 'rgba(10,30,44,.7)';
    [[W * 0.3, H * 0.4], [W * 0.66, H * 0.55], [W * 0.45, H * 0.3]].forEach(f => { bctx.fillRect(f[0], f[1], 10, 5); bctx.fillRect(f[0] - 4, f[1] + 1, 4, 3); });
  }

  function drawSky() {
    const phase = stage <= 50 ? 0 : 1;
    bctx.fillStyle = phase ? vgrad('#e89a5b', '#5a3a6a') : vgrad('#6ab0e8', '#cfe8f5'); bctx.fillRect(0, 0, W, H);
    const sx = phase ? 380 : 90;
    bctx.fillStyle = phase ? 'rgba(255,200,120,.45)' : 'rgba(255,255,220,.5)'; bctx.beginPath(); bctx.arc(sx, 80, 50, 0, 7); bctx.fill();
    bctx.fillStyle = phase ? '#ffd36b' : '#fff7d8'; bctx.beginPath(); bctx.arc(sx, 80, 27, 0, 7); bctx.fill();
    // 먼 산봉우리(아래 2겹)
    ridge(H * 0.78, 14, 0.04, 0, phase ? '#3a2240' : '#2a4a6a');
    ridge(H * 0.86, 10, 0.06, 2, phase ? '#4a2e50' : '#37607f');
    // 새 떼
    bctx.fillStyle = 'rgba(0,0,0,.4)';
    for (let i = 0; i < 5; i++) { const bx = 60 + i * 72, by = 48 + (i % 2) * 22; bctx.fillRect(bx, by, 3, 2); bctx.fillRect(bx + 3, by - 2, 3, 2); bctx.fillRect(bx + 6, by, 3, 2); }
    // 구름(픽셀, 다층)
    DG.rng.seed(stage * 5 + 9);
    const cc = phase ? 'rgba(255,225,200,.92)' : 'rgba(255,255,255,.94)';
    for (let i = 0; i < 5; i++) pixCloud(DG.rng.float() * W, 36 + DG.rng.float() * 150, 8, cc);
  }

  /* ---------- 스프라이트 그리기 ---------- */
  function drawActor(a) {
    if (!a.sp || a.alpha <= 0) return;
    const img = actorImg(a);
    const sc = a.scale * (a.sp.size || 1);
    const dw = img.width * sc, dh = img.height * sc;
    const cx = a.x + a.dx, cy = a.y + a.dy + a.bob;
    fctx.save();
    fctx.globalAlpha = a.alpha;
    // 그림자
    fctx.globalAlpha = a.alpha * 0.3; fctx.fillStyle = '#000';
    fctx.beginPath(); fctx.ellipse(cx, a.y + 4, dw * 0.32, 8, 0, 0, Math.PI * 2); fctx.fill();
    fctx.globalAlpha = a.alpha;
    fctx.translate(cx, cy);
    if (a.flip) fctx.scale(-1, 1);
    fctx.drawImage(img, -dw / 2, -dh, dw, dh);
    if (a.flash > 0) {
      fctx.globalCompositeOperation = 'source-atop';
      fctx.globalAlpha = a.flash * a.alpha;
      fctx.fillStyle = '#fff';
      fctx.fillRect(-dw / 2, -dh, dw, dh);
    }
    fctx.restore();
    fctx.globalAlpha = 1; fctx.globalCompositeOperation = 'source-over';
  }

  function actorCenter(a) {
    const img = actorImg(a);
    const sc = a.scale * (a.sp.size || 1);
    return { x: a.x + a.dx, y: a.y + a.dy + a.bob - img.height * sc / 2 };
  }

  /* ---------- 루프 ---------- */
  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    // 트윈
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i]; tw.t += dt;
      const p = Math.min(1, tw.t / tw.dur);
      tw.step(tw.ease ? tw.ease(p) : p);
      if (p >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
    }
    // 아이들 보빙
    const time = ts / 1000;
    ally.bob = Math.sin(time * 2) * 2;
    enemy.bob = Math.sin(time * 2.4 + 1) * (habitat === 'land' ? 2 : 4);
    if (ally.flash > 0) ally.flash = Math.max(0, ally.flash - dt * 4);
    if (enemy.flash > 0) enemy.flash = Math.max(0, enemy.flash - dt * 4);
    if (shake > 0) shake = Math.max(0, shake - dt * 60);

    // 렌더
    fctx.clearRect(0, 0, W, H);
    const sx = shake > 0 ? (DG.rng.float() - 0.5) * shake : 0;
    const sy = shake > 0 ? (DG.rng.float() - 0.5) * shake : 0;
    fctx.save(); fctx.translate(sx, sy);
    // 뒤(적) 먼저, 앞(아군) 나중
    drawActor(enemy); drawActor(ally);
    fctx.restore();

    // 이펙트
    xctx.clearRect(0, 0, W, H);
    for (let i = effects.length - 1; i >= 0; i--) {
      effects[i].update(dt); effects[i].draw(xctx);
      if (effects[i].dead) effects.splice(i, 1);
    }
    raf = requestAnimationFrame(frame);
  }

  function tween(obj, prop, to, dur, ease) {
    return new Promise(res => {
      const from = obj[prop];
      tweens.push({ t: 0, dur, ease, step: p => { obj[prop] = from + (to - from) * p; }, done: res });
    });
  }
  const easeOut = p => 1 - (1 - p) * (1 - p);
  const easeInOut = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

  /* ---------- 공개 API ---------- */
  return {
    canvasW: W, canvasH: H,
    setBackground(hab, stg) { habitat = hab; stage = stg; drawBackground(); },
    setAlly(sp, entity) {
      ally.sp = sp; ally.entity = entity || null; ally.alpha = 1; ally.dx = ally.dy = 0;
      // 아군도 서식 환경에 맞춰: 육지=지면, 바다=수중, 하늘=공중
      ally.y = ({ land: 270, sea: 256, sky: 232 })[sp.habitat] || 268;
    },
    setEnemy(sp) {
      enemy.sp = sp; enemy.entity = null; enemy.alpha = 1; enemy.dx = enemy.dy = 0;
      // 육상 공룡은 땅에, 수생은 물속, 익룡은 공중에 위치
      enemy.y = ({ land: 198, sea: 168, sky: 114 })[sp.habitat] || 176;
    },
    start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } },

    // 공격 모션 + 이펙트 + 피격 플래시. side='ally'|'enemy'
    async attack(side, motion, color) {
      const atk = side === 'ally' ? ally : enemy;
      const tgt = side === 'ally' ? enemy : ally;
      const dir = side === 'ally' ? 1 : -1;
      const selfMotion = (motion === 'roar' || motion === 'buff' || motion === 'guard' || motion === 'heal');

      if (selfMotion) {
        // 제자리 강조(살짝 뜀)
        await tween(atk, 'dy', -10, 0.12, easeOut);
        const c = actorCenter(atk);
        effects.push(...DG.Effects.create(motion, c, c, color));
        await tween(atk, 'dy', 0, 0.25, easeOut);
        await wait(motion === 'roar' ? 360 : 260);
        return;
      }

      if (motion === 'projectile' || motion === 'spray') {
        const from = actorCenter(atk), to = actorCenter(tgt);
        await tween(atk, 'dx', dir * 14, 0.1, easeOut);
        effects.push(...DG.Effects.create(motion, from, to, color));
        tween(atk, 'dx', 0, 0.18, easeOut);
        await wait(320);
        this.hit(side === 'ally' ? 'enemy' : 'ally');
        await wait(160);
        return;
      }

      // 근접: 대상에게 돌진 → 충격 → 복귀
      const lungeTo = side === 'ally'
        ? (tgt.x - atk.x) * 0.55
        : (tgt.x - atk.x) * 0.55;
      const lungeY = (tgt.y - atk.y) * 0.5;
      await tween(atk, 'dx', lungeTo, 0.16, easeOut);
      tween(atk, 'dy', lungeY, 0.16, easeOut);
      const to = actorCenter(tgt);
      effects.push(...DG.Effects.create(motion, actorCenter(atk), to, color));
      this.hit(side === 'ally' ? 'enemy' : 'ally');
      shake = 8;
      await wait(120);
      await Promise.all([tween(atk, 'dx', 0, 0.22, easeInOut), tween(atk, 'dy', 0, 0.22, easeInOut)]);
    },

    hit(side) { const a = side === 'ally' ? ally : enemy; a.flash = 1; },

    async faint(side) {
      const a = side === 'ally' ? ally : enemy;
      await tween(a, 'dy', 26, 0.4, easeOut);
      await tween(a, 'alpha', 0, 0.3);
    },

    async appear(side, sp, entity) {
      const a = side === 'ally' ? ally : enemy;
      a.sp = sp; a.entity = (side === 'ally') ? (entity || null) : null; a.alpha = 0; a.dy = -20;
      this.setBackground(habitat, stage);
      await Promise.all([tween(a, 'alpha', 1, 0.3), tween(a, 'dy', 0, 0.35, easeOut)]);
    },

    // 포획 연출: 적이 빨려 들어가듯 축소/소멸
    async capture(success) {
      const a = enemy;
      const c = actorCenter(a);
      effects.push(...DG.Effects.create('buff', c, c, '#ffcf6b'));
      await tween(a, 'alpha', 0.2, 0.3);
      await wait(300);
      if (success) { await tween(a, 'alpha', 0, 0.3); }
      else { await tween(a, 'alpha', 1, 0.25); }
    },

    async fleeEnemy() { await tween(enemy, 'dx', 200, 0.4, easeOut); enemy.alpha = 0; },
    shakeNow(v) { shake = v || 10; }
  };

  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }
};
