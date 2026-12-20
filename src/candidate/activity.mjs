import {random} from '../engine/random.mjs';
export const MODES=Object.freeze([0,1,5,10,15,'front','back','batch','random','adaptive']);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const uniform=(count,start=0,width=2000)=>Array.from({length:count},(_,index)=>start+(index+.5)*width/count);
export function scheduler(mode,seed){
 const rng=typeof seed==='function'?seed:random(seed);let cycle=-1,slots=[],index=0,last=-Infinity,previous=0,count=0,credit=0,rate=0;
 function update(time,speed,available=true){const current=Math.floor(time/2000),within=time-current*2000;if(current!==cycle){cycle=current;index=0;count=0;credit=0;slots=[];
  if(mode==='random'){const weights=Array.from({length:11},()=>-Math.log(Math.max(1e-12,rng()))),sum=weights.reduce((a,b)=>a+b,0),slack=2000-10*(1000/15);let position=1000/30;for(let i=0;i<10;i++){position+=weights[i]/sum*slack;slots.push(position);position+=1000/15;}}
  else if(mode==='front'||mode==='back')slots=[...uniform(mode==='front'?8:2,0,1000),...uniform(mode==='front'?2:8,1000,1000)];
  else if(mode==='batch')slots=uniform(10,0,1000);else if(typeof mode==='number')slots=uniform(mode*2);
 }
 const delta=Math.max(0,Math.min(time-previous,100));previous=time;
 if(mode==='adaptive'){rate=clamp(5+5*(clamp(1-speed/.09,0,1)-.5)+(5*within/1000-count)/Math.max(.25,(2000-within)/1000),1,15);credit+=delta*rate/1000;if(!available)credit=Math.min(1,credit);if(credit<1||time-last<1000/15||!available)return false;credit-=1;}
 else {rate=typeof mode==='number'?mode:mode==='batch'?(within<1000?10:0):mode==='front'?(within<1000?8:2):mode==='back'?(within<1000?2:8):5;if(index>=slots.length||within<slots[index]||time-last<1000/15-1e-7)return false;while(index<slots.length&&slots[index]<=within)index++;}
 if(!available)return false;last=time;count++;return true;
 }
 return {update,rate:()=>rate};
}
