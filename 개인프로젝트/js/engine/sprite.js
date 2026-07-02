/* ===========================================================
   절차적 픽셀 스프라이트 렌더러
   - 공룡마다 손으로 이미지를 만들지 않고, 해부학 '골격 틀(body plan)'을
     블록으로 그려 종별 실루엣이 명확히 구분되게 한다.
   - 공룡은 항상 '오른쪽'을 보도록 그리며, 적은 좌우 반전.
   - render() 는 오프스크린 캔버스를 반환(캐시됨). 전투 씬이 이 캔버스를
     위치/스케일만 바꿔 그려서 애니메이션한다.
   가상 그리드: GW x GH (셀 단위). cell = 셀당 픽셀 크기.
   =========================================================== */
DG.Sprite = (function () {
  const GW = 48, GH = 34;
  const cache = {};

  // 색 보정(밝게/어둡게) — 골판/그림자용
  function shade(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    let r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
    r = Math.max(0, Math.min(255, r + amt));
    g = Math.max(0, Math.min(255, g + amt));
    b = Math.max(0, Math.min(255, b + amt));
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function painter(ctx, cell) {
    return {
      R(x, y, w, h, color) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x * cell), Math.round(y * cell), Math.ceil(w * cell), Math.ceil(h * cell));
      },
      eye(x, y, light) {
        this.R(x, y, 1.6, 1.6, '#0a0a0a');
        this.R(x + 0.2, y + 0.2, 0.7, 0.7, light || '#fff');
      }
    };
  }

  /* 각 plan(p, col): p=painter, col={a,b,c,belly} ; dark=음영 */
  const PLANS = {
    /* ---- 거대 수각류 (머리/주둥이 크기 가변) ---- */
    theropod(p, col, pr) {
      pr = pr || {};
      const d = shade(col.a, -34);
      const hh = 8 * (pr.head || 1);            // 머리 높이(깊이)
      const slen = 12 * (pr.snout || 1);        // 머리/주둥이 가로 길이
      const topY = 13 - hh;                      // 턱선(y13) 고정, 머리를 위로 키움
      // 꼬리
      p.R(2, 15, 7, 4, d); p.R(7, 14, 6, 5, col.a); p.R(11, 13, 5, 7, col.a);
      // 몸통
      p.R(14, 11, 13, 10, col.a); p.R(15, 17, 11, 4, col.belly);
      p.R(14, 11, 13, 2, shade(col.a, 18));
      // 다리
      p.R(21, 18, 4, 8, d); p.R(20, 25, 5, 3, d);
      p.R(16, 18, 4, 10, col.a); p.R(15, 27, 5, 3, shade(col.a, -10));
      // 작은 앞발
      p.R(25, 15, 3, 2, col.b); p.R(27, 15, 1, 3, col.c);
      // 목
      p.R(25, Math.min(8, topY + 3), 5, 13 - Math.min(8, topY + 3), col.a);
      // 머리 + 턱(가변)
      p.R(28, topY, slen, hh, col.a);
      p.R(30, 11, slen - 2, 3, col.b);
      p.R(28 + slen - 2, topY + 1, 3, 3, shade(col.a, -10));
      for (let i = 0; i < 5; i++) p.R(31 + i * ((slen - 4) / 5), 11, 0.7, 1.1, '#f4f0e0');
      p.eye(28 + slen * 0.55, topY + Math.min(2.5, hh * 0.32), col.c);
    },

    /* ---- 랩터 (벨로/데이노/유타/딜로/콤프소) ---- */
    raptor(p, col) {
      const d = shade(col.a, -34);
      // 긴 빳빳한 꼬리
      p.R(1, 14, 11, 2.4, col.a); p.R(10, 13.5, 5, 3, col.a);
      // 날렵한 몸통
      p.R(14, 11, 9, 7, col.a); p.R(15, 15, 8, 3, col.belly);
      // 다리(낫 발톱 강조)
      p.R(18, 16, 3, 8, d); p.R(16, 23, 5, 2, d); p.R(20, 22, 2.5, 1.2, col.c); // 낫발톱
      p.R(15, 16, 3, 9, col.a); p.R(13, 24, 5, 2, shade(col.a, -10)); p.R(17, 23, 2.4, 1.2, col.c);
      // 앞발
      p.R(21, 13, 3, 2, col.b); p.R(23, 13, 1.4, 2.4, col.c);
      // 목 + 머리(작고 길쭉)
      p.R(22, 7, 4, 6, col.a);
      p.R(25, 6, 9, 5, col.a); p.R(31, 9, 4, 2, col.b); // 주둥이/턱
      p.R(33, 6.5, 2, 2, shade(col.a, -10));
      for (let i = 0; i < 4; i++) p.R(28 + i * 1.3, 9, 0.5, 0.8, '#f4f0e0');
      p.eye(30, 7, col.c);
    },

    /* ---- 스피노사우루스/바리오닉스 (등 돛 + 악어 주둥이) ---- */
    spinosaur(p, col) {
      const d = shade(col.a, -34);
      // 등 돛(특징)
      for (let i = 0; i < 7; i++) {
        const sx = 13 + i * 2, h = 6 - Math.abs(i - 3) * 0.8;
        p.R(sx, 11 - h, 1.6, h, col.c);
      }
      // 꼬리(길고 납작)
      p.R(2, 15, 9, 3, col.a); p.R(9, 14, 5, 4, col.a);
      // 몸통
      p.R(13, 11, 14, 8, col.a); p.R(14, 16, 12, 3, col.belly);
      // 다리
      p.R(20, 17, 4, 8, d); p.R(19, 24, 5, 2.5, d);
      p.R(15, 17, 4, 9, col.a); p.R(14, 25, 5, 2.5, shade(col.a, -10));
      // 목
      p.R(26, 8, 5, 6, col.a);
      // 길쭉한 악어형 머리
      p.R(29, 7, 13, 4.5, col.a); p.R(33, 11, 9, 2.5, col.b);
      for (let i = 0; i < 6; i++) p.R(34 + i * 1.3, 11, 0.6, 1, '#f4f0e0');
      p.eye(32, 8, col.c);
    },

    /* ---- 용각류 (목 길이/각도 가변) ---- */
    sauropod(p, col, pr) {
      pr = pr || {};
      const d = shade(col.a, -30);
      const nlen = pr.neck || 1;                         // 목 길이 배율
      const up = (pr.neckUp != null) ? pr.neckUp : 0.8;  // 1=수직(브라키오), 0.3=수평(디플로)
      // 꼬리
      p.R(0, 18, 8, 2.5, col.a); p.R(6, 16, 6, 3, col.a);
      // 몸통
      p.R(10, 13, 18, 11, col.a); p.R(12, 20, 14, 4, col.belly);
      p.R(10, 13, 18, 2, shade(col.a, 16));
      // 네 기둥 다리
      p.R(12, 22, 4, 8, d); p.R(22, 22, 4, 8, d);
      p.R(15, 23, 4.2, 8, col.a); p.R(24, 23, 4.2, 8, col.a);
      // 목(파라메트릭): 몸통 우상단에서 머리까지 보간한 분절
      const bx = 25, by = 12;
      const hx = 30 + 9 * nlen * (1 - up * 0.45);
      const hy = Math.max(0.5, 12 - (3 + 9 * nlen) * up);
      const N = Math.max(3, Math.round(3 + 5 * nlen));
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), x = bx + (hx - bx) * t, y = by + (hy - by) * t;
        p.R(x - 0.2, y, 4.4, 4.4, col.a);
        if (pr.neckSpines) p.R(x + 0.4, y - 2.2, 1, 2.4, col.c);  // 목 가시(아마르가사우루스)
      }
      // 작은 머리
      p.R(hx, hy - 0.5, 6, 4, col.a); p.R(hx + 5, hy + 1, 2.6, 2, col.b);
      p.eye(hx + 3, hy + 0.5, col.c);
    },

    /* ---- 각룡 (트리케라톱스/스티라코/파키리노) ---- */
    ceratopsian(p, col) {
      const d = shade(col.a, -30);
      // 꼬리
      p.R(3, 18, 6, 3, col.a);
      // 몸통(육중)
      p.R(8, 14, 16, 10, col.a); p.R(9, 20, 14, 4, col.belly);
      // 네 다리
      p.R(10, 22, 4, 7, d); p.R(18, 22, 4, 7, d);
      p.R(12, 23, 4, 7, col.a); p.R(20, 23, 4, 7, col.a);
      // 거대한 프릴(목 방패)
      p.R(24, 8, 4, 16, shade(col.c, -10));
      p.R(25, 9, 2.5, 14, col.c);
      // 머리
      p.R(27, 12, 9, 8, col.a);
      // 부리
      p.R(35, 16, 3, 3, col.b);
      // 뿔 3개
      p.R(30, 7, 1.6, 5, '#efe6cf');                 // 코뿔/이마뿔
      p.R(33, 8, 1.6, 5, '#efe6cf');
      p.R(35, 13, 3.5, 1.4, '#efe6cf');              // 코뿔
      p.eye(32, 13.5, col.c);
    },

    /* ---- 검룡 (스테고/켄트로) — 등판 + 가시꼬리 ---- */
    stegosaur(p, col) {
      const d = shade(col.a, -30);
      // 아치형 몸통
      p.R(8, 14, 18, 8, col.a); p.R(10, 19, 14, 3, col.belly);
      // 등판(다이아몬드형)
      for (let i = 0; i < 6; i++) {
        const sx = 10 + i * 2.6, h = 4 - Math.abs(i - 2.5) * 0.5;
        p.R(sx, 13 - h, 2, h, col.c);
        p.R(sx + 0.3, 13 - h, 1.4, h * 0.5, shade(col.c, 25));
      }
      // 꼬리 + 끝 가시(thagomizer)
      p.R(2, 16, 7, 3, col.a);
      p.R(1, 13, 2, 2, '#efe6cf'); p.R(1, 18, 2, 2, '#efe6cf'); // 가시
      p.R(3, 12.5, 2, 2, '#efe6cf'); p.R(3, 19, 2, 2, '#efe6cf');
      // 네 다리(짧음)
      p.R(11, 20, 3.5, 7, d); p.R(19, 20, 3.5, 7, d);
      p.R(13, 21, 3.5, 6, col.a); p.R(21, 21, 3.5, 6, col.a);
      // 작은 머리(낮음)
      p.R(25, 17, 8, 5, col.a); p.R(31, 19, 3, 2.5, col.b);
      p.eye(29, 18, col.c);
    },

    /* ---- 곡룡 (안킬로/에우오플로) — 갑옷 + 꼬리 곤봉 ---- */
    ankylosaur(p, col) {
      const d = shade(col.a, -30);
      // 낮고 넓은 갑옷 몸통
      p.R(8, 16, 18, 8, col.a); p.R(8, 16, 18, 3, shade(col.a, 16));
      p.R(9, 22, 16, 2, col.belly);
      // 등 갑옷 돌기
      for (let i = 0; i < 7; i++) p.R(9 + i * 2.3, 15, 1.6, 1.6, col.c);
      // 꼬리 + 곤봉
      p.R(2, 19, 7, 2.4, col.a);
      p.R(0, 17.5, 3.5, 3.5, shade(col.c, -10)); p.R(0.6, 18, 2.4, 2.4, col.c); // 곤봉
      // 짧은 네 다리
      p.R(11, 23, 3.5, 5, d); p.R(19, 23, 3.5, 5, d);
      p.R(13, 23.5, 3.5, 5, col.a); p.R(21, 23.5, 3.5, 5, col.a);
      // 작은 머리
      p.R(25, 18, 7, 5, col.a); p.R(30, 20, 3, 2.5, col.b);
      p.eye(28, 19, col.c);
    },

    /* ---- 하드로사우루스 (파라사우롤로/에드몬토/이구아노돈) ---- */
    hadrosaur(p, col) {
      const d = shade(col.a, -30);
      // 꼬리
      p.R(2, 15, 8, 3, col.a); p.R(8, 14, 6, 4, col.a);
      // 몸통(약간 세움)
      p.R(13, 11, 12, 9, col.a); p.R(14, 16, 10, 4, col.belly);
      // 두 다리(주로 이족)
      p.R(18, 18, 4, 9, d); p.R(17, 26, 5, 2, d);
      p.R(14, 18, 4, 10, col.a); p.R(13, 27, 5, 2, shade(col.a, -10));
      // 앞발(작게)
      p.R(22, 14, 3, 2, col.b);
      // 목
      p.R(24, 7, 4, 6, col.a);
      // 머리 + 오리주둥이
      p.R(27, 6, 8, 5, col.a); p.R(34, 8, 4, 2.6, col.b); // 넓적 부리
      // 볏(뒤로 뻗는 관)
      p.R(24, 2, 6, 3, col.c); p.R(22, 3.5, 4, 2.4, shade(col.c, -10));
      p.eye(31, 7, col.c);
    },

    /* ---- 오르니토미무스류 (갈리/스트루티오) — 타조형 ---- */
    ornithomimid(p, col) {
      const d = shade(col.a, -30);
      // 꼬리(길고 가늘게)
      p.R(2, 12, 10, 2, col.a);
      // 작은 몸통
      p.R(11, 10, 8, 6, col.a); p.R(12, 14, 6, 2, col.belly);
      // 매우 긴 다리
      p.R(15, 15, 2.4, 11, d); p.R(13, 25, 5, 2, d);
      p.R(12, 15, 2.4, 12, col.a); p.R(10, 26, 5, 2, shade(col.a, -10));
      // 긴 목
      p.R(18, 5, 3, 7, col.a);
      // 작은 머리 + 부리
      p.R(20, 3, 6, 3.5, col.a); p.R(25, 4.5, 2.6, 1.6, col.b);
      p.eye(23, 4, col.c);
    },

    /* ---- 후두류 (파키케팔로) — 돔 머리 ---- */
    pachycephalosaur(p, col) {
      const d = shade(col.a, -30);
      p.R(2, 14, 9, 2.6, col.a); p.R(9, 13, 5, 4, col.a); // 꼬리
      p.R(13, 11, 10, 8, col.a); p.R(14, 16, 8, 3, col.belly);
      p.R(17, 17, 4, 9, d); p.R(16, 25, 5, 2, d);
      p.R(14, 17, 4, 10, col.a); p.R(13, 26, 5, 2, shade(col.a, -10));
      p.R(22, 13, 3, 2, col.b); // 앞발
      p.R(23, 8, 4, 6, col.a);  // 목
      // 두꺼운 돔 머리
      p.R(26, 4, 9, 8, col.a);
      p.R(26, 3, 9, 3, shade(col.c, 10)); // 돔 상단
      // 돌기
      for (let i = 0; i < 4; i++) p.R(26 + i * 2.4, 11.4, 1.2, 1.4, col.c);
      p.R(33, 9, 3, 2.4, col.b); // 주둥이
      p.eye(31, 8, col.c);
    },

    /* ---- 테리지노사우루스 — 거대한 낫 발톱 + 배불뚝 ---- */
    therizinosaur(p, col) {
      const d = shade(col.a, -30);
      p.R(3, 16, 7, 3, col.a); // 짧은 꼬리
      // 배불뚝 몸통
      p.R(11, 12, 13, 11, col.a); p.R(12, 18, 11, 5, col.belly);
      // 두 다리
      p.R(16, 21, 4, 7, d); p.R(15, 27, 5, 2, d);
      p.R(13, 21, 4, 8, col.a); p.R(12, 28, 5, 2, shade(col.a, -10));
      // 긴 목
      p.R(22, 6, 4, 8, col.a);
      // 작은 머리
      p.R(25, 4, 6, 4, col.a); p.R(30, 6, 2.4, 1.6, col.b);
      p.eye(28, 5, col.c);
      // 거대한 낫 발톱(특징!)
      p.R(23, 13, 3, 2.4, col.b);
      for (let i = 0; i < 3; i++) p.R(26 + i * 0.4, 12 - i * 1.6, 1.4, 5 + i, '#efe6cf');
    },

    /* ---- 익룡 (프테라노돈/케찰코아틀루스/프테로닥틸 등) ---- */
    pterosaur(p, col) {
      const d = shade(col.a, -30);
      // 펼친 날개(큰 삼각형 — 막)
      const wing = shade(col.a, -8);
      // 왼쪽 날개
      for (let i = 0; i < 12; i++) p.R(2 + i, 10 + i * 0.5, 1, 6 - i * 0.4, wing);
      // 오른쪽 날개
      for (let i = 0; i < 12; i++) p.R(34 - i, 9 + i * 0.5, 1, 6 - i * 0.4, wing);
      // 날개 앞가장자리(뼈)
      p.R(3, 10, 12, 1, col.b); p.R(23, 9, 12, 1, col.b);
      // 작은 몸통(가운데)
      p.R(16, 9, 7, 5, col.a); p.R(17, 12, 5, 2, col.belly);
      // 다리(접힘)
      p.R(17, 13, 1.4, 4, d); p.R(20, 13, 1.4, 4, d);
      // 목 + 머리
      p.R(22, 7, 3, 4, col.a);
      p.R(24, 5, 5, 4, col.a);
      // 긴 부리
      p.R(28, 6, 7, 2, col.b); p.R(33, 6, 2.5, 1.4, shade(col.b, -10));
      // 머리 볏(뒤로)
      p.R(21, 3, 5, 2.4, col.c); p.R(19, 4, 3, 1.6, shade(col.c, -10));
      p.eye(26, 6, col.c);
    },

    /* ---- 모사사우루스/틸로 — 거대 해양 도마뱀 ---- */
    mosasaur(p, col) {
      const d = shade(col.a, -28);
      // 수직 꼬리지느러미
      p.R(0, 11, 2.5, 11, col.c); p.R(2, 14, 3, 6, col.a);
      // 긴 유선형 몸통
      p.R(4, 14, 22, 7, col.a); p.R(6, 19, 18, 3, col.belly);
      p.R(4, 14, 22, 2, shade(col.a, 14));
      // 노 모양 지느러미(2쌍)
      p.R(9, 20, 4, 2.4, shade(col.c, -6)); p.R(17, 20, 4, 2.4, shade(col.c, -6));
      p.R(11, 13, 3, 2.4, shade(col.c, -6));
      // 거대한 머리 + 턱
      p.R(25, 12, 12, 8, col.a); p.R(28, 18, 9, 2.4, col.b);
      for (let i = 0; i < 6; i++) p.R(29 + i * 1.3, 18, 0.6, 1.1, '#f4f0e0');
      p.R(34, 13, 3, 2.4, shade(col.a, -10)); // 주둥이끝
      p.eye(31, 14, col.c);
    },

    /* ---- 플레시오사우루스/엘라스모/크로노 — 긴 목 + 네 지느러미 ---- */
    plesiosaur(p, col, pr) {
      pr = pr || {};
      const nlen = pr.neck || 1;          // 목 길이(엘라스모/알베르토넥테스=길게, 리오플레우로돈=짧게)
      // 짧은 꼬리
      p.R(3, 16, 6, 2.4, col.a);
      // 둥근 몸통
      p.R(8, 13, 14, 9, col.a); p.R(10, 18, 10, 4, col.belly);
      // 네 개의 큰 지느러미
      p.R(9, 20, 5, 3, shade(col.c, -6)); p.R(16, 20, 5, 3, shade(col.c, -6));
      p.R(10, 11, 4, 2.4, shade(col.c, -6)); p.R(17, 11, 4, 2.4, shade(col.c, -6));
      // 목(파라메트릭)
      const bx = 20, by = 12, hx = 24 + 7 * nlen, hy = Math.max(0.5, 9 - 7 * nlen);
      const N = Math.max(2, Math.round(2 + 4 * nlen));
      for (let i = 0; i < N; i++) { const t = i / (N - 1), x = bx + (hx - bx) * t, y = by + (hy - by) * t; p.R(x, y, 4, 4, col.a); }
      // 작은 머리
      p.R(hx, hy, 6, 4, col.a); p.R(hx + 5, hy + 1.5, 2.4, 2, col.b);
      p.eye(hx + 3, hy + 1, col.c);
    },

    /* ---- 익티오사우루스/아르켈론 — 돌고래형/거북형 ---- */
    ichthyosaur(p, col) {
      const d = shade(col.a, -28);
      // 초승달 꼬리
      p.R(0, 12, 2.5, 5, col.c); p.R(0, 18, 2.5, 5, col.c);
      p.R(2, 15, 4, 5, col.a);
      // 유선형 몸통
      p.R(5, 14, 20, 7, col.a); p.R(7, 19, 15, 2.4, col.belly);
      // 등지느러미
      p.R(13, 11, 4, 3, col.c);
      // 옆지느러미
      p.R(10, 20, 4, 2.4, shade(col.c, -6)); p.R(17, 20, 3.5, 2.4, shade(col.c, -6));
      // 머리 + 긴 주둥이
      p.R(24, 14, 8, 6, col.a); p.R(31, 16, 6, 1.8, col.b); // 가는 부리
      p.eye(28, 15, col.c);
    }
  };

  function buildCanvas(species, cell) {
    const cv = document.createElement('canvas');
    cv.width = GW * cell; cv.height = GH * cell;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const col = species.col;
    const plan = PLANS[species.body] || PLANS.theropod;
    const p = painter(ctx, cell);
    plan(p, col, species.prop || {});   // 종별 비율(목 길이·머리 크기 등)로 실루엣 차별화
    drawFeatures(p, species);            // 종별 특징(볏/돛/무늬 등)
    return cv;
  }

  /* 바디플랜별 코스메틱 부착 앵커(그리드 좌표, 오른쪽 바라봄)
     head=머리 위, top=상체, bottom=하체, feet=발 위치 배열
     - 2족 보행: 발 2개 / 4족 보행: 발 4개 / 다리 없는 종(수생): 꼬리에 1개 */
  const ANCHORS = {
    theropod:        { head: { x: 34, y: 5 }, top: { x: 22, y: 12 }, bottom: { x: 20, y: 18 }, feet: [{ x: 18, y: 29 }, { x: 23, y: 29 }] },
    raptor:          { head: { x: 29, y: 5 }, top: { x: 19, y: 11 }, bottom: { x: 18, y: 15 }, feet: [{ x: 15, y: 25 }, { x: 19, y: 25 }] },
    spinosaur:       { head: { x: 35, y: 6 }, top: { x: 20, y: 12 }, bottom: { x: 19, y: 17 }, feet: [{ x: 17, y: 26 }, { x: 22, y: 26 }] },
    sauropod:        { head: { x: 37, y: 1 }, top: { x: 20, y: 14 }, bottom: { x: 18, y: 20 }, feet: [{ x: 14, y: 30 }, { x: 24, y: 30 }, { x: 17, y: 31 }, { x: 26, y: 31 }] },
    ceratopsian:     { head: { x: 31, y: 9 }, top: { x: 16, y: 15 }, bottom: { x: 15, y: 20 }, feet: [{ x: 12, y: 29 }, { x: 20, y: 29 }, { x: 14, y: 30 }, { x: 22, y: 30 }] },
    stegosaur:       { head: { x: 29, y: 16 }, top: { x: 14, y: 15 }, bottom: { x: 13, y: 19 }, feet: [{ x: 13, y: 27 }, { x: 21, y: 27 }, { x: 15, y: 27 }, { x: 23, y: 27 }] },
    ankylosaur:      { head: { x: 28, y: 18 }, top: { x: 14, y: 17 }, bottom: { x: 13, y: 21 }, feet: [{ x: 13, y: 28 }, { x: 21, y: 28 }, { x: 15, y: 28 }, { x: 23, y: 28 }] },
    hadrosaur:       { head: { x: 31, y: 5 }, top: { x: 18, y: 12 }, bottom: { x: 17, y: 17 }, feet: [{ x: 15, y: 28 }, { x: 20, y: 27 }] },
    ornithomimid:    { head: { x: 23, y: 2 }, top: { x: 13, y: 11 }, bottom: { x: 13, y: 14 }, feet: [{ x: 13, y: 27 }, { x: 16, y: 27 }] },
    pachycephalosaur:{ head: { x: 30, y: 3 }, top: { x: 18, y: 12 }, bottom: { x: 17, y: 16 }, feet: [{ x: 15, y: 27 }, { x: 19, y: 26 }] },
    therizinosaur:   { head: { x: 28, y: 3 }, top: { x: 16, y: 13 }, bottom: { x: 15, y: 19 }, feet: [{ x: 14, y: 28 }, { x: 18, y: 28 }] },
    pterosaur:       { head: { x: 26, y: 4 }, top: { x: 18, y: 10 }, bottom: { x: 18, y: 13 }, feet: [{ x: 18, y: 16 }, { x: 20.5, y: 16 }] },
    mosasaur:        { head: { x: 31, y: 12 }, top: { x: 16, y: 15 }, bottom: { x: 12, y: 19 }, feet: [{ x: 3, y: 16 }] },
    plesiosaur:      { head: { x: 31, y: 1 }, top: { x: 14, y: 14 }, bottom: { x: 13, y: 19 }, feet: [{ x: 4, y: 17 }] },
    ichthyosaur:     { head: { x: 28, y: 13 }, top: { x: 14, y: 16 }, bottom: { x: 12, y: 19 }, feet: [{ x: 3, y: 17 }] },
    _default:        { head: { x: 30, y: 6 }, top: { x: 18, y: 13 }, bottom: { x: 17, y: 18 }, feet: [{ x: 15, y: 26 }, { x: 19, y: 26 }] }
  };

  function drawCos(ctx, cell, cat, id, a) {
    if (!id || id === 'none' || !a) return;
    const opt = DG.cosmeticOpt(cat, id);
    if (opt && opt.draw) opt.draw(painter(ctx, cell), a);
  }
  /* 종별 특징 오버레이 — 같은 골격 틀이라도 실루엣/무늬가 달라지도록 */
  function drawFeatures(p, sp) {
    const f = sp.feat; if (!f) return;
    const col = sp.col;
    const an = ANCHORS[sp.body] || ANCHORS._default;
    const head = an.head, top = an.top;
    const acc = f.color || col.c;
    const dark = shade(col.a, -42);
    const bone = '#efe6cf';

    // 몸 무늬
    if (f.pattern === 'stripes') { for (let i = 0; i < 5; i++) p.R(top.x - 4 + i * 2.3, top.y - 1, 0.9, 5.5, dark); }
    else if (f.pattern === 'spots') { [[-3, -1], [0, 1], [3, -1], [-1, 3], [3, 2.5], [-4, 2]].forEach(d => p.R(top.x + d[0], top.y + d[1], 1.3, 1.3, dark)); }
    else if (f.pattern === 'bands') { for (let i = 0; i < 3; i++) p.R(top.x - 4, top.y + i * 2.4, 11, 1, dark); }

    // 등 돛
    if (f.sail) { for (let i = 0; i < 7; i++) { const h = 5.5 - Math.abs(i - 3) * 0.7; p.R(top.x - 4 + i * 1.8, top.y - h, 1.5, h, acc); } }
    // 등 가시
    if (f.dorsal) { for (let i = 0; i < 6; i++) p.R(top.x - 4 + i * 2, top.y - 2, 1, 2, acc); }
    // 깃털(목·등 솜털)
    if (f.feathers) { const fc = shade(acc, 6); for (let i = 0; i < 5; i++) p.R(top.x - 3 + i * 1.5, top.y - 2.2, 0.8, 1.8, fc); }

    // 머리 볏/뿔
    switch (f.crest) {
      case 'dual': p.R(head.x - 2, head.y - 4, 1.2, 4.2, acc); p.R(head.x + 0.6, head.y - 4, 1.2, 4.2, acc); break;
      case 'spike': p.R(head.x - 0.4, head.y - 5.5, 1.3, 5.5, acc); break;
      case 'fan': for (let i = 0; i < 5; i++) { const hh = 3 + (2 - Math.abs(i - 2)) * 1.8; p.R(head.x - 3 + i * 1.4, head.y - hh, 1.2, hh, acc); } break;
      case 'horn': p.R(head.x + 2.5, head.y - 2.5, 1.3, 3.2, bone); break;        // 코뿔(앞쪽 위)
      case 'brow': p.R(head.x - 1.6, head.y - 2.6, 1, 2.6, bone); p.R(head.x + 1.4, head.y - 2.6, 1, 2.6, bone); break;
      case 'knob': p.R(head.x - 1.5, head.y - 2, 3, 2, shade(acc, 10)); break;
    }
  }

  // 신발류: 모든 발(또는 꼬리) 위치에 각각 그린다
  function drawShoes(ctx, cell, id, feet) {
    if (!id || id === 'none' || !feet) return;
    const opt = DG.cosmeticOpt('shoes', id);
    if (!opt || !opt.draw) return;
    const p = painter(ctx, cell);
    (Array.isArray(feet) ? feet : [feet]).forEach(pt => opt.draw(p, pt));
  }

  const ecache = {};

  return {
    GW, GH, ANCHORS,
    // 종 스프라이트 캔버스(캐시). size 반영은 그릴 때 스케일로 처리.
    render(species, cell) {
      cell = cell || 6;
      const key = species.id + '@' + cell;
      if (!cache[key]) cache[key] = buildCanvas(species, cell);
      return cache[key];
    },
    // 개체 스프라이트(기본 + 코스메틱 합성). 코스메틱은 종별 스킨(State)에서 읽음.
    renderEntity(entity, cell) {
      cell = cell || 6;
      const sp = DG.DINO_MAP[entity.id];
      const c = ((DG.State && DG.State.cosOf && DG.State.cosOf(entity.id)) || entity.cos || {});
      const key = entity.id + '|' + (c.head || '') + (c.top || '') + (c.bottom || '') + (c.shoes || '') + '@' + cell;
      if (ecache[key]) return ecache[key];
      const base = this.render(sp, cell);
      const cv = document.createElement('canvas'); cv.width = base.width; cv.height = base.height;
      const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(base, 0, 0);
      const an = ANCHORS[sp.body] || ANCHORS._default;
      drawCos(ctx, cell, 'bottom', c.bottom, an.bottom);
      drawShoes(ctx, cell, c.shoes, an.feet);       // 발 개수에 맞춰 배치
      drawCos(ctx, cell, 'top', c.top, an.top);
      drawCos(ctx, cell, 'head', c.head, an.head);
      ecache[key] = cv;
      return cv;
    },
    // 옵션 미리보기용: 코스메틱만 중앙에 그린 작은 캔버스
    cosmeticSwatch(cat, id, px) {
      px = px || 44;
      const cell = Math.max(2, Math.round(px / 13));
      const cv = document.createElement('canvas'); cv.width = px; cv.height = px;
      const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
      const opt = DG.cosmeticOpt(cat, id);
      if (opt && opt.draw) opt.draw(painter(ctx, cell), { x: (px / cell) / 2, y: (px / cell) / 2 + 1 });
      return cv;
    },
    // 검은 실루엣(도감 미발견용) — 형태만 검게
    silhouette(species, cell) {
      cell = cell || 6;
      const key = 'sil:' + species.id + '@' + cell;
      if (cache[key]) return cache[key];
      const base = this.render(species, cell);
      const cv = document.createElement('canvas'); cv.width = base.width; cv.height = base.height;
      const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(base, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = '#0a0c0a';
      ctx.fillRect(0, 0, cv.width, cv.height);
      cache[key] = cv;
      return cv;
    },
    // 작은 아이콘용 (선택 화면/파티 목록)
    icon(species, px) {
      return this.render(species, Math.max(2, Math.round((px || 96) / GW)));
    }
  };
})();
