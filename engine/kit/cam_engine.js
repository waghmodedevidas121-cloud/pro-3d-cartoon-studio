// Subject-relative PCHIP monotone-cubic continuous camera engine (11 viral shot moves)
// Usage: import { MOVES, frame, buildCamera, evalCamera } from './cam_engine.js';

export const MOVES = {
  macroPush: { from: { az: -10, el: 6, fill: 1.5 }, to: { az: -4, el: 9, fill: 1.8 } },
  pullBack:  { from: { az: -4, el: 8, fill: 1.5 }, to: { az: 10, el: 13, fill: 0.55 } },
  pushIn:    { from: { az: -8, el: 11, fill: 0.5 }, to: { az: 0, el: 8, fill: 0.85 } },
  slowPush:  { from: { az: 4, el: 9, fill: 0.62 }, to: { az: 0, el: 8, fill: 0.74 } },
  orbit:     { from: { az: -32, el: 12, fill: 0.66 }, to: { az: 32, el: 12, fill: 0.7 }, steps: 5 },
  whip:      { travel: 0.28, blur: 1.5, from: { az: 14, el: 10, fill: 0.7 }, to: { az: 6, el: 9, fill: 0.8 } },
  flip:      { cut: true, from: { az: -6, el: 6, fill: 0.7 }, to: { az: 0, el: 7, fill: 0.82 } },
  reveal:    { from: { az: 0, el: 3, fill: 0.78 }, mid: { az: -10, el: 14, fill: 0.9 }, to: { az: -18, el: 24, fill: 0.98 } },
  follow:    { from: { az: 20, el: 10, fill: 0.6 }, to: { az: 8, el: 10, fill: 0.66 }, every: 0.3 },
  topDown:   { from: { az: 0, el: 66, fill: 0.75 }, to: { az: 6, el: 74, fill: 0.9 } },
  lowAngle:  { from: { az: -14, el: -8, fill: 0.6 }, to: { az: -6, el: -4, fill: 0.7 } },
};

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mixF = (a, b, k) => ({
  az: lerp(a.az, b.az, k),
  el: lerp(a.el, b.el, k),
  fill: Math.exp(lerp(Math.log(a.fill), Math.log(b.fill), k)),
});

/**
 * Compute [eyeX, eyeY, eyeZ, lookX, lookY, lookZ] for a subject { c, r, front }
 * framed at (az, el, fill) with vertical caption-safe offset subjectY (default 0.44).
 */
export function frame(sub, f, { subjectY = 0.44, fovDeg = 42, aspect = 9 / 16 } = {}) {
  const tanV = Math.tan((fovDeg / 2) * Math.PI / 180);
  const tanH = tanV * aspect;
  const az = f.az * Math.PI / 180;
  const el = f.el * Math.PI / 180;
  const fx = sub.front[0], fz = sub.front[2];
  const fl = Math.hypot(fx, fz) || 1;
  const hx = (fx * Math.cos(az) + fz * Math.sin(az)) / fl;
  const hz = (-fx * Math.sin(az) + fz * Math.cos(az)) / fl;
  const dir = [hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)];
  const d = sub.r / (tanH * f.fill);
  const dot = dir[1];
  const upv = [-dir[0] * dot, 1 - dir[1] * dot, -dir[2] * dot];
  const ul = Math.hypot(...upv) || 1;
  const off = (0.5 - subjectY) * 2 * d * tanV;
  const s = [0, 1, 2].map((i) => (-upv[i] / ul) * off);
  return [
    sub.c[0] + dir[0] * d + s[0],
    sub.c[1] + dir[1] * d + s[1],
    sub.c[2] + dir[2] * d + s[2],
    sub.c[0] + s[0],
    sub.c[1] + s[1],
    sub.c[2] + s[2],
  ];
}

/**
 * Monotone Cubic Hermite Spline (PCHIP): C1-smooth with zero overshoot.
 */
export function pchip(ts, ys) {
  const n = ts.length;
  if (n === 1) return () => ys[0];
  const d = [];
  const m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (ts[i + 1] - ts[i]));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      const w1 = 2 * (ts[i + 1] - ts[i]) + (ts[i] - ts[i - 1]);
      const w2 = (ts[i + 1] - ts[i]) + 2 * (ts[i] - ts[i - 1]);
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return (t) => {
    t = clamp(t, ts[0], ts[n - 1]);
    let i = 0;
    while (i < n - 2 && ts[i + 1] < t) i++;
    const h = ts[i + 1] - ts[i];
    const u = (t - ts[i]) / h;
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * ys[i] +
      (u3 - 2 * u2 + u) * h * m[i] +
      (-2 * u3 + 3 * u2) * ys[i + 1] +
      (u3 - u2) * h * m[i + 1]
    );
  };
}

