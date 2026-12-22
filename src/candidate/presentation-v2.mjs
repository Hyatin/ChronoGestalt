import {templates} from './log-templates-v2.mjs';
import {seedFor} from './random.mjs';
import {sceneView,activityText} from '../ui/scene.mjs';
import {runStimulus} from '../ui/run.mjs';
import {taskEvent} from '../engine/protocol.mjs';
import {stateStream,uniformInt} from './random-state.mjs';
const kinds=['process','verify','load'];
for(const [family,names,count] of [['richRelated',['install','generate','render','data'],12],['q18Matched',['related','generic','unrelated'],8]]) {
 for(const name of names)for(const kind of kinds){
  const pool=templates[family]?.[name]?.[kind];
  if(pool?.length!==count||new Set(pool).size!==count||pool.some(text=>!/^\[[A-Z]+\] [A-Za-z0-9_./@-]+$/.test(text)||!/@(?:ID|HEX)@/.test(text)||text.replaceAll(/@(?:ID|HEX)@/g,'0000').includes('@')||(family==='q18Matched'&&text.replaceAll('@ID@','0000').length!==32)))throw Error(`Invalid template pool ${name}.${kind}`);
 }
}
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
freeze(templates);
export {templates};
export function applyDisplayCapacity(trials,protocol){
 const questions=new Map(protocol.questions.map(question=>[question.id,question]));
 return trials.map(trial=>({...trial,conditions:trial.conditions.map(condition=>({...condition,config:{...condition.config,lines:questions.get(trial.questionId).conditions.find(item=>item.id===condition.id).config.lines}}))}));
}
export function logRenderer(condition,language){
 let previous=null,meta=null,lastId=0,draw=null;
 const streams=condition.logState?Object.fromEntries(Object.entries(condition.logState).map(([domain,state])=>[domain,stateStream(state)])):null;
 return {text(event,config,scene){
  meta=null;if(config.activity!=='I03')return activityText(event,config,scene,language);
  const matched=condition.presentationMode==='q18',group=matched?config.relevance:scene;
  const pool=templates[matched?'q18Matched':'richRelated'][group]?.[event.kind];
  if(!pool||event.type!=='TASK_ACTIVITY'||!taskEvent(event))throw Error('Invalid log event');
  const seed=condition.logSeed??0;
  if(streams){while(lastId<event.eventId){draw=[uniformInt(streams.template,pool.length),uniformInt(streams.decimal,10000),uniformInt(streams.hex,65536)];lastId++;}}
  let index=streams?draw[0]:seedFor(seed,`log-template-v2:${event.kind}:${event.eventId}`)%pool.length;
  if(previous?.kind===event.kind&&previous.index===index)index=(index+1)%pool.length;
  previous={kind:event.kind,index};
  const decimal=String(streams?draw[1]:seedFor(seed,`log-decimal-v2:${event.eventId}`)%10000).padStart(4,'0'),hex=(streams?draw[2]:seedFor(seed,`log-hex-v2:${event.eventId}`)%65536).toString(16).toUpperCase().padStart(4,'0');
  meta={templateId:`${group}.${event.kind}.${String(index+1).padStart(2,'0')}`,eventId:event.eventId,kind:event.kind,logContentVersion:templates.version};
  return pool[index].replaceAll('@ID@',decimal).replaceAll('@HEX@',hex);
 },metadata:()=>meta};
}
export function sceneV2(parent,condition,language){
 const logs=logRenderer(condition,language),render=sceneView(parent,condition,language,logs.text);
 const panel=parent.lastElementChild;
 return frame=>{const result=render(frame);if(!frame.activityDelta||!logs.metadata())return result;
  const rows=panel.querySelectorAll('.log-line'),row=rows[rows.length-1];
  return {...result,...logs.metadata(),displayAtMono:performance.now(),visibleRowCount:rows.length,truncated:row?row.scrollWidth>row.clientWidth:null,textWidth:row?.scrollWidth??null,availableWidth:row?.clientWidth??null,font:row?getComputedStyle(row).font:null,language};};
}
export const runV2=(condition,render,signal,parameters)=>runStimulus(condition,render,signal,parameters,new URL('./feedback-worker.mjs',import.meta.url),new URL(condition.sourceProfile==='gap'?'./gap-task-worker.mjs':'./task-worker.mjs',import.meta.url));
