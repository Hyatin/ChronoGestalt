import test from 'node:test';
import assert from 'node:assert/strict';
import {manifest,strategies,inspectorTrial} from '../src/inspector/design.mjs';
import {representativeTraces,representativeTrace} from '../src/inspector/traces.mjs';
import {diagnostics} from '../src/inspector/diagnostics.mjs';
import {EXPERIENCE,experienceHash,LEGACY} from '../src/experiments/experience.mjs';
import {configHash} from '../src/experiments/registry.mjs';
import {feedbackInitValid} from '../src/engine/feedback.mjs';
import {taskEvent} from '../src/engine/protocol.mjs';
import {createServer} from '../src/server.mjs';

test('manifest matches all 20 real questions and both immutable protocol hashes',async()=>{const doc=await manifest();assert.equal(doc.questions.length,20);assert.equal(strategies.progress.length,11);assert.equal(strategies.activity.length,6);assert.equal(await experienceHash(),'69e6855a168917309971740c13676b09fbece80e2f112f9828228a0dab82a051');assert.equal(await configHash(),'54927bec99dd6c18d3bc21212351a62a1389c29d1c3c62db2e4f5fb3e9e094e9');for(const [index,row] of doc.questions.entries()){assert.deepEqual(row.conditions.map(c=>c.config),EXPERIENCE.questions[index].conditions.map(c=>c.config));assert.deepEqual(row.legacyDurationsMs,LEGACY.questions[index].durationsMs);}});
test('sandbox duration changes neither config nor seeds and trace prefixes remain identical',()=>{for(const question of EXPERIENCE.questions){const original=inspectorTrial(question.id,42);assert.deepEqual(original,inspectorTrial(question.id,42));const short=inspectorTrial(question.id,42,false,3000),long=inspectorTrial(question.id,42,false,120000);for(const [index,condition] of short.conditions.entries()){const other=long.conditions[index];assert.deepEqual({...condition,durationMs:120000},other);assert(feedbackInitValid({type:'INIT',runId:'synthetic',config:condition.config,strategySeed:condition.strategySeed}));for(const key of ['durationMs','T','questionId','rootSeed','taskSeed','scene','deadline'])assert(!feedbackInitValid({type:'INIT',runId:'synthetic',config:condition.config,strategySeed:condition.strategySeed,[key]:3000}));const a=representativeTrace(condition),b=representativeTrace(other);assert.deepEqual(a.frames.slice(0,-1),b.frames.slice(0,a.frames.length-1));assert.deepEqual(a.taskEvents.slice(0,-1),b.taskEvents.slice(0,a.taskEvents.length-1));}assert.deepEqual(inspectorTrial(question.id,42),original);}});
test('representative full 60 traces, actual engine terminal, diagnostics',()=>{const doc=representativeTraces();assert.equal(doc.questions.length,20);for(const row of doc.questions){assert.equal(row.runs.length,3);for(const run of row.runs){assert(run.frames.slice(0,-1).every(frame=>frame.progress<1));assert.equal(run.frames.at(-1).progress,1);assert(run.taskEvents.every(record=>taskEvent(record.event)));assert.equal(run.taskEvents.at(-1).event.type,'TASK_COMPLETE');assert.equal(run.taskEvents.at(-1).elapsedMs,run.condition.durationMs);const d=diagnostics(run.frames);assert.equal(d.jump,1-d.precomplete);assert(d.stallMs>=d.longestStallMs);}}});
test('public and private inspector listeners are isolated',async()=>{
 for(const inspector of [false,true]){
  const server=createServer({inspector});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{const base=`http://127.0.0.1:${server.address().port}`;
   for(const prefix of ['', '/chronogestalt']){
    for(const path of ['/inspector','/inspector/','/inspector/manifest.json','/inspector/strategies.json','/inspector/traces.json','/inspector/app.mjs','/inspector/style.css','/inspector/design.mjs','/inspector/diagnostics.mjs']){
     const expected=inspector&&!prefix?200:404;
     for(const query of ['', '?preview=1']){const response=await fetch(base+prefix+path+query);assert.equal(response.status,expected,path);assert.equal(response.headers.get('cache-control'),'no-store');}
    }
    for(const path of ['/Inspector/manifest.json','/%69nspector/manifest.json','/manifest.json','/strategies.json','/traces.json','/data/store.mjs','/.env'])assert.equal((await fetch(base+prefix+path)).status,404,path);
    assert.equal((await fetch(base+prefix+'/api/sessions',{method:'POST',body:'{}'})).status,403);
    assert.equal((await fetch(base+prefix+'/')).status,200);
   }
  }finally{await new Promise(resolve=>server.close(resolve));}
 }
});
