import {activitySource} from '../engine/task.mjs';
import {exact,runValid} from '../engine/protocol.mjs';
import {stateValid,random128} from './random-state.mjs';
export function installTaskWorker(gap=false){let active=false,stop=null,activeId=null;
 self.onmessage=({data,ports})=>{
  if(data?.type==='CANCEL'&&exact(data,['type','runId'])&&data.runId===activeId&&stop){stop('TASK_CANCELLED');return;}
  if(active||!exact(data,['type','runId','durationMs','taskState'])||data.type!=='INIT'||!runValid(data.runId)||!stateValid(data.taskState)||!Number.isFinite(data.durationMs)||data.durationMs<100||data.durationMs>3600000||ports.length!==1){self.postMessage({type:'REJECT',reason:'invalid-init'});return;}
  active=true;activeId=data.runId;
  const {runId,durationMs,taskState}=data,port=ports[0],source=activitySource(runId,random128(taskState)),start=performance.now();let done=false;
  const send=event=>{port.postMessage(event);self.postMessage({type:'TASK_TRACE',runId,elapsedMs:performance.now()-start,absoluteMs:performance.timeOrigin+performance.now(),event});};send({type:'TASK_START',runId});
  const timer=setInterval(()=>{const phase=(performance.now()-start)%12000;if(!gap||phase<3000||phase>=7000)send(source());},25),completion=setTimeout(()=>stop('TASK_COMPLETE'),durationMs);
  stop=type=>{if(done)return;done=true;clearInterval(timer);clearTimeout(completion);send({type,runId});port.close();};
 };
}
