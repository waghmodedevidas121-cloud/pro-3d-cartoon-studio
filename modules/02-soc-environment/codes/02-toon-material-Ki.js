/* =====================================================================
 * SOC environment extract — Ki() — toon material factory (MeshToonMaterial + onBeforeCompile)
 * Source: original SOC bundle game/game.js (read-only extraction, code verbatim)
 * NOTE: original bundle aliases (X, j, Ki, Lt, ...) are kept as-is; this file is
 *       reference material, not standalone runnable without the original bundle.
 * ===================================================================== */
// Used for: floor (stage:"floor"), wall (stage:"wall"), outer ground + scoreboard box (stage:"set"),
// set mesh (stage:"set", side:DoubleSide, vertexColors), characters (no stage -> TS pass).
// Gradient: analytic smoothstep 0.555 (glossy kind>1.5: 0.45) + seam colour for characters.
// Emissive self-glow: kind>0.5 ? vec3(0.17,0.09,0.11) : 0.  uUnder discard: vW.y < 0.035.

var Ki = function Ki({
  map:r=null, side:t=on, plain:e=!1, color:i="#ffffff", stage:n="", share:s=null
}
={
}){
  let a=new Ys({
    color:i, map:r, side:t, vertexColors:!e
  }), o=s?s.u:{
    uFlash:{
      value:0
    }, uFlashC:{
      value:new At(1, 1, 1)
    }, uKeep:{
      value:0
    }, uTint:{
      value:new At(1, 1, 1)
    }
  };
  return a.u=o, a.onBeforeCompile=l=>{
    Object.assign(l.uniforms, o, {
      uSun:Lt.uSun, uFocus:Lt.uFocus, uNoise:Lt.uNoise, uRefl:Lt.uRefl, uReflK:Lt.uReflK, uRes:Lt.uRes, uMood:Lt.uMood, uUnder:Lt.uUnder
    }), l.vertexShader=l.vertexShader.replace("#include <common>", `#include <common>
${e?"":"attribute float kind;"} varying float vKind; varying vec3 vW;`).replace("#include <begin_vertex>", `#include <begin_vertex>
vKind = ${e?"0.0":"kind"};`).replace("#include <project_vertex>", `#include <project_vertex>
vW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),
    l.fragmentShader=l.fragmentShader.replace("#include <common>", `#include <common>
varying float vKind; varying vec3 vW; uniform float uFlash, uKeep, uReflK, uMood, uUnder; uniform vec3 uFlashC, uTint, uSun, uFocus; uniform vec2 uRes; uniform sampler2D uNoise, uRefl;
#define WALLH 3.375
#define WALLR 10.5`).replace("#include <gradientmap_pars_fragment>", n?"vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection){ float d = dot(normal, lightDirection) * 0.5 + 0.5, w = max(0.01, fwidth(d)); return vec3(smoothstep(0.555 - w * 0.4, 0.555 + w * 0.8, d)); }":"vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection){ float d = dot(normal, lightDirection) * 0.5 + 0.5, e = vKind > 1.5 ? 0.45 : 0.555, w = max(0.012, fwidth(d)); float k = smoothstep(e - w * 0.5, e + w * 0.9, d); vec3 seam = mix(vKind > 0.5 && vKind < 1.5 ? vec3(0.98, 0.66, 0.56) : vec3(0.80, 0.78, 0.86), vec3(1.0), smoothstep(e + 0.02, e + 0.16, d)); return k * seam * mix(0.93, 1.07, smoothstep(e, 1.0, d)); }").replace("#include <color_fragment>", `#include <color_fragment>
if (uUnder > 0.5 && vW.y < 0.035) discard;
{ diffuseColor.rgb *= uTint; vec3 own = vKind > 0.5 ? vec3(0.17, 0.09, 0.11) : vec3(0.0); totalEmissiveRadiance += diffuseColor.rgb * own; diffuseColor.rgb *= 1.0 - own; }`).replace("#include <dithering_fragment>", `vec3 c = gl_FragColor.rgb; float lit = clamp(dot(reflectedLight.directDiffuse, vec3(1.0)) / max(0.001, dot(diffuseColor.rgb, vec3(0.8))), 0.0, 1.0); ${n?ES[n]:TS} gl_FragColor = vec4(mix(c, uFlashC, uFlash), uKeep);`)
  }, a.customProgramCacheKey=()=>"toon"+e+n, a
}
