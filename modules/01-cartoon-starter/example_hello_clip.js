// The example clip: Pip walks in, says hi and shows you the sign. Copy this file to start your own.
export default {
  format: 'short',            // 'short' = tall, for Shorts and TikTok. 'wide' = normal YouTube.
  seconds: 13.5,

  look: {
    head: 'block',            // block, round, tall, wide, drop
    top: 'sprout',            // none, sprout, spikes, short, long, ponytail, cap, beanie
    outfit: 'hoodie',         // hoodie, tee, overalls
    bottoms: 'shorts',        // pants, shorts
    colors: { skin: '#8fdcc0', hair: '#5bb04c', hat: '#e8483f', shirt: '#f0584f', pants: '#34507f', shoes: '#f6f1e6', detail: '#fff7e8' },
  },

  place: { mood: 'day', sign: { text: 'YOUR\nIDEA', x: 0.46, z: -0.8 } },

  start: 'left',              // walks in from the left. Or give a place: [left/right, back/front], where [0, 0] is the middle.
  beats: [
    { at: 0, do: 'walk', to: [-0.34, 0.1], feel: 'happy' },
    { at: 2.7, do: 'wave', for: 2.6, hand: 'right', feel: 'excited' },
    { at: 5.9, do: 'point', to: 'sign', for: 3.2, feel: 'happy' },
    { at: 9.7, do: 'point', to: 'camera', for: 2.6, hand: 'right', feel: 'excited' },
  ],

  talk: [
    { at: 2.9, text: "Hi! I'm Pip!" },
    { at: 6.1, text: 'I can act out any idea you have.' },
    { at: 9.9, text: 'What should we make?' },
  ],

  titles: [{ text: 'MEET PIP', at: 2.9, for: 2.5, where: 'top' }],
  camera: { from: 'wide', to: 'full', angle: -10, angleTo: 4, focus: [0.01, 0] },
};
