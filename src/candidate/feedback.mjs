import {exact,taskEvent,seedValid,runValid} from '../engine/protocol.mjs';
import {candidateStrategy,validStrategy} from './strategies.mjs';
import {scheduler,MODES} from './activity.mjs';
import {seedFor} from './random.mjs';
import {random128,stateValid} from './random-state.mjs';
export function configValid(config){return exact(config,['id','params','activity','frequency','lines','showProgress','relevance'])&&validStrategy(config.id,config.params)&&['I00','I01','I02','I03','I04','I05'].includes(config.activity)&&MODES.includes(config.frequency)&&[1,3,6].includes(config.lines)&&typeof config.showProgress==='boolean'&&['related','generic','unrelated'].includes(config.relevance);}
export function feedbackInitValid(value){return exact(value,['type','runId','config','strategySeed'])&&value.type==='INIT'&&runValid(value.runId)&&seedValid(value.strategySeed)&&configValid(value.config);}
export function feedbackStateInitValid(value){return exact(value,['type','runId','config','progressState','activityState'])&&value.type==='INIT'&&runValid(value.runId)&&stateValid(value.progressState)&&stateValid(value.activityState)&&configValid(value.config);}
export function feedback({runId,config,strategySeed,progressState,activityState},clock,emit,reject=()=>{}){
 const strategy=candidateStrategy(config.id,config.params,progressState===undefined?seedFor(strategySeed,'progressRandom'):random128(progressState)),schedule=scheduler(config.frequency,activityState===undefined?seedFor(strategySeed,'activitySchedule'):random128(activityState));
 let state='ready',start=0,seq=0,progress=0,lastEvent=0,latest=null,shown=0,history=[],events=[],lastTick=-1,speed=0;
 const frame=(now,activityDelta=null)=>emit({type:'FRAME',runId,seq:++seq,elapsedMs:Math.max(0,now-start),progress,activityDelta,state,requestedHz:schedule.rate()});
 function tick(now=clock()){
  if(state!=='running')return;const elapsed=Math.max(0,now-start);
  const logical=Math.floor(elapsed/100)*100;
  if(logical>lastTick){progress=strategy.update(logical,t=>events.some(received=>received<=t&&received>t-1000));history.push([logical,progress]);while(history.length>1&&history[1][0]<=logical-1000)history.shift();const [time,old]=history[0];speed=logical>time?(progress-old)*1000/(logical-time):0;lastTick=logical;events=events.filter(received=>received>=logical-1250);frame(now);}
  if(schedule.update(elapsed,speed,!!latest&&latest.eventId>shown&&!['I00','I01'].includes(config.activity))){shown=latest.eventId;frame(now,latest);}
 }
 function onEvent(event){if(!taskEvent(event)||event.runId!==runId){reject('invalid-event');return false;}if(event.type==='TASK_START'&&state==='ready'){state='running';start=clock();tick(start);return true;}if(state!=='running'||event.type==='TASK_START'){reject('inactive-event');return false;}if(event.type==='TASK_ACTIVITY'){if(event.eventId!==lastEvent+1){reject('out-of-order');return false;}lastEvent=event.eventId;latest=event;events.push(clock()-start);return true;}state=event.type==='TASK_COMPLETE'?'completed':event.type==='TASK_FAILED'?'failed':'cancelled';if(state==='completed')progress=1;frame(clock());return true;}
 return {tick,onEvent,snapshot:()=>({state,progress,cap:strategy.cap}),dispose:()=>{state='disposed';history=[];events=[];latest=null;}};
}
