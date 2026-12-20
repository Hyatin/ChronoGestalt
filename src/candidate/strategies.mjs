import {STRATEGIES, strategy, strategyValid} from '../engine/strategies.mjs';
import {random} from '../engine/random.mjs';
import {exact} from '../engine/protocol.mjs';
export const VERSION='strategy-0.7.0-candidate.1';
const asr={c:.99,tau:3,beta:.85,delta:.45,maxAlpha:.12,reserveSoft:.20,step:.25};
export const CONFIGS=Object.freeze({...STRATEGIES,P11:{v:.2,c:.90},P12:{c:.99,tau:3,beta:.85},P13:asr,'P13-deterministic':{...asr,delta:0},'P13-noactivity':asr,'P13-nobudget':asr,P14:{min:.82,max:.98,v:.2},P15C:{j:.27,ramp:.3,v:.055,c:.95},P15S:{j:.27,ramp:.3,s:12,v:.04,c:.95},'P08-v2':{step:.5,mu:.07,delta:0},'P09-v2':{step:.5,mu:.07,delta:.35},'P10-v2':{step:.5,mu:.07,delta:.9}});
for(const params of Object.values(CONFIGS))Object.freeze(params);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function validStrategy(id,params){const base=Object.hasOwn(CONFIGS,id)&&CONFIGS[id];return !!base&&exact(params,Object.keys(base))&&Object.keys(base).every(key=>params[key]===base[key]);}
export function candidateStrategy(id,params,seed){
 if(!validStrategy(id,params))throw Error('Invalid candidate strategy');
 if(strategyValid(id,params))return {update:strategy(id,params,seed),cap:.99};
 const rng=typeof seed==='function'?seed:random(seed);let progress=0,ticks=0,activity=.5;
 const cap=id==='P14'?params.min+(params.max-params.min)*rng():params.c??.99;
 function update(ms,observed=()=>false){const t=Math.max(0,ms/1000);let next=progress;
  if(id==='P12')next=params.c*(1-Math.pow(1+t/params.tau,-params.beta));
  else if(id==='P14'||id==='P11')next=Math.min(cap,t*params.v);
  else if(id==='P15C'||id==='P15S')next=Math.min(cap,params.j*Math.min(1,t/params.ramp)+params.v*Math.max(0,t-(params.s??params.ramp)));
  else while(ticks<Math.floor(t/params.step)){
    const logical=++ticks*params.step;let alpha;
    if(id.startsWith('P13')){activity=.75*activity+.25*Number(observed(logical*1000));const budget=id==='P13-nobudget'?1:.65+.35*Math.min(1,(cap-progress)/params.reserveSoft);const compensation=id==='P13-noactivity'?1:1+.25*(1-activity);alpha=clamp(1-Math.exp(-params.beta/(params.tau+logical)*params.step*budget*compensation),0,params.maxAlpha);alpha=clamp(alpha*(1+params.delta*(2*rng()-1)),0,params.maxAlpha);}
    else alpha=params.mu*(1+params.delta*(2*rng()-1));
    progress=Math.min(cap,progress+alpha*((id.startsWith('P13')?cap:1)-progress));next=progress;
  }
  progress=Math.max(progress,Math.min(.99,next));return progress;
 }
 return {update,cap};
}
