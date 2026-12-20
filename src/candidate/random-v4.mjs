import {allocationPlan,namespace,questionsFor,purposes,seedInput,streamFromDigest} from './random-v3.mjs';
import {stateHex,stateValid} from './random-state.mjs';
import {PERMUTATIONS} from '../experiments/session.mjs';
export const WORKER_RANDOM_VERSION='sha256-xoshiro128ss-state-v2';
export const STATE_DOMAINS=Object.freeze(['task','progress','activity','log-template','log-decimal','log-hex']);
export function stateInput(root,mode,purpose,scope){if(!stateValid(root)||!STATE_DOMAINS.includes(purpose))throw Error('Invalid state scope');return `ChronoGestalt|${WORKER_RANDOM_VERSION}|${namespace(mode)}|${purpose}|${scope}|${root}`;}
const digest=async input=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input)));
export async function statesFor(root,mode,scope){const [taskState,progressState,activityState,template,decimal,hex]=await Promise.all(STATE_DOMAINS.map(async domain=>stateHex(await digest(stateInput(root,mode,domain,scope)))));return {taskState,progressState,activityState,logState:{template,decimal,hex}};}
export async function allocatePreview(mode,root){
 const questions=questionsFor(mode),scopes=questions.filter(question=>question.id!=='Q10').map(question=>question.durationSpec.mode==='paired'?'Q09-Q10':question.id);
 const states=await Promise.all(scopes.map(scope=>statesFor(root,mode,scope)));
 const streams=Object.fromEntries(await Promise.all(purposes(mode).filter(purpose=>!['task','feedback','log'].includes(purpose)).map(async purpose=>[purpose,streamFromDigest(await digest(seedInput(root,mode,purpose)))])));
 let index=0;Object.assign(streams,{task:()=>states[index].taskState,feedback:()=>({progressState:states[index].progressState,activityState:states[index].activityState}),log:()=>states[index++].logState});
 const plan=allocationPlan(mode,streams);
 return plan.order.map((questionIndex,orderIndex)=>{const question=questions[questionIndex],{permutation,times,seeds:[taskState,feedback,logState]}=plan.rows[questionIndex];return {questionId:question.id,orderIndex,block:question.block,mode:'B',scene:question.scene,...(question.sourceProfile?{sourceProfile:question.sourceProfile}:{}),seedVersion:WORKER_RANDOM_VERSION,conditions:[...PERMUTATIONS[permutation]].map((id,position)=>({...question.conditions['ABC'.indexOf(id)],label:'ABC'[position],scene:question.scene,...(question.sourceProfile?{sourceProfile:question.sourceProfile}:{}),...(question.id==='Q18'?{presentationMode:'q18'}:{}),durationMs:times['ABC'.indexOf(id)],taskState,...feedback,logState}))};});
}
