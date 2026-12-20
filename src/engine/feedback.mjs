import {strategy,strategyValid} from './strategies.mjs';
import {random} from './random.mjs';
import {exact,taskEvent,seedValid,runValid} from './protocol.mjs';
export const SETTINGS=Object.freeze({tickMs:100,cacheSize:100,estimateMs:500,windowMs:1000,referenceSpeed:.09,minHz:1,maxHz:15});
export function configValid(config) {
  return exact(config,['id','params','activity','frequency','lines','showProgress','relevance']) && strategyValid(config.id,config.params) && ['I00','I01','I02','I03','I04','I05'].includes(config.activity) && [0,1,5,10,15,'decrease','increase','random','adaptive'].includes(config.frequency) && [1,3,6].includes(config.lines) && typeof config.showProgress==='boolean' && ['related','generic','unrelated'].includes(config.relevance);
}
export function feedbackInitValid(value) {
  return exact(value,['type','runId','config','strategySeed']) && value.type==='INIT' && runValid(value.runId) && seedValid(value.strategySeed) && configValid(value.config);
}
export function feedback({runId,config,strategySeed},clock,emit,reject=()=>{}) {
  const update=strategy(config.id,config.params,strategySeed), rng=random(strategySeed ^ 0x9e3779b9);
  let state='ready',start=0,seq=0,progress=0,lastEvent=0,latest=null,nextActivity=0,nextEstimate=0,hz=0,history=[];
  const buffer=[];
  function frame(now,activityDelta=null) { emit({type:'FRAME',runId,seq:++seq,elapsedMs:Math.max(0,now-start),progress,activityDelta,state,requestedHz:hz}); }
  function tick(now=clock()) {
    if(state!=='running') return;
    const elapsed=Math.max(0,now-start),t=elapsed/1000;
    progress=update(elapsed); history.push([elapsed,progress]);
    while(history.length>1&&history[1][0]<=elapsed-SETTINGS.windowMs) history.shift();
    if(elapsed>=nextEstimate) {
      const [oldTime,oldProgress]=history[0]; const speed=elapsed>oldTime?(progress-oldProgress)*1000/(elapsed-oldTime):0;
      hz=config.frequency==='adaptive'?1+14*(1-Math.min(1,Math.max(0,speed/SETTINGS.referenceSpeed))):config.frequency==='random'?1+14*rng():config.frequency;
      nextEstimate=elapsed+SETTINGS.estimateMs;
    }
    if(config.frequency==='decrease') hz=1+8*Math.exp(-t/4);
    if(config.frequency==='increase') hz=1+8*(1-Math.exp(-t/4));
    frame(now);
  }
  function activityTick(now=clock()) {
    if(state!=='running'||hz<=0||!buffer.length)return;
    const elapsed=now-start;
    if(elapsed<nextActivity)return;
    latest=buffer.shift();
    nextActivity=elapsed+1000/hz;
    frame(now,latest);
  }
  function onEvent(event) {
    if(!taskEvent(event)||event.runId!==runId) {reject('invalid-event');return false;}
    if(event.type==='TASK_START'&&state==='ready') {state='running';start=clock();tick(start);return true;}
    if(state!=='running') {reject('inactive-event');return false;}
    if(event.type==='TASK_ACTIVITY') {
      if(event.eventId<=lastEvent){reject('duplicate-event');return false;}
      lastEvent=event.eventId;buffer.push(event);if(buffer.length>SETTINGS.cacheSize)buffer.shift();return true;
    }
    if(event.type==='TASK_START'){reject('duplicate-start');return false;}
    state=event.type==='TASK_COMPLETE'?'completed':event.type==='TASK_FAILED'?'failed':'cancelled';
    if(state==='completed')progress=1;
    frame(clock());return true;
  }
  return {tick,activityTick,onEvent,snapshot:()=>({state,progress,latest}),dispose:()=>{state='disposed';buffer.length=0;history=[];}};
}
