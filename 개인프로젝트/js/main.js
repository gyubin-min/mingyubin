/* ===========================================================
   부트스트랩 — 상태 초기화 후 타이틀 화면 진입
   =========================================================== */
(function () {
  function boot() {
    DG.State.init();
    DG.Account.restore();   // 이전 로그인 복원(있으면)
    // 전역 클릭음 + 오디오 컨텍스트 활성화(자동재생 정책)
    document.addEventListener('pointerdown', function (e) {
      DG.Audio.resume();
      const t = e.target;
      if (t && t.closest && t.closest('.btn, .starter-card, .mode-card, .reward-card, .dex-card, .cz-opt, .gacha-card, .party-row .btn')) DG.Audio.sfx('click');
    }, true);

    // 키보드(키패드) 조작: 전투 액션 메뉴를 숫자키 1~9 로도 실행
    document.addEventListener('keydown', function (e) {
      DG.Audio.resume();
      const overlay = document.getElementById('overlay');
      const overlayOn = overlay && overlay.classList.contains('on');
      const ab = document.getElementById('actionbox');
      if (ab && !overlayOn && /^[1-9]$/.test(e.key)) {
        const btns = ab.querySelectorAll('.btn');
        const b = btns[parseInt(e.key, 10) - 1];
        if (b && !b.disabled) { e.preventDefault(); b.click(); }
      }
    });
    DG.Screens.splash();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
