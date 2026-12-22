import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,rm,access} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {POLISHED_PROTOCOL,POLISHED_EXTRAS,polishedHash,UNIFIED_PROTOCOL,UNIFIED_EXTRAS,unifiedHash} from '../src/candidate/preview-registry.mjs';
import {characterAssets,designAssets} from '../src/preview-assets.mjs';
import {createServer} from '../src/server.mjs';

const BASELINE_HASHES={main:'e1add0019e76bde54576945e252da167ac6541d8a7edd36c43fd80fe8ee045f8',progress:'e23b21fbecd70c498fa82057f11f2fe9483b69cdd31df0f56631d5deed78719c',long:'c06b60d5eb210d424875ca83c6c16675ce39e41e0e3adfffd210b1fea59c90b3'};
const UNIFIED_HASHES={main:'0f4e0584bff8d35a376c1ebe868ed2563c5e646edf13514fbd7ac6bb82cf08ee',progress:'5ceb45cfffdad8677fe49e209c2e4fdff5fcc4ad238011bc32aec799a049e233',long:'2e3fc7ede957dc1ed9c8ad0177bef0e4872baf32d93f2b56a4fb825c357d4728'};
const FONTS=['geist-cyrillic-ext','geist-cyrillic','geist-vietnamese','geist-latin-ext','geist-latin','geist-mono-cyrillic-ext','geist-mono-cyrillic','geist-mono-symbols','geist-mono-vietnamese','geist-mono-latin-ext','geist-mono-latin'];

test('public design tokens are scoped, provenance recorded and historical hashes retained',async()=>{
 for(const [mode,expected] of Object.entries(BASELINE_HASHES))assert.equal(await polishedHash(mode==='main'?undefined:mode),expected,mode);
 assert.equal(POLISHED_PROTOCOL.version,'0.7.3-preview.2');assert.equal(POLISHED_EXTRAS.progress.version,'0.7.3-extra-progress-preview.2');assert.equal(POLISHED_EXTRAS.long.version,'0.7.3-extra-long-preview.2');
 for(const [mode,expected] of Object.entries(UNIFIED_HASHES))assert.equal(await unifiedHash(mode==='main'?undefined:mode),expected,mode);
 assert.equal(UNIFIED_PROTOCOL.version,'0.7.3-preview.3');assert.equal(UNIFIED_EXTRAS.progress.version,'0.7.3-extra-progress-preview.3');assert.equal(UNIFIED_EXTRAS.long.version,'0.7.3-extra-long-preview.3');
 assert.equal(UNIFIED_PROTOCOL.questions,POLISHED_PROTOCOL.questions);assert.equal(UNIFIED_EXTRAS.progress.questions,POLISHED_EXTRAS.progress.questions);assert.equal(UNIFIED_EXTRAS.long.questions,POLISHED_EXTRAS.long.questions);
 assert.equal(UNIFIED_PROTOCOL.parameters.baseProtocolVersion,'0.7.3-preview.2');assert.equal(UNIFIED_PROTOCOL.parameters.visualDesignVersion,'hyatin-design-system-v1.0.0');assert.notEqual(UNIFIED_HASHES.main,BASELINE_HASHES.main);
 const tokens=await readFile('src/ui/hyatin-tokens.css','utf8');
 assert.match(tokens,/Hyatin Design System v1\.0\.0/);assert.match(tokens,/1a82a43fa4a571335ec1bff4c0175fc7c7b9cd8b/);
 for(const expected of ['html[data-ui-scope="hyatin-public"]','html[data-ui-scope="hyatin-public"][data-theme="dark"]','--background: oklch(1 0 0)','--foreground: oklch(0.145 0 0)','--primary: oklch(0.55 0.2 250)','--primary: oklch(0.65 0.2 250)','--card: oklch(0.18 0.01 260)','--radius: 0.625rem','--hy-radius-lg: var(--radius)','--hy-radius-xl: calc(var(--radius) * 1.4)','--hy-nav-height: 3.5rem','--hy-font-sans: "Geist"','--hy-font-mono: "Geist Mono"','--hy-duration: 150ms'])assert(tokens.includes(expected),expected);
 assert(!/^:root,\s*\n:host\s*\{[^}]*--background:/m.test(tokens),'public semantic tokens must not be global');
 for(const name of FONTS){const bytes=await readFile(`src/ui/fonts/${name}.woff2`);assert(bytes.length>1000,name);assert(tokens.includes(`url(fonts/${name}.woff2)`),name);}
 assert.deepEqual(designAssets.slice(0,characterAssets.length),characterAssets);
 for(const extra of ['ui/hyatin-tokens.css','ui/hyatin-public.css','ui/public-ui.mjs','ui/theme-init.js',...FONTS.map(name=>`ui/fonts/${name}.woff2`)])assert(designAssets.includes(extra),extra);
 const init=await readFile('src/ui/theme-init.js','utf8');assert(init.includes("dataset.uiScope = 'hyatin-public'")&&init.includes("dataset.theme = resolved")&&init.includes("localStorage.getItem('theme')"));
});

