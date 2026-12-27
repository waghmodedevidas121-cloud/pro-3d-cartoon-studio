/* =====================================================================
 * SOC environment extract — Renderer excerpts: build() targets (mirror m / m2), mirror() pass, draw() main pass
 * Source: original SOC bundle game/game.js (read-only extraction, code verbatim)
 * NOTE: original bundle aliases (X, j, Ki, Lt, ...) are kept as-is; this file is
 *       reference material, not standalone runnable without the original bundle.
 * ===================================================================== */
// Original class is minified as "Ou". Methods below are verbatim, wrapped in a class only so the file parses.
// uRefl = m2.texture, uReflK = m2 ? 1 : 0  (m, m2 allocated only when quality.mirror is on)
// mirror(): flips camera matrix rows, hides notInMirror objects, uUnder=1, renders solid to m,
//           blits m -> m2 (blur copy), renders light scene to m2, restores uUnder=0.
// draw():   clear #090c28, mirror pass, solid -> a, AO (o -> o2), mLines, light pass -> b, bloom chain, mEdge -> output.

class RendererExcerpt {
  build(){
    let t=np[this.level], e=this.w*this.dpr, i=this.h*this.dpr, n=Math.sqrt(t.most/(e*i)), s=Math.min(t.over, n)*this.scale,
    a=Math.max(320, Math.round(e*s)), o=Math.max(180, Math.round(i*s));
    if(this.W===a&&this.H===o&&this.built===this.level)return;
    this.W=a, this.H=o, this.built=this.level;
    let l=Math.round(e*Math.min(1, n)), c=Math.round(i*Math.min(1, n));
    this.cw=l, this.ch=c, this.renderer.setSize(l, c, !1);
    for(let m of[this.a, this.b, this.f, this.m, this.m2, this.o, this.o2, ...this.g||[], ...this.g2||[]])m?.depthTexture?.dispose(),
    m?.dispose();
    let h={
      type:Ii, colorSpace:Wi, generateMipmaps:!1
    }, u={
      minFilter:Ce, magFilter:Ce
    }, d=(m, g, _)=>new ti(Math.max(2, Math.round(m)), Math.max(2, Math.round(g)), {
      ...h, depthBuffer:!1, ..._
    }), f=m=>(m.depthTexture=new Vi(m.width, m.height, wi), m);
    this.a=f(d(a, o, {
      ...u, samples:t.samples, depthBuffer:!0
    })), this.b=d(a, o), this.f=d(a, o, {
      type:Xe
    }), this.m=t.mirror?f(d(a*t.mirror, o*t.mirror, {
      depthBuffer:!0
    })):null, this.m2=t.mirror?d(a*t.mirror, o*t.mirror, {
      generateMipmaps:!0, minFilter:mi
    }):null, this.o=t.ao?d(a/2, o/2, {
      type:Xe, ...u
    }):null, this.o2=t.ao?d(a/2, o/2, {
      type:Xe
    }):null, this.g=[];
    let p=a, x=o;
    for(let m=0; m<6; m++)p=Math.max(2, p>>1), x=Math.max(2, x>>1), this.g.push(d(p, x));
    this.g2=this.g.slice(0, 5).map(m=>d(m.width, m.height)), Lt.uRes.value.set(a, o), Lt.uDepth.value=this.a.depthTexture,
    Lt.uRefl.value=this.m2?.texture??null, Lt.uReflK.value=this.m2?1:0, this.fx.sz.value.set(a, o), this.mEdge.uniforms.px.value.set(1/a, 1/o),
    this.mEdge.uniforms.sharp.value=s<.95?.6:.22, this.shadow?.(t.shadow)
  }
  mirror(t, e, i){
    let n=this.renderer, s=this.mirrorCam, a=s.matrixWorld.copy(i.matrixWorld).elements;
    a[1]*=-1, a[5]*=-1, a[9]*=-1, a[13]*=-1, a[4]*=-1, a[5]*=-1, a[6]*=-1, s.matrixWorldInverse.copy(s.matrixWorld).invert(),
    s.projectionMatrix.copy(i.projectionMatrix), s.projectionMatrixInverse.copy(i.projectionMatrixInverse), s.near=i.near,
    s.far=i.far;
    let o=[...t.userData.notInMirror||[], ...e.userData.notInMirror||[]];
    for(let l of o)l.userData.was=l.visible, l.visible=!1;
    Lt.uRes.value.set(this.m.width, this.m.height), Lt.uDepth.value=this.m.depthTexture, Lt.uRefl.value=null,
    Lt.uUnder.value=1, n.setRenderTarget(this.m), n.clear(), n.render(t, s), this.mCopy.uniforms.A.value=this.m.texture,
    this.blit(this.mCopy, this.m2), n.setRenderTarget(this.m2), n.render(e, s), Lt.uUnder.value=0;
    for(let l of o)l.visible=l.userData.was;
    Lt.uRes.value.set(this.W, this.H), Lt.uDepth.value=this.a.depthTexture, Lt.uRefl.value=this.m2.texture
  }
  draw(t, e, i){
    let n=this.renderer, s=Math.tan(i.fov*Math.PI/360);
    this.watch(!0), Lt.uClip.value.set(i.near, i.far), n.setClearColor("#090c28", 0), n.shadowMap.needsUpdate=!0,
    this.m&&this.mirror(t, e, i), n.setRenderTarget(this.a), n.clear(), n.render(t, i), this.o&&(this.mAo.uniforms.tanH.value.set(s*i.aspect, s), this.blit(this.mAo, this.o), this.mSoft.uniforms.A.value=this.o.texture, this.mSoft.uniforms.px.value.set(1/this.o.width, 1/this.o.height), this.blit(this.mSoft, this.o2));
    let a=this.mLines.uniforms;
    a.O.value=this.o2?.texture??null, a.ao.value=this.o?1:0, a.A.value=this.a.texture, a.ppm.value=this.H/2/s,
    this.blit(this.mLines, this.b), n.setRenderTarget(this.b), n.render(e, i);
    let o=this.b;
    this.g.forEach((l, c)=>{
      let h=c?this.mDown:this.mBright; h.uniforms.A.value=o.texture, h.uniforms.px.value.set(1/o.width, 1/o.height), this.blit(h, l), o=l
    });
    for(let l=4; l>=0; l--)this.mUp.uniforms.A.value=o.texture, this.mUp.uniforms.B.value=this.g[l].texture, this.mUp.uniforms.px.value.set(1/o.width, 1/o.height),
    this.blit(this.mUp, this.g2[l]), o=this.g2[l];
    this.mLast.uniforms.A.value=this.b.texture, this.mLast.uniforms.G.value=o.texture, this.blit(this.mLast, this.f),
    this.mEdge.uniforms.A.value=this.f.texture, this.blit(this.mEdge, null), this.watch(!1)
  }
}
