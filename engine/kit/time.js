// Deterministic Time-Dilation Engine: Slow Motion (0.12x-0.5x), 2-Frame Hit-Stop, and Still Minute World Freeze
// Implements SOC-Environment's exact dt = still > 0 ? 0 : frameDt * slowK formula deterministically via analytic integration.

import { clamp, ease } from './toon.js';

// Each time-warp event:
//   { kind: 'slowmo',  at: 3.1, for: 1.2, scale: 0.25 }
//   { kind: 'hitstop', at: 3.05, for: 0.08 }               // ~2 frames at 24fps
//   { kind: 'still',   at: 5.0, for: 2.2, actor: 'kai' }   // Still Minute: actor moves 1.0x, world freezes 0.0x!
export function makeTimeEngine(events = []) {
  const list = [...events].sort((a, b) => a.at - b.at);

  function rateAt(realT, actorId = null) {
    let rate = 1.0;
    for (const ev of list) {
      if (realT < ev.at || realT >= ev.at + ev.for) continue;
      if (ev.kind === 'hitstop') {
        rate = Math.min(rate, 0.02);
      } else if (ev.kind === 'slowmo') {
        rate = Math.min(rate, ev.scale ?? 0.25);
      } else if (ev.kind === 'still') {
        if (actorId && actorId === ev.actor) {
          rate = Math.min(rate, ev.actorScale ?? 1.0); // caster stays full speed!
        } else {
          rate = 0.0; // world & opponent completely frozen!
        }
      }
    }
    return rate;
  }

  // Deterministic numerical integration (fixed 1ms step = bit-exact regardless of render order!)
  function warpedTime(realT, actorId = null) {
    if (realT <= 0) return 0;
    const step = 0.002;
    let sim = 0;
    let cur = 0;
    while (cur < realT) {
      const h = Math.min(step, realT - cur);
      sim += h * rateAt(cur + h * 0.5, actorId);
      cur += h;
    }
    return sim;
  }

  // Compute screen-space visual FX intensities (selective desaturation during Still Minute + impact flash)
  function stateAt(realT) {
    let stillAlpha = 0, stillActor = null, slowAlpha = 0, hitstop = false, flash = 0, flashColor = '#ffffff';
    for (const ev of list) {
      if (realT < ev.at || realT > ev.at + ev.for) continue;
      const u = clamp((realT - ev.at) / Math.max(0.01, ev.for));
      if (ev.kind === 'still') {
        const rampIn = ease(clamp((realT - ev.at) / 0.14));
        const rampOut = ease(clamp((ev.at + ev.for - realT) / 0.22));
        stillAlpha = Math.max(stillAlpha, Math.min(rampIn, rampOut));
        stillActor = ev.actor || null;
        if (realT - ev.at < 0.12) { flash = Math.max(flash, 0.55 * (1 - (realT - ev.at) / 0.12)); flashColor = '#8ceeff'; }
      } else if (ev.kind === 'slowmo') {
        slowAlpha = Math.max(slowAlpha, Math.sin(u * Math.PI) ** 0.35);
      } else if (ev.kind === 'hitstop') {
        hitstop = true;
        flash = Math.max(flash, 0.42 * (1 - u));
        flashColor = ev.color || '#fff4d6';
      }
    }
    return {
      realT,
      worldT: warpedTime(realT, null),
      actorTime: (id) => warpedTime(realT, id),
      rate: rateAt(realT, null),
      stillAlpha,
      stillActor,
      slowAlpha,
      hitstop,
      flash,
      flashColor,
    };
  }

  return { stateAt, warpedTime, rateAt };
}
