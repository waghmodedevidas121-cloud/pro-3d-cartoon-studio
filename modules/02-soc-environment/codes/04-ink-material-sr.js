/* =====================================================================
 * SOC environment extract — sr() — ink outline material (inverted hull) for set hull + characters
 * Source: original SOC bundle game/game.js (read-only extraction, code verbatim)
 * NOTE: original bundle aliases (X, j, Ki, Lt, ...) are kept as-is; this file is
 *       reference material, not standalone runnable without the original bundle.
 * ===================================================================== */
// BackSide, colour "#1d1530", width from "line" attribute (pit.ink.w / 40), fogged, uKeep alpha.

var sr=()=>new bi({
  side:ii, uniforms:{
    uRes:Lt.uRes, uFog:Lt.uFog, uFogAt:Lt.uFogAt, uKeep:{
      value:0
    }, uInk:{
      value:new At("#1d1530")
    }
  }, vertexShader:`#include <common>
    #include <skinning_pars_vertex>
    attribute float line; uniform vec2 uRes; varying float vD;
    void main(){
      #include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      vec4 mv = modelViewMatrix * vec4(transformed, 1.0); vec3 n = normalize(mat3(modelViewMatrix) * objectNormal); vec4 p = projectionMatrix * mv;
      float px = line * min(uRes.x, uRes.y) / 1080.0 * clamp(5.5 / max(0.1, -mv.z), 0.4, 1.35); p.xy += n.xy * px * 2.0 / uRes * p.w; p.z += 0.0004 * p.w; vD = -mv.z; gl_Position = p; }`, fragmentShader:"uniform vec3 uInk, uFog; uniform vec2 uFogAt; uniform float uKeep; varying float vD; void main(){ gl_FragColor = vec4(mix(uInk, uFog, smoothstep(uFogAt.x, uFogAt.y, vD)), uKeep); }"
});