test('preview.3 bundle embeds public design assets, preserves old namespace and denies internals',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'cg0733-')),oldDirectory=await mkdtemp(join(tmpdir(),'cg0732-'));
 try{
  execFileSync(process.execPath,['scripts/build-preview.mjs','--preview0733','--output='+directory]);
  execFileSync(process.execPath,['scripts/build-preview.mjs','--preview0732','--output='+oldDirectory]);
  const release=JSON.parse(await readFile(join(directory,'release.json'))),oldRelease=JSON.parse(await readFile(join(oldDirectory,'release.json')));
  assert.equal(release.version,'0.7.3-preview.3');assert.equal(release.protocolVersion,'0.7.3-preview.3');assert.deepEqual(release.hashes,UNIFIED_HASHES);assert.deepEqual(release.assets,designAssets);
  assert.equal(oldRelease.version,'0.7.3-preview.2');assert.equal(oldRelease.protocolVersion,'0.7.3-preview.2');assert.deepEqual(oldRelease.hashes,BASELINE_HASHES);assert.deepEqual(oldRelease.assets,characterAssets);
  await assert.rejects(access(join(oldDirectory,'ui/hyatin-tokens.css')));
  for(const asset of designAssets)await access(join(directory,asset));
  const server=createServer({publicPreview:true,preview0733:true,designDirectory:directory+'/',polishedDirectory:oldDirectory+'/'});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
   const base=`http://127.0.0.1:${server.address().port}/chronogestalt`;
   const html=await fetch(base+'/').then(response=>response.text());
   assert.match(html,/0\.7\.3-preview\.3 · PREVIEW/);assert.match(html,/preview-073-3\/candidate\/game-v4\.mjs/);
   assert.match(html,/preview-073-3\/ui\/hyatin-tokens\.css/);assert.match(html,/preview-073-3\/ui\/hyatin-public\.css/);assert.match(html,/<meta charset="utf-8"><script src="\/chronogestalt\/preview-073-3\/ui\/theme-init\.js"><\/script>/);
   assert(!html.includes('preview-073-2/candidate/game-v4.mjs'));
   const protocol=await fetch(base+'/api/protocol').then(response=>response.json());
   assert.deepEqual(protocol,{version:'0.7.3-preview.3',protocolVersion:'0.7.3-preview.3',hash:UNIFIED_HASHES.main,extraHashes:{progress:UNIFIED_HASHES.progress,long:UNIFIED_HASHES.long},researchEnabled:false});
   assert.deepEqual(await fetch(base+'/api/health').then(response=>response.json()),{status:'ok',demoOnly:true,researchEnabled:false});
   for(const asset of designAssets){
    const response=await fetch(base+'/preview-073-3/'+asset);assert.equal(response.status,200,asset);assert.equal(response.headers.get('cache-control'),'no-store',asset);
    if(asset.endsWith('.woff2'))assert.equal(response.headers.get('content-type'),'font/woff2',asset);
    const bytes=Buffer.from(await response.arrayBuffer());
    if(asset.startsWith('ui/'))assert.deepEqual(bytes,await readFile('src/'+asset),asset);
    else if(asset.startsWith('report/'))assert.deepEqual(bytes,await readFile('ChronoGestalt_Character_Report_Pack/'+asset.slice(7)),asset);
   }
   for(const asset of ['candidate/game-v4.mjs','ui/app.mjs','ui/style.css']){
    const response=await fetch(base+'/preview-073-2/'+asset);assert.equal(response.status,200,asset);assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile(join(oldDirectory,asset)),asset);
   }
   for(const path of ['/preview-073-2/ui/hyatin-public.css','/preview-073-2/ui/fonts/geist-latin.woff2','/preview-073-3/ui/hyatin-design-tokens.css','/preview-073-3/release.json','/preview-073-3/acceptance.json','/preview-073-3/candidate/design.mjs','/preview-073-3/candidate/traces.json','/preview-073-3/report/report-preview.html','/ChronoGestalt_Share_Card_Reference.png','/EXPERIMENT_PROTOCOL_v0.7.3-preview.2.md','/EXPERIMENT_PROTOCOL_v0.7.3-preview.3.md','/inspector/manifest.json','/candidate/manifest.json'])assert.equal((await fetch(base+path)).status,404,path);
   assert.equal((await fetch(base+'/api/sessions',{method:'POST',body:'{}'})).status,403);
  }finally{await new Promise(resolve=>server.close(resolve));}
  const oldServer=createServer({publicPreview:true,preview0732:true,polishedDirectory:oldDirectory+'/'});
  await new Promise(resolve=>oldServer.listen(0,'127.0.0.1',resolve));
  try{
   const base=`http://127.0.0.1:${oldServer.address().port}/chronogestalt`;
   const html=await fetch(base+'/').then(response=>response.text());
   assert.match(html,/0\.7\.3-preview\.2 · PREVIEW/);assert(!html.includes('hyatin-tokens.css'));assert(!html.includes('hyatin-public.css'));
   const protocol=await fetch(base+'/api/protocol').then(response=>response.json());assert.equal(protocol.version,'0.7.3-preview.2');assert.equal(protocol.hash,BASELINE_HASHES.main);
   for(const asset of characterAssets)assert.equal((await fetch(base+'/preview-073-2/'+asset)).status,200,asset);
   for(const asset of ['ui/hyatin-tokens.css','ui/hyatin-public.css','ui/public-ui.mjs','ui/theme-init.js','ui/fonts/geist-latin.woff2'])assert.equal((await fetch(base+'/preview-073-2/'+asset)).status,404,asset);
   for(const path of ['/preview-073-2/release.json','/preview-073-2/acceptance.json','/inspector/manifest.json'])assert.equal((await fetch(base+path)).status,404,path);
   assert.equal((await fetch(base+'/api/sessions',{method:'POST'})).status,403);
  }finally{await new Promise(resolve=>oldServer.close(resolve));}
 }finally{await rm(directory,{recursive:true,force:true});await rm(oldDirectory,{recursive:true,force:true});}
});

