// clips/fsq_part1_v2_master.js
// Updated Part 1 (27.75s, 21 Action-First TOI Cuts = 1.32s avg) on P3CS v4 Extended Engine!
// ZERO postPose hacks! Uses native walk, kneel, bow, shock_hands, catch_lunge, flinch, clutch_head,
// still, double_take, dash, run, jump, lookAt eye-lead, lockHandProp, unobstructed makePovPhoneInsert,
// whipCut, native clip.lines lip-sync, and native clip.shakes.
import { THREE } from '../kit/toon.js';
import {
  makeBrassSquare,
  makePizza1994,
  makeIceCreamCone,
  makePhone100,
  makeWillPaper,
} from '../kit/fsq_props.js';
import {
  lockHandProp,
  whipCut,
  makePovPhoneInsert,
} from '../kit/toi_plugin.js';

export default {
  title: 'FSQ Part 1 v2 Updated Master (27.75s, 21 Action-First Cuts)',
  width: 1280,
  height: 720,
  fps: 24,
  seconds: 27.75,

  place: {
    mood: 'fsq_sets',
    setSchedule: [
      { at: 0.00,  set: 'backyard_sunset' },
      { at: 22.90, set: 'kitchen_morning' },
    ],
  },

  postGlow: 0.32,
  postLineK: 0.44,

  // Native lip-sync for Leo's exact locked spoken line ("Wait... nineteen ninety-four?! And it's still hot?")
  lines: [
    { who: 'leo', at: 8.98, for: 4.10 },
  ],

  // Native comedic impact camera shakes
  shakes: [
    { at: 9.05,  amount: 0.036, decay: 6.0 },
    { at: 10.12, amount: 0.045, decay: 5.5 },
    { at: 11.78, amount: 0.055, decay: 5.0 },
    { at: 14.00, amount: 0.030, decay: 5.5 },
    { at: 26.85, amount: 0.030, decay: 6.0 },
  ],

  actors: [
    {
      id: 'leo',
      look: {
        head: 'round',
        body: 'adult_slim',
        top: 'messy_quiff',
        outfit: 'hoodie',
        bottoms: 'pants',
        ears: true,
        blush: true,
        colors: {
          skin: '#f2c5a2',
          hair: '#3e2718',
          shirt: '#3f7d58',
          pants: '#222a38',
          shoes: '#d9483b',
          detail: '#f7efd8',
        },
      },
      start: [-1.25, -0.75],
      facing: 0.42,
      feel: 'suspicious',
      beats: [
        // === BEAT 1 (0.00-5.10s): Grandfather's rusty brass square ===
        { at: 0.00,  do: 'walk', to: [-0.52, 0.16], for: 1.85, feel: 'suspicious', lookAt: [0.0, 0.18, 0.72] },
        { at: 1.90,  do: 'turn', to: 0.48, for: 0.32, feel: 'suspicious', lookAt: [0.0, 0.18, 0.72] },
        { at: 3.10,  do: 'think_chin', for: 1.95, feel: 'suspicious', lookAt: [0.0, 0.18, 0.72] },

        // === BEAT 2 (5.10-8.85s): Steaming slice of pizza ===
        { at: 6.35,  do: 'kneel', for: 2.50, feel: 'suspicious', lookAt: [-0.04, 0.24, 0.68] },

        // === BEAT 3 (8.85-13.50s): "Wait... 1994?! And it's still hot?" ===
        { at: 9.95,  do: 'turn', to: 0.14, for: 0.22, feel: 'shock_blank' },
        { at: 10.05, do: 'shock_hands', for: 1.15, feel: 'shock_blank' },
        { at: 11.20, do: 'catch_lunge', for: 0.56, feel: 'surprised', lookAt: [-0.04, 0.24, 0.68] },
        { at: 11.76, do: 'flinch', for: 0.56, feel: 'wince', lookAt: [-0.04, 0.24, 0.68] },
        { at: 12.34, do: 'clutch_head', for: 1.16, feel: 'awkward_sweat' },

        // === BEAT 4 (13.50-17.20s): "Anything inside freezes in time." ===
        { at: 13.52, do: 'still', for: 1.30, feel: 'starstruck', lookAt: [0.0, 0.24, 0.72] },
        { at: 16.02, do: 'double_take', for: 1.16, feel: 'evil_grin' },

        // === BEAT 5 (17.20-21.15s): "July ice cream? Zero drips." ===
        { at: 17.20, do: 'teleport', to: [-1.18, -0.20], vanish: 0.02, facing: 0.52 },
        { at: 17.24, do: 'dash', to: [-0.52, 0.22], for: 0.44, feel: 'excited', lookAt: [0.22, 0.24, 0.74] },
        { at: 17.72, do: 'kneel', for: 2.05, feel: 'smug', lookAt: [0.22, 0.24, 0.74] },
        { at: 19.82, do: 'turn', to: 0.14, for: 0.20, feel: 'smug' },
        { at: 19.90, do: 'thumbs_up', for: 1.25, feel: 'smug' },

        // === BEAT 6 (21.15-27.75s): "Phone at 100%? Three days later... still full." ===
        { at: 21.16, do: 'bow', for: 1.70, feel: 'smug', lookAt: [0.26, 0.22, 0.84] },
        // Cut to kitchen_morning 3 days later -> Leo RUNS in!
        { at: 22.88, do: 'teleport', to: [-1.32, 0.20], vanish: 0.02, facing: 1.25 },
        { at: 22.92, do: 'run', to: [-0.36, 0.20], for: 1.25, feel: 'excited', thenFace: 0.22 },
        // Hide Leo cleanly during 1st-person POV insert (24.55-26.15s) via teleport-vanish!
        { at: 24.55, do: 'teleport', to: [-0.36, 0.20], vanish: 1.60, facing: 0.20 },
        // Final victory jump -> smug arms-crossed button!
        { at: 26.16, do: 'jump', for: 0.72, height: 0.40, feel: 'excited' },
        { at: 26.90, do: 'arms_crossed', for: 0.85, feel: 'smug' },
      ],
    },
  ],

  // 21 Action-First TOI Cuts (avg 1.32s/cut, rotating angles, clean headroom!)
  cuts: [
    // C1 (0.00-1.55s): Low-angle approach across glowing brass square as Leo walks up with Will!
    {
      at: 0.00, for: 1.55, curve: 'cubicOut',
      pos: [1.46, 1.38, 3.36], posTo: [1.10, 1.28, 2.86],
      look: [-0.46, 1.04, 0.02], lookTo: [-0.32, 1.06, 0.24],
      fov: 40, fovTo: 38,
    },
    // C2 (1.55-2.85s): Macro reveal of the glowing rusty brass square rim
    {
      at: 1.55, for: 1.30, curve: 'expoOut',
      pos: [0.78, 0.86, 2.08], posTo: [0.46, 0.64, 1.66],
      look: [0.0, 0.14, 0.72], lookTo: [0.0, 0.16, 0.72],
      fov: 36, fovTo: 31,
    },
    // C3 (2.85-4.10s): High 3/4 establishing reveal of full backyard + Leo + glowing square
    {
      at: 2.85, for: 1.25, curve: 'cubicInOut',
      pos: [1.85, 2.15, 3.55], posTo: [1.48, 1.92, 3.12],
      look: [-0.20, 0.96, 0.42], lookTo: [-0.18, 0.98, 0.42],
      fov: 40, fovTo: 37,
    },
    // C4 (4.10-5.10s): Chest-up suspicious think_chin reaction
    {
      at: 4.10, for: 1.00, curve: 'cubicOut',
      pos: [0.46, 1.58, 2.42], posTo: [0.34, 1.58, 2.16],
      look: [-0.52, 1.54, 0.16], lookTo: [-0.52, 1.56, 0.16],
      fov: 31, fovTo: 28,
    },

    // C5 (5.10-6.40s): Macro push onto steaming slice of 1994 pizza!
    {
      at: 5.10, for: 1.30, curve: 'expoOut',
      pos: [0.42, 0.62, 1.62], posTo: [0.16, 0.44, 1.24],
      look: [-0.04, 0.22, 0.68], lookTo: [-0.04, 0.24, 0.68],
      fov: 33, fovTo: 26,
    },
    // C6 (6.40-7.65s): High 3/4 shot of Leo KNEELING right beside the steaming pizza!
    {
      at: 6.40, for: 1.25, curve: 'cubicInOut',
      pos: [1.52, 1.56, 2.75], posTo: [1.26, 1.40, 2.40],
      look: [-0.28, 0.86, 0.46], lookTo: [-0.24, 0.84, 0.48],
      fov: 38, fovTo: 35,
    },
    // C7 (7.65-8.85s): Low side-angle across brass rim — steam rising in front of kneeling Leo (clean headroom)!
    {
      at: 7.65, for: 1.20, curve: 'cubicOut',
      pos: [-2.35, 1.18, 2.38], posTo: [-2.05, 1.14, 2.12],
      look: [-0.26, 0.96, 0.44], lookTo: [-0.22, 0.96, 0.46],
      fov: 39, fovTo: 36,
    },

    // C8 (8.85-10.05s): Whip-pan macro slam straight onto "EST. 1994"!
    whipCut({
      at: 8.85, for: 1.20,
      pos: [1.18, 0.96, 2.28], posTo: [-0.04, 0.44, 1.18],
      look: [-0.08, 0.48, 0.56], lookTo: [-0.04, 0.30, 0.64],
      fov: 35, fovTo: 23,
    }),
    // C9 (10.05-11.20s): Tight chest-up shock_hands + shock_blank lip-sync ("1994?!")
    {
      at: 10.05, for: 1.15, curve: 'expoOut',
      pos: [0.50, 1.58, 2.45], posTo: [0.36, 1.58, 2.18],
      look: [-0.52, 1.54, 0.16], lookTo: [-0.52, 1.56, 0.16],
      fov: 31, fovTo: 28,
    },
    // C10 (11.20-12.35s): Side action shot — Leo lunges toward pizza & flinches back from heat!
    {
      at: 11.20, for: 1.15, curve: 'cubicOut',
      pos: [-2.48, 1.42, 2.62], posTo: [-2.12, 1.34, 2.30],
      look: [-0.28, 1.14, 0.46], lookTo: [-0.24, 1.14, 0.48],
      fov: 40, fovTo: 37,
    },
    // C11 (12.35-13.50s): Final comedy button for Beat 3 — clutch_head + awkward_sweat ("still hot?")
    {
      at: 12.35, for: 1.15, curve: 'cubicOut',
      pos: [-1.08, 1.58, 2.48], posTo: [-0.90, 1.58, 2.22],
      look: [-0.52, 1.54, 0.16], lookTo: [-0.52, 1.56, 0.16],
      fov: 32, fovTo: 29,
    },

    // C12 (13.50-14.85s): Dramatic low-angle push as Leo does SOC 'still' pose over glowing square!
    {
      at: 13.50, for: 1.35, curve: 'cubicOut',
      pos: [1.45, 0.92, 2.88], posTo: [1.15, 0.98, 2.52],
      look: [-0.26, 1.02, 0.42], lookTo: [-0.24, 1.04, 0.44],
      fov: 40, fovTo: 36,
    },
    // C13 (14.85-16.05s): High top-down angle into glowing cyan time-freeze square
    {
      at: 14.85, for: 1.20, curve: 'cubicInOut',
      pos: [0.35, 2.35, 1.82], posTo: [0.18, 2.05, 1.62],
      look: [0.0, 0.12, 0.72], lookTo: [0.0, 0.14, 0.72],
      fov: 38, fovTo: 34,
    },
    // C14 (16.05-17.20s): Tight double_take -> evil_grin lightbulb reaction!
    {
      at: 16.05, for: 1.15, curve: 'expoOut',
      pos: [0.44, 1.58, 2.36], posTo: [0.32, 1.58, 2.08],
      look: [-0.52, 1.54, 0.16], lookTo: [-0.52, 1.56, 0.16],
      fov: 30, fovTo: 27,
    },

    // C15 (17.20-18.55s): Action shot — Leo DASHES in & KNEELS beside the July Ice Cream Cone!
    {
      at: 17.20, for: 1.35, curve: 'cubicOut',
      pos: [1.58, 1.52, 2.92], posTo: [1.28, 1.38, 2.54],
      look: [-0.24, 0.92, 0.44], lookTo: [-0.20, 0.88, 0.48],
      fov: 39, fovTo: 36,
    },
    // C16 (18.55-19.85s): Macro push onto pristine triple-scoop July Ice Cream ("ZERO DRIPS")!
    {
      at: 18.55, for: 1.30, curve: 'expoOut',
      pos: [0.68, 0.62, 1.68], posTo: [0.46, 0.48, 1.34],
      look: [0.22, 0.26, 0.74], lookTo: [0.22, 0.28, 0.74],
      fov: 32, fovTo: 26,
    },
    // C17 (19.85-21.15s): Chest-up smug thumbs_up reaction!
    {
      at: 19.85, for: 1.30, curve: 'cubicOut',
      pos: [-1.02, 1.58, 2.42], posTo: [-0.84, 1.58, 2.16],
      look: [-0.52, 1.54, 0.22], lookTo: [-0.52, 1.56, 0.22],
      fov: 31, fovTo: 28,
    },

    // C18 (21.15-22.90s): Whip-reveal of 100% Phone sitting in glowing square next to pizza & ice cream while Leo leans down!
    whipCut({
      at: 21.15, for: 1.75,
      pos: [1.72, 1.64, 2.95], posTo: [0.58, 0.76, 2.02],
      look: [-0.18, 0.96, 0.46], lookTo: [0.14, 0.26, 0.78],
      fov: 39, fovTo: 30,
    }),
    // C19 (22.90-24.55s): Kitchen Morning (DAY 4 Calendar!) — Leo RUNS in holding 100% phone!
    {
      at: 22.90, for: 1.65, curve: 'cubicOut',
      pos: [0.95, 1.48, 3.05], posTo: [0.62, 1.48, 2.68],
      look: [-0.10, 1.24, -0.35], lookTo: [0.06, 1.28, -0.45],
      fov: 38, fovTo: 35,
    },
    // C20 (24.55-26.15s): Unobstructed 1st-Person POV Phone Insert ("DAY 4 · THU / 100% / STILL FULL")!
    {
      at: 24.55, for: 1.60, curve: 'expoOut',
      pos: [0.0, 1.48, 1.18], posTo: [0.0, 1.48, 1.04],
      look: [0.0, 1.46, 0.0], lookTo: [0.0, 1.46, 0.0],
      fov: 34, fovTo: 31,
    },
    // C21 (26.15-27.75s): Final Victory JUMP -> Smug Arms-Crossed button beside DAY 4 Calendar!
    {
      at: 26.15, for: 1.60, curve: 'cubicOut',
      pos: [0.68, 1.54, 2.92], posTo: [0.46, 1.54, 2.52],
      look: [-0.10, 1.32, -0.25], lookTo: [-0.12, 1.34, -0.25],
      fov: 36, fovTo: 33,
    },
  ],

  extras({ scene, actors }) {
    const leo = actors.find((a) => a.id === 'leo');

    // 1. Grandfather's Will Paper locked in Left hand during Beat 1
    const will = makeWillPaper();
    will.scale.setScalar(1.05);
    lockHandProp(leo, 'L', will, 'paper');

    // 2. 100% Phone locked flush in Right hand during Kitchen run (C19)
    const handPhone = makePhone100('DAY 4 · FULL');
    handPhone.scale.setScalar(1.25);
    lockHandProp(leo, 'R', handPhone, 'phone');

    // 3. Unobstructed 1st-Person POV Phone Insert (C20)
    const povPhone = makePovPhoneInsert({
      title: 'DAY 4 · THU',
      bigText: '100%',
      subText: 'STILL FULL',
      accent: '#2cf27b',
      sleeveColor: '#3f7d58',
      cuffColor: '#f7efd8',
      skinColor: '#f2c5a2',
    });
    povPhone.position.set(0.0, 1.46, 0.08);
    scene.add(povPhone);

    // 4. Backyard Props: Brass Square, 1994 Steaming Pizza, July Ice Cream Cone, 100% Square Phone
    const square = makeBrassSquare();
    square.position.set(0.0, 0.0, 0.72);
    scene.add(square);

    const pizza = makePizza1994({ includeBox: true });
    pizza.position.set(-0.14, 0.04, 0.66);
    pizza.rotation.y = 0.24;
    pizza.scale.setScalar(1.02);
    scene.add(pizza);

    const iceCream = makeIceCreamCone();
    iceCream.position.set(0.24, 0.04, 0.74);
    iceCream.scale.setScalar(1.15);
    scene.add(iceCream);

    const sqPhone = makePhone100('100% · LOCKED');
    sqPhone.position.set(0.26, 0.22, 0.88);
    sqPhone.rotation.set(-0.20, -0.34, 0.0);
    sqPhone.scale.setScalar(1.30);
    scene.add(sqPhone);

    // 5. Heat-wave shimmer ring on Beat 3 flinch (t=11.72-12.25s)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.22, 28),
      new THREE.MeshBasicMaterial({ color: '#ffae42', transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    ring.position.set(-0.14, 0.26, 0.66);
    ring.rotation.x = Math.PI * 0.5;
    ring.visible = false;
    scene.add(ring);

    return (realT) => {
      const inBackyard = realT < 22.90;
      const inPov = realT >= 24.55 && realT < 26.15;

      will.visible = realT < 5.10;
      handPhone.visible = realT >= 22.90 && realT < 24.55;
      povPhone.visible = inPov;
      if (inPov) povPhone.userData.update(realT - 24.55, 0.45);

      square.visible = inBackyard;
      pizza.visible = inBackyard && realT >= 4.90;
      iceCream.visible = inBackyard && realT >= 17.20;
      sqPhone.visible = inBackyard && realT >= 21.15;

      const flinchPulse = realT >= 11.72 && realT <= 12.28 ? Math.sin(((realT - 11.72) / 0.56) * Math.PI) : 0;
      const stillPulse = realT >= 13.50 && realT <= 15.80 ? 0.45 * Math.sin(((realT - 13.50) / 2.30) * Math.PI) : 0;
      square.userData.update(realT, {
        intensity: 0.78 + flinchPulse * 0.35 + stillPulse * 0.45,
        barrierFlash: flinchPulse * 0.45 + stillPulse * 0.65,
      });
      if (pizza.visible) pizza.userData.updateSteam(realT);

      if (realT >= 11.72 && realT <= 12.22) {
        const u = (realT - 11.72) / 0.50;
        ring.visible = true;
        ring.scale.setScalar(0.6 + u * 2.2);
        ring.material.opacity = Math.max(0, (1 - u) * 0.85);
      } else {
        ring.visible = false;
      }
    };
  },
};
