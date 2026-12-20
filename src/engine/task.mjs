import {random} from './random.mjs';
export function activitySource(runId, seed) {
  const rng=random(seed); let eventId=0;
  return () => ({type:'TASK_ACTIVITY',runId,eventId:++eventId,kind:['process','verify','load'][Math.floor(rng()*3)],payload:{block:eventId}});
}
