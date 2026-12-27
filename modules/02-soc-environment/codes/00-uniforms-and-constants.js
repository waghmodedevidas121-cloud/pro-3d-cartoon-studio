/* =====================================================================
 * SOC environment extract — shared uniforms (Lt) + constants
 * Source: original SOC bundle game/game.js (read-only extraction, code verbatim)
 * NOTE: original bundle aliases (X, j, Ki, Lt, ...) are kept as-is; this file is
 *       reference material, not standalone runnable without the original bundle.
 * ===================================================================== */
// sp   = new Color("#141a44")        fog colour
// Lt   = { uRes, uDepth, uClip(.1,120), uT, uNoise, uFog, uFogAt(15,58), uSun, uFocus,
//          uRefl, uReflK, uMood, uUnder }
// Ia   = 1.25      pit group scale          Zi = 8.4*Ia = 10.5   wall radius
// $i   = Zi-1.5 = 9.0   playable radius     qn = 15   bones       zu = 30 fps
// hn   = 2*PI      (other bundle constants: Ai = 10, ue = 3)

/* sp + Lt (verbatim) */
var sp=new At("#141a44"), Lt={
  uRes:{
    value:new nt(1920, 1080)
  }, uDepth:{
    value:null
  }, uClip:{
    value:new nt(.1, 120)
  }, uT:{
    value:0
  }, uNoise:{
    value:null
  }, uFog:{
    value:sp
  }, uFogAt:{
    value:new nt(15, 58)
  }, uSun:{
    value:new P(-.3, .9, .4)
  }, uFocus:{
    value:new P
  }, uRefl:{
    value:null
  }, uReflK:{
    value:0
  }, uMood:{
    value:0
  }, uUnder:{
    value:0
  }
};

/* arena / skeleton constants (verbatim values) */
const Ia = 1.25;            // pit group scale
const Zi = 8.4 * Ia;        // 10.5 m wall radius (world)
const $i = Zi - 1.5;        // 9.0 m playable radius
const qn = 15;              // bones
const zu = 30;              // fps
const hn = Math.PI * 2;
