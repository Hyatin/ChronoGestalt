import {PARAMETERS} from '../experiments/registry.mjs';
export function runStimulus(condition,render,signal,parameters=PARAMETERS,feedbackURL=new URL('../engine/feedback-worker.mjs',import.meta.url),taskURL=new URL('../engine/task-worker.mjs',import.meta.url)){
 return new Promise((resolve,reject)=>{
  const runId=crypto.randomUUID(),task=new Worker(taskURL,{type:'module'}),feedback=new Worker(feedbackURL,{type:'module'}),{port1,port2}=new MessageChannel();
  const trace=[],taskTrace=[],visible=[],longTasks=[];let pending=[],raf=0,ended=false,terminal=null,taskTerminal=null,visibleStart=null,visibleEnd=null,receivedAt=null,lastSeq=0,observer;
  const cleanup=()=>{task.terminate();feedback.terminate();port1.close();port2.close();cancelAnimationFrame(raf);clearTimeout(watchdog);observer?.disconnect();signal.removeEventListener('abort',abort);document.removeEventListener('visibilitychange',visibility);};
  const abort=()=>{if(ended)return;ended=true;cleanup();reject(Error('interrupted'));};
  const visibility=()=>{if(document.hidden)abort();};
  const watchdog=setTimeout(abort,condition.durationMs+5000);
  function finish(){if(ended||!terminal||!taskTerminal||visibleEnd===null)return;ended=true;cleanup();const visibleElapsedMs=visibleEnd-visibleStart,taskElapsedMs=taskTerminal.elapsedMs;resolve({runId,...condition,trace,taskTrace,visible,longTasks,startAtMono:visibleStart,taskTerminalAt:taskTerminal.absoluteMs,feedbackTerminalAtMono:receivedAt,visualTerminalAtMono:visibleEnd,visibleElapsedMs,taskElapsedMs,completionLatencyMs:visibleEnd-receivedAt,taskToVisibleMs:performance.timeOrigin+visibleEnd-taskTerminal.absoluteMs,actualActivityHz:visible.filter(frame=>frame.activityDelta).length/(visibleElapsedMs/1000),precompleteProgress:trace.filter(frame=>frame.state==='running').at(-1)?.progress??0,quality:{timingValid:Math.abs(taskElapsedMs-condition.durationMs)<=Math.max(parameters.timingMs,parameters.timingFraction*condition.durationMs)&&Math.abs(visibleElapsedMs-condition.durationMs)<=Math.max(parameters.timingMs,parameters.timingFraction*condition.durationMs),visibility:'foreground',device:matchMedia('(pointer:coarse)').matches?'touch':'desktop',viewport:[innerWidth,innerHeight],reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches}});}
  function paint(){const now=performance.now();raf=0;if(ended)return;for(const frame of pending){if(visibleStart===null)visibleStart=now;const presented=render(frame);visible.push({presented,seq:frame.seq,timeMs:now-visibleStart,progress:frame.progress,activityDelta:frame.activityDelta,state:frame.state});if(frame.state==='completed')visibleEnd=now;}pending=[];finish();}
  feedback.onmessage=({data:frame})=>{if(frame.type==='REJECT'){abort();return;}if(frame.type!=='FRAME'||frame.runId!==runId||!Number.isInteger(frame.seq)||frame.seq<=lastSeq||!Number.isFinite(frame.progress)||frame.progress<0||frame.progress>1||(frame.progress===1&&frame.state!=='completed')){abort();return;}lastSeq=frame.seq;trace.push(frame);pending.push(frame);if(frame.state==='completed'){terminal=frame;receivedAt=performance.now();}else if(frame.state!=='running'){abort();return;}if(!raf)raf=requestAnimationFrame(paint);};
  task.onmessage=({data:record})=>{if(record.type!=='TASK_TRACE'||record.runId!==runId){abort();return;}taskTrace.push(record);if(record.event.type==='TASK_COMPLETE'){taskTerminal=record;finish();}};
  task.onerror=feedback.onerror=abort;
  document.addEventListener('visibilitychange',visibility);signal.addEventListener('abort',abort,{once:true});
  if(signal.aborted||document.hidden){abort();return;}
  if(globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask')){observer=new PerformanceObserver(list=>{for(const entry of list.getEntries())longTasks.push({startTime:entry.startTime,duration:entry.duration});});observer.observe({type:'longtask'});}
  feedback.postMessage({type:'INIT',runId,config:condition.config,strategySeed:condition.strategySeed},[port1]);
  task.postMessage({type:'INIT',runId,durationMs:condition.durationMs,taskSeed:condition.taskSeed},[port2]);
 });
}
