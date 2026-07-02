/* 전역 네임스페이스 + 시드 가능한 RNG 유틸 */
window.DG = window.DG || {};

DG.rng = (function () {
  // mulberry32 — 가볍고 결정적인 PRNG
  let _state = (Date.now() >>> 0);
  function next() {
    _state |= 0; _state = (_state + 0x6D2B79F5) | 0;
    let t = Math.imul(_state ^ (_state >>> 15), 1 | _state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    seed(s) { _state = (s >>> 0) || 1; },
    float() { return next(); },
    range(a, b) { return a + next() * (b - a); },              // [a,b)
    int(a, b) { return Math.floor(a + next() * (b - a + 1)); }, // [a,b] 정수
    chance(p) { return next() < p; },
    pick(arr) { return arr[Math.floor(next() * arr.length)]; },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    // 가중치 선택: items=[{w:..,...}]
    weighted(items) {
      let total = 0;
      for (const it of items) total += it.w;
      let r = next() * total;
      for (const it of items) { r -= it.w; if (r <= 0) return it; }
      return items[items.length - 1];
    }
  };
})();
