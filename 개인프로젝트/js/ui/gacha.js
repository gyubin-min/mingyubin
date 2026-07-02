/* ===========================================================
   공룡알 뽑기 UI — 전체 화면 + 알 픽셀아트 + 부화 연출
   DG.GachaUI.open() 로 진입.
   =========================================================== */
DG.GachaUI = (function () {
  const U = DG.UI;

  function shade(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const ch = i => Math.max(0, Math.min(255, parseInt(c.slice(i, i + 2), 16) + amt)).toString(16).padStart(2, '0');
    return '#' + ch(0) + ch(2) + ch(4);
  }

  // 픽셀 공룡알 캔버스(등급 색)
  function eggCanvas(color, px) {
    const GW = 14, GH = 18, cell = Math.max(3, Math.round(px / GW));
    const cv = document.createElement('canvas'); cv.width = GW * cell; cv.height = GH * cell;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const cxg = GW / 2, cyg = GH / 2 + 0.5, rw = GW / 2 - 0.6, rh = GH / 2 - 0.6;
    const dark = shade(color, -55), light = shade(color, 45), spot = shade(color, -80);
    const mask = [];
    for (let gy = 0; gy < GH; gy++) {
      const ny = (gy + 0.5 - cyg) / rh; const row = [];
      if (Math.abs(ny) <= 1) {
        let hw = rw * Math.sqrt(1 - ny * ny);
        if (ny < 0) hw *= (1 + ny * 0.22);            // 위쪽을 좁게 → 달걀 모양
        for (let gx = 0; gx < GW; gx++) row.push(Math.abs(gx + 0.5 - cxg) <= hw);
      } else { for (let gx = 0; gx < GW; gx++) row.push(false); }
      mask.push(row);
    }
    const R = (gx, gy, c) => { x.fillStyle = c; x.fillRect(gx * cell, gy * cell, cell, cell); };
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
      if (!mask[gy][gx]) continue;
      let c = color;
      if (gx > cxg + 1 && gy > cyg) c = shade(color, -24);    // 우하단 음영
      if (gx < cxg - 1 && gy < cyg - 2) c = light;            // 좌상단 하이라이트
      R(gx, gy, c);
    }
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
      if (!mask[gy][gx]) continue;
      const edge = !(mask[gy - 1] && mask[gy - 1][gx]) || !(mask[gy + 1] && mask[gy + 1][gx]) || !mask[gy][gx - 1] || !mask[gy][gx + 1];
      if (edge) R(gx, gy, dark);
    }
    [[4, 6], [9, 9], [6, 12], [9, 5], [5, 14]].forEach(([gx, gy]) => { if (mask[gy] && mask[gy][gx]) R(gx, gy, spot); });
    return cv;
  }

  function tierChip(sp) {
    const c = DG.tierOf(sp);
    const e = U.el('span', 'tier-chip', DG.TIER_LABEL[c]);
    e.style.color = DG.TIER_COLOR[c]; e.style.borderColor = DG.TIER_COLOR[c];
    return e;
  }

  function open() {
    const root = U.el('div', 'gacha');
    const head = U.el('div', 'dex-head');
    head.appendChild(U.el('div', '', `<span class="title-deco">공룡알 뽑기</span> &nbsp; <span class="gr-bal">⬡ ${DG.State.points()} P · 전설권 ${DG.State.legendTickets()}</span>`));
    head.appendChild(U.btn('← 뒤로', 'sm', DG.Screens.title));
    root.appendChild(head);
    root.appendChild(U.el('div', 'dim center gacha-help', '스테이지를 깰 때마다 1P 획득 · 전설 뽑기권은 클리어 보상에서 0.5% 확률로 등장'));

    const grid = U.el('div', 'gacha-grid');
    DG.GACHA.types.forEach(t => {
      const card = U.el('div', 'gacha-card');
      card.appendChild(eggCanvas(t.color, 92));
      card.appendChild(U.el('div', 'gacha-name', `${t.label} 뽑기`));
      card.appendChild(U.el('div', 'gacha-cost', t.currency === 'point' ? `${t.cost} P` : '전설 뽑기권 1'));
      const afford = t.currency === 'point' ? DG.State.points() >= t.cost : DG.State.legendTickets() >= 1;
      const btn = U.btn('뽑기', t.key === 'legendary' ? 'gold' : '', () => {
        const ok = t.currency === 'point' ? DG.State.spendPoints(t.cost) : DG.State.spendLegendTicket();
        if (!ok) { U.toast('재화가 부족합니다'); return; }
        reveal(t);
      });
      if (!afford) btn.disabled = true;
      card.appendChild(btn);
      grid.appendChild(card);
    });
    root.appendChild(grid);
    U.setScreen(root);
  }

  // 부화 연출 → 결과 공개
  function reveal(type) {
    const sp = DG.Gacha.roll(type.key);
    const wasNew = !DG.State.isCaught(sp.id);
    DG.State.discoverCaught(sp.id);            // 도감/시작공룡 해금
    let refund = 0;
    if (!wasNew) { refund = type.currency === 'point' ? Math.floor(type.cost / 2) : 25; if (refund) DG.State.addPoints(refund); }

    const m = U.el('div', 'modal gacha-reveal');
    const stage = U.el('div', 'gr-stage');
    const egg = eggCanvas(type.color, 130); egg.className = 'spr gacha-egg';
    stage.appendChild(egg);
    m.appendChild(stage);
    const info = U.el('div', 'gr-info center');
    m.appendChild(info);
    U.openOverlay(m);

    setTimeout(() => {
      U.clear(stage);
      const flash = U.el('div', 'gr-flash'); stage.appendChild(flash);
      const dino = U.spriteEl(sp, 150); dino.classList.add('gr-pop'); stage.appendChild(dino);
      const nameRow = U.el('div', 'gr-name', sp.name); info.appendChild(nameRow);
      const chips = U.el('div', 'row'); chips.style.cssText = 'gap:6px;justify-content:center';
      chips.appendChild(tierChip(sp)); chips.appendChild(U.catChip(sp));
      info.appendChild(chips);
      info.appendChild(U.el('div', wasNew ? 'gr-new' : 'dim',
        wasNew ? 'NEW! 시작 공룡으로 해금되었다!' : `이미 보유 (중복)${refund ? ` · +${refund}P 환급` : ''}`));
      const ok = U.btn('확인', 'gold', () => { U.closeOverlay(); open(); });
      m.appendChild(ok);
    }, 1250);
  }

  return { open, eggCanvas };
})();
