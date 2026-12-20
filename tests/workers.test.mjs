import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker,MessageChannel} from 'node:worker_threads';
import {STRATEGIES} from '../src/engine/strategies.mjs';
test('isolated workers communicate only via protocol; completion is terminal', {timeout:5000}, async()=>{
 const adapter=new URL('./worker-adapter.mjs',import.meta.url);
 const task=new Worker(adapter,{workerData:new URL('../src/engine/task-worker.mjs',import.meta.url).href});
 const feedback=new Worker(adapter,{workerData:new URL('../src/engine/feedback-worker.mjs',import.meta.url).href});
 const {port1,port2}=new MessageChannel(),frames=[],traces=[];
 try {
  const completed=new Promise((resolve,reject)=>{feedback.on('error',reject);task.on('error',reject);feedback.on('message',frame=>{frames.push(frame);if(frame.state==='completed')resolve();});});
  task.on('message',trace=>traces.push(trace));
  feedback.postMessage({data:{type:'INIT',runId:'test',strategySeed:42,config:{id:'P01',params:STRATEGIES.P01,activity:'I03',frequency:5,lines:3,showProgress:true,relevance:'related'}},port:port1},[port1]);
  task.postMessage({data:{type:'INIT',runId:'test',durationMs:350,taskSeed:99},port:port2},[port2]);
  await completed;assert.notEqual(task.threadId,feedback.threadId);assert(frames.length>1);assert(frames.slice(0,-1).every(frame=>frame.progress<1));assert.equal(frames.at(-1).progress,1);assert(traces.some(trace=>trace.event?.type==='TASK_ACTIVITY'));
 } finally {await Promise.all([task.terminate(),feedback.terminate()]);}
});
