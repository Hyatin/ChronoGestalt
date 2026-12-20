import test from 'node:test';
import assert from 'node:assert/strict';
import {EXTRA_PROTOCOLS,allocateExtra,extraHash,sourceActive} from '../src/candidate/extra-registry.mjs';
import {CANDIDATE,candidateHash,allocateCandidate} from '../src/candidate/registry.mjs';
import {CANDIDATE_V2,candidateV2Hash,allocateV2} from '../src/candidate/registry-v2.mjs';
import {virtualTrace} from '../src/candidate/virtual.mjs';
import {feedbackInitValid} from '../src/candidate/feedback.mjs';
test('versioned allocation preserves historic configs and isolates both extra registries',async()=>{
 assert.equal(CANDIDATE.version,'0.7.0-candidate.1');assert.deepEqual(CANDIDATE_V2.questions,CANDIDATE.questions);
 assert.equal(new Set(await Promise.all([candidateHash(),candidateV2Hash(),extraHash('progress'),extraHash('long')])).size,4);
 for(const mode of ['progress','long']){const orders=new Set(),permutations=new Set();for(let seed=0;seed<1000;seed++){
  const trials=allocateExtra(mode,seed);assert.deepEqual(trials,allocateExtra(mode,seed));orders.add(trials.map(trial=>trial.questionId).join());assert.equal(trials.length,mode==='progress'?4:2);
  for(const trial of trials){const design=EXTRA_PROTOCOLS[mode].questions.find(q=>q.id===trial.questionId);assert.ok(design);assert.equal(trial.block,'extra');permutations.add(trial.conditions.map(c=>c.id).join(''));for(const key of ['durationMs','taskSeed','strategySeed','logSeed','sourceProfile','progressSeed','activitySeed'])assert.equal(new Set(trial.conditions.map(c=>c[key])).size,1);const condition=trial.conditions[0];assert.ok(design.durationSpec.valuesMs.includes(condition.durationMs));assert.equal(new Set(['taskSeed','strategySeed','logSeed','progressSeed','activitySeed'].map(key=>condition[key])).size,5);assert.ok(feedbackInitValid({type:'INIT',runId:'test',config:condition.config,strategySeed:condition.strategySeed}));assert.ok(!feedbackInitValid({type:'INIT',runId:'test',config:condition.config,strategySeed:condition.strategySeed,sourceProfile:condition.sourceProfile}));}
  const old=allocateCandidate(seed),fresh=allocateV2(seed);assert.deepEqual(fresh.map(trial=>({...trial,conditions:trial.conditions.map(({presentationMode,...condition})=>condition)})),old);
 }assert.equal(permutations.size,6);assert.equal(orders.size,mode==='progress'?24:2);}
});
test('gap prefix, P13 activity/ablation and budget activation (100 seeds)',()=>{
 const budget=[];let activityDifferent=0;
 for(let seed=0;seed<100;seed++){
  const trial=allocateExtra('progress',seed).find(row=>row.questionId==='XP04'),condition=trial.conditions.find(c=>c.id==='A'),noactivity=trial.conditions.find(c=>c.id==='C');const activity=time=>sourceActive('gap',time);
  const full=virtualTrace(condition,{activity}),control=virtualTrace(noactivity,{activity});assert.deepEqual(full.taskEvents,control.taskEvents);assert.ok(full.taskEvents.filter(row=>row.event.type==='TASK_ACTIVITY').every(row=>activity(row.timeMs)));if(full.frames.at(-2).progress!==control.frames.at(-2).progress)activityDifferent++;
  const first=full.frames.find(frame=>frame.progress>.79);budget.push(first?condition.durationMs-first.elapsedMs:0);
  if(seed===0){for(const profile of ['dense','gap'])for(const durationMs of [3000,8000]){const opts={activity:time=>sourceActive(profile,time)},short=virtualTrace(condition,{...opts,durationMs}),long=virtualTrace(condition,{...opts,durationMs:120000});assert.deepEqual(short.frames.filter(frame=>frame.state==='running'),long.frames.filter(frame=>frame.elapsedMs<durationMs));}}
 }assert.equal(activityDifferent,100);console.log('XP04 budget threshold proxy:',JSON.stringify({activated:budget.filter(v=>v>0).length,meanMs:budget.reduce((sum,v)=>sum+v,0)/100}));
});
