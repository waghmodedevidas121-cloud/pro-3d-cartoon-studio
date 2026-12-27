// WATER EXAMPLE PRO — 10-Second Cartoon-Starter Pacing & Finishing Edition
// Applies EVERY cartoon-starter rule:
//   - Natural walk speed (walkSeconds, ~1.5m over ~1.9s) to dock edge
//   - 0.55s breathing pause + 0.25s emotion lead (calm -> angry BEFORE punch)
//   - Weighted punch + 2-frame hitstop -> heavy-mass wave split (splitRise: 0.95s)
//   - Distortion-free cinematic telephoto lens (FOV 26-28 deg) with smooth slow push-in
//   - 3.5s canyon hold with toon fish -> dramatic splash collapse -> calm settle

export default {
  width: 1280,
  height: 720,
  fps: 24,
  seconds: 10.0,
  place: { mood: 'lake', waterY: -0.52, splitAt: 2.82, splitRise: 0.95, collapseAt: 7.75, collapseDur: 0.85 },
  actors: [
    {
      id: 'wick',
      look: {
        head: 'round', top: 'none', outfit: 'hoodie', bottoms: 'shorts', glasses: false, blush: false,
        colors: { skin: '#f6f2e9', hair: '#242138', hat: '#ffd147', shirt: '#f4c028', pants: '#23355b', shoes: '#f6f2e9', detail: '#fff8e2' },
      },
      start: [-1.85, 0.0],
      facing: 'right',
      feel: 'calm',
      beats: [
        // 1. Natural S-curve walk along the wooden dock to the edge (0.00 -> ~1.95s)
        { at: 0.00, do: 'walk', to: [-0.32, 0.0], then: 'right', feel: 'calm' },
        // 2. Breathing pause + emotion lead (angry lands 0.4s before punch)
        { at: 2.15, do: 'guard_up', for: 0.40, feel: 'angry' },
        // 3. Weighted punch (hit at 2.80s -> triggers lake split at 2.82s!)
        { at: 2.55, do: 'punch', hand: 'R', for: 0.95, feel: 'angry' },
        // 4. Hold stance watching the parted lake canyon
        { at: 3.55, do: 'guard_up', for: 5.20, feel: 'surprised' },
        // 5. Calm settle as water flattens back
        { at: 8.85, do: 'stand', for: 1.15, feel: 'calm' },
      ],
    },
  ],
  timeWarps: [
    // Crisp 2-frame impact hitstop right on the punch snap (2.80s)
    { kind: 'hitstop', at: 2.80, for: 0.08, color: '#fff3d4' },
  ],
  sfx: [
    { at: 2.72, cue: 'whoosh', gain: 0.60 },
    { at: 2.80, cue: 'punch2', gain: 0.82 },
    { at: 2.84, cue: 'shockwave', gain: 0.88 },
    { at: 2.95, cue: 'explosion', gain: 0.58 },
    { at: 7.82, cue: 'slam', gain: 0.85 },
  ],
  cuts: [
    // Cut 1 (0.0–4.4s): Smooth telephoto 26-deg slow push-in along the dock (follows walk -> pause -> punch -> wave wall eruption)
    { at: 0.0, for: 4.4, pos: [0.85, 1.30, 5.10], posTo: [1.15, 1.38, 4.45], look: [-0.45, 0.85, 0.0], lookTo: [0.95, 0.85, 0.0], fov: 26, fovTo: 28 },
    // Cut 2 (4.4–10.0s): Smooth behind-the-back hero slow push-in down the parted canyon -> fish -> splash crash -> sunset settle
    { at: 4.4, for: 5.6, pos: [-4.45, 2.68, 0.0], posTo: [-3.75, 2.82, 0.0], look: [6.5, 0.42, 0.0], fov: 30, fovTo: 28 },
  ],
};
