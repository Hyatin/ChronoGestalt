import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {CONFIGS} from '../src/candidate/strategies.mjs';
import {virtualTrace} from '../src/candidate/virtual.mjs';
const config=(id,frequency)=>({id,params:CONFIGS[id],activity:frequency?'I03':'I00',frequency,lines:3,showProgress:true,relevance:'related'});
const cases=[...Object.keys(CONFIGS).map(id=>config(id,5)),...[0,1,10,15,'front','back','batch','random','adaptive'].map(mode=>config('P13',mode))];const lengths=[1000,3000,5000,15000,30000,60000,120000],evidence=[];
const digest=(trace,limit)=>createHash('sha256').update(JSON.stringify([trace.frames.filter(f=>f.elapsedMs<limit),trace.taskEvents.filter(e=>e.timeMs<limit)])).digest('hex');
for(const config of cases){const hashes=[];for(let seed=0;seed<100;seed++){const c={config,taskSeed:seed,strategySeed:seed+10000,durationMs:120000};const reference=virtualTrace(c);for(const length of lengths){const actual=virtualTrace(c,{durationMs:length});const expected=digest(reference,length),observed=digest(actual,length);assert.equal(observed,expected);assert(actual.frames.slice(0,-1).every(f=>f.progress<1));assert.equal(actual.frames.at(-1).progress,1);hashes.push([seed,length,observed]);}}evidence.push({config,hashes});console.log(config.id,config.frequency,'700 virtual traces PASS');}
await writeFile('test-results/v070-private/virtual-prefix-hashes.json',JSON.stringify(evidence),{mode:0o600});
