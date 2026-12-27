/* =====================================================================
 * SOC environment extract — gameplay drivers for the environment (verbatim excerpts from Zu.update / Zu.start)
 * Source: original SOC bundle game/game.js (read-only extraction, code verbatim)
 * NOTE: original bundle aliases (X, j, Ki, Lt, ...) are kept as-is; this file is
 *       reference material, not standalone runnable without the original bundle.
 * ===================================================================== */
// arena.update(dt, focus, hypeTarget):
//   dt    = still>0 ? 0 : frameDt * slowK        (arena time freezes during Still Minute)
//   focus = midpoint of both fighters at y 0.6
//   hype  = phase==="end" ? 1 : clamp(0.32 + combo*0.07 + kick*0.5)
//   kick decays *0.5 per second; crowd audio vol = still>0 ? 0.04 : 0.42 + 0.6*hype
// Shadows: 1024 when quality small/soft, else 4096.

/* ---- Zu.update (excerpt) ---- */
// this.fx.update(c,n,this.cam),this.arena.update(this.still>0?0:t*Re(.2,1,i),this.tmp.set((s.x+a.x)/2,.6,(s.z+a.z)/2),this.ph==="end"?1:Jt(.32+this.combo*.07+this.kick*.5)),this.kick=Math.max(0,this.kick-t*.5),this.snd.crowd(this.still>0?.04:.42+.6*this.arena.hype),this.camera(t),this.lights(t),this.hud.frame(this,t)

/* ---- Zu constructor (excerpt) ---- */
// this.look.shadow=e=>this.arena.shadows(e),this.arena.shadows(this.look.small||this.look.soft?1024:4096)
