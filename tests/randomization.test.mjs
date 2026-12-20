import test from 'node:test';
import assert from 'node:assert/strict';
import {hash} from 'node:crypto';
import {allocateRandomized,allocationPlan,deriveStreams,purposes,seedInput,streamFromDigest,rootSeed,uniformInt,unbiasedShuffle,questionsFor} from '../src/candidate/random-v3.mjs';
import {feedbackInitValid} from '../src/candidate/feedback.mjs';
import {seedFor} from '../src/candidate/random.mjs';
import {activitySource} from '../src/engine/task.mjs';

const root='0123456789abcdef0123456789abcdef';
test('128-bit root, exact rejection draw and browser/native SHA-256 parity',async()=>{
 const roots=Array.from({length:128},rootSeed);assert(roots.every(value=>/^[a-f0-9]{32}$/.test(value)));assert.equal(new Set(roots).size,roots.length);
 const words=[4294967295,4294967294,7];assert.equal(uniformInt(()=>words.shift(),6),1);assert.deepEqual(words,[]);
 assert.deepEqual(unbiasedShuffle(['A','B','C'],()=>0),['B','C','A']);
 for(const mode of ['simple','full','progress','long']){const browser=await deriveStreams(root,mode);for(const purpose of purposes(mode)){const native=streamFromDigest(hash('sha256',seedInput(root,mode,purpose),'buffer'));assert.deepEqual(Array.from({length:32},browser[purpose]),Array.from({length:32},native));}}
 await assert.rejects(allocateRandomized('simple','123'));
});
test('isolated streams, stable canonical draws and mode namespaces',async()=>{
 const base=allocationPlan('full',await deriveStreams(root,'full'));
 for(const purpose of purposes('full')){const streams=await deriveStreams(root,'full');streams[purpose]();const changed=allocationPlan('full',streams);
  if(!purpose.endsWith('-order')||purpose==='condition-order')assert.deepEqual(changed.order,base.order);
  for(let index=0;index<base.rows.length;index++){const before=base.rows[index],after=changed.rows[index];if(purpose!=='condition-order')assert.equal(after.permutation,before.permutation);if(purpose!=='duration')assert.deepEqual(after.times,before.times);for(const [domain,seedIndex] of [['task',0],['feedback',1],['log',2]])if(purpose!==domain)assert.equal(after.seeds[seedIndex],before.seeds[seedIndex]);}
  assert.notDeepEqual(changed,base);
 }
 const main=await allocateRandomized('simple',root);assert.deepEqual(main,await allocateRandomized('full',root));assert.deepEqual(main,await allocateRandomized('simple',root));assert.notDeepEqual(main,await allocateRandomized('simple','1123456789abcdef0123456789abcdef'));
 for(const mode of ['progress','long'])assert.notEqual(seedInput(root,mode,'task'),seedInput(root,'full','task'));
});
test('paired/shared controls, fixed ABC playback, feedback INIT and duration-independent activity prefix',async()=>{
 for(let index=0;index<128;index++)for(const mode of ['full','progress','long']){
  const trials=await allocateRandomized(mode,index.toString(16).padStart(32,'0')),questions=questionsFor(mode);assert.equal(trials.length,questions.length);assert.equal(new Set(trials.map(trial=>trial.questionId)).size,questions.length);
  for(const [position,trial] of trials.entries()){
   const question=questions.find(item=>item.id===trial.questionId);assert.equal(trial.orderIndex,position);assert.equal(trial.block,mode==='full'?(position<12?'core':'extension'):'extra');assert.equal(trial.conditions.map(item=>item.label).join(''),'ABC');assert.equal(new Set(trial.conditions.map(item=>item.id)).size,3);
   assert(trial.conditions.every(item=>item.config===question.conditions.find(config=>config.id===item.id).config&&question.durationSpec.valuesMs.includes(item.durationMs)));
   assert.equal(new Set(trial.conditions.map(item=>item.durationMs)).size,question.durationSpec.mode==='permutation'?3:1);
   for(const key of ['taskSeed','strategySeed','logSeed','progressSeed','activitySeed'])assert.equal(new Set(trial.conditions.map(item=>item[key])).size,1);
   const condition=trial.conditions[0],init={type:'INIT',runId:'audit',config:condition.config,strategySeed:condition.strategySeed};assert(feedbackInitValid(init));assert(!feedbackInitValid({...init,durationMs:condition.durationMs}));assert(!feedbackInitValid({...init,taskSeed:condition.taskSeed}));assert(!feedbackInitValid({...init,rootSeed:root}));assert.equal(condition.progressSeed,seedFor(condition.strategySeed,'progressRandom'));assert.equal(condition.activitySeed,seedFor(condition.strategySeed,'activitySchedule'));
  }
  if(mode==='full'){const [left,right]=['Q09','Q10'].map(id=>trials.find(trial=>trial.questionId===id).conditions[0]);for(const key of ['durationMs','taskSeed','strategySeed','logSeed','progressSeed','activitySeed'])assert.equal(left[key],right[key]);const first=activitySource('audit',left.taskSeed),second=activitySource('audit',right.taskSeed);assert.deepEqual(Array.from({length:50},()=>first()),Array.from({length:50},()=>second()));}
 }
});