test('preview.4 patch removes Motion control, keeps OS reduced-motion and unchanged protocol hashes',async()=>{
 const index=await readFile('src/ui/index.html','utf8'),app=await readFile('src/ui/app.mjs','utf8'),ui=await readFile('src/ui/public-ui.mjs','utf8'),init=await readFile('src/ui/theme-init.js','utf8'),style=await readFile('src/ui/style.css','utf8'),route=await readFile('deploy/mainweb-chronogestalt-route.ts','utf8');
 assert(!index.includes('id="motion"')&&!index.includes('>≈<')&&!index.includes('>—<'));
 assert(!app.includes('#motion')&&!app.includes('motionButton'));assert(app.includes("let reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;"));
 assert(app.includes('created.presentation={theme,reducedMotion,'));assert(app.includes("document.documentElement.dataset.motion=reducedMotion?'reduced':'full'"));
 assert(!ui.includes('#motion')&&!ui.includes('motionButton')&&!ui.includes("activity: '")&&!ui.includes("minus: '"));
 assert(init.includes("prefers-reduced-motion: reduce")&&init.includes("root.dataset.motion = 'reduced'"));
 assert(style.includes(':root[data-motion=reduced]')&&style.includes('@media(prefers-reduced-motion:reduce)'));
 assert(route.includes('preview-073-4/'));
 const directory=await mkdtemp(join(tmpdir(),'cg0734-')),oldDirectory=await mkdtemp(join(tmpdir(),'cg0733-'));
 try{
  execFileSync(process.execPath,['scripts/build-preview.mjs','--preview0734','--output='+directory]);
  execFileSync(process.execPath,['scripts/build-preview.mjs','--preview0733','--output='+oldDirectory]);
  const release=JSON.parse(await readFile(join(directory,'release.json'))),oldRelease=JSON.parse(await readFile(join(oldDirectory,'release.json')));
  assert.equal(release.version,'0.7.3-preview.4');assert.equal(release.protocolVersion,'0.7.3-preview.3');assert.deepEqual(release.hashes,UNIFIED_HASHES);assert.deepEqual(release.assets,designAssets);
  assert.equal(oldRelease.version,'0.7.3-preview.3');assert.equal(oldRelease.protocolVersion,'0.7.3-preview.3');assert.deepEqual(oldRelease.hashes,UNIFIED_HASHES);
  const bundledIndex=await readFile(join(directory,'ui/index.html'),'utf8');assert(!bundledIndex.includes('id="motion"'));
  assert(!(await readFile(join(directory,'ui/app.mjs'),'utf8')).includes('#motion'));
  const server=createServer({publicPreview:true,preview0734:true,patchDirectory:directory+'/',designDirectory:oldDirectory+'/',polishedDirectory:oldDirectory+'/'});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
   const base=`http://127.0.0.1:${server.address().port}/chronogestalt`;
   const html=await fetch(base+'/').then(response=>response.text());
   assert(!html.includes('id="motion"'));assert.match(html,/0\.7\.3-preview\.4 · PREVIEW/);assert.match(html,/preview-073-4\/candidate\/game-v4\.mjs/);assert.match(html,/preview-073-4\/ui\/theme-init\.js/);assert.match(html,/preview-073-4\/ui\/hyatin-public\.css/);
   const protocol=await fetch(base+'/api/protocol').then(response=>response.json());
   assert.deepEqual(protocol,{version:'0.7.3-preview.4',protocolVersion:'0.7.3-preview.3',hash:UNIFIED_HASHES.main,extraHashes:{progress:UNIFIED_HASHES.progress,long:UNIFIED_HASHES.long},researchEnabled:false});
   assert.deepEqual(await fetch(base+'/api/health').then(response=>response.json()),{status:'ok',demoOnly:true,researchEnabled:false});
   for(const asset of designAssets){const response=await fetch(base+'/preview-073-4/'+asset);assert.equal(response.status,200,asset);if(asset==='ui/index.html')continue;if(asset.endsWith('.woff2'))assert.equal(response.headers.get('content-type'),'font/woff2',asset);}
   for(const asset of ['candidate/game-v4.mjs','ui/app.mjs']){const response=await fetch(base+'/preview-073-3/'+asset);assert.equal(response.status,200,asset);assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile(join(oldDirectory,asset)),asset);}
   for(const path of ['/preview-073-4/release.json','/preview-073-4/acceptance.json','/preview-073-4/candidate/design.mjs','/preview-073-4/candidate/traces.json','/preview-073-4/report/report-preview.html','/EXPERIMENT_PROTOCOL_v0.7.3-preview.3.md','/EXPERIMENT_PROTOCOL_v0.7.3-preview.4.md','/inspector/manifest.json','/candidate/manifest.json'])assert.equal((await fetch(base+path)).status,404,path);
   assert.equal((await fetch(base+'/api/sessions',{method:'POST',body:'{}'})).status,403);
  }finally{await new Promise(resolve=>server.close(resolve));}
 }finally{await rm(directory,{recursive:true,force:true});await rm(oldDirectory,{recursive:true,force:true});}
});

