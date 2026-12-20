import {random} from '../engine/random.mjs';
import {QUESTIONS,PARAMETERS,PROTOCOL_VERSION} from './registry.mjs';
export const PERMUTATIONS=Object.freeze(['ABC','ACB','BAC','BCA','CAB','CBA']);
const metrics=['activity','anxiety','trust','preference','understanding','load','cancel'];
export function shuffle(items,rng){const result=[...items];for(let index=result.length-1;index>0;index--){const target=Math.floor(rng()*(index+1));[result[index],result[target]]=[result[target],result[index]];}return result;}
export function allocate(seed,assignment=null,questions=QUESTIONS){
 const root=random(seed),stream=()=>random(Math.floor(root()*2**32));
 const order=stream(),presentation=stream(),duration=stream(),tasks=stream(),strategies=stream(),secondary=stream();
 const core=shuffle(questions.slice(0,12),order),extension=shuffle(questions.slice(12),order);
 const selected=new Set([...shuffle(core,secondary).slice(0,6),...shuffle(extension,secondary).slice(0,4)].map(question=>question.id));
 return [...core,...extension].map((question,index)=>{
  const permutation=PERMUTATIONS[assignment===null?Math.floor(presentation()*6):(assignment+Number(question.id.slice(1)))%6];
  const cross=PERMUTATIONS[assignment===null?Math.floor(duration()*6):Math.floor(assignment/6)%6];
  const taskSeed=Math.floor(tasks()*2**32),strategySeed=Math.floor(strategies()*2**32);
  return {...(question.scene?{scene:question.scene}:{}),questionId:question.id,block:question.block,orderIndex:index,assignmentId:assignment,metric:selected.has(question.id)?metrics[((assignment??Math.floor(secondary()*7))+index)%7]:null,conditions:[...permutation].map((id,position)=>{const condition=question.conditions['ABC'.indexOf(id)];return {...condition,...(question.scene?{scene:question.scene}:{}),label:'ABC'[position],durationMs:question.durationsMs['ABC'.indexOf(cross['ABC'.indexOf(id)])],taskSeed,strategySeed};})};
 });
}
export function createSession(mode,language,protocol={version:PROTOCOL_VERSION,parameters:PARAMETERS,questions:QUESTIONS}){if(!['simple','full'].includes(mode)||!['zh','en'].includes(language))throw Error('Invalid session');const seed=crypto.getRandomValues(new Uint32Array(1))[0];return {sessionId:crypto.randomUUID(),seed,mode,language,protocol:protocol.version,parameters:protocol.parameters,trials:allocate(seed,null,protocol.questions),responses:[]};}
export function validRanking(groups){return Array.isArray(groups)&&groups.length>=1&&groups.length<=3&&groups.every(group=>Array.isArray(group)&&group.length>0)&&groups.flat().length===3&&new Set(groups.flat()).size===3&&groups.flat().every(label=>['A','B','C'].includes(label));}
export const canFinish=count=>Number.isInteger(count)&&count>=12&&count<=20;
export function report(session){const core=session.responses.filter(response=>response.orderIndex<12&&response.status==='valid');const dynamic=core.flatMap(response=>{const trial=session.trials[response.orderIndex];return trial.conditions.filter(condition=>!['I00','I01'].includes(condition.config.activity)).map(condition=>({fastest:response.groups[0].length===1&&response.groups[0][0]===condition.label}));});return {completed:session.responses.length,validCore:core.length,dynamicComparisons:dynamic.length,dynamicFastest:dynamic.filter(row=>row.fastest).length,validExtension:session.responses.filter(response=>response.orderIndex>=12&&response.status==='valid').length};}
