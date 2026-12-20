import {hash,randomBytes} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {mkdir,writeFile} from 'node:fs/promises';
import {STATE_DOMAINS,stateInput} from '../src/candidate/random-v4.mjs';
import {seedInput} from '../src/candidate/random-v3.mjs';
import {random128} from '../src/candidate/random-state.mjs';
import {candidateStrategy,CONFIGS} from '../src/candidate/strategies.mjs';
import {seedFor} from '../src/candidate/random.mjs';
const count=1_000_000,rootBytes=randomBytes(count*16),prefixes=new BigUint64Array(count),output={count,domains:[],regression:[]};
const domains=[...['core-order','extension-order','condition-order','duration'].map(domain=>[domain,root=>seedInput(root,'full',domain)]),['extra-order',root=>seedInput(root,'progress','extra-order')],...STATE_DOMAINS.map(domain=>[domain,root=>stateInput(root,'full',domain,'Q01')])];
for(const [domain,input] of [['root',null],...domains]){const start=performance.now();for(let index=0;index<count;index++){const offset=index*16;prefixes[index]=input?Buffer.from(hash('sha256',input(rootBytes.toString('hex',offset,offset+16)),'buffer')).readBigUInt64LE():rootBytes.readBigUInt64LE(offset);}prefixes.sort();let duplicatePrefixes=0;for(let index=1;index<count;index++)if(prefixes[index]===prefixes[index-1])duplicatePrefixes++;const row={domain,duplicatePrefixes,fullStateCollisionUpperBound:duplicatePrefixes,seconds:(performance.now()-start)/1000};output.domains.push(row);console.log(JSON.stringify(row));}
const summarize=values=>{values.sort((left,right)=>left-right);const mean=values.reduce((sum,value)=>sum+value,0)/values.length;return {mean,variance:values.reduce((sum,value)=>sum+(value-mean)**2,0)/values.length,q05:values[Math.floor(values.length*.05)],q50:values[Math.floor(values.length*.5)],q95:values[Math.floor(values.length*.95)]};};
for(const id of Object.keys(CONFIGS)){for(const ms of [3000,12000,120000]){const old=[],modern=[];for(let index=0;index<10000;index++){const root=rootBytes.toString('hex',index*16,index*16+16),state=hash('sha256',stateInput(root,'full','progress','Q01')).slice(0,32);old.push(candidateStrategy(id,CONFIGS[id],seedFor(rootBytes.readUInt32LE(index*16),'progressRandom')).update(ms,time=>time%12000<3000||time%12000>=7000));modern.push(candidateStrategy(id,CONFIGS[id],random128(state)).update(ms,time=>time%12000<3000||time%12000>=7000));}output.regression.push({id,ms,old:summarize(old),modern:summarize(modern)});}}
await mkdir('test-results/v072-random',{recursive:true,mode:0o700});await writeFile('test-results/v072-random/audit.json',JSON.stringify(output,null,2),{mode:0o600});
