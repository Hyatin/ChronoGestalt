import {hash,randomBytes} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {allocationPlan,purposes,questionsFor,seedInput,streamFromDigest,RANDOMIZATION_VERSION} from '../src/candidate/random-v3.mjs';
import {PERMUTATIONS} from '../src/experiments/session.mjs';
import {seedFor} from '../src/candidate/random.mjs';

const count=Number(process.argv[2]??1000000),output='test-results/v071-randomization';
assert(Number.isSafeInteger(count)&&count>0);await mkdir(output,{recursive:true,mode:0o700});
const zeros=size=>Array(size).fill(0),matrix=(rows,columns)=>Array.from({length:rows},()=>zeros(columns));
function uniform(values){const expected=values.reduce((sum,value)=>sum+value,0)/values.length;return {chiSquare:values.reduce((sum,value)=>sum+(value-expected)**2/expected,0),df:values.length-1};}
function independent(table){const rowTotals=table.map(row=>row.reduce((sum,value)=>sum+value,0)),columnTotals=table[0].map((_,index)=>table.reduce((sum,row)=>sum+row[index],0)),total=rowTotals.reduce((sum,value)=>sum+value,0);let chiSquare=0;for(let row=0;row<table.length;row++)for(let column=0;column<table[row].length;column++){const expected=rowTotals[row]*columnTotals[column]/total;if(expected)chiSquare+=(table[row][column]-expected)**2/expected;}return {chiSquare,df:(rowTotals.filter(Boolean).length-1)*(columnTotals.filter(Boolean).length-1)};}
function logGamma(value){const coefficients=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];let term=value-1,sum=.9999999999998099;for(let index=0;index<coefficients.length;index++)sum+=coefficients[index]/(term+index+1);const base=term+7.5;return .5*Math.log(2*Math.PI)+(term+.5)*Math.log(base)-base+Math.log(sum);}
function pValue({chiSquare,df}){if(df<=0||chiSquare===0)return 1;const a=df/2,x=chiSquare/2,scale=Math.exp(a*Math.log(x)-x-logGamma(a));if(x<a+1){let term=1/a,sum=term;for(let index=1;index<10000;index++){term*=x/(a+index);sum+=term;if(Math.abs(term)<Math.abs(sum)*1e-14)break;}return Math.max(0,1-sum*scale);}let b=x+1-a,c=1e300,d=1/b,result=d;for(let index=1;index<10000;index++){const an=-index*(index-a);b+=2;d=1/Math.max(1e-300,an*d+b);c=Math.max(1e-300,b+an/c);const delta=c*d;result*=delta;if(Math.abs(delta-1)<1e-14)break;}return Math.min(1,Math.max(0,result*scale));}
const withP=result=>({...result,p:pValue(result)});
function collisions(values){values.sort();let count=0;for(let index=1;index<values.length;index++)if(values[index]===values[index-1])count++;return count;}
const correlation=()=>({n:0,x:0,y:0,xx:0,yy:0,xy:0});
function observe(stats,x,y){stats.n++;stats.x+=x;stats.y+=y;stats.xx+=x*x;stats.yy+=y*y;stats.xy+=x*y;}
function pearson({n,x,y,xx,yy,xy}){return (n*xy-x*y)/Math.sqrt((n*xx-x*x)*(n*yy-y*y));}
const summary={version:RANDOMIZATION_VERSION,sessionsPerMode:count,modes:{}};
for(const mode of ['simple','full','progress','long']){
 const started=performance.now(),questions=questionsFor(mode),length=mode==='simple'?12:questions.length,domains=purposes(mode),stats=questions.slice(0,length).map((question,index)=>{
  const positions=question.block==='core'?12:question.block==='extension'?8:length,values=question.durationSpec.valuesMs,permuted=question.durationSpec.mode==='permutation',durationKinds=permuted?6:values.length;
  return {id:question.id,positions:zeros(positions),permutations:zeros(6),abc:matrix(3,3),timesByPosition:matrix(3,values.length),timesByCondition:matrix(3,values.length),duration:zeros(durationKinds),positionPermutation:matrix(positions,6),positionDuration:matrix(positions,durationKinds),permutationDuration:matrix(6,durationKinds),values,permuted,index};
 });
 const roots=randomBytes(count*16),prefixes=new BigUint64Array(count),samples=Array.from({length:5},()=>new Uint32Array(count)),correlations=[correlation(),correlation(),correlation()],blockJoint=matrix(12,8);let pairedFailures=0,unexpectedSeedDuplicates=0;
 for(let session=0;session<count;session++){
  const offset=session*16,root=roots.toString('hex',offset,offset+16);prefixes[session]=roots.readBigUInt64LE(offset);
  const streams=Object.fromEntries(domains.map(domain=>[domain,streamFromDigest(hash('sha256',seedInput(root,mode,domain),'buffer'))]));
  const {order,rows}=allocationPlan(mode,streams);const seen=new Set();
  for(let position=0;position<length;position++){
   const index=order[position],row=rows[index],metric=stats[index],relative=position>=12?position-12:position,permutation=PERMUTATIONS[row.permutation];
   assert(metric);metric.positions[relative]++;metric.permutations[row.permutation]++;
   const duration=metric.permuted?PERMUTATIONS.indexOf(row.times.map(value=>'ABC'[metric.values.indexOf(value)]).join('')):metric.values.indexOf(row.times[0]);
   metric.duration[duration]++;metric.positionPermutation[relative][row.permutation]++;metric.positionDuration[relative][duration]++;metric.permutationDuration[row.permutation][duration]++;
   for(let label=0;label<3;label++){const condition='ABC'.indexOf(permutation[label]);metric.abc[condition][label]++;metric.timesByPosition[label][metric.values.indexOf(row.times[condition])]++;metric.timesByCondition[condition][metric.values.indexOf(row.times[condition])]++;}
   if(metric.id!=='Q10')for(const seed of row.seeds){if(seen.has(seed))unexpectedSeedDuplicates++;seen.add(seed);}
  }
  if(mode==='simple'||mode==='full'){blockJoint[order[0]][order[12]-12]++;if(rows[8].times[0]!==rows[9].times[0]||rows[8].seeds!==rows[9].seeds)pairedFailures++;}
  const [task,feedback,log]=rows[0].seeds;const values=[task,feedback,log,seedFor(feedback,'progressRandom'),seedFor(feedback,'activitySchedule')];for(let index=0;index<values.length;index++)samples[index][session]=values[index];
  observe(correlations[0],task/2**32,feedback/2**32);observe(correlations[1],task/2**32,log/2**32);observe(correlations[2],feedback/2**32,log/2**32);
 }
 const tests=[];for(const metric of stats){const add=(name,result)=>tests.push({question:metric.id,name,...withP(result)});add('position',uniform(metric.positions));add('permutation',uniform(metric.permutations));add('duration',uniform(metric.duration));add('position × permutation',independent(metric.positionPermutation));add('position × duration',independent(metric.positionDuration));add('permutation × duration',independent(metric.permutationDuration));for(let label=0;label<3;label++){add(`ABC ${label}`,uniform(metric.abc[label]));add(`duration at label ${label}`,uniform(metric.timesByPosition[label]));add(`duration by condition ${label}`,uniform(metric.timesByCondition[label]));}}
 if(mode==='simple'||mode==='full')tests.push({question:'core-extension',name:'first position × first position',...withP(independent(blockJoint))});
 const rootPrefixCollisions=collisions(prefixes),seedCollisions=Object.fromEntries(['task','feedback','log','progress','activity'].map((domain,index)=>[domain,collisions(samples[index])]));
 const result={mode,count,elapsedSeconds:(performance.now()-started)/1000,questionDistributions:stats,blockJoint,tests,rootPrefixCollisions,seedCollisions,seedCollisionQuestion:stats[0].id,unexpectedSeedDuplicates,pairedFailures,correlations:Object.fromEntries(['task-feedback','task-log','feedback-log'].map((name,index)=>[name,pearson(correlations[index])]))};
 assert.equal(pairedFailures,0);summary.modes[mode]={count,elapsedSeconds:result.elapsedSeconds,rootPrefixCollisions,seedCollisions,unexpectedSeedDuplicates,pairedFailures,correlations:result.correlations,tests:tests.length,minP:Math.min(...tests.map(test=>test.p))};
 await writeFile(`${output}/${mode}.json`,JSON.stringify(result,null,2));await writeFile(`${output}/summary.json`,JSON.stringify(summary,null,2));console.log(mode,JSON.stringify(summary.modes[mode]));
}
const totalTests=Object.values(summary.modes).reduce((sum,mode)=>sum+mode.tests,0),threshold=.05/totalTests;summary.bonferroni={totalTests,threshold,flaggedModes:Object.entries(summary.modes).filter(([,mode])=>mode.minP<threshold).map(([mode])=>mode)};await writeFile(`${output}/summary.json`,JSON.stringify(summary,null,2));console.log('Bonferroni',summary.bonferroni);
