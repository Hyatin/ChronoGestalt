import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker,MessageChannel} from 'node:worker_threads';
import {once} from 'node:events';
import {PREVIEW_PROTOCOL,PREVIEW_EXTRAS,previewHash,READY_PROTOCOL,READY_EXTRAS,readyHash} from '../src/candidate/preview-registry.mjs';
import {allocatePreview} from '../src/candidate/random-v4.mjs';
import {createServer} from '../src/server.mjs';
import {readyAssets} from '../src/preview-assets.mjs';
import {execFileSync} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('preview.2 changes only lifecycle and presentation metadata',async()=>{
 for(const mode of [undefined,'progress','long']){
  const before=PREVIEW_EXTRAS[mode]??PREVIEW_PROTOCOL,after=READY_EXTRAS[mode]??READY_PROTOCOL;
  assert.equal(after.questions,before.questions);
  const {presentationVersion,workerLifecycleVersion,baseProtocolVersion,...unchanged}=after.parameters;
  const {presentationVersion:oldPresentation,baseProtocolVersion:oldBase,...oldParameters}=before.parameters;
  assert.deepEqual(unchanged,oldParameters);assert.equal(baseProtocolVersion,before.version);assert.notEqual(await readyHash(mode),await previewHash(mode));
 }
});

test('real ready Workers wait for feedback initialization before task INIT',{timeout:5000},async()=>{
 const condition=(await allocatePreview('simple','00000000000000000000000000000002'))[0].conditions[0],runId='ready-test';
 const adapter=new URL('./worker-adapter.mjs',import.meta.url),worker=name=>new Worker(adapter,{workerData:new URL('../src/candidate/'+name,import.meta.url).href});
 const task=worker('ready-task-worker.mjs'),feedback=worker('ready-feedback-worker.mjs'),{port1,port2}=new MessageChannel();
 try{
  const [taskReady,feedbackReady]=await Promise.all([once(task,'message'),once(feedback,'message')]);assert.deepEqual(taskReady,[{type:'READY'}]);assert.deepEqual(feedbackReady,[{type:'READY'}]);
  const ack=once(feedback,'message');feedback.postMessage({data:{type:'INIT',runId,config:condition.config,progressState:condition.progressState,activityState:condition.activityState},port:port1},[port1]);assert.deepEqual(await ack,[{type:'INITIALIZED',runId}]);
  const frames=[],terminal=new Promise((resolve,reject)=>{feedback.on('message',frame=>{if(frame.type==='REJECT')reject(Error(frame.reason));frames.push(frame);if(frame.state==='completed')resolve(frame);});feedback.on('error',reject);});
  task.postMessage({data:{type:'INIT',runId,durationMs:100,taskState:condition.taskState},port:port2},[port2]);assert.equal((await terminal).progress,1);assert(frames.slice(0,-1).every(frame=>frame.progress<1));
 }finally{port1.close();port2.close();await Promise.all([task.terminate(),feedback.terminate()]);}
});

test('preview.2 release assets and protocol isolated from preview.1',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'cg0722-'));
 try{
  execFileSync(process.execPath,['scripts/build-preview.mjs','--preview2','--output='+directory]);
  const server=createServer({publicPreview:true,preview2:true,readyDirectory:directory+'/'});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
   const base=`http://127.0.0.1:${server.address().port}/chronogestalt`,html=await fetch(base).then(response=>response.text());assert(html.includes('/preview-072-2/candidate/game-v4.mjs'));assert(html.includes('0.7.2-preview.2'));
   const protocol=await fetch(base+'/api/protocol').then(response=>response.json());assert.equal(protocol.hash,await readyHash());assert.equal(protocol.researchEnabled,false);
   for(const asset of readyAssets)assert.equal((await fetch(base+'/preview-072-2/'+asset)).status,200,asset);
   for(const path of ['/preview-072-2/release.json','/preview-072-2/candidate/design.mjs','/candidate/v072/manifest.json','/inspector/traces.json'])assert.equal((await fetch(base+path)).status,404,path);
   assert.equal((await fetch(base+'/api/sessions',{method:'POST',body:'{}'})).status,403);
  }finally{await new Promise(resolve=>server.close(resolve));}
 }finally{await rm(directory,{recursive:true,force:true});}
});