test('preview.5 interaction patch keeps protocol hashes and interactive fixes are present',async()=>{
 const app=await readFile('src/ui/app.mjs','utf8'),report=await readFile('src/ui/character-report.mjs','utf8'),route=await readFile('deploy/mainweb-chronogestalt-route.ts','utf8');
 for(const expected of ["consentMode=null","function rerenderForLanguage()","showReport(refresh=false)","'cancel-exit'","exitRestart=()=>","if(!import.meta.url.includes('/preview-'))landing();","if(app.dataset.screen!=='interrupted')return"])assert(app.includes(expected),expected);
 assert(report.includes('if(saving)return')&&report.includes('save.disabled=false'));
 assert(route.includes('preview-073-5/'));
 const directory=await mkdtemp(join(tmpdir(),'cg0735-')),oldDirectory=await mkdtemp(join(tmpdir(),'cg0734-'));
 try{
  execFileSync(process.execPath,['scripts/build-preview.mjs','--preview0735','--output='+directory]);
  execFileSync(process.execPath,['scripts/build-preview.mjs','--preview0734','--output='+oldDirectory]);
  const release=JSON.parse(await readFile(join(directory,'release.json'))),oldRelease=JSON.parse(await readFile(join(oldDirectory,'release.json')));
  assert.equal(release.version,'0.7.3-preview.5');assert.equal(release.protocolVersion,'0.7.3-preview.3');assert.deepEqual(release.hashes,UNIFIED_HASHES);assert.deepEqual(release.assets,designAssets);
  assert.equal(oldRelease.version,'0.7.3-preview.4');assert.equal(oldRelease.protocolVersion,'0.7.3-preview.3');assert.deepEqual(oldRelease.hashes,UNIFIED_HASHES);
  const server=createServer({publicPreview:true,preview0735:true,nextDirectory:directory+'/',patchDirectory:oldDirectory+'/',polishedDirectory:oldDirectory+'/'});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
   const base=`http://127.0.0.1:${server.address().port}/chronogestalt`;
   const html=await fetch(base+'/').then(response=>response.text());
   assert.match(html,/0\.7\.3-preview\.5 · PREVIEW/);assert.match(html,/preview-073-5\/candidate\/game-v4\.mjs/);assert.match(html,/preview-073-5\/ui\/theme-init\.js/);
   const protocol=await fetch(base+'/api/protocol').then(response=>response.json());
   assert.deepEqual(protocol,{version:'0.7.3-preview.5',protocolVersion:'0.7.3-preview.3',hash:UNIFIED_HASHES.main,extraHashes:{progress:UNIFIED_HASHES.progress,long:UNIFIED_HASHES.long},researchEnabled:false});
   for(const asset of designAssets){const response=await fetch(base+'/preview-073-5/'+asset);assert.equal(response.status,200,asset);}
   for(const asset of ['candidate/game-v4.mjs','ui/app.mjs']){const response=await fetch(base+'/preview-073-4/'+asset);assert.equal(response.status,200,asset);assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile(join(oldDirectory,asset)),asset);}
   for(const path of ['/preview-073-5/release.json','/preview-073-5/acceptance.json','/preview-073-5/candidate/design.mjs','/preview-073-5/candidate/traces.json','/inspector/manifest.json','/candidate/manifest.json'])assert.equal((await fetch(base+path)).status,404,path);
   assert.equal((await fetch(base+'/api/sessions',{method:'POST',body:'{}'})).status,403);
  }finally{await new Promise(resolve=>server.close(resolve));}
 }finally{await rm(directory,{recursive:true,force:true});await rm(oldDirectory,{recursive:true,force:true});}
});
