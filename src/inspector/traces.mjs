import {feedback} from '../engine/feedback.mjs';
import {activitySource} from '../engine/task.mjs';
import {EXPERIENCE} from '../experiments/experience.mjs';
import {inspectorTrial} from './design.mjs';

export function representativeTrace(condition){
 const runId='synthetic', frames=[],taskEvents=[];let now=0;
 const engine=feedback({runId,config:condition.config,strategySeed:condition.strategySeed},()=>now,frame=>frames.push(frame));
 const source=activitySource(runId,condition.taskSeed);
 const deliver=event=>{taskEvents.push({elapsedMs:now,event});engine.onEvent(event);};
 deliver({type:'TASK_START',runId});
 for(now=5;now<condition.durationMs;now+=5){if(now%25===0)deliver(source());if(now%100===0)engine.tick();if(now%10===0)engine.activityTick();}
 now=condition.durationMs;deliver({type:'TASK_COMPLETE',runId});
 return {condition,frames,taskEvents};
}
export function representativeTraces(){const seed=20261220;return {synthetic:true,protocol:EXPERIENCE.version,seed,clock:'deterministic virtual clock; real feedback() and activitySource(); 25ms task, 100ms progress, 10ms activity; not measured browser timing',questions:EXPERIENCE.questions.map(question=>({id:question.id,runs:inspectorTrial(question.id,seed).conditions.map(representativeTrace)}))};}
