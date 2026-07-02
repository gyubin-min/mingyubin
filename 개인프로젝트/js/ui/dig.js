/* ===========================================================
   발굴 포획 미니게임 (시스템 ①)
   - 야생 공룡을 "정밀하게 캐내어" 복원(포획)한다.
   - 난이도는 오직 먹이사슬 위치로 설명: 초식은 관대, 최상위 포식자는 빡빡(+선행 약화).
   - 3번의 정밀 타격 평균 정확도 → 성공 여부 & 개체값(IV).
   - 발굴 도구(net_*)는 "정밀 구역"을 넓혀 더 쉽고 더 좋은 개체값을 얻게 한다.
   DG.Dig.open(opts) → Promise<{success, accuracy, cancelled}>
     opts: { species, tier:'herb'|'carn'|'apex', tool:{bonus}, }
   =========================================================== */
DG.Dig = (function () {
  const U = DG.UI;

  function open(opts) {
    return new Promise(resolve => {
      const tier = opts.tier;
      const tune = DG.Battle.digTuning(tier);
      const toolBonus = (opts.tool && opts.tool.bonus) || 1;
      const zoneW = Math.min(0.92, tune.width * Math.sqrt(toolBonus));
      const speed = tune.speed;

      const scores = [];
      let remaining = 3, done = false, raf = null;
      let pos = 0, dir = 1, last = 0;
      const zone = { c: 0.5, h: zoneW / 2 };

      // ----- DOM -----
      const m = U.el('div', 'modal dig-modal');
      m.appendChild(U.el('h2', '', '🦴 화석 발굴'));
      const tierLabel = DG.FOODCHAIN_LABEL[tier];
      const hint = ({
        herb: '초식 공룡이라 발굴이 수월하다.',
        carn: '중간 포식자다. 침착하게 노려라.',
        apex: '최상위 포식자다! 구역이 좁고 빠르다.'
      })[tier];
      m.appendChild(U.el('div', 'dig-tier', `${tierLabel} — <span class="dim">${hint}</span>`));

      // 발굴 현장(스프라이트가 캐낼수록 드러남)
      const site = U.el('div', 'dig-site');
      const spr = U.spriteEl(opts.species, 150);
      spr.classList.add('dig-fossil');
      const rock = U.el('div', 'dig-rock');
      site.appendChild(spr); site.appendChild(rock);
      m.appendChild(site);

      // 타격 결과 점
      const dots = U.el('div', 'dig-dots');
      for (let i = 0; i < 3; i++) dots.appendChild(U.el('span', 'dig-dot'));
      m.appendChild(dots);

      // 정밀 구역 트랙
      const track = U.el('div', 'dig-track');
      const zoneEl = U.el('div', 'dig-zone');
      const marker = U.el('div', 'dig-marker');
      track.appendChild(zoneEl); track.appendChild(marker);
      m.appendChild(track);

      const status = U.el('div', 'dig-status dim center', '정밀 구역(초록)에 표시기가 들어올 때 캐세요!');
      m.appendChild(status);

      const row = U.el('div', 'row');
      const digBtn = U.btn('⛏ 캐기!', 'gold grow', strike);
      const cancelBtn = U.btn('그만두기', 'sm', cancel);
      row.appendChild(digBtn); row.appendChild(cancelBtn);
      m.appendChild(row);

      U.openOverlay(m);
      placeZone();
      raf = requestAnimationFrame(loop);
      document.addEventListener('keydown', onKey);

      // ----- 로직 -----
      function placeZone() {
        const c = DG.rng.range(zone.h, 1 - zone.h);
        zone.c = c;
        zoneEl.style.left = (c - zone.h) * 100 + '%';
        zoneEl.style.width = zone.h * 2 * 100 + '%';
      }
      function loop(ts) {
        if (done) return;
        const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
        pos += dir * speed * dt;
        if (pos >= 1) { pos = 1; dir = -1; }
        if (pos <= 0) { pos = 0; dir = 1; }
        marker.style.left = pos * 100 + '%';
        raf = requestAnimationFrame(loop);
      }
      function strike() {
        if (done) return;
        const dist = Math.abs(pos - zone.c);
        const sc = dist <= zone.h ? (1 - dist / zone.h) : 0;
        scores.push(sc);
        const idx = 3 - remaining;
        const dot = dots.children[idx];
        dot.classList.add(sc >= 0.66 ? 'great' : sc > 0 ? 'ok' : 'miss');
        // 발굴 연출: 캐낸 만큼 암석이 벗겨짐
        const done3 = scores.length;
        rock.style.clipPath = `inset(0 0 ${Math.round(done3 / 3 * 100)}% 0)`;
        spark();
        status.textContent = sc >= 0.66 ? '정확하다!' : sc > 0 ? '나쁘지 않다.' : '빗나갔다...';
        remaining--;
        if (remaining <= 0) finish();
        else placeZone();
      }
      function finish() {
        done = true; cleanup();
        const acc = scores.reduce((a, b) => a + b, 0) / scores.length;
        const success = acc >= tune.threshold;
        status.innerHTML = success
          ? `<span style="color:var(--hp)">복원 성공! ${DG.Entity.ivGrade(acc)}</span>`
          : `<span style="color:var(--danger)">복원 실패…</span>`;
        digBtn.disabled = true;
        setTimeout(() => { U.closeOverlay(); resolve({ success, accuracy: acc }); }, 950);
      }
      function cancel() {
        if (done) return; done = true; cleanup(); U.closeOverlay();
        resolve({ cancelled: true });
      }
      function cleanup() { if (raf) cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); }
      function onKey(e) { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); strike(); } }
      function spark() {
        const s = U.el('div', 'dig-spark');
        s.style.left = pos * 100 + '%';
        track.appendChild(s);
        setTimeout(() => s.remove(), 300);
      }
    });
  }

  return { open };
})();
