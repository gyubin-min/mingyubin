/* ===========================================================
   사운드 엔진 (Web Audio API · 외부 파일/의존성 없음 · 전부 합성)
   - 효과음: 클릭 / 공격·스킬(모션별) / 피격 / 기절(죽음) / 포획 / 레벨업 / 보상
   - BGM: 홈 / 육지 / 바다 / 하늘 테마(스테이지 서식환경에 맞춰 전환), 루프 합성
   - 음소거 토글(localStorage 저장). 브라우저 자동재생 정책 → 첫 사용자 입력에서 resume.
   =========================================================== */
DG.Audio = (function () {
  let ctx = null, master = null, musicGain = null, sfxGain = null;
  let muted = false;
  let curTheme = null, schedTimer = null, nextTime = 0, stepIdx = 0;

  try { muted = localStorage.getItem('dinorogue_muted') === '1'; } catch (e) {}

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch (e) { return false; }
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.85; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.30; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.55; sfxGain.connect(master);
    return true;
  }
  function resume() { if (!ensure()) return; if (ctx.state === 'suspended') ctx.resume(); }

  const ntof = n => 440 * Math.pow(2, (n - 69) / 12);

  // 단음(오실레이터) — 엔벨로프 포함
  function tone(freq, t, dur, wave, gain, dest, slideTo) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave || 'square'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxGain); o.start(t); o.stop(t + dur + 0.02);
  }
  // 노이즈 버스트 (타격/분사/하이햇)
  function noise(t, dur, gain, dest, lp) {
    const n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = src;
    if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; src.connect(f); node = f; }
    node.connect(g); g.connect(dest || sfxGain); src.start(t); src.stop(t + dur);
  }

  // 부드러운 디스토션 곡선(그릿/하모닉스)
  function makeShaper(amount) {
    const ws = ctx.createWaveShaper(); const n = 1024, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / n * 2 - 1; c[i] = (1 + amount) * x / (1 + amount * Math.abs(x)); }
    ws.curve = c; ws.oversample = '4x'; return ws;
  }
  function noiseBuf(dur) {
    const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  // 사실적인 티라노사우루스 포효
  //  성대 음원(디튠 톱니+서브) → 디스토션 → 포먼트 공명/몸통 저역 → 으르렁 진폭변조 → 엔벨로프
  function roarTrex(t) {
    const dur = 2.1;
    const dist = makeShaper(6);
    const am = ctx.createGain(); am.gain.value = 0.7;                 // 진폭변조(으르렁 떨림)
    const lfo = ctx.createOscillator(); lfo.type = 'sine';
    lfo.frequency.setValueAtTime(26, t); lfo.frequency.linearRampToValueAtTime(42, t + dur);
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.3; lfo.connect(lfoG); lfoG.connect(am.gain); lfo.start(t); lfo.stop(t + dur);

    const out = ctx.createGain();                                     // 전체 엔벨로프
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.6, t + 0.14);
    out.gain.setValueAtTime(0.6, t + 1.0);
    out.gain.exponentialRampToValueAtTime(0.34, t + 1.5);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    am.connect(out); out.connect(sfxGain);

    // 비브라토(포효의 떨림/스크림)
    const vib = ctx.createOscillator(); vib.type = 'sine'; vib.frequency.value = 6.5;
    const vibG = ctx.createGain(); vibG.gain.setValueAtTime(4, t); vibG.gain.linearRampToValueAtTime(22, t + 0.6);
    vib.connect(vibG); vib.start(t); vib.stop(t + dur);

    // 성대 음원: 디튠 톱니 3개 + 서브 사인. 피치 컨투어: 솟구침→포효 유지→으르렁 하강
    [[70, 0, 'sawtooth'], [70, 7, 'sawtooth'], [70, -7, 'sawtooth'], [35, 0, 'sine']].forEach(p => {
      const o = ctx.createOscillator(); o.type = p[2]; const f = p[0];
      o.frequency.setValueAtTime(f * 0.8, t);
      o.frequency.linearRampToValueAtTime(f * 2.5, t + 0.45);
      o.frequency.linearRampToValueAtTime(f * 1.7, t + 1.05);
      o.frequency.exponentialRampToValueAtTime(f * 0.65, t + dur);
      o.detune.value = p[1]; vibG.connect(o.detune);
      o.connect(dist); o.start(t); o.stop(t + dur + 0.05);
    });
    // 숨/거친 노이즈
    const ns = ctx.createBufferSource(); ns.buffer = noiseBuf(dur);
    const nbp = ctx.createBiquadFilter(); nbp.type = 'bandpass'; nbp.frequency.value = 1400; nbp.Q.value = 0.8;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.22, t + 0.18); ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    ns.connect(nbp); nbp.connect(ng); ng.connect(dist); ns.start(t); ns.stop(t + dur);
    // 포먼트(동물 성대 공명) — 병렬 밴드패스
    [[500, 7, 0.5], [1080, 9, 0.34], [2400, 10, 0.2]].forEach(fm => {
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fm[0]; bp.Q.value = fm[1];
      const g = ctx.createGain(); g.gain.value = fm[2]; dist.connect(bp); bp.connect(g); g.connect(am);
    });
    // 몸통(저역)
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 850; lp.Q.value = 0.6;
    const lpg = ctx.createGain(); lpg.gain.value = 0.55; dist.connect(lp); lp.connect(lpg); lpg.connect(am);
  }

  /* ---------------- 효과음 ---------------- */
  function play(name) { if (!ensure() || muted) return; resume(); const t = ctx.currentTime; (SFX[name] || SFX.click)(t); }

  const SFX = {
    click(t) { tone(720, t, 0.05, 'square', 0.12); },
    hover(t) { tone(520, t, 0.03, 'square', 0.06); },
    // 모션별 공격/스킬음
    bite(t) { tone(180, t, 0.1, 'sawtooth', 0.25, sfxGain, 90); noise(t, 0.08, 0.2, sfxGain, 2000); },
    lunge(t) { tone(140, t, 0.16, 'sawtooth', 0.3, sfxGain, 70); noise(t + 0.04, 0.12, 0.25, sfxGain, 1500); },
    slash(t) { noise(t, 0.13, 0.32, sfxGain, 6000); tone(1400, t, 0.1, 'square', 0.08, sfxGain, 500); },
    tail(t) { noise(t, 0.18, 0.28, sfxGain, 3500); tone(300, t, 0.14, 'triangle', 0.12, sfxGain, 120); },
    stomp(t) { tone(70, t, 0.22, 'sine', 0.5, sfxGain, 38); noise(t, 0.16, 0.3, sfxGain, 800); },
    quake(t) { tone(55, t, 0.5, 'sine', 0.5, sfxGain, 32); tone(80, t, 0.5, 'sawtooth', 0.18, sfxGain, 40); noise(t, 0.45, 0.28, sfxGain, 500); },
    charge(t) { tone(120, t, 0.22, 'sawtooth', 0.28, sfxGain, 360); noise(t + 0.16, 0.1, 0.3, sfxGain, 2200); },
    roar(t) { tone(110, t, 0.4, 'sawtooth', 0.34, sfxGain, 60); tone(165, t, 0.4, 'square', 0.12, sfxGain, 90); noise(t, 0.35, 0.12, sfxGain, 700); },
    // 티라노사우루스 포효(스플래시 시작용) — 사실적 합성
    troar(t) { roarTrex(t); },
    projectile(t) { tone(900, t, 0.22, 'square', 0.18, sfxGain, 220); },
    spray(t) { noise(t, 0.32, 0.3, sfxGain, 5000); },
    guard(t) { tone(330, t, 0.18, 'triangle', 0.22, sfxGain, 520); tone(495, t + 0.05, 0.18, 'triangle', 0.16, sfxGain, 760); },
    buff(t) { [0, 1, 2, 3].forEach(i => tone(ntof(64 + i * 3), t + i * 0.05, 0.16, 'square', 0.14)); },
    heal(t) { [67, 71, 74, 79].forEach((m, i) => tone(ntof(m), t + i * 0.06, 0.2, 'triangle', 0.16)); },
    hit(t) { noise(t, 0.09, 0.3, sfxGain, 2500); tone(160, t, 0.08, 'square', 0.14, sfxGain, 80); },
    faint(t) { [62, 58, 54, 48].forEach((m, i) => tone(ntof(m), t + i * 0.11, 0.22, 'sawtooth', 0.22, sfxGain, ntof(m - 4))); noise(t + 0.3, 0.3, 0.16, sfxGain, 600); },
    capture(t) { [60, 64, 67, 72, 76].forEach((m, i) => tone(ntof(m), t + i * 0.07, 0.18, 'square', 0.18)); },
    levelup(t) { [60, 64, 67, 72].forEach((m, i) => tone(ntof(m), t + i * 0.08, 0.2, 'square', 0.2)); tone(ntof(76), t + 0.34, 0.3, 'square', 0.2); },
    reward(t) { [72, 76, 79].forEach((m, i) => tone(ntof(m), t + i * 0.05, 0.16, 'triangle', 0.18)); },
    error(t) { tone(200, t, 0.12, 'square', 0.2, sfxGain, 140); }
  };

  // 스킬 → 알맞은 효과음 키 선택
  function skillSfx(skill) {
    if (!skill) return 'hit';
    const m = skill.motion;
    if (SFX[m]) return m;
    return 'hit';
  }

  /* ---------------- BGM (절차적 루프) ---------------- */
  // 16스텝 패턴. bass/lead 는 MIDI 또는 null. drums 는 'k'(킥)/'h'(하이햇)/null
  const THEMES = {
    home: {
      step: 0.26, bassWave: 'triangle', leadWave: 'square', lead: 0.10, bassG: 0.18,
      bass: [48, null, null, null, 45, null, null, null, 41, null, null, null, 43, null, null, null],
      melody: [60, 64, 67, 72, 57, 60, 64, 69, 53, 57, 60, 65, 55, 59, 62, 67],
      drums: []
    },
    land: {
      step: 0.17, bassWave: 'sawtooth', leadWave: 'square', lead: 0.09, bassG: 0.2,
      bass: [45, 45, null, 45, 45, 45, null, 45, 41, 41, null, 41, 43, 43, null, 43],
      melody: [69, 72, 67, 69, 72, 74, 72, 69, 65, 67, 69, 72, 67, 64, 67, 69],
      drums: ['k', 'h', null, 'h', 'k', 'h', null, 'h', 'k', 'h', null, 'h', 'k', 'h', 'k', 'h']
    },
    sea: {
      step: 0.32, bassWave: 'sine', leadWave: 'triangle', lead: 0.11, bassG: 0.22,
      bass: [38, null, null, null, 41, null, null, null, 36, null, null, null, 38, null, null, null],
      melody: [74, null, 77, null, 81, null, 77, null, 72, null, 74, null, 77, null, 76, null],
      drums: []
    },
    sky: {
      step: 0.15, bassWave: 'triangle', leadWave: 'square', lead: 0.08, bassG: 0.16,
      bass: [43, null, 43, null, 47, null, 47, null, 48, null, 48, null, 50, null, 50, null],
      melody: [79, 83, 86, 83, 81, 84, 88, 84, 79, 83, 86, 90, 78, 81, 86, 83],
      drums: ['h', null, 'h', null, 'h', null, 'h', null, 'h', null, 'h', null, 'h', null, 'h', null]
    }
  };

  function playStep(th, i, t) {
    const b = th.bass[i]; if (b != null) tone(ntof(b), t, th.step * 1.7, th.bassWave, th.bassG, musicGain);
    const l = th.melody[i]; if (l != null) tone(ntof(l), t, th.step * 0.9, th.leadWave, th.lead, musicGain);
    const d = th.drums[i];
    if (d === 'k') tone(120, t, 0.12, 'sine', 0.3, musicGain, 45);
    else if (d === 'h') noise(t, 0.04, 0.08, musicGain, 8000);
  }

  function loop() {
    const th = THEMES[curTheme]; if (!th) return;
    while (nextTime < ctx.currentTime + 0.25) {
      playStep(th, stepIdx, nextTime);
      nextTime += th.step;
      stepIdx = (stepIdx + 1) % 16;
    }
    schedTimer = setTimeout(loop, 60);
  }

  function bgm(theme) {
    if (theme === 'sea' || theme === 'sky' || theme === 'land' || theme === 'home') { /* ok */ }
    else theme = 'land';
    if (muted) { curTheme = theme; return; }
    if (!ensure()) return; resume();
    if (curTheme === theme && schedTimer) return;  // 같은 테마면 끊지 않음
    stopBgm();
    curTheme = theme; stepIdx = 0; nextTime = ctx.currentTime + 0.06;
    loop();
  }
  function stopBgm() { if (schedTimer) { clearTimeout(schedTimer); schedTimer = null; } }

  function setMuted(m) {
    muted = !!m;
    try { localStorage.setItem('dinorogue_muted', muted ? '1' : '0'); } catch (e) {}
    if (master) master.gain.value = muted ? 0 : 0.85;
    if (muted) stopBgm();
    else if (curTheme) { const t = curTheme; curTheme = null; bgm(t); }
  }

  return {
    resume,
    sfx(name) { play(name); },
    skill(skill) { play(skillSfx(skill)); },
    bgm,
    stopBgm,
    isMuted() { return muted; },
    toggleMute() { setMuted(!muted); return muted; },
    setMuted
  };
})();
