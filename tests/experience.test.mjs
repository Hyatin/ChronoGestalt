import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPERIENCE, LEGACY, SCENES, experienceHash, playbackBudget} from '../src/experiments/experience.mjs';
import {QUESTIONS, PARAMETERS, configHash} from '../src/experiments/registry.mjs';
import {allocate, createSession, validRanking} from '../src/experiments/session.mjs';
import {feedbackInitValid} from '../src/engine/feedback.mjs';
import {ranking, indistinguishable, impressions} from '../src/ui/game-model.mjs';
import {activityText} from '../src/ui/scene.mjs';

test('experience is separately versioned; unchanged legacy config and engine strategies',async()=>{
  assert.equal(LEGACY.questions,QUESTIONS);assert.equal(LEGACY.parameters,PARAMETERS);
  assert.notEqual(EXPERIENCE.version,LEGACY.version);assert.notEqual(await experienceHash(),await configHash());
  assert.equal(await experienceHash(),await experienceHash());assert.equal(EXPERIENCE.questions.length,20);
  for(const [index,question] of EXPERIENCE.questions.entries()){
    const old=QUESTIONS[index];assert.equal(question.mode,'B');assert.equal(question.id,old.id);assert.equal(question.conditions,old.conditions);
    assert(SCENES.includes(question.scene));assert(question.durationsMs.every(ms=>ms>=3000&&ms<=9000));
    for(const condition of question.conditions)assert(feedbackInitValid({type:'INIT',runId:'test',config:condition.config,strategySeed:1}));
  }
  assert(EXPERIENCE.questions[2].durationsMs[0]>5000);assert(EXPERIENCE.questions[8].durationsMs[0]>5000);assert(EXPERIENCE.questions[13].durationsMs[0]>=4750);
  assert(playbackBudget(EXPERIENCE,12)<240000);assert(playbackBudget(EXPERIENCE,20)<420000);
  assert(Object.isFrozen(EXPERIENCE.questions[0].durationsMs));assert(Object.isFrozen(EXPERIENCE.parameters));
});
test('all three stimuli share the recorded scene and non-target allocation remains unchanged',()=>{
  for(let seed=0;seed<100;seed++){
    const old=allocate(seed),next=allocate(seed,null,EXPERIENCE.questions);
    assert.deepEqual(next.map(trial=>trial.questionId),old.map(trial=>trial.questionId));
    assert(next.slice(0,12).every(trial=>trial.block==='core'));assert(next.slice(12).every(trial=>trial.block==='extension'));
    for(const [index,trial] of next.entries()){
      assert(trial.conditions.every(condition=>condition.scene===trial.scene));
      assert.deepEqual(trial.conditions.map(({scene,durationMs,...rest})=>rest),old[index].conditions.map(({durationMs,...rest})=>rest));
      assert(!feedbackInitValid({type:'INIT',runId:'test',config:{...trial.conditions[0].config,scene:trial.scene},strategySeed:1}));
    }
  }
  assert.equal(createSession('simple','zh',EXPERIENCE).protocol,EXPERIENCE.version);assert.equal(createSession('simple','zh').protocol,LEGACY.version);
});
test('two-step rank derives middle, excludes duplicate choices, retains all tie',()=>{
  for(const first of 'ABC')for(const last of 'ABC')if(first===last)assert.equal(ranking(first,last),null);else{const groups=ranking(first,last);assert(validRanking(groups));assert.equal(groups[0][0],first);assert.equal(groups[2][0],last);}
  assert.deepEqual(indistinguishable(),[['A','B','C']]);assert(validRanking(indistinguishable()));assert.equal(ranking('D','A'),null);
});
test('descriptive comparisons preserve ties, insufficient evidence, and exclude invalid rounds',()=>{
  const trials=allocate(7,null,EXPERIENCE.questions);const empty=impressions({trials,responses:[]});assert.equal(empty.standout,'balanced');assert(empty.rows.every(row=>row.total===0));
  const trial=trials.find(item=>item.questionId==='Q05');const response={orderIndex:trial.orderIndex,status:'valid',groups:indistinguishable()};
  const tied=impressions({trials,responses:[response]});assert.equal(tied.rows[0].ties,1);assert.equal(tied.rows[0].wins,0);assert.equal(tied.standout,'balanced');assert.equal(tied.tied,1);
  assert.equal(impressions({trials,responses:[{...response,status:'invalid'}]}).valid,0);
});
test('scene log uses actual event sequence without task-duration or extra operations',()=>{
  const event={eventId:19,kind:'verify',payload:{block:19}};
  for(const scene of SCENES){assert.match(activityText(event,{activity:'I03',relevance:'related'},scene,'en'),/VERIFY.*0019/);assert.match(activityText(event,{activity:'I02',relevance:'related'},scene,'zh'),/校验.*19/);}
});
