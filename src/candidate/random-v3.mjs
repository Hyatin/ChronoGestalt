import {CANDIDATE_V2} from './registry-v2.mjs';
import {EXTRA_PROTOCOLS} from './extra-registry.mjs';
import {PERMUTATIONS} from '../experiments/session.mjs';
import {seedFor} from './random.mjs';

export const RANDOMIZATION_VERSION='sha256-xoshiro128ss-reject-v1';
export const rootSeed=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
export const namespace=mode=>Object.hasOwn(EXTRA_PROTOCOLS,mode)?mode:'main';
export const questionsFor=mode=>(EXTRA_PROTOCOLS[mode]??CANDIDATE_V2).questions;
export const purposes=mode=>namespace(mode)==='main'?['core-order','extension-order','condition-order','duration','task','feedback','log']:['extra-order','condition-order','duration','task','feedback','log'];
export function seedInput(root,mode,purpose){if(!/^[a-f0-9]{32}$/.test(root))throw Error('Invalid 128-bit root');return `ChronoGestalt|${RANDOMIZATION_VERSION}|${namespace(mode)}|${purpose}|${root}`;}
const rotate=(value,bits)=>(value<<bits|value>>>(32-bits))>>>0;
export function streamFromDigest(bytes){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let first=view.getUint32(0,true),second=view.getUint32(4,true),third=view.getUint32(8,true),fourth=view.getUint32(12,true);
 if(!(first|second|third|fourth))fourth=1;
 return ()=>{const result=Math.imul(rotate(Math.imul(second,5),7),9)>>>0,shift=second<<9;third^=first;fourth^=second;second^=third;first^=fourth;third^=shift;fourth=rotate(fourth,11);return result;};
}
export function uniformInt(next,bound){if(!Number.isSafeInteger(bound)||bound<1||bound>2**32)throw Error('Invalid bound');const limit=2**32-(2**32%bound);let value;do{value=next();}while(value>=limit);return value%bound;}
export function unbiasedShuffle(items,next){const copy=[...items];for(let index=copy.length-1;index>0;index--){const target=uniformInt(next,index+1);[copy[index],copy[target]]=[copy[target],copy[index]];}return copy;}
export async function deriveStreams(root,mode){return Object.fromEntries(await Promise.all(purposes(mode).map(async purpose=>[purpose,streamFromDigest(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(seedInput(root,mode,purpose)))))])));}
export function allocationPlan(mode,streams){
 const questions=questionsFor(mode),main=namespace(mode)==='main',indices=questions.map((_,index)=>index);
 const order=main?[...unbiasedShuffle(indices.slice(0,12),streams['core-order']),...unbiasedShuffle(indices.slice(12),streams['extension-order'])]:unbiasedShuffle(indices,streams['extra-order']);
 const sharedT=main?[6000,7000][uniformInt(streams.duration,2)]:null;let paired=null;
 const rows=questions.map(question=>{
  const permutation=uniformInt(streams['condition-order'],6),values=question.durationSpec.valuesMs,kind=question.durationSpec.mode;
  let seeds;if(kind==='paired'&&paired)seeds=paired;else{seeds=[streams.task(),streams.feedback(),streams.log()];if(kind==='paired')paired=seeds;}
  const times=kind==='permutation'?unbiasedShuffle(values,streams.duration):Array(3).fill(kind==='paired'?sharedT:values[uniformInt(streams.duration,values.length)]);
  return {permutation,times,seeds};
 });
 return {order,rows};
}
export function materialize(mode,plan){const questions=questionsFor(mode);return plan.order.map((index,orderIndex)=>{
 const question=questions[index],{permutation,times,seeds:[taskSeed,strategySeed,logSeed]}=plan.rows[index],progressSeed=seedFor(strategySeed,'progressRandom'),activitySeed=seedFor(strategySeed,'activitySchedule');
 return {questionId:question.id,orderIndex,block:question.block,mode:'B',scene:question.scene,...(question.sourceProfile?{sourceProfile:question.sourceProfile}:{}),seedVersion:RANDOMIZATION_VERSION,conditions:[...PERMUTATIONS[permutation]].map((id,position)=>({...question.conditions['ABC'.indexOf(id)],label:'ABC'[position],scene:question.scene,...(question.sourceProfile?{sourceProfile:question.sourceProfile}:{}),...(question.id==='Q18'?{presentationMode:'q18'}:{}),durationMs:times['ABC'.indexOf(id)],taskSeed,strategySeed,logSeed,progressSeed,activitySeed}))};
 });}
export async function allocateRandomized(mode,root){return materialize(mode,allocationPlan(mode,await deriveStreams(root,mode)));}
