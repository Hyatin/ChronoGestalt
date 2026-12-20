import {Worker,MessageChannel} from 'node:worker_threads';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {allocateExtra} from '../src/candidate/extra-registry.mjs';
const adapter=new URL('../tests/worker-adapter.mjs',import.meta.url);
async function run(condition,profile,durationMs,cutoff){
 const task=new Worker(adapter,{workerData:new URL(`../src/candidate/${profile==='gap'?'gap-task-worker':'task-worker'}.mjs`,import.meta.url).href}),feedback=new Worker(adapter,{workerData:new URL('../src/candidate/feedback-worker.mjs',import.meta.url).href}),{port1,port2}=new MessageChannel(),frames=[],events=[];let timeout;
 try{await new Promise((resolve,reject)=>{timeout=setTimeout(()=>reject(Error('timeout')),cutoff+5000);task.on('error',reject);feedback.on('error',reject);task.on('message',row=>events.push(row));feedback.on('message',frame=>{if(frame.type==='REJECT'){reject(Error(frame.reason));return;}frames.push(frame);if(frame.state==='completed'||frame.elapsedMs>=cutoff)resolve();});feedback.postMessage({data:{type:'INIT',runId:'extra-prefix',config:condition.config,strategySeed:condition.strategySeed},port:port1},[port1]);task.postMessage({data:{type:'INIT',runId:'extra-prefix',durationMs,taskSeed:condition.taskSeed},port:port2},[port2]);});return {frames,events};}finally{clearTimeout(timeout);await Promise.all([task.terminate(),feedback.terminate()]);}
}
const condition=allocateExtra('progress',1).find(row=>row.questionId==='XP04').conditions.find(row=>row.id==='A'),results=[];
for(const profile of ['dense','gap'])for(const duration of [3000,8000]){
 const [short,long]=await Promise.all([run(condition,profile,duration,duration+200),run(condition,profile,120000,duration+200)]);
 const events=record=>record.events.filter(row=>row.event.type==='TASK_ACTIVITY');const shortEvents=events(short),longEvents=events(long);const count=Math.min(shortEvents.length,longEvents.length);assert.deepEqual(shortEvents.slice(0,count).map(row=>row.event),longEvents.slice(0,count).map(row=>row.event));
 const sample=(record,time)=>record.frames.findLast(frame=>frame.state==='running'&&frame.elapsedMs<=time)?.progress??0;let maxError=0;for(let time=150;time<duration-100;time+=100)maxError=Math.max(maxError,Math.abs(sample(short,time)-sample(long,time)));assert.ok(maxError<.03);assert.equal(short.frames.at(-1).state,'completed');assert.ok(long.frames.every(frame=>frame.progress<1));if(profile==='gap')assert.ok([...shortEvents,...longEvents].every(row=>row.elapsedMs<3010||row.elapsedMs>=6990));
 results.push({profile,duration,count,maxError,short,long});console.log(profile,duration,'PASS',count,maxError);
}
await mkdir('test-results/v071-prefix',{recursive:true,mode:0o700});await writeFile('test-results/v071-prefix/actual.json',JSON.stringify(results),{mode:0o600});
