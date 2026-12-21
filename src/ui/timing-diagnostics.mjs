export const clock=()=>performance.timeOrigin+performance.now();
export function statistics(values){
 const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
 if(!sorted.length)return null;
 const round=value=>Math.round(value*10)/10;
 return {count:sorted.length,median:round((sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2),p95:round(sorted[Math.ceil(sorted.length*.95)-1]),max:round(sorted.at(-1))};
}
export function timingSummary(phases,reason,tolerance,longTasks=[]){
 const difference=(end,start)=>Number.isFinite(end)&&Number.isFinite(start)?Math.max(0,Math.round((end-start)*10)/10):null;
 const first=phases.frames[0],last=phases.frames.at(-1);
 const aggregate=values=>{const summary=statistics(values);if(!summary)return null;const {count,...safe}=summary;return safe;};
 const result={reason,taskStartupMs:difference(phases.taskReady,phases.taskConstruct),feedbackStartupMs:difference(phases.feedbackReady,phases.feedbackConstruct),initializationMs:difference(phases.ack,phases.init),initialRenderMs:difference(first?.paint,first?.received),initialMessageMs:difference(first?.received,first?.sent),initialFeedbackMs:difference(first?.sent,phases.taskStart),completionRenderMs:last?.completed?difference(last.paint,last.received):null,completionMessageMs:last?.completed?difference(last.received,last.sent):null,completionFeedbackMs:last?.completed?difference(last.sent,phases.taskComplete):null,frameIntervals:aggregate(phases.frames.slice(1).map((frame,index)=>frame.paint-phases.frames[index].paint)),messageDelays:aggregate(phases.frames.map(frame=>frame.received-frame.sent)),longTasks:aggregate(longTasks.map(task=>task.duration)),visibilityChanged:phases.visibilityChanged,blurObserved:phases.blurred};
 result.frameSchedulingObserved=!!(result.longTasks?.max>tolerance||phases.frames.slice(1).some((frame,index)=>frame.paint-phases.frames[index].paint-(frame.sent-phases.frames[index].sent)>tolerance));
 result.preparationMs=difference(phases.ack,phases.taskConstruct);
 result.cleanupMs=difference(phases.cleanupDone,last?.paint);
 result.visibilityEvents=(phases.visibilityEvents??[]).map(({type,hidden,focused,started})=>({type,hidden,focused,started}));
 if(reason==='visual-timing'){
  const candidates=[['initial-render',result.initialRenderMs],['message-delay',result.initialMessageMs],['message-delay',result.initialFeedbackMs],['completion-render',result.completionRenderMs],['message-delay',result.completionMessageMs],['message-delay',result.completionFeedbackMs],['frame-scheduling',result.longTasks?.max]];
  const largest=candidates.filter(([,value])=>value>tolerance).sort((a,b)=>b[1]-a[1])[0];
  result.reason=largest?.[0]??'unknown';
 }
 return result;
}
