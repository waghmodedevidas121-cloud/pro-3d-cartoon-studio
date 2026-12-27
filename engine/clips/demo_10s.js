// 10-Second 720p 24fps Showcase — SOC Cartoon Pro (Polished Framing & Exact Warped Timing)
// Two finished 5-finger cartoon-starter characters (Kai & Reno) in the SOC Pit Arena:
// Cut 1 (0.0-2.4s): Expressive 5-finger gestures (taunt_beckon, point_challenge, guard_up) + foot-locked walk
// Cut 2 (2.4-4.8s): 11-Strike Combat Combo (jab -> block -> uppercut + hurt) with 2-frame Hit-Stop + 0.25x Slow Motion!
// Cut 3 (4.8-7.6s): Still Minute Power (world freezes 0.0x on Reno while Kai moves 1.0x!) + Skip teleport + Spinkick + Pit Quake shockwave!
// Cut 4 (7.6-10.0s): Victory 5-finger gestures (peace_sign + thumbs_up + victory_rock) + Crowd Cheer!

export default {
  width: 1280,
  height: 720,
  fps: 24,
  seconds: 10.0,
  place: { mood: 'arena', banner: 'SOC CARTOON PRO' },
  actors: [
    {
      id: 'kai',
      look: {
        head: 'round',
        top: 'spikes',
        outfit: 'hoodie',
        bottoms: 'shorts',
        glasses: false,
        blush: true,
        colors: {
          skin: '#f6cca8',
          hair: '#242138',
          hat: '#38e8ff',
          shirt: '#ef5248',
          pants: '#2b3e68',
          shoes: '#f6f1e6',
          detail: '#ffd147',
        },
      },
      start: [-1.45, 0.10],
      facing: 'right',
      feel: 'happy',
      beats: [
        // Cut 1: Walk in + 5-finger point_challenge
        { at: 0.10, do: 'walk', to: [-0.22, 0.05], for: 1.15, thenFace: 'right', feel: 'excited' },
        { at: 1.30, do: 'point_challenge', for: 1.05 },
        // Cut 2: Fast Strike Combo (jab -> uppercut into 0.25x Slow-Mo!)
        { at: 2.55, do: 'jab' },
        { at: 3.15, do: 'uppercut' },
        // Cut 3: Still Minute Power (time freeze!) + Teleport + Spinkick + Pit Quake!
        { at: 4.10, do: 'fenr', for: 1.15, target: 'reno', radius: 2.8 },
        { at: 4.80, do: 'teleport', to: [-0.24, 0.05], vanish: 0.14, facing: 'right' },
        { at: 5.00, do: 'spinkick' },
        { at: 5.70, do: 'booner', for: 1.10, target: 'reno', radius: 3.3 },
        // Cut 4: Victory 5-finger peace_sign & victory_rock! (kai warped time at real 7.6s is ~6.65s)
        { at: 6.75, do: 'turn', to: 'camera', for: 0.35 },
        { at: 7.15, do: 'peace_sign', for: 0.90, feel: 'happy' },
        { at: 8.10, do: 'victory_rock', for: 1.10, feel: 'excited' },
      ],
    },
    {
      id: 'reno',
      look: {
        head: 'block',
        top: 'ponytail',
        outfit: 'overalls',
        bottoms: 'pants',
        glasses: false,
        blush: true,
        colors: {
          skin: '#8fdcc0',
          hair: '#2b2442',
          hat: '#ffbe3b',
          shirt: '#ffbe3b',
          pants: '#34507f',
          shoes: '#f6f1e6',
          detail: '#fff7e8',
        },
      },
      start: [0.56, 0.05],
      facing: 'left',
      feel: 'calm',
      beats: [
        // Cut 1: 5-finger taunt_beckon -> guard_up
        { at: 0.20, do: 'taunt_beckon', for: 1.35 },
        { at: 1.60, do: 'guard_up', for: 0.85 },
        // Cut 2: Block jab -> hurt from slow-mo uppercut
        { at: 2.66, do: 'block' },
        { at: 3.32, do: 'hurt', for: 0.90 },
        // Cut 3: Frozen during Still Minute (real 4.95-6.40s), then launched right when time resumes!
        { at: 4.22, do: 'launch', for: 1.05 },
        // Cut 4: Good-sport turn to camera + 5-finger thumbs_up celebration!
        { at: 5.35, do: 'turn', to: 'camera', for: 0.35 },
        { at: 5.75, do: 'thumbs_up', for: 2.40, feel: 'happy' },
      ],
    },
  ],
  timeWarps: [
    { kind: 'hitstop', at: 3.43, for: 0.08, color: '#fff3d4' },
    { kind: 'slowmo',  at: 3.51, for: 1.15, scale: 0.25 },
    { kind: 'still',   at: 4.95, for: 1.45, actor: 'kai', actorScale: 1.0 },
    { kind: 'hitstop', at: 7.05, for: 0.08, color: '#ffdf85' },
  ],
  cuts: [
    // Cut 1 (0.0-2.4s): Wide Arena Two-Shot (Full head-to-shoe framing, zero clipping)
    { at: 0.0, for: 2.4, pos: [-0.10, 1.18, 5.65], posTo: [-0.05, 1.15, 5.20], look: [-0.05, 0.94, 0.0], fov: 28, fovTo: 27 },
    // Cut 2 (2.4-4.8s): Dynamic Action Two-Shot + Slight Dutch Roll for Slow-Mo Uppercut
    { at: 2.4, for: 2.4, pos: [0.35, 1.15, 5.15], posTo: [0.18, 1.12, 4.85], look: [0.06, 0.96, 0.04], fov: 29, fovTo: 28, roll: -2.0, rollTo: 1.5 },
    // Cut 3 (4.8-7.6s): Dramatic Still Minute + Pit Quake Wide-Action Shot
    { at: 4.8, for: 2.8, pos: [-0.35, 1.24, 5.70], posTo: [0.15, 1.26, 5.90], look: [0.22, 0.98, 0.04], fov: 29, fovTo: 30, roll: 1.2, rollTo: 0.0 },
    // Cut 4 (7.6-10.0s): Heroic Victory Two-Shot showing 5-Finger Peace & Thumbs-Up!
    { at: 7.6, for: 2.4, pos: [0.22, 1.15, 5.15], posTo: [0.22, 1.12, 4.80], look: [0.22, 0.96, 0.04], fov: 28, fovTo: 27 },
  ],
  titles: [
    { text: 'SLOW-MO UPPERCUT!', at: 3.55, for: 1.05, where: 'bottom', color: '#ffd147', size: 0.85 },
    { text: 'STILL MINUTE!',     at: 5.05, for: 1.25, where: 'bottom', color: '#5ef2ff', size: 0.92 },
    { text: 'PIT QUAKE!',        at: 6.65, for: 0.85, where: 'bottom', color: '#ffbe3b', size: 0.92 },
  ],
  sfx: [
    { at: 8.15, cue: 'cheer', gain: 0.55 },
  ],
};
