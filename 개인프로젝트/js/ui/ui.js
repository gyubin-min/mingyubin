/* ===========================================================
   UI 공용 헬퍼 (DOM 생성/토스트/스프라이트 캔버스/스탯바)
   =========================================================== */
DG.UI = (function () {
  const $screen = () => document.getElementById('screen');
  const $overlay = () => document.getElementById('overlay');

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  function setScreen(node) { const sc = $screen(); clear(sc); sc.appendChild(node); }

  function toast(msg) {
    const wrap = document.getElementById('toast-wrap');
    const t = el('div', 'toast', msg);
    wrap.appendChild(t);
    setTimeout(() => t.remove(), 2100);
  }

  function openOverlay(modal) {
    const o = $overlay(); clear(o); o.appendChild(modal); o.classList.add('on');
  }
  function closeOverlay() { $overlay().classList.remove('on'); }

  // 캔버스(스프라이트 소스)를 px 폭의 엘리먼트로
  function canvasEl(img, px, flip) {
    const cv = el('canvas', 'spr');
    const ar = img.height / img.width;
    cv.width = px; cv.height = Math.round(px * ar);
    const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    if (flip) { ctx.translate(cv.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    return cv;
  }
  // 종 스프라이트
  function spriteEl(species, px, flip) { return canvasEl(DG.Sprite.render(species, 5), px, flip); }
  // 개체 스프라이트(코스메틱 포함)
  function spriteEntityEl(entity, px, flip) { return canvasEl(DG.Sprite.renderEntity(entity, 5), px, flip); }
  // 검은 실루엣(도감 미발견)
  function silhouetteEl(species, px, flip) { return canvasEl(DG.Sprite.silhouette(species, 5), px, flip); }

  function catChip(species) {
    return el('span', 'cat cat-' + species.category, DG.CATEGORY_LABEL[species.category]);
  }

  function statBars(stats, max) {
    max = max || 70;
    const box = el('div', '');
    const rows = [['HP', stats.hp, 100], ['공격', stats.atk, max], ['방어', stats.def, max], ['속도', stats.spd, max]];
    for (const [lab, val, mx] of rows) {
      const r = el('div', 'statbar');
      r.appendChild(el('span', 'lab', lab));
      const track = el('div', 'track');
      const fill = el('div', 'fill'); fill.style.width = Math.min(100, val / mx * 100) + '%';
      track.appendChild(fill); r.appendChild(track);
      r.appendChild(el('span', '', String(val)));
      box.appendChild(r);
    }
    return box;
  }

  function btn(label, cls, onClick) {
    const b = el('button', 'btn ' + (cls || ''), label);
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }

  return { el, clear, setScreen, toast, openOverlay, closeOverlay, spriteEl, spriteEntityEl, silhouetteEl, catChip, statBars, btn };
})();
