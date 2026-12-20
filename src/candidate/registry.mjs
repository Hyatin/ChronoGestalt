import {EXPERIENCE,experienceHash} from '../experiments/experience.mjs';
import {CONFIGS,VERSION as strategyVersion} from './strategies.mjs';
import {random} from '../engine/random.mjs';
import {seedFor,SEED_VERSION} from './random.mjs';
import {shuffle,PERMUTATIONS} from '../experiments/session.mjs';
export const VERSION='0.7.0-candidate.1';
const config=(id='P01',activity='I00',frequency=0,overrides={})=>({id,params:{...CONFIGS[id]},activity,frequency,lines:3,showProgress:true,relevance:'related',...overrides});
const progress=(...ids)=>ids.map(id=>config(id));
const logs=(id,...rates)=>rates.map(rate=>config(id,'I03',rate));
const rows=[
 ['install',[4,5,6],progress('P01','P02','P03'),'Growth trajectories','Shape and displacement differ'],
 ['generate',[5,6],progress('P01','P05','P04'),'Continuous, step, stall','No recovery within task'],
 ['render',[7,8,9],progress('P07','P02','P12'),'Finite budget','Composite trajectories'],
 ['data',[3,4,5],progress('P01','P01','P01'),'Duration discrimination','Visible endpoint also differs'],
 ['generate',[4,5],[config(),config('P01','I01'),config('P01','I02',1)],'Information presence','Presence and dynamics combined'],
 ['render',[4,5],logs('P01',1,5,15),'Activity frequency','Counts must be verified'],
 ['data',[4,5],['I02','I03','I04'].map(activity=>config('P01',activity,5)),'Readability','Comprehension not measured'],
 ['install',[4,5],['I03','I04','I05'].map(activity=>config('P01',activity,5)),'Activity format','Visual area and semantics differ'],
 ['render',[6,7],[config('P15C'),config('P15S'),config('P15S','I03',10)],'Stall compensation','Paired anchors with Q10; not factorial within trial'],
 ['render',[6,7],[config('P15C'),config('P15C','I03',10),config('P15S','I03',10)],'Continuous control','Repeated anchors and learning effects'],
 ['install',[4,6],logs('P02',5,'front','back'),'Temporal distribution','Matched complete cycle counts'],
 ['generate',[4,5],[config('P02'),config('P02','I03',5,{showProgress:false}),config('P02','I03',5)],'Channel combination','No double blank'],
 ['data',[6,7,8],progress('P08-v2','P09-v2','P10-v2'),'Random increments','Pilot discrimination and mean matching'],
 ['render',[7,8,9],progress('P11','P14','P12'),'Cap anchors','Single exposure cannot establish learning'],
 ['generate',[5,5.5,6],progress('P07','P02','P12'),'Unequal time and trajectory','Duration and trajectory crossed, not fixed pairing'],
 ['install',[4,5],[1,3,6].map(lines=>config('P01','I03',5,{lines})),'Information density','History exposure differs'],
 ['render',[4,6],logs('P01',5,'batch','random'),'Temporal regularity','Matched counts, different intervals'],
 ['data',[4,5],['related','generic','unrelated'].map(relevance=>config('P01','I03',5,{relevance})),'Relevance','Semantic judgments not measured'],
 ['install',[8,10],logs('P12',5,'random','adaptive'),'Adaptive compensation','Counts approximately matched only'],
 ['generate',[9,10,12],[config('P07','I01'),config('P07','I03',5),config('P13','I03','adaptive')],'Integrated package','Cannot isolate component mechanisms']
];
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
export const CANDIDATE=freeze({version:VERSION,approval:'PENDING',parameters:{...EXPERIENCE.parameters,strategyVersion,prng:SEED_VERSION,activityBoundary:'candidate-periodic-2s-v1',sceneVersion:'scene-0.7.0-candidate.1',reportVersion:'pending-candidate-review'},questions:rows.map(([scene,durations,conditions,purpose,limitation],index)=>({id:`Q${String(index+1).padStart(2,'0')}`,module:EXPERIENCE.questions[index].module,block:index<12?'core':'extension',mode:'B',scene,durationSpec:{mode:[3,14].includes(index)?'permutation':[8,9].includes(index)?'paired':'shared',valuesMs:durations.map(value=>value*1000)},purpose,limitation,controls:['scene','layout','completion event','presentation order randomized'],conditions:conditions.map((value,i)=>({id:'ABC'[i],config:value}))}))});
export const candidateHash=()=>experienceHash(CANDIDATE);
export function allocateCandidate(seed){
 const stream=domain=>random(seedFor(seed,domain));const order=stream('allocation'),core=shuffle(CANDIDATE.questions.slice(0,12),order),extension=shuffle(CANDIDATE.questions.slice(12),order),presentation=stream('conditionOrder'),duration=stream('durationPermutation');
 const sharedT=[6000,7000][Math.floor(duration()*2)];
 return [...core,...extension].map((question,orderIndex)=>{const paired=question.durationSpec.mode==='paired',domain=paired?'Q09-Q10':question.id;const taskSeed=seedFor(seed,`taskActivity:${domain}`),strategySeed=seedFor(seed,`feedback:${domain}`),logSeed=seedFor(seed,`logContent:${domain}`);const values=question.durationSpec.valuesMs;const times=question.durationSpec.mode==='permutation'?shuffle(values,duration):Array(3).fill(paired?sharedT:values[Math.floor(duration()*values.length)]);const permutation=PERMUTATIONS[Math.floor(presentation()*6)];
 return {questionId:question.id,orderIndex,block:question.block,scene:question.scene,mode:'B',seedVersion:SEED_VERSION,conditions:[...permutation].map((id,position)=>({...question.conditions['ABC'.indexOf(id)],label:'ABC'[position],scene:question.scene,durationMs:times['ABC'.indexOf(id)],taskSeed,strategySeed,logSeed,progressSeed:seedFor(strategySeed,'progressRandom'),activitySeed:seedFor(strategySeed,'activitySchedule')}))};});
}
