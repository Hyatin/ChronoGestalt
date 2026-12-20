import {feedback} from './feedback.mjs';
import {activitySource} from '../engine/task.mjs';
export function virtualTrace(condition,{durationMs=condition.durationMs,activity=()=>true,stepMs=5}={}){
 const runId='virtual',frames=[],taskEvents=[];let now=0;const engine=feedback({runId,config:condition.config,strategySeed:condition.strategySeed},()=>now,frame=>frames.push(frame));const source=activitySource(runId,condition.taskSeed);
 const send=event=>{taskEvents.push({timeMs:now,event});engine.onEvent(event);};send({type:'TASK_START',runId});
 for(now=stepMs;now<durationMs;now+=stepMs){if(now%25===0&&activity(now))send(source());engine.tick();}
 now=durationMs;const cap=engine.snapshot().cap;send({type:'TASK_COMPLETE',runId});engine.dispose();return {frames,taskEvents,cap};
}
export function summarize(trace){const running=trace.frames.filter(frame=>frame.state==='running'),last=running.at(-1),activities=running.filter(frame=>frame.activityDelta),duration=trace.frames.at(-1).elapsedMs;const at=time=>running.findLast(frame=>frame.elapsedMs<=time)?.progress??0;let stall=0,longest=0,current=0;for(let t=1000;t<duration;t+=1000){if(at(t)-at(t-1000)<.005){stall++;longest=Math.max(longest,++current);}else current=0;}
 const speeds=running.slice(1).map((frame,index)=>{const previous=running[index];return frame.elapsedMs>previous.elapsedMs?(frame.progress-previous.progress)*1000/(frame.elapsedMs-previous.elapsedMs):0;}).sort((a,b)=>a-b);return {durationMs:duration,precomplete:last.progress,jump:1-last.progress,remainingBudget:1-last.progress,cap:trace.cap,activities:activities.length,actualHz:activities.length*1000/duration,stallSeconds:stall,longestStallSeconds:longest,firstMotionMs:running.find(frame=>frame.progress>0)?.elapsedMs??null,speedQuantiles:[.1,.5,.9].map(q=>speeds[Math.floor(q*(speeds.length-1))]??0),samples:Object.fromEntries([1,3,5,10,15,30,60,120,300].filter(t=>t*1000<duration).map(t=>[t,at(t*1000)]))};}
