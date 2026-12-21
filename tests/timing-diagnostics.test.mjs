import test from 'node:test';
import assert from 'node:assert/strict';
import {statistics,timingSummary} from '../src/ui/timing-diagnostics.mjs';

const phases=()=>({taskConstruct:1000,taskReady:1010,feedbackConstruct:1001,feedbackReady:1020,init:1021,ack:1023,taskStart:1024,taskComplete:4024,frames:[{seq:1,sent:1025,received:1026,paint:1027},{seq:2,sent:1125,received:1126,paint:1127},{seq:3,sent:4025,received:4026,paint:4027,completed:true}],visibilityChanged:false,blurred:false});

test('phase summaries separate endpoint causes without exposing timestamps, frame count or duration',()=>{
 const first=phases();first.frames[0].paint+=350;assert.equal(timingSummary(first,'visual-timing',100).reason,'initial-render');
 const message=phases();message.frames[0].received+=350;message.frames[0].paint+=350;assert.equal(timingSummary(message,'visual-timing',100).reason,'message-delay');
 const end=phases();end.frames.at(-1).paint+=350;assert.equal(timingSummary(end,'visual-timing',100).reason,'completion-render');
 const block=timingSummary(phases(),'visual-timing',100,[{duration:400}]);assert.equal(block.reason,'frame-scheduling');assert.equal(timingSummary(phases(),'visual-timing',100).reason,'unknown');assert.equal(timingSummary(first,'task-timing',100).reason,'task-timing');
 for(const forbidden of ['taskStart','taskComplete','durationMs','seq','sent','received','paint','count','seed','questionId','config'])assert(!JSON.stringify(block).includes(`"${forbidden}"`),forbidden);
 assert.equal(timingSummary({frames:[]},'worker-startup',100).initialRenderMs,null);
 assert.deepEqual(statistics([1,4,2,3]),{count:4,median:2.5,p95:4,max:4});assert.equal(statistics([]),null);
});
