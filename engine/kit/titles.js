// Plain titles, subtitles for the talking, and the small end card. All drawn on top of the finished picture.
import { INK, FONT, clamp, ease, mix } from './toon.js';

const back = x => { x = clamp(x); return 1 + 2.5 * (x - 1) ** 3 + 1.5 * (x - 1) ** 2; };
const wrapText = (g, text, max) => { const out = []; for (const part of String(text).split('\n')) { let line = ''; for (const w of part.split(/\s+/)) { const n = line ? line + ' ' + w : w; if (g.measureText(n).width > max && line) { out.push(line); line = w; } else line = n; } out.push(line); } return out; };
// Two lines look best when they are about the same length.
const even = (g, text, lines) => { if (lines.length !== 2 || String(text).includes('\n')) return lines; const w = lines.join(' ').split(' '); let best = lines, score = Infinity; for (let i = 1; i < w.length; i++) { const L = [w.slice(0, i).join(' '), w.slice(i).join(' ')], s = Math.max(...L.map(l => g.measureText(l).width)); if (s < score) { score = s; best = L; } } return best; };
function fit(g, text, W, px, maxLines) { let lines; for (;;) { g.font = `900 ${px}px ${FONT}`; lines = wrapText(g, text, W * 0.86); if ((lines.length <= maxLines && Math.max(...lines.map(l => g.measureText(l).width)) <= W * 0.88) || px < 18) break; px *= 0.94; } return { lines: even(g, text, lines), px }; }
const SPOT = { top: 0.125, middle: 0.5, bottom: 0.86 };

// Where a title sits, so the checks can tell if it covers a face.
export function titleBox(g, T, W, H) { const { lines, px } = fit(g, T.text, W, Math.min(W, H) * 0.098 * (T.size || 1), 3), h = lines.length * px * 1.12, w = Math.max(...lines.map(l => g.measureText(l).width)); return { lines, px, x: (W - w) / 2, y: H * SPOT[T.where || 'top'] - h / 2, w, h }; }
function words(g, lines, px, x, y, fill, k) { g.save(); g.translate(x, y); g.scale(k, k); g.font = `900 ${px}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; lines.forEach((l, i) => { const ly = (i - (lines.length - 1) / 2) * px * 1.12; g.strokeStyle = INK; g.lineWidth = px * 0.2; g.strokeText(l, 0, ly); g.fillStyle = fill; g.fillText(l, 0, ly); }); g.restore(); }

export function drawTitles(g, clip, t, W, H, seconds) {
  for (const T of clip.titles || []) { const a = t - T.at, b = T.at + (T.for || 2.5) - t; if (a < 0 || b < 0) continue; const B = titleBox(g, T, W, H); g.globalAlpha = ease(Math.min(a / 0.1, b / 0.18)); words(g, B.lines, B.px, W / 2, B.y + B.h / 2, T.color || '#ffffff', back(a / 0.3)); g.globalAlpha = 1; }
  if (clip.subtitles !== false) for (const T of clip.talk || []) { if (!T.text || t < T.at || t > T.at + T.for) continue; const { lines, px } = fit(g, T.text, W, Math.min(W, H) * 0.058, 2); words(g, lines, px, W / 2, H * (H > W ? 0.815 : 0.885), '#ffffff', mix(0.92, 1, ease((t - T.at) / 0.12))); }
  if (t >= seconds) endCard(g, t - seconds, W, H);
}
// "Made with SunOfCode". To leave it out, put endCard: false in the clip.
export const CARD = 1.7;
function endCard(g, t, W, H) {
  const m = Math.min(W, H), k = back(t / 0.42), w = m * 0.62, h = m * 0.23, x = (W - w) / 2, y = mix(H + 20, H * (H > W ? 0.71 : 0.66), k), r = h * 0.24; g.fillStyle = `rgba(20,12,36,${0.34 * ease(t / 0.35)})`; g.fillRect(0, 0, W, H);
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = '#fff8ea'; g.fill(); g.lineWidth = m * 0.008; g.strokeStyle = INK; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.font = `700 ${m * 0.038}px ${FONT}`; g.fillText('Made with', W / 2, y + h * 0.28); g.fillStyle = '#e8590c'; g.font = `900 ${m * 0.084}px ${FONT}`; g.fillText('SunOfCode', W / 2, y + h * 0.65);
}
