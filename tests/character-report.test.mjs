import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {READY_PROTOCOL,READY_EXTRAS,readyHash,CHARACTER_PROTOCOL,CHARACTER_EXTRAS,characterHash} from '../src/candidate/preview-registry.mjs';
import {characterAssets} from '../src/preview-assets.mjs';
import {createServer} from '../src/server.mjs';

test('new presentation only, all old scientific parameters and questions unchanged',async()=>{
 for(const mode of [undefined,'progress','long']){
  const before=READY_EXTRAS[mode]??READY_PROTOCOL,after=CHARACTER_EXTRAS[mode]??CHARACTER_PROTOCOL;
  assert.equal(after.questions,before.questions);
  for(const [key,value] of Object.entries(before.parameters))if(!['presentationVersion','rendererVersion','baseProtocolVersion'].includes(key))assert.deepEqual(after.parameters[key],value,key);
  assert.notEqual(await characterHash(mode),await readyHash(mode));
 }
});

test('exact report content and original images, narrow private candidate allowlist',async()=>{
 const pack='ChronoGestalt_Character_Report_Pack',directory=await mkdtemp(join(tmpdir(),'cg073-'));
 try{
  execFileSync(process.execPath,['scripts/build-preview.mjs','--preview073','--output='+directory]);
  const source=await readFile(`${pack}/content/profiles.json`),profiles=JSON.parse(source).profiles;
  assert.equal(profiles.length,10);assert.equal(new Set(profiles.map(profile=>profile.id)).size,10);
  assert.deepEqual(await readFile(join(directory,'report/content/profiles.json')),source);
  for(const profile of profiles){assert.deepEqual(await readFile(join(directory,'report',profile.image)),await readFile(join(pack,profile.image)));for(const language of ['zh','en'])assert(profile[language].chapters.every(chapter=>chapter.heading&&chapter.paragraphs.every(paragraph=>paragraph.length>0)));}
  const server=createServer({publicPreview:true,preview073:true,characterDirectory:directory+'/'});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
   const base=`http://127.0.0.1:${server.address().port}/chronogestalt`,protocol=await fetch(base+'/api/protocol').then(response=>response.json());assert.equal(protocol.version,'0.7.3-preview.1');assert.equal(protocol.hash,await characterHash());assert.equal(protocol.researchEnabled,false);
   for(const asset of characterAssets)assert.equal((await fetch(base+'/preview-073/'+asset)).status,200,asset);
   for(const path of ['/preview-073/release.json','/preview-073/report/content/roles.zh.md','/preview-073/report/report-preview.html','/candidate/manifest.json','/inspector/traces.json'])assert.equal((await fetch(base+path)).status,404,path);
   assert.equal((await fetch(base+'/api/sessions',{method:'POST'})).status,403);
  }finally{await new Promise(resolve=>server.close(resolve));}
 }finally{await rm(directory,{recursive:true,force:true});}
});
