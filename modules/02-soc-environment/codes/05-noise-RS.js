/* =====================================================================
 * SOC environment extract — RS() — procedural 256x256 RGBA value-noise atlas (deterministic seed 7, LCG 16807)
 * Source: original SOC bundle game/game.js (read-only extraction, code verbatim)
 * NOTE: original bundle aliases (X, j, Ki, Lt, ...) are kept as-is; this file is
 *       reference material, not standalone runnable without the original bundle.
 * ===================================================================== */
// Used by: uNoise (floor stains, cone shimmer, FX, ink jitter).

function RS(r=256){
  let t=7, e=()=>(t=t*16807%2147483647)/2147483647, i=l=>{
    let c=Float32Array.from({
      length:l*l
    }, e);
    return(h, u)=>{
      h*=l, u*=l;
      let d=Math.floor(h), f=Math.floor(u), p=h-d, x=u-f;
      p=p*p*(3-2*p), x=x*x*(3-2*x);
      let m=(g, _)=>c[_%l*l+g%l];
      return Re(Re(m(d, f), m(d+1, f), p), Re(m(d, f+1), m(d+1, f+1), p), x)
    }
  }, n=[0, 1].map(()=>[i(5), i(11), i(23), i(47)]), s=[.46, .28, .17, .09], a=new Uint8Array(r*r*4);
  for(let l=0; l<r; l++)for(let c=0; c<r; c++){
    let h=(l*r+c)*4, u=n.map(f=>f.reduce((p, x, m)=>p+x(c/r, l/r)*s[m], 0)), d=0;
    n[0].forEach((f, p)=>{
      d+=(1-Math.abs(2*f(c/r, l/r)-1))*s[p]
    }), a[h]=Jt((u[0]-.2)/.6)*255, a[h+1]=Jt((u[1]-.2)/.6)*255, a[h+2]=Jt(d)*255, a[h+3]=255
  }
  let o=new ai(a, r, r);
  return o.wrapS=o.wrapT=Fn, o.minFilter=mi, o.magFilter=Ee, o.generateMipmaps=!0, o.needsUpdate=!0, o
}
