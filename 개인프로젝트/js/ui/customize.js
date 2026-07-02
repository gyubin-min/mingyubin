/* ===========================================================
   커스터마이즈(꾸미기) 모달 — 종(species)별 영구 스킨
   - 머리/상의/하의/신발 + 별명을 종 단위로 저장(DG.State.skin).
   - 한 번 꾸미면 그 공룡을 시작 공룡으로 고르거나 새로 잡아도 그대로 반영.
   - 신발류는 다리 수에 맞춰(2족/4족/꼬리) 스프라이트에서 자동 배치.
   DG.Customize.open(idOrEntity, { doneLabel, onDone })
   =========================================================== */
DG.Customize = (function () {
  const U = DG.UI;

  function open(target, opts) {
    opts = opts || {};
    const id = (typeof target === 'string') ? target : target.id;
    const sp = DG.DINO_MAP[id];
    const skin = DG.State.skin(id);          // {cos, nick} (없으면 생성)
    let cat = 'head';

    const m = U.el('div', 'modal customize-modal');
    m.appendChild(U.el('h2', '', '공룡 꾸미기'));

    const head = U.el('div', 'cz-head');
    const preview = U.el('div', 'cz-preview');
    const side = U.el('div', 'cz-side');
    side.appendChild(U.el('div', 'cz-species', `${sp.name} <span class="dim">${DG.TIER_LABEL[DG.tierOf(sp)]}</span>`));
    const nickWrap = U.el('label', 'cz-nick');
    nickWrap.appendChild(U.el('span', 'dim', '별명'));
    const input = U.el('input', 'cz-nick-input');
    input.type = 'text'; input.maxLength = 10;
    input.value = skin.nick && skin.nick.trim() ? skin.nick : sp.name;
    input.placeholder = sp.name;
    input.addEventListener('input', () => { skin.nick = input.value; DG.State.save(); });
    nickWrap.appendChild(input);
    side.appendChild(nickWrap);
    side.appendChild(U.el('div', 'dim cz-hint', '카테고리를 골라 꾸며보세요 · 신발은 발 수에 맞게 적용'));
    head.appendChild(preview); head.appendChild(side);
    m.appendChild(head);

    const tabs = U.el('div', 'cz-tabs');
    DG.COSMETIC_CATS.forEach(c => {
      const t = U.btn(c.label, 'sm', () => { cat = c.key; renderTabs(); renderOptions(); });
      t.dataset.k = c.key;
      tabs.appendChild(t);
    });
    m.appendChild(tabs);

    const optWrap = U.el('div', 'cz-options scroll');
    m.appendChild(optWrap);
    m.appendChild(U.btn(opts.doneLabel || '완료', 'gold', () => { U.closeOverlay(); if (opts.onDone) opts.onDone(); }));
    U.openOverlay(m);

    function refreshPreview() { U.clear(preview); preview.appendChild(U.spriteEntityEl({ id }, 150)); }
    function renderTabs() { [...tabs.children].forEach(t => { t.className = 'btn sm' + (t.dataset.k === cat ? ' gold' : ''); }); }
    function renderOptions() {
      U.clear(optWrap);
      const cur = skin.cos[cat] || 'none';
      DG.COSMETICS[cat].forEach(o => {
        const card = U.el('div', 'cz-opt' + (o.id === cur ? ' sel' : ''));
        const sw = U.el('div', 'cz-swatch');
        if (o.id === 'none') sw.appendChild(U.el('span', 'cz-none', '✕'));
        else sw.appendChild(DG.Sprite.cosmeticSwatch(cat, o.id, 44));
        card.appendChild(sw);
        card.appendChild(U.el('div', 'cz-opt-name', o.name));
        card.addEventListener('click', () => {
          skin.cos[cat] = o.id; DG.State.save();
          refreshPreview(); renderOptions();
        });
        optWrap.appendChild(card);
      });
    }

    refreshPreview(); renderTabs(); renderOptions();
  }

  return { open };
})();
