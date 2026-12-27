/* =====================================================================
 * SOC environment extract — shader strings: Xi (depth helper), TS (character pass), ip (focus pool), ES (floor/wall/set)
 * Source: original SOC bundle game/game.js (read-only extraction, code verbatim)
 * NOTE: original bundle aliases (X, j, Ki, Lt, ...) are kept as-is; this file is
 *       reference material, not standalone runnable without the original bundle.
 * ===================================================================== */
// TS = character-only tweaks (vertical hemisphere, floor darkening, sheen, dual rim)
// ip = shared "around / pool" expression used by ES floor + wall + set
// ES = ES.floor / ES.wall / ES.set environment stage shading blocks
// Xi = depth helpers: farOf(depth) + behindMe() (soft-occlusion against opaque scene)

var Xi="uniform sampler2D uDepth; uniform vec2 uRes, uClip; float farOf(float d){ return uClip.x * uClip.y / (uClip.y - d * (uClip.y - uClip.x)); } float behindMe(){ return farOf(texture2D(uDepth, gl_FragCoord.xy / uRes).r); }",
TS=`{ vec3 N = normalize(normal), E = normalize(vViewPosition), S = normalize((viewMatrix * vec4(uSun, 0.0)).xyz), up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), H = normalize(S + E); float u = dot(N, up), h = dot(N, H), f = 1.0 - max(dot(N, E), 0.0), head = step(1.5, vKind), skin = step(0.5, vKind) - head;
    c *= mix(vec3(0.70, 0.68, 0.80), vec3(1.05), smoothstep(-0.9, 0.75, u)); c *= mix(0.74, 1.0, smoothstep(-0.1, 0.95, vW.y)); // round bodies: darker below, darker near the floor
    float sheen = mix(smoothstep(0.86, 0.985, h) * 0.13, smoothstep(0.80, 0.99, h) * 0.10, skin); sheen = mix(sheen, smoothstep(0.93, 0.955, h) * 0.26 + smoothstep(0.7, 1.0, h) * 0.08, head); c += sheen * (c * 1.4 + vec3(0.35, 0.36, 0.42)) * lit;
    float cool = smoothstep(0.46, 0.62, f) * smoothstep(0.02, 0.42, dot(N, normalize(vec3(0.82, 0.42, -0.30)))), warm = smoothstep(0.52, 0.70, f) * smoothstep(0.10, 0.5, dot(N, normalize(vec3(-0.86, 0.16, -0.35))));
    c += cool * (1.0 - 0.6 * skin) * (c * 0.9 + vec3(0.16, 0.24, 0.42)) + warm * (c * 0.6 + vec3(0.30, 0.115, 0.02)); }`,
ip="float around = length(vW.xz - uFocus.xz * 0.75), pool = smoothstep(9.6, 2.2, around); pool = pool * 0.86 + 0.14 * smoothstep(5.9, 5.5, around);",
ES={
  floor:`{ ${ip} vec2 p = vW.xz; vec2 pr = vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8); float n1 = texture2D(uNoise, p * 0.053).r, n2 = texture2D(uNoise, pr * 0.21 + 0.3).g, n3 = texture2D(uNoise, p * 1.13).r * 0.5 + texture2D(uNoise, pr * 1.71 + 0.4).r * 0.5, n4 = texture2D(uNoise, pr * 7.3).b, far = smoothstep(16.0, 5.0, length(vViewPosition));
    c *= 0.80 + 0.20 * smoothstep(0.3, 0.7, n1) + 0.20 * (n2 - 0.5) + (0.10 * (n3 - 0.5) + 0.09 * (n4 - 0.5)) * far; // worn concrete: big soft stains and fine grain
    c *= mix(vec3(0.20, 0.20, 0.36), vec3(1.02, 0.93, 0.86), pool); c = mix(c, c * vec3(0.72, 0.9, 1.25), uMood * 0.7); float edge = WALLR - length(p); c *= mix(0.42, 1.0, smoothstep(0.0, 1.1, edge));
    if (uReflK > 0.0) { vec2 q = gl_FragCoord.xy / uRes; q.y = 1.0 - q.y; q += (vec2(n3, n2) - 0.5) * 0.012; vec2 o = 1.5 / uRes; vec3 r = (textureLod(uRefl, q, 1.6).rgb * 2.0 + textureLod(uRefl, q + o * vec2(3.0, 5.0), 2.2).rgb + textureLod(uRefl, q - o * vec2(3.0, 5.0), 2.2).rgb) * 0.25; vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float ndv = max(0.0, dot(normalize(vViewPosition), up)), F = 0.10 + 0.72 * pow(1.0 - ndv, 2.6), gloss = 0.45 + 0.55 * smoothstep(0.28, 0.62, n1 * 0.6 + n2 * 0.4); c = mix(c, min(r, vec3(3.0)), clamp(F * gloss * uReflK, 0.0, 0.7)); } }`,
  wall:`{ ${ip} float h = vW.y / WALLH, a = atan(vW.x, vW.z); vec2 p = vec2(a * 10.5, vW.y); float n1 = texture2D(uNoise, p * vec2(0.06, 0.03)).r, n2 = texture2D(uNoise, p * vec2(0.7, 0.16) + 0.2).g, n3 = texture2D(uNoise, p * 2.0).r; c *= 0.82 + 0.26 * (n1 - 0.1) + 0.2 * (n2 - 0.5) + 0.12 * (n3 - 0.5);
    float near = smoothstep(14.0, 4.0, around); c *= mix(vec3(0.24, 0.23, 0.42), vec3(0.86, 0.78, 0.84), near * (0.55 + 0.45 * smoothstep(0.0, 0.35, h) * smoothstep(1.25, 0.5, h))); c *= mix(0.5, 1.0, smoothstep(0.0, 0.22, h)) * mix(0.55, 1.0, smoothstep(1.0, 0.86, h)); c = mix(c, c * vec3(0.7, 0.9, 1.3), uMood * 0.7);
    float strip = smoothstep(0.0065, 0.004, abs(h - 0.752)); c += strip * vec3(2.3, 0.78, 0.13); c += vec3(0.55, 0.17, 0.025) * exp(-abs(h - 0.752) * 9.0) * 0.55; }`,
  set:`{ ${ip} c *= mix(vec3(0.34, 0.33, 0.52), vec3(0.95, 0.90, 0.92), smoothstep(14.0, 4.0, around) * mix(1.0, 0.35, smoothstep(WALLH, WALLH + 2.0, vW.y))); }`
};
