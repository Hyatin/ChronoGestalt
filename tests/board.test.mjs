import test from 'node:test';
import assert from 'node:assert/strict';
import {BOARD_PROTOCOL,BOARD_EXTRAS,boardHash,RANDOMIZED_PROTOCOL,RANDOMIZED_EXTRAS,randomizedHash} from '../src/candidate/board-registry.mjs';
import {CANDIDATE_V2,candidateV2Hash} from '../src/candidate/registry-v2.mjs';
import {EXTRA_PROTOCOLS,extraHash} from '../src/candidate/extra-registry.mjs';
import {createServer} from '../src/server.mjs';

test('board protocols change presentation metadata only and preserve previous hashes',async()=>{
 for(const [mode,previous,current,previousHash] of [[undefined,CANDIDATE_V2,BOARD_PROTOCOL,await candidateV2Hash()],...await Promise.all(Object.keys(EXTRA_PROTOCOLS).map(async mode=>[mode,EXTRA_PROTOCOLS[mode],BOARD_EXTRAS[mode],await extraHash(mode)]))]){
  assert.equal(current.questions,previous.questions);
  const {presentationVersion,baseProtocolVersion,rendererVersion,...parameters}=current.parameters;
  assert.equal(presentationVersion,'same-screen-sequential-v1');assert.equal(baseProtocolVersion,previous.version);assert.equal(rendererVersion,'scene-log-v2-board.1');
  assert.deepEqual(parameters,Object.fromEntries(Object.entries(previous.parameters).filter(([key])=>key!=='rendererVersion')));
  assert.notEqual(await boardHash(mode),previousHash);
 }
 assert.equal(await candidateV2Hash(),'6a6da5a62419e1199ab30cf1f13b08dfc3bf97b368a5fb8b7cbd5180ec7b766f');
 assert.equal(await extraHash('progress'),'7bed78e0e70086a4a9bb48f8abd1dd5fa9eca9b61e0b5d8a64181a58135e784e');
 assert.equal(await extraHash('long'),'87fd0935022f1218b32a3f1ce7f83cb6031bd238d9d8a21434c2910dbbeb260c');
});

test('board page, CSS, modules and protocol export remain private',async()=>{
 for(const inspector of [false,true]){
  const server=createServer({inspector});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
   const base=`http://127.0.0.1:${server.address().port}`;
   for(const path of ['/candidate/v2/board/','/candidate/v2/board/legacy/','/candidate/v2/board/manifest.json','/candidate/v2/board/legacy/manifest.json','/candidate/board.mjs','/candidate/board.css','/candidate/board-registry.mjs','/candidate/random-v3.mjs'])for(const prefix of ['', '/chronogestalt']){
    const response=await fetch(base+prefix+path);assert.equal(response.status,inspector&&!prefix?200:404);assert.equal(response.headers.get('cache-control'),'no-store');
    if(inspector&&!prefix&&path.endsWith('manifest.json'))assert.equal((await response.json()).candidate.hash,path.includes('/legacy/')?await boardHash():await randomizedHash());
   }
   assert.equal((await fetch(base+'/candidate/v2/board/',{method:'POST'})).status,403);
   assert.equal((await fetch(base+'/api/health').then(response=>response.json())).researchEnabled,false);
  }finally{await new Promise(resolve=>server.close(resolve));}
 }
});
test('randomized protocol changes allocation metadata only',async()=>{
 for(const [mode,previous,current] of [[undefined,BOARD_PROTOCOL,RANDOMIZED_PROTOCOL],...Object.keys(BOARD_EXTRAS).map(mode=>[mode,BOARD_EXTRAS[mode],RANDOMIZED_EXTRAS[mode]])]){
  assert.equal(current.questions,previous.questions);assert.notEqual(await randomizedHash(mode),await boardHash(mode));
  const {prng,allocationVersion,rootSeedBits,workerSeedVersion,...rest}=current.parameters;
  assert.equal(rootSeedBits,128);assert.equal(workerSeedVersion,'mulberry32-fnv1a-v1');assert.equal(prng,'sha256-xoshiro128ss-reject-v1');assert.equal(allocationVersion,'domain-isolated-unbiased-v1');
  assert.deepEqual(rest,Object.fromEntries(Object.entries(previous.parameters).filter(([key])=>!['prng','allocationVersion'].includes(key))));
 }
});
