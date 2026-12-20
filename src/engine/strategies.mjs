import {random} from './random.mjs';
import {exact} from './protocol.mjs';
export const VERSION = 'strategy-0.6.0-draft.1';
export const STRATEGIES = Object.freeze(Object.fromEntries(Object.entries({
  P01:{v:.09,c:.90}, P02:{k:.20}, P03:{a:.025,c:.97}, P04:{j:.27,s:12,v:.04,c:.95,ramp:.3}, P05:{d:.09,h:1,c:.90}, P06:{min:.015,max:.055,step:.25}, P07:{v:.18,c:.90}, P08:{mu:.035,delta:0,step:.25}, P09:{mu:.035,delta:.3,step:.25}, P10:{mu:.035,delta:.9,step:.25}, P11:{v:.20,c:.80}
}).map(([id,params])=>[id,Object.freeze(params)])));
export function strategyValid(id, params) {
  const base = STRATEGIES[id];
  return !!base && exact(params,Object.keys(base)) && Object.keys(base).every(key => id==='P11' && key==='c' ? [.60,.80,.95].includes(params[key]) : params[key]===base[key]);
}
export function strategy(id, params, seed) {
  if (!strategyValid(id,params)) throw new Error('Invalid strategy');
  const rng = typeof seed==='function'?seed:random(seed);
  let progress = 0, steps = 0;
  return elapsed => {
    const t = Math.max(0,elapsed / 1000);
    let next;
    switch(id) {
      case 'P01': case 'P07': case 'P11': next=Math.min(params.c,params.v*t); break;
      case 'P02': next=1-Math.exp(-params.k*t); break;
      case 'P03': next=Math.min(params.c,1-Math.exp(-params.a*t*t)); break;
      case 'P04': next=Math.min(params.c,params.j*Math.min(1,t/params.ramp)+params.v*Math.max(0,t-params.s)); break;
      case 'P05': next=Math.min(params.c,params.d*Math.floor(t/params.h)); break;
      default:
        while(steps<Math.floor(t/params.step)) {
          const alpha=id==='P06'?params.min+(params.max-params.min)*rng():params.mu*(1+params.delta*(2*rng()-1));
          progress=Math.min(.99,progress+alpha*(1-progress)); steps++;
        }
        next=progress;
    }
    progress=Math.max(progress,Math.min(.99,next)); return progress;
  };
}
