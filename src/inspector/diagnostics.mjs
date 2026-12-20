export function diagnostics(frames){
 const last=frames.at(-1),running=frames.filter(frame=>frame.state==='running'&&!frame.activityDelta);
 const pre=running.at(-1)?.progress??0;let stall=0,longest=0,current=0,delta=0,rate=0,previous=null;
 for(const frame of running){if(previous){const dt=frame.elapsedMs-previous.elapsedMs;delta=frame.progress-previous.progress;rate=dt>0?delta*1000/dt:0;if(delta===0){stall+=dt;current+=dt;longest=Math.max(longest,current);}else current=0;}previous=frame;}
 const events=frames.filter(frame=>frame.activityDelta);
 return {elapsedMs:last?.elapsedMs??0,progress:last?.progress??0,delta,rate,activity:events.at(-1)?.activityDelta??null,activityHz:last?.elapsedMs?events.length*1000/last.elapsedMs:0,requestedHz:last?.requestedHz??0,precomplete:pre,jump:last?.state==='completed'?1-pre:null,stallMs:stall,longestStallMs:longest,state:last?.state??'ready'};
}
