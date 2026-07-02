/* ===========================================================
   키보드 내비게이션 (마우스와 병행)
   - 방향키(↑↓←→) : 클릭하기 전 포커스 이동
   - 스페이스/엔터  : 확인·선택(포커스된 요소 실행)
   - 백스페이스     : 뒤로가기(뒤로/취소/닫기 버튼 실행)
   ※ 입력창(아이디/별명 등)에 포커스가 있으면 글자 입력을 방해하지 않도록 비활성.
   =========================================================== */
(function () {
  const SEL = '.btn, .starter-card, .dex-card, .mode-card, .reward-card, .gacha-card, .cz-opt, .hpcard';
  let cur = null;

  function vis(el) { return el && el.offsetParent !== null && !el.disabled; }
  function clearMark() { const ms = document.querySelectorAll('.kbd-focus'); for (let i = 0; i < ms.length; i++) ms[i].classList.remove('kbd-focus'); }
  function mark(el) { clearMark(); cur = el || null; if (el) { el.classList.add('kbd-focus'); try { el.scrollIntoView({ block: 'nearest' }); } catch (e) {} } }
  function list() {
    const ov = document.getElementById('overlay');
    const root = (ov && ov.classList.contains('on')) ? ov : document.getElementById('screen');
    if (!root) return [];
    return Array.prototype.slice.call(root.querySelectorAll(SEL)).filter(vis);
  }
  function move(dir) {
    const L = list(); if (!L.length) return;
    let i = cur ? L.indexOf(cur) : -1;
    if (i < 0) i = dir > 0 ? 0 : L.length - 1;
    else i = (i + dir + L.length) % L.length;
    mark(L[i]);
  }
  function backEl() { return list().filter(e => /뒤로|취소|닫기|◀|←/.test(e.textContent || ''))[0]; }

  document.addEventListener('keydown', function (e) {
    const ae = document.activeElement, tag = ae ? ae.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;   // 타이핑 우선
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); move(1); }
    else if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); move(-1); }
    else if (k === 'Enter' || k === ' ' || k === 'Spacebar') {
      if (ae && ae !== document.body && tag !== 'CANVAS') return;   // 네이티브 포커스가 있으면 양보
      if (cur && vis(cur)) { e.preventDefault(); cur.click(); cur = null; clearMark(); }
    }
    else if (k === 'Backspace') { e.preventDefault(); const b = backEl(); if (b) b.click(); }
  });

  // 마우스 사용 시 키보드 하이라이트 정리
  document.addEventListener('pointerdown', function () { cur = null; clearMark(); }, true);
})();
