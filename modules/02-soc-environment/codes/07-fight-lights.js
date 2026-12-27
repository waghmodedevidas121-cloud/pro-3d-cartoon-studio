/* =====================================================================
 * SOC environment extract — Zu#lights(t) — dynamic point lights (fires[0..2]) + uMood + uT (verbatim method)
 * Source: original SOC bundle game/game.js (read-only extraction, code verbatim)
 * NOTE: original bundle aliases (X, j, Ki, Lt, ...) are kept as-is; this file is
 *       reference material, not standalone runnable without the original bundle.
 * ===================================================================== */
// fires[0] Sable hand: #3f9dff, 2.2 (normal) / 5 (hot) / 16 (beam), flicker a = .85+.15sin(31t)+.1sin(47t)
// fires[1] player aura: #7ff6ff (Fen) / #ffb340 (Boone), target 4*a while power aura/shots active
// fires[2] VFX light: fx.lit -> position pushed 0.55 m toward camera, colour FS[col], 3.5 + 5.5*k
// uMood -> 1 while Sable is hot and phase==="fight" (speed 1.6); uT += dt

class FightLightsExcerpt {
  lights(t){
    let[e, i]=this.arena.fires, n=this.S, s=this.P, a=.85+.15*Math.sin(this.time*31)+.1*Math.sin(this.time*47);
    this.hands(n, e.position), e.position.y+=.1, e.color.set("#3f9dff"), e.intensity=Yi(e.intensity, n.hp<=0?0:(this.beam?16:this.ai.hot?5:2.2)*a, 12, t);
    let o=this.shots.find(u=>u.kind!=="rock");
    o?(i.position.copy(o.p), i.color.set(o.kind==="time"?"#7ff6ff":"#3f9dff"), i.intensity=7*a):this.armed?(this.hands(s, i.position), i.color.set(s.id==="fen"?"#7ff6ff":"#ffb340"), i.intensity=Yi(i.intensity, 4*a, 14, t)):i.intensity=Yi(i.intensity, 0, 12, t);
    let l=this.arena.fires[2], c=this.fx.lit;
    c?(this.fx.lit=null, l.position.set(c.x, Math.max(.5, c.y), c.z).addScaledVector(j().subVectors(this.cam.position, l.position).setY(0).normalize(), .55), l.color.set(FS[c.col]), l.intensity=3.5+5.5*c.k):l.intensity=Yi(l.intensity, 0, 13, t),
    Lt.uMood.value=Yi(Lt.uMood.value, this.ai.hot&&this.ph==="fight"?1:0, 1.6, t), Lt.uT.value+=t;
    let h=this.look.fx;
    h.still.value=this.stillK, this.hurtK=Math.max(0, this.hurtK-t*1.6), h.hurt.value=Math.max(this.hurtK, this.ph==="fight"&&s.hp/s.max<.28?.32+.12*Math.sin(this.time*6):0),
    this.flashK=Math.max(0, this.flashK-t*4.5), h.flash.value=this.flashK*this.flashK, h.chroma.value=this.trauma*this.trauma*.006+this.stillK*.0015;
    for(let u=0; u<3; u++){
      let d=this.waves[u];
      if(d){
        d.t+=t;
        let f=d.t*d.speed*this.look.H/1080;
        h.ring.value[u].set(d.x*this.look.W, d.y*this.look.H, f, d.w*this.look.H/1080), h.ringK.value[u]=d.k*this.look.H/1080*Math.max(0, 1-d.t/.55)
      }
      else h.ringK.value[u]=0
    }
    this.waves=this.waves.filter(u=>u.t<.55)
  }
}