/**
 * Build continuous PCHIP camera tracks from a line-based shot timeline.
 */
export function buildCamera(timeline, subjAt, opts = {}) {
  const shots = [];
  const entries = Array.isArray(timeline) ? timeline : (timeline.lines || []);
  for (const L of entries) {
    const list = L.shots ?? [{
      move: L.move ?? 'slowPush',
      on: L.on ?? L.subject,
      cut: L.cut,
      cam: L.cam ?? (L.az || L.el || L.fill ? {
        from: {
          ...(L.az ? { az: L.az[0] } : {}),
          ...(L.el ? { el: L.el[0] } : {}),
          ...(L.fill ? { fill: L.fill[0] } : {}),
        },
        to: {
          ...(L.az ? { az: L.az[1] } : {}),
          ...(L.el ? { el: L.el[1] } : {}),
          ...(L.fill ? { fill: L.fill[1] } : {}),
        },
      } : {}),
    }];
    list.forEach((s, j) => {
      const sp = s.span ?? [j / list.length, (j + 1) / list.length];
      if (!MOVES[s.move]) throw new Error(`Unknown camera move "${s.move}"`);
      shots.push({
        move: s.move,
        on: s.on ?? s.subject,
        cut: Boolean(s.cut || (s.cam && s.cam.cut)),
        cam: s.cam ?? {},
        line: L.i,
        t0: lerp(L.t0, L.t1, sp[0]),
        t1: lerp(L.t0, L.t1, sp[1]),
      });
    });
  }

  const tracks = [];
  const cuts = [];
  const whips = [];
  let cur = null;
  let prev = null;

  for (const s of shots) {
    const M = MOVES[s.move];
    const o = s.cam;
    const dur = s.t1 - s.t0;
    const first = !cur;
    const cut = (M.cut || s.cut) && !first;
    if (first || cut) {
      cur = { t0: s.t0, keys: [] };
      tracks.push(cur);
      if (cut) cuts.push(s.t0);
    }
    const travel = first || cut
      ? 0
      : Math.min(o.travel ?? M.travel ?? (prev && prev.on === s.on ? 0.45 : 0.6), dur * 0.45);
    if (M.blur && travel > 0) whips.push([s.t0, s.t0 + travel, M.blur]);

    const from = { ...M.from, ...o.from };
    const to = { ...M.to, ...o.to };
    const mid = M.mid || o.mid ? { ...M.mid, ...o.mid } : null;
    const a = s.t0 + travel;
    const n = M.every ? Math.max(3, Math.ceil((s.t1 - a) / M.every) + 1) : (o.steps ?? M.steps ?? 3);

    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const t = lerp(a, s.t1, u);
      const e = u * u * (3 - 2 * u) * 0.6 + u * 0.4; // Smoothly eased, never frozen still
      const f = mid ? (u < 0.5 ? mixF(from, mid, e * 2) : mixF(mid, to, e * 2 - 1)) : mixF(from, to, e);
      const key = [t, ...frame(subjAt(s.on, t), f, opts)];
      const last = cur.keys[cur.keys.length - 1];
      if (last && key[0] - last[0] < 0.02) key[0] = last[0] + 0.02;
      cur.keys.push(key);
    }
    cur.t1 = s.t1;
    prev = s;
  }

  for (const tr of tracks) {
    const ts = tr.keys.map((k) => k[0]);
    tr.f = [1, 2, 3, 4, 5, 6].map((col) => pchip(ts, tr.keys.map((k) => k[col])));
  }

  const trackOf = (t) => {
    let k = 0;
    while (k < tracks.length - 1 && t >= tracks[k + 1].t0) k++;
    return tracks[k];
  };

  return {
    shots,
    tracks,
    cuts,
    trackAt: (t) => {
      const tr = trackOf(t);
      const i = tracks.indexOf(tr);
      return [tr.t0, i < tracks.length - 1 ? tracks[i + 1].t0 : 1e9];
    },
    flipAt: (t) => {
      for (const c of cuts) {
        if (t >= c - 0.16 && t < c) return (Math.PI / 2) * Math.pow(clamp((t - (c - 0.16)) / 0.16), 1.1);
        if (t >= c && t < c + 0.25) return -(Math.PI / 2) * Math.pow(1 - clamp((t - c) / 0.25), 2);
      }
      return 0;
    },
    blurAt: (t) => {
      for (const w of whips) if (t >= w[0] - 0.03 && t <= w[1] + 0.03) return w[2];
      return 1;
    },
    fovDeg: opts.fovDeg ?? 42,
    eval: (t) => trackOf(t).f.map((fn) => fn(t)),
  };
}

export const evalCamera = (CAM, t) => CAM.eval(t);
