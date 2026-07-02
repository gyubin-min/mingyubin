/* ===========================================================
   스킬 이펙트 — 모션별로 서로 다른 시각 효과를 그린다.
   각 이펙트는 {update(dt), draw(ctx), dead} 인터페이스.
   create(motion, from, to, color) → 이펙트 객체
     from = 공격자 중심점 {x,y}, to = 대상 중심점 {x,y}
   =========================================================== */
DG.Effects = (function () {

  function lerp(a, b, t) { return a + (b - a) * t; }

  // 공통 파티클 집합
  function ParticleBurst(x, y, color, opts) {
    opts = opts || {};
    const n = opts.count || 18;
    const ps = [];
    for (let i = 0; i < n; i++) {
      const ang = (opts.cone ? opts.angle + (DG.rng.float() - 0.5) * opts.cone : DG.rng.float() * Math.PI * 2);
      const sp = DG.rng.range(opts.spMin || 40, opts.spMax || 160);
      ps.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: DG.rng.range(0.3, 0.7), age: 0, s: opts.size || DG.rng.range(2, 5) });
    }
    return {
      dead: false,
      update(dt) {
        let alive = false;
        for (const p of ps) { p.age += dt; if (p.age < p.life) { alive = true; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (opts.gravity || 220) * dt; } }
        this.dead = !alive;
      },
      draw(ctx) {
        for (const p of ps) {
          if (p.age >= p.life) continue;
          ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
          ctx.fillStyle = color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
        }
        ctx.globalAlpha = 1;
      }
    };
  }

  // 사선 베기 호
  function Slash(to, color) {
    let t = 0; const dur = 0.32;
    return {
      dead: false,
      update(dt) { t += dt; if (t >= dur) this.dead = true; },
      draw(ctx) {
        const p = t / dur, len = 56;
        ctx.save();
        ctx.translate(to.x, to.y);
        ctx.rotate(-0.6);
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = color; ctx.lineWidth = 5 - p * 3;
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.moveTo(-len / 2, -18 + k * 12 + p * 30);
          ctx.lineTo(len / 2, 18 + k * 12 + p * 30);
          ctx.stroke();
        }
        ctx.restore(); ctx.globalAlpha = 1;
      }
    };
  }

  // 베기/물기 충격 + 파편
  function Impact(to, color) {
    const burst = ParticleBurst(to.x, to.y, color, { count: 14, spMax: 200, gravity: 120, size: 3 });
    let t = 0; const dur = 0.3;
    return {
      dead: false,
      update(dt) { t += dt; burst.update(dt); if (t >= dur && burst.dead) this.dead = true; },
      draw(ctx) {
        const p = Math.min(1, t / 0.18);
        if (p < 1) {
          ctx.globalAlpha = 1 - p; ctx.strokeStyle = color; ctx.lineWidth = 3;
          for (let i = 0; i < 6; i++) {
            const a = i / 6 * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(to.x + Math.cos(a) * 8, to.y + Math.sin(a) * 8);
            ctx.lineTo(to.x + Math.cos(a) * (8 + 22 * p), to.y + Math.sin(a) * (8 + 22 * p));
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
        burst.draw(ctx);
      }
    };
  }

  // 포효 음파 동심원
  function Roar(from, color) {
    let t = 0; const dur = 0.7;
    return {
      dead: false,
      update(dt) { t += dt; if (t >= dur) this.dead = true; },
      draw(ctx) {
        for (let r = 0; r < 3; r++) {
          const pp = (t / dur) - r * 0.18;
          if (pp <= 0 || pp > 1) continue;
          ctx.globalAlpha = (1 - pp) * 0.8;
          ctx.strokeStyle = color; ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(from.x, from.y, 14 + pp * 120, -0.7, 0.7);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    };
  }

  // 지면 충격파 + 흙먼지(짓밟기/대지진)
  function Stomp(to, color) {
    const dust = ParticleBurst(to.x, to.y + 18, '#caa86b', { count: 22, angle: -Math.PI / 2, cone: 2.2, spMax: 180, gravity: 260, size: 4 });
    let t = 0; const dur = 0.5;
    return {
      dead: false,
      update(dt) { t += dt; dust.update(dt); if (t >= dur && dust.dead) this.dead = true; },
      draw(ctx) {
        const p = Math.min(1, t / 0.25);
        if (p < 1) {
          ctx.globalAlpha = 1 - p; ctx.strokeStyle = color; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(to.x, to.y + 22, 20 + p * 70, 8 + p * 16, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        dust.draw(ctx);
      }
    };
  }

  // 충돌 스파크(돌진/박치기)
  function ChargeSpark(to, color) {
    const burst = ParticleBurst(to.x, to.y, color, { count: 16, spMax: 240, gravity: 60, size: 3 });
    let t = 0; const dur = 0.34;
    return {
      dead: false,
      update(dt) { t += dt; burst.update(dt); if (t >= dur && burst.dead) this.dead = true; },
      draw(ctx) {
        const p = Math.min(1, t / 0.14);
        if (p < 1) { ctx.globalAlpha = 1 - p; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(to.x, to.y, 6 + p * 26, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
        burst.draw(ctx);
      }
    };
  }

  // 날아가는 투사체 + 명중 폭발
  function Projectile(from, to, color) {
    let t = 0; const fly = 0.32; let burst = null;
    return {
      dead: false,
      update(dt) {
        t += dt;
        if (t >= fly && !burst) burst = ParticleBurst(to.x, to.y, color, { count: 14, spMax: 200, gravity: 120, size: 3 });
        if (burst) { burst.update(dt); if (burst.dead) this.dead = true; }
      },
      draw(ctx) {
        if (t < fly) {
          const p = t / fly, x = lerp(from.x, to.x, p), y = lerp(from.y, to.y, p) - Math.sin(p * Math.PI) * 26;
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(lerp(from.x, to.x, p - 0.08), y, 4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        } else if (burst) burst.draw(ctx);
      }
    };
  }

  // 대지진 — 지면 균열 + 흙먼지 + 충격파
  function Quake(to, color) {
    const ground = to.y + 28;
    const dust = ParticleBurst(to.x, ground, '#caa86b', { count: 28, angle: -Math.PI / 2, cone: 2.6, spMax: 210, gravity: 300, size: 4 });
    const segs = []; let x = to.x - 78, y = ground;
    for (let i = 0; i < 11; i++) { const nx = x + 14, ny = ground + DG.rng.range(-5, 5); segs.push([x, y, nx, ny]); x = nx; y = ny; }
    let t = 0; const dur = 0.62;
    return {
      dead: false,
      update(dt) { t += dt; dust.update(dt); if (t >= dur && dust.dead) this.dead = true; },
      draw(ctx) {
        const p = Math.min(1, t / 0.3);
        if (p < 1) {
          ctx.globalAlpha = 1 - p * 0.4; ctx.strokeStyle = '#241208'; ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i < segs.length * p; i++) { const s = segs[i]; if (!s) break; ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); }
          ctx.stroke();
          ctx.globalAlpha = 1 - p; ctx.strokeStyle = color; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(to.x, ground, 26 + p * 64, 9 + p * 16, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        dust.draw(ctx);
      }
    };
  }

  // 부채꼴 분사/브레스
  function Spray(from, to, color) {
    const dir = Math.atan2(to.y - from.y, to.x - from.x);
    const burst = ParticleBurst(from.x, from.y, color, { count: 30, angle: dir, cone: 0.9, spMin: 120, spMax: 280, gravity: 40, size: 4 });
    let t = 0; const dur = 0.6;
    return {
      dead: false,
      update(dt) { t += dt; burst.update(dt); if (burst.dead) this.dead = true; },
      draw(ctx) { burst.draw(ctx); }
    };
  }

  // 자기 강화 상승 파티클
  function Buff(from, color) {
    let t = 0; const dur = 0.7; const ps = [];
    for (let i = 0; i < 14; i++) ps.push({ x: from.x + DG.rng.range(-26, 26), y: from.y + DG.rng.range(0, 34), sp: DG.rng.range(40, 90), delay: DG.rng.range(0, 0.3) });
    return {
      dead: false,
      update(dt) { t += dt; if (t >= dur) this.dead = true; },
      draw(ctx) {
        ctx.fillStyle = color;
        for (const p of ps) {
          const lt = t - p.delay; if (lt < 0) continue;
          const y = p.y - lt * p.sp; const a = Math.max(0, 1 - lt / 0.5);
          ctx.globalAlpha = a; ctx.fillRect(Math.round(p.x), Math.round(y), 4, 6);
        }
        ctx.globalAlpha = 1;
      }
    };
  }

  // 방어 실드
  function Guard(from, color) {
    let t = 0; const dur = 0.6;
    return {
      dead: false,
      update(dt) { t += dt; if (t >= dur) this.dead = true; },
      draw(ctx) {
        const p = t / dur;
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.8;
        ctx.strokeStyle = color; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(from.x, from.y, 44, 56, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    };
  }

  // 회복 반짝임
  function Heal(from, color) {
    let t = 0; const dur = 0.8; const ps = [];
    for (let i = 0; i < 16; i++) ps.push({ x: from.x + DG.rng.range(-30, 30), y: from.y + DG.rng.range(-10, 40), sp: DG.rng.range(50, 100), delay: DG.rng.range(0, 0.35) });
    return {
      dead: false,
      update(dt) { t += dt; if (t >= dur) this.dead = true; },
      draw(ctx) {
        for (const p of ps) {
          const lt = t - p.delay; if (lt < 0) continue;
          const y = p.y - lt * p.sp; const a = Math.max(0, 1 - lt / 0.6);
          ctx.globalAlpha = a; ctx.fillStyle = color;
          // 십자 반짝임
          ctx.fillRect(p.x - 1, y - 4, 3, 9); ctx.fillRect(p.x - 4, y - 1, 9, 3);
        }
        ctx.globalAlpha = 1;
      }
    };
  }

  return {
    create(motion, from, to, color) {
      switch (motion) {
        case 'slash': return [Slash(to, color), Impact(to, color)];
        case 'lunge':
        case 'bite': return [Impact(to, color)];
        case 'tail': return [Slash(to, color)];
        case 'stomp': return [Stomp(to, color)];
        case 'quake': return [Quake(to, color)];
        case 'charge': return [ChargeSpark(to, color)];
        case 'roar': return [Roar(from, color)];
        case 'projectile': return [Projectile(from, to, color)];
        case 'spray': return [Spray(from, to, color)];
        case 'buff': return [Buff(from, color)];
        case 'guard': return [Guard(from, color)];
        case 'heal': return [Heal(from, color)];
        default: return [Impact(to, color)];
      }
    }
  };
})();
