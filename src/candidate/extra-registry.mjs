import {CANDIDATE_V2,contentMetadata} from './registry-v2.mjs';
import {CONFIGS} from './strategies.mjs';
import {experienceHash} from '../experiments/experience.mjs';
import {shuffle,PERMUTATIONS} from '../experiments/session.mjs';
import {random} from '../engine/random.mjs';
import {seedFor,SEED_VERSION} from './random.mjs';
const common=['P07','P12','P13'];
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
function registry(name,rows){return freeze({version:`0.7.1-extra-${name}-draft.1`,approval:'PENDING',parameters:{...CANDIDATE_V2.parameters,...contentMetadata,allocationVersion:'extra-shuffle-v1',sourceVersion:'dense25-gap12-v1',metricVersion:'extra-optional-0-6-v1',extraRatingsEnabled:false,reportVersion:'extra-descriptive-v1'},questions:rows.map(([id,seconds,strategies,sourceProfile])=>({id,block:'extra',scene:'render',mode:'B',durationSpec:{mode:'shared',valuesMs:seconds.map(value=>value*1000)},sourceProfile,conditions:strategies.map((strategy,index)=>({id:'ABC'[index],config:{id:strategy,params:{...CONFIGS[strategy]},activity:'I03',frequency:5,lines:3,showProgress:true,relevance:'related'}}))}))});}
export const EXTRA_PROTOCOLS=freeze({progress:registry('progress',[['XP01',[8,10,12],common,'dense'],['XP02',[12,15,18],common,'dense'],['XP03',[12,15,18],['P13','P13-deterministic','P13-noactivity'],'gap'],['XP04',[22,26,30],['P13','P13-nobudget','P13-noactivity'],'gap']]),long:registry('long',[['XL01',[20,30,40],common,'dense'],['XL02',[60,90,120],common,'dense']])});
export const extraHash=mode=>experienceHash(EXTRA_PROTOCOLS[mode]);
export function allocateExtra(mode,seed){
 const protocol=EXTRA_PROTOCOLS[mode],derive=domain=>seedFor(seed,`${protocol.version}:${domain}`),stream=domain=>random(derive(domain));
 return shuffle(protocol.questions,stream('allocation')).map((question,orderIndex)=>{
  const duration=stream(`duration:${question.id}`),presentation=stream(`presentation:${question.id}`),values=question.durationSpec.valuesMs,durationMs=values[Math.floor(duration()*values.length)],permutation=PERMUTATIONS[Math.floor(presentation()*6)];
  const taskSeed=derive(`task:${question.id}`),strategySeed=derive(`feedback:${question.id}`),logSeed=derive(`log:${question.id}`);
  return {questionId:question.id,orderIndex,block:'extra',mode:'B',scene:question.scene,sourceProfile:question.sourceProfile,seedVersion:SEED_VERSION,conditions:[...permutation].map((id,index)=>({...question.conditions['ABC'.indexOf(id)],label:'ABC'[index],scene:question.scene,sourceProfile:question.sourceProfile,durationMs,taskSeed,strategySeed,logSeed,progressSeed:seedFor(strategySeed,'progressRandom'),activitySeed:seedFor(strategySeed,'activitySchedule')}))};
 });
}
export const sourceActive=(profile,elapsed)=>profile==='dense'||(profile==='gap'&&(elapsed%12000<3000||elapsed%12000>=7000));
