import test from 'node:test';
import assert from 'node:assert/strict';
import {strategy,STRATEGIES} from '../src/engine/strategies.mjs';
import {feedback,feedbackInitValid} from '../src/engine/feedback.mjs';
import {activitySource} from '../src/engine/task.mjs';
const config=id=>({id,params:STRATEGIES[id],activity:'I03',frequency:5,lines:3,showProgress:true,relevance:'related'});
const init=id=>({type:'INIT',runId:'test',config:config(id),strategySeed:123});
function simulate(id,duration,terminal='TASK_COMPLETE') {
  let now=0;const frames=[],source=activitySource('test',456),engine=feedback(init(id),()=>now,frame=>frames.push(frame));
  engine.onEvent({type:'TASK_START',runId:'test'});
  for(now=100;now<duration;now+=100){engine.onEvent(source());engine.tick();}
  now=duration;engine.onEvent({type:terminal,runId:'test'});return frames;
}
test('A01 equal prefixes across durations, every strategy',()=>{for(const id of Object.keys(STRATEGIES)){const short=simulate(id,5000).slice(0,-1);for(const time of [12000,20000])assert.deepEqual(simulate(id,time).slice(0,short.length),short);}});
test('A02 rejects hidden duration and invalid events',()=>{assert(feedbackInitValid(init('P01')));for(const key of ['T','durationMs','taskSeed','deadline','totalWork'])assert(!feedbackInitValid({...init('P01'),[key]:5000}));const engine=feedback(init('P01'),()=>0,()=>{});assert(!engine.onEvent({type:'TASK_COMPLETE',runId:'test',T:5}));assert(!engine.onEvent({type:'TASK_START',runId:'stale'}));});
test('A03 100 seeds all strategies short and long durations',()=>{for(const [id,params] of Object.entries(STRATEGIES))for(let seed=0;seed<100;seed++){const next=strategy(id,params,seed);let previous=0;for(const time of [0,100,5000,60000,300000,3600000]){const value=next(time);assert(Number.isFinite(value)&&value>=previous&&value<=.99);previous=value;}}for(const id of Object.keys(STRATEGIES)){assert.equal(simulate(id,5000).at(-1).progress,1);assert(simulate(id,5000,'TASK_CANCELLED').at(-1).progress<1);}});
test('A04 reproducible stochastic strategies',()=>{for(const id of ['P06','P09','P10']){const run=seed=>strategy(id,STRATEGIES[id],seed)(5000);assert.equal(run(3),run(3));assert.notEqual(run(3),run(4));}});
