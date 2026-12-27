/* =====================================================================
 * SOC environment extract — Hu — arena builder (sky, lights, pit, set, ink, crowd, cones, motes, scoreboard, update)
 * Source: original SOC bundle game/game.js (read-only extraction, code verbatim)
 * NOTE: original bundle aliases (X, j, Ki, Lt, ...) are kept as-is; this file is
 *       reference material, not standalone runnable without the original bundle.
 * ===================================================================== */
// Verbatim original class. Entry: Hu.load(pitData) -> new Hu(pitData, floorTex, wallTex, crowdTex).
// Hu.update(dt, focus, hypeTarget): uFocus lerp dt*2.2, hype lerp dt*2.5, t += dt*(0.8+hype),
// sun.position = focus + sunDir*14, sun.target = focus.
// Hu.say(text, sub) redraws the 2048x840 canvas; Hu.shadows(size) swaps shadow map 1024/4096.

var Hu=class r{
  static async load(t){
    let[e, i, n]=await Promise.all([t.floor, t.wall, t.crowd].map(Bu));
    return new r(t, e, i, n)
  }
  constructor(t, e, i, n){
    let s=this.solid=new X.Scene, a=this.light=new X.Scene;
    s.fog=new X.Fog(sp, Lt.uFogAt.value.x, Lt.uFogAt.value.y), this.t=0, this.hype=.35;
    let o=new X.Mesh(new X.SphereGeometry(100, 24, 12), new X.ShaderMaterial({
      side:X.BackSide, depthWrite:!1, fog:!1, vertexShader:"varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader:"varying float h; void main(){ gl_FragColor = vec4(mix(vec3(0.0045, 0.006, 0.034), vec3(0.0014, 0.002, 0.011), smoothstep(0.0, 0.5, h)), 0.0); }"
    }));
    o.renderOrder=-10, o.frustumCulled=!1, s.add(o);
    let l=Math.PI, c=this.sun=new X.DirectionalLight(new X.Color(.92, .85, .76), l);
    this.sunDir=j(-1.4, 5.4, 2.6).normalize(), c.castShadow=!0, c.shadow.mapSize.set(4096, 4096);
    let h=c.shadow.camera;
    h.left=h.bottom=-6.4, h.right=h.top=6.4, h.near=1, h.far=26, c.shadow.bias=-8e-4, c.shadow.normalBias=.02,
    c.shadow.radius=2.2, s.add(c, c.target, new X.AmbientLight(new X.Color(.15, .145, .34), l)), Lt.uSun.value.copy(this.sunDir),
    this.focus=j(), this.fires=[0, 1, 2].map(()=>{
      let q=new X.PointLight("#4aa8ff", 0, 7, 1.6); return q.position.set(0, -5, 0), s.add(q), q
    });
    let u=new X.Group;
    u.scale.setScalar(Ia), s.add(u);
    let d=new X.Mesh(new X.CircleGeometry(8.4, 96).rotateX(-l/2), Ki({
      map:Ra(e, {
        aniso:16
      }), plain:!0, stage:"floor"
    }));
    d.receiveShadow=!0, u.add(d);
    let f=Ra(i, {
      repeat:!0, aniso:16
    });
    f.repeat.x=-1;
    let p=new X.Mesh(new X.CylinderGeometry(8.4, 8.4, 2.7, 120, 1, !0), Ki({
      map:f, side:X.BackSide, plain:!0, stage:"wall"
    }));
    p.position.y=1.35, p.receiveShadow=!0, u.add(p);
    let x=new X.Mesh(new X.CircleGeometry(46, 48).rotateX(-l/2), Ki({
      plain:!0, color:"#4a4f7c", stage:"set"
    }));
    x.position.y=-.03, u.add(x), s.userData.notInMirror=[d, x];
    let m=new X.BufferGeometry, g=(q, Y, St, Dt, K)=>q.setAttribute(Y, new X.BufferAttribute(St, Dt, K)), _=t.info||0,
    M=new Float32Array(Ae(t.pos)), y=new Uint8Array(Ae(t.col)), T=new Float32Array(y.length), A=new X.Color;
    for(let q=0; q<y.length; q+=3)A.setRGB(y[q]/255, y[q+1]/255, y[q+2]/255, X.SRGBColorSpace), T[q]=A.r, T[q+1]=A.g,
    T[q+2]=A.b;
    g(m, "position", M, 3), g(m, "normal", new Int8Array(Ae(t.nor)), 3, !0), g(m, "color", T, 3), g(m, "kind", new Float32Array(M.length/3), 1),
    m.setIndex(new X.BufferAttribute(new Uint32Array(Ae(t.tri)), 1));
    let v=new X.Mesh(m, Ki({
      side:X.DoubleSide, stage:"set"
    }));
    v.frustumCulled=!1, u.add(v);
    let b=new X.BufferGeometry;
    g(b, "position", new Float32Array(Ae(t.ink.pos)), 3), g(b, "normal", new Int8Array(Ae(t.ink.nor)), 3, !0),
    g(b, "line", Float32Array.from(new Uint8Array(Ae(t.ink.w)), q=>q/40), 1), b.setIndex(new X.BufferAttribute(new Uint32Array(Ae(t.ink.tri)), 1));
    let I=new X.Mesh(b, sr());
    I.frustumCulled=!1, u.add(I);
    let E=new Float32Array(Ae(t.at)), L=new Float32Array(Ae(t.who)), D=new X.InstancedBufferGeometry, k=new X.PlaneGeometry(1, 1).translate(0, .5, 0);
    D.index=k.index, D.attributes.position=k.attributes.position, D.attributes.uv=k.attributes.uv, D.instanceCount=E.length/3;
    for(let q=0; q<E.length; q++)E[q]*=Ia;
    D.setAttribute("at", new X.InstancedBufferAttribute(E, 3)), D.setAttribute("who", new X.InstancedBufferAttribute(L, 4));
    let C=Ra(n, {
      aniso:4
    });
    this.crowd={
      T:{
        value:0
      }, hype:{
        value:.35
      }
    };
    let O=new X.Mesh(D, new X.ShaderMaterial({
      transparent:!0, depthTest:!1, depthWrite:!1, blending:X.CustomBlending, blendSrc:X.SrcAlphaFactor, blendDst:X.OneMinusSrcAlphaFactor, blendSrcAlpha:X.ZeroFactor, blendDstAlpha:X.OneFactor, uniforms:{
        map:{
          value:C
        }, tint:{
          value:new X.Color("#7076b8")
        }, uFog:Lt.uFog, uFogAt:Lt.uFogAt, uDepth:Lt.uDepth, uRes:Lt.uRes, uClip:Lt.uClip, ...this.crowd
      }, vertexShader:"attribute vec3 at; attribute vec4 who; uniform float T, hype; varying vec2 vu, vq; varying float vD, vL, vB, vF; void main(){ float s = who.y; vq = uv; vB = exp(-length(vec2(at.x, abs(at.z) - 14.0)) * 0.24); vF = step(1.0 - 0.0016 - hype * hype * 0.006, fract(sin(s * 91.7 + floor(T * 11.0) * 0.731) * 43758.5)); float wave = sin(T * (2.0 + fract(s * 7.3)) + s * 5.0), hop = abs(sin(T * (3.2 + fract(s * 3.1)) + s * 9.0)), up = step(1.0 - hype * 0.9, fract(s * 13.7 + floor(T * (0.35 + 0.3 * fract(s * 5.3)) + s) * 0.618)); vec4 c = viewMatrix * vec4(at + vec3(0.0, 0.03 * wave * (0.4 + hype) + up * hop * 0.22 * hype, 0.0), 1.0); vec3 uy = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float mirror = fract(s * 11.7) < 0.5 ? -1.0 : 1.0; c.xyz += vec3(position.x * 1.88 * who.z, 0.0, 0.0) + uy * position.y * 1.88 * who.z; float k = who.x + up * PEOPLE; vec2 cell = vec2(mod(k, COLS), floor(k / COLS)); vu = vec2((cell.x + 0.5 + (uv.x - 0.5) * mirror * 0.97) / COLS, 1.0 - (cell.y + 1.0 - uv.y * 0.97 - 0.015) / ROWS); vD = -c.z; vL = who.w; gl_Position = projectionMatrix * c; }", fragmentShader:`uniform sampler2D map; uniform vec3 tint, uFog; uniform vec2 uFogAt; varying vec2 vu, vq; varying float vD, vL, vB, vF; ${Xi} void main(){ vec4 t = texture2D(map, vu); float f = vF * smoothstep(0.17, 0.0, length((vq - vec2(0.5, 0.52)) * vec2(1.0, 1.0))); if (t.a < 0.3 && f < 0.02 || behindMe() < vD - 0.12) discard; vec3 c = t.rgb * tint * vL * (0.72 + 0.4 * vq.y) + t.rgb * vec3(1.5, 0.5, 0.1) * vB; gl_FragColor = vec4(mix(c, uFog, smoothstep(uFogAt.x, uFogAt.y, vD)) + f * f * vec3(5.0, 5.4, 6.4), max(smoothstep(0.3, 0.7, t.a), f)); }`, defines:{
        PEOPLE:t.people.toFixed(1), COLS:t.cols.toFixed(1), ROWS:t.rows.toFixed(1)
      }
    }));
    O.frustumCulled=!1, O.renderOrder=0, a.add(O), a.userData.notInMirror=[O];
    let z=new X.MeshBasicMaterial({
      color:new X.Color(2.3, 2.4, 2.7), fog:!1
    }), B=new X.ShaderMaterial({
      transparent:!0, depthTest:!1, depthWrite:!1, side:X.DoubleSide, blending:X.CustomBlending, blendSrc:X.OneFactor, blendDst:X.OneFactor, blendSrcAlpha:X.ZeroFactor, blendDstAlpha:X.OneFactor, uniforms:{
        uT:Lt.uT, uNoise:Lt.uNoise, uDepth:Lt.uDepth, uRes:Lt.uRes, uClip:Lt.uClip
      }, vertexShader:"varying vec2 v; varying vec3 n, e; varying float vD; void main(){ v = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); n = normalize(mat3(modelViewMatrix) * normal); e = normalize(-m.xyz); vD = -m.z; gl_Position = projectionMatrix * m; }", fragmentShader:`varying vec2 v; varying vec3 n, e; varying float vD; uniform float uT; uniform sampler2D uNoise; ${Xi} void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 1.7), k = pow(v.y, 1.35) * 0.15 + 0.016, d = 0.7 + 0.6 * texture2D(uNoise, vec2(v.x * 2.0 + uT * 0.01, v.y * 0.6 + uT * 0.02)).r; gl_FragColor = vec4(vec3(0.42, 0.52, 1.0) * f * k * d * clamp((behindMe() - vD) * 0.6, 0.0, 1.0) * smoothstep(0.4, 2.5, vD), 0.0); }`
    });
    for(let[q, Y, St, Dt]of[[-6.2, -6.5, -1, -.2], [6.2, -6.5, 1, -.2], [-2.2, -8.5, .4, -1.4], [2.4, -8.5, -.4, -1.4]]){
      let K=j(q, 9.7, Y).multiplyScalar(Ia), rt=j(St, 0, Dt).multiplyScalar(Ia), ct=rt.clone().sub(K), Nt=ct.length();
      ct.normalize();
      let ut=new X.Mesh(new X.SphereGeometry(.4, 16, 10), z);
      ut.position.copy(K).addScaledVector(ct, .6), s.add(ut);
      let Ut=new X.Mesh(new X.CylinderGeometry(.42, 3.1, Nt, 40, 1, !0), B);
      Ut.position.copy(K).addScaledVector(ct, Nt/2), Ut.quaternion.setFromUnitVectors(j(0, -1, 0), ct), Ut.renderOrder=3,
      Ut.frustumCulled=!1, a.add(Ut), a.userData.notInMirror.push(Ut)
    }
    {
      let Y=new Float32Array(1260), St=new Float32Array(420);
      for(let rt=0; rt<420; rt++){
        let ct=Math.random()*hn, Nt=Math.sqrt(Math.random())*9.5;
        Y[rt*3]=Math.sin(ct)*Nt, Y[rt*3+1]=Math.random()*5.5+.1, Y[rt*3+2]=Math.cos(ct)*Nt, St[rt]=Math.random()
      }
      let Dt=new X.BufferGeometry;
      Dt.setAttribute("position", new X.BufferAttribute(Y, 3)), Dt.setAttribute("s", new X.BufferAttribute(St, 1));
      let K=this.motes=new X.Points(Dt, new X.ShaderMaterial({
        transparent:!0, depthTest:!1, depthWrite:!1, blending:X.CustomBlending, blendSrc:X.OneFactor, blendDst:X.OneFactor, blendSrcAlpha:X.ZeroFactor, blendDstAlpha:X.OneFactor, uniforms:{
          uT:Lt.uT, uDepth:Lt.uDepth, uRes:Lt.uRes, uClip:Lt.uClip, uFocus:Lt.uFocus
        }, vertexShader:"attribute float s; uniform float uT; uniform vec2 uRes; uniform vec3 uFocus; varying float vD, k; void main(){ vec3 p = position; float t = uT * (0.10 + 0.12 * s) + s * 40.0; p += vec3(sin(t * 1.3 + s * 9.0), sin(t * 0.9 + s * 23.0) * 0.6, cos(t * 1.1 + s * 5.0)) * 0.7; vec4 m = viewMatrix * vec4(p, 1.0); vD = -m.z; k = (0.25 + 0.75 * pow(0.5 + 0.5 * sin(uT * (0.6 + s) + s * 60.0), 3.0)) * smoothstep(8.5, 2.0, length(p.xz - uFocus.xz)) * smoothstep(0.5, 1.6, vD); gl_PointSize = clamp((2.0 + 2.6 * s) * uRes.y / 1080.0 * 5.0 / max(vD, 0.5), 1.2, 9.0); gl_Position = projectionMatrix * m; }", fragmentShader:`varying float vD, k; ${Xi} void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, r) * k * step(vD, behindMe()); gl_FragColor = vec4(vec3(0.85, 0.82, 1.0) * a * 0.5, 0.0); }`
      }));
      K.frustumCulled=!1, K.renderOrder=4, a.add(K), a.userData.notInMirror.push(K)
    }
    this.board=document.createElement("canvas"), this.board.width=2048, this.board.height=840, this.boardTex=new X.CanvasTexture(this.board),
    this.boardTex.colorSpace=X.SRGBColorSpace;
    let Q=new X.Mesh(new X.BoxGeometry(6.6, 2.75, .4), Ki({
      plain:!0, color:"#14163a", stage:"set"
    })), W=new X.Mesh(new X.PlaneGeometry(6.2, 2.5), new X.MeshBasicMaterial({
      map:this.boardTex, fog:!1
    }));
    W.material.color.setScalar(1.7), W.position.z=.21, this.boards=[0, 1].map(q=>{
      let Y=new X.Group; return Y.add(q?Q.clone():Q, q?W.clone():W), Y.position.set(0, 6.2, q?11.6:-11.6), Y.rotation.y=q?l:0, u.add(Y), Y
    }), s.userData.notInMirror.push(...this.boards), this.say("SUNOFCODE")
  }
  say(t, e=""){
    let i=this.board, n=i.getContext("2d"), s=i.width, a=i.height;
    n.fillStyle="#080920", n.fillRect(0, 0, s, a), n.textAlign="center", n.textBaseline="middle", n.save(), n.scale(2, 2);
    let o=s/2, l=a/2, c=e?170:210;
    do n.font=`italic 800 ${c}px Kanit, "Arial Black", sans-serif`, c-=6;
    while(n.measureText(t).width>o*.9&&c>40);
    n.shadowColor="#ff7a14", n.shadowBlur=34, n.fillStyle="#ffa24a", n.fillText(t, o/2, l*(e?.42:.54)), n.shadowBlur=0,
    e&&(n.font='700 64px Figtree, "Segoe UI", sans-serif', n.fillStyle="#8fb4ff", n.fillText(e, o/2, l*.8)), n.restore(),
    n.fillStyle="rgba(8,9,32,0.32)";
    for(let h=0; h<a; h+=9)n.fillRect(0, h, s, 3);
    this.boardTex.needsUpdate=!0
  }
  shadows(t){
    let e=this.sun.shadow;
    e.mapSize.x!==t&&(e.mapSize.set(t, t), e.map?.dispose(), e.map=null)
  }
  update(t, e, i){
    Lt.uFocus.value.lerp(e, Math.min(1, t*2.2)), this.hype+=(i-this.hype)*Math.min(1, t*2.5), this.t+=t*(.8+this.hype),
    this.crowd.T.value=this.t, this.crowd.hype.value=this.hype, this.sun.target.position.copy(e), this.sun.position.copy(e).addScaledVector(this.sunDir, 14)
  }
};
