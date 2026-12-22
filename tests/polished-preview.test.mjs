import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {CHARACTER_PROTOCOL,CHARACTER_EXTRAS,characterHash,POLISHED_PROTOCOL,POLISHED_EXTRAS,polishedHash} from '../src/candidate/preview-registry.mjs';
import {allocatePreview} from '../src/candidate/random-v4.mjs';
import {applyDisplayCapacity} from '../src/candidate/presentation-v2.mjs';
import {createServer} from '../src/server.mjs';
import {characterAssets} from '../src/preview-assets.mjs';

test('polished protocol changes only dynamic log capacity and presentation metadata',async()=>{
 for(const mode of ['simple','full','progress','long']){
  const before=CHARACTER_EXTRAS[mode]??CHARACTER_PROTOCOL,after=POLISHED_EXTRAS[mode]??POLISHED_PROTOCOL;
  for(const [key,value] of Object.entries(before.parameters))if(!['presentationVersion','rendererVersion','baseProtocolVersion'].includes(key))assert.deepEqual(after.parameters[key],value,key);
  for(const [index,question] of before.questions.entries()){
   const expected={...question,conditions:question.conditions.map(condition=>({...condition,config:{...condition.config,lines:question.id==='Q16'||['I00','I01'].includes(condition.config.activity)?condition.config.lines:6}}))};
   assert.deepEqual(after.questions[index],expected,question.id);
  }
  assert.notEqual(await polishedHash(mode),await characterHash(mode));
  const original=await allocatePreview(mode,'0123456789abcdef0123456789abcdef'),updated=applyDisplayCapacity(original,after);
  assert.deepEqual(updated.map((trial,index)=>({...trial,conditions:trial.conditions.map((condition,position)=>({...condition,config:{...condition.config,lines:original[index].conditions[position].config.lines}}))})),original);
  for(const trial of updated)for(const condition of trial.conditions)assert.deepEqual(condition.config,after.questions.find(question=>question.id===trial.questionId).conditions.find(item=>item.id===condition.id).config);
 }
});

test('polished bundle preserves original content and R0 allowlist',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'cg0732-'));
 try{
  execFileSync(process.execPath,['scripts/build-preview.mjs','--preview0732','--output='+directory]);
  const release=JSON.parse(await readFile(join(directory,'release.json')));assert.equal(release.version,'0.7.3-preview.2');assert.equal(release.hashes.main,await polishedHash());assert.deepEqual(release.assets,characterAssets);
  for(const asset of characterAssets.filter(asset=>asset.startsWith('report/')))assert.deepEqual(await readFile(join(directory,asset)),await readFile(join('ChronoGestalt_Character_Report_Pack',asset.slice(7))));
  const server=createServer({publicPreview:true,preview0732:true,polishedDirectory:directory+'/'});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
   const base=`http://127.0.0.1:${server.address().port}/chronogestalt`,protocol=await fetch(base+'/api/protocol').then(response=>response.json());assert.equal(protocol.version,release.version);assert.equal(protocol.researchEnabled,false);
   assert.match(await fetch(base+'/').then(response=>response.text()),/preview-073-2\/candidate\/game-v4\.mjs/);
   for(const asset of characterAssets)assert.equal((await fetch(base+'/preview-073-2/'+asset)).status,200,asset);
   for(const path of ['/preview-073-2/release.json','/preview-073-2/acceptance.json','/preview-073-2/report/report-preview.html','/ChronoGestalt_Share_Card_Reference.png','/inspector/manifest.json','/candidate/manifest.json'])assert.equal((await fetch(base+path)).status,404,path);
   assert.equal((await fetch(base+'/api/sessions',{method:'POST',body:'{}'})).status,403);
  }finally{await new Promise(resolve=>server.close(resolve));}
 }finally{await rm(directory,{recursive:true,force:true});}
});
