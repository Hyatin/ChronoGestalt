import {hash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {mkdtemp,rm,mkdir,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createServer} from '../src/server.mjs';

const cinematic=process.argv.includes('--preview0736');
const namespace=cinematic?'preview-073-6':'preview-073-5';
const version=cinematic?'0.7.3-preview.6':'0.7.3-preview.5';
const publicRun=process.argv.includes('--public');
const OUT=resolve(`test-results/${cinematic?'v0736':'v0735'}-${publicRun?'public-':''}interaction`);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let server=null,base;if(publicRun){base='https://hyatin.com/chronogestalt/';}else{server=createServer({publicPreview:true,preview0735:true,preview0736:cinematic});await new Promise(r=>server.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${server.address().port}/chronogestalt/`;}
const profile=await mkdtemp(join(tmpdir(),'cg-int-'));
const chrome=spawn('/usr/lib/chromium/chromium',['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--disable-sync','--no-proxy-server','--remote-debugging-port=0','--window-size=1280,900',`--user-data-dir=${profile}`,base],{stdio:['ignore','ignore','pipe']});
let socket,issues=[],report={};
try{
 const endpoint=await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('chrome timeout')),20000);chrome.stderr.on('data',b=>{const m=String(b).match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m){clearTimeout(t);res(m[1]);}});chrome.once('exit',c=>rej(Error('exit '+c)));});
 const pages=await fetch(endpoint.replace('ws:','http:').split('/devtools')[0]+'/json/list').then(r=>r.json());
 socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});
 let id=0;const waiting=new Map();
 socket.onmessage=e=>{const r=JSON.parse(e.data);if(r.id&&waiting.has(r.id)){waiting.get(r.id)(r);waiting.delete(r.id);}if(r.method==='Runtime.exceptionThrown')issues.push(r.params.exceptionDetails.text);if(r.method==='Runtime.consoleAPICalled'&&r.params.type==='error')issues.push(String(r.params.args.map(a=>a.value)));};
 const command=(m,p={})=>new Promise((res,rej)=>{const k=++id;const t=setTimeout(()=>{waiting.delete(k);rej(Error('timeout '+m));},60000);waiting.set(k,r=>{clearTimeout(t);r.error?rej(Error(JSON.stringify(r.error))):res(r);});socket.send(JSON.stringify({id:k,method:m,params:p}));});
 const ev=async x=>{const {result}=await command('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw Error(JSON.stringify(result.exceptionDetails));return result.result.value;};
 const wait=async(x,t=30000)=>{const end=Date.now()+t;while(Date.now()<end){try{if(await ev(x))return;}catch{}await delay(50);}throw Error('wait '+x);};
 const click=async s=>{const ok=await ev(`(()=>{const n=document.querySelector(${JSON.stringify(s)});if(!n||n.disabled)return false;n.click();return true;})()`);assert(ok,'click '+s);await delay(40);};
 const viewport=async(w,h,m=false)=>{await command('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:m});await command('Emulation.setTouchEmulationEnabled',{enabled:m});await delay(50);};
 const media=async(scheme='dark')=>{await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:scheme}]});await delay(50);};
 const reload=async()=>{await command('Page.reload',{ignoreCache:true});await delay(200);await wait("document.readyState==='complete'",15000);};
 const reset=async({w=1280,h=900,m=false,lang='zh',theme='dark'}={})=>{await viewport(w,h,m);await media('dark');await ev("try{localStorage.clear()}catch{}");await reload();await wait("document.querySelector('#app')?.dataset.screen==='landing'&&!!document.querySelector('#simple')&&!!document.querySelector('.project-link')");if(lang==='en')await click('#language');if(theme==='light')await click('#theme');await delay(60);};
 const key=async(key,code,keyCode)=>{await command('Input.dispatchKeyEvent',{type:'rawKeyDown',key,code,windowsVirtualKeyCode:keyCode});await command('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:keyCode});await delay(60);};
 const shot=async n=>{await mkdir(OUT,{recursive:true,mode:0o700});const {result}=await command('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(join(OUT,n+'.png'),Buffer.from(result.data,'base64'));};
 const installWorkerCounter=()=>ev("window.__aw={active:0,peak:0};const Native=Worker;window.Worker=class extends Native{constructor(...a){super(...a);window.__aw.active++;window.__aw.peak=Math.max(window.__aw.peak,window.__aw.active)}terminate(){if(!this.closed){this.closed=true;window.__aw.active--}super.terminate()}};");
 const screens=()=>ev("document.querySelector('#app')?.dataset.screen");
 await command('Runtime.enable');await wait("document.querySelector('#app')?.dataset.screen==='landing'&&!!document.querySelector('#simple')&&!!document.querySelector('.project-link')");

 // A. Landing + global settings
 await reset();
 assert.equal(await ev("!!document.querySelector('#motion')"),false);
 assert.equal(await ev("JSON.stringify([...document.querySelectorAll('.settings button')].map(b=>b.id))"),JSON.stringify(['theme','language']));
 const link=await ev("document.querySelector('.project-link').href");assert.equal(link,'https://hyatin.com/projects/chronogestalt');
 await click('#language');assert.equal(await ev("document.querySelector('#app').dataset.screen+'|'+document.documentElement.lang+'|'+document.querySelector('.hero h1').textContent+'|'+localStorage.getItem('locale')"),'landing|en|How reliable is your sense of time?|en');
 await click('#theme');assert.equal(await ev("document.querySelector('#app').dataset.screen+'|'+document.documentElement.dataset.theme+'|'+localStorage.getItem('theme')"),'landing|light|light');
 // rapid double click + system reload persistence
 await ev("document.querySelector('#language').click();document.querySelector('#language').click();");assert.equal(await ev('document.documentElement.lang'),'en');
 await ev("document.querySelector('#theme').click();document.querySelector('#theme').click();");assert.equal(await ev('document.documentElement.dataset.theme'),'light');
 await reload();await wait("document.querySelector('#app')?.dataset.screen==='landing'&&!!document.querySelector('#simple')");assert.equal(await ev("document.documentElement.lang+'|'+document.documentElement.dataset.theme"),'en|light');
 // keyboard activation on language/theme
 await ev("document.querySelector('#language').focus()");await key(' ','Space',32);assert.equal(await ev('document.documentElement.lang'),'zh');
 await ev("document.querySelector('#theme').focus()");await key(' ','Space',32);assert.equal(await ev('document.documentElement.dataset.theme'),'dark');
 // hash back/forward does not reset/crash
 await ev("location.hash='#probe'");await reload();await wait("document.querySelector('#app')?.dataset.screen==='landing'");await ev('history.back()');await delay(120);assert.equal(await screens(),'landing');await ev('history.forward()');await delay(120);assert.equal(await screens(),'landing');
 report.settings={language:true,theme:true,persistence:true,rapid:true,keyboard:true,history:true};

 if(cinematic){
  await command('Page.enable');
  const firstFrame=await command('Page.addScriptToEvaluateOnNewDocument',{source:`requestAnimationFrame(()=>{
    const root=document.documentElement;
    if(!root)return;
    window.__firstTheme=[root.dataset.theme,root.dataset.uiScope,getComputedStyle(root).colorScheme,getComputedStyle(root).backgroundColor];
  });`});
  report.firstPaint=[];
  for(const [stored,theme,background] of [[null,'dark','oklch(0.13 0.01 260)'],['light','light','oklch(1 0 0)']]){
    await ev(stored?"localStorage.setItem('theme','light')":"localStorage.removeItem('theme')");
    await reload();await wait('Array.isArray(window.__firstTheme)');
    const first=await ev('window.__firstTheme');
    assert.deepEqual(first,[theme,'hyatin-public',theme,background]);
    report.firstPaint.push({stored,first});
  }
  await command('Page.removeScriptToEvaluateOnNewDocument',{identifier:firstFrame.result.identifier});
 }

 // B. Four entrances, consent language/theme preservation, tutorial/exit restore, rapid agree
 await reset();
 for(const [id,extra] of [['simple',false],['full',false],['progress',true],['long',true]]){
  await click('#'+id);await wait("document.querySelector('#app').dataset.screen==='consent'");
  const modeText=await ev("document.querySelector('.info-panel p')?.textContent??''");
  await click('#theme');assert.equal(await screens(),'consent');assert.equal(await ev("document.querySelector('.info-panel p')?.textContent??''"),modeText);
  await click('#language');assert.equal(await screens(),'consent');assert.equal(await ev('document.documentElement.lang'),'en');
  assert.match(await ev('document.querySelector("#app h1").textContent'),/An exploration of waiting/);
  if(extra)assert.match(await ev("document.querySelector('.info-panel p').textContent"),/rounds · about/);
  const enMode=await ev("document.querySelector('.info-panel p')?.textContent??''");
  await click('#theme');assert.equal(await screens(),'consent');assert.equal(await ev("document.querySelector('.info-panel p')?.textContent??''"),enMode);
  // agree with language en/theme dark preserves selected mode
  await click('#agree');await wait("document.querySelector('#app').dataset.screen==='tutorial'");
  assert.match(await ev("document.querySelector('#app h1').textContent"),/Trust your intuition/);
  assert.equal(await ev("!!document.querySelector('"+(extra?'#start-extra':'#practice')+"')"),true);
  assert.equal(await ev("document.querySelector('#theme').disabled&&document.querySelector('#language').disabled"),true);
  // exit cancel restores tutorial and locks, then confirm exit returns landing unlocked
  await click('.exit');await wait("document.querySelector('#app').dataset.screen==='exit'");
  assert.equal(await ev("document.querySelector('#theme').disabled&&document.querySelector('#language').disabled"),true);
  await click('#cancel-exit');await wait("document.querySelector('#app').dataset.screen==='tutorial'");
  assert.equal(await ev("!!document.querySelector('"+(extra?'#start-extra':'#practice')+"')&&document.querySelector('#theme').disabled"),true);
  await click('.exit');await wait("document.querySelector('#app').dataset.screen==='exit'");await click('#confirm-exit');await wait("document.querySelector('#app').dataset.screen==='landing'");
  assert.equal(await ev("document.querySelector('#theme').disabled||document.querySelector('#language').disabled"),false);
  if(id!=='long')await reset();
 }
 // back from consent to landing then different entrance
 await reset();await click('#progress');await wait("document.querySelector('#app').dataset.screen==='consent'");await click('#app .actions .secondary');await wait("document.querySelector('#app').dataset.screen==='landing'");await click('#long');await wait("document.querySelector('#app').dataset.screen==='consent'");assert.match(await ev("document.querySelector('.info-panel p').textContent"),/2轮/);
 await click('#app .actions .secondary');await wait("document.querySelector('#app').dataset.screen==='landing'");
 // rapid double agree and header lock during async start
 await click('#simple');await wait("document.querySelector('#app').dataset.screen==='consent'");
 await ev("document.querySelector('#agree').click();document.querySelector('#agree').click();");
 assert.equal(await ev("document.querySelector('#language').disabled&&document.querySelector('#theme').disabled"),true);
 await wait("document.querySelector('#app').dataset.screen==='tutorial'");assert.equal(await ev("document.querySelectorAll('#practice').length"),1);
 await click('.exit');await wait("document.querySelector('#app').dataset.screen==='exit'");await click('#confirm-exit');await wait("document.querySelector('#app').dataset.screen==='landing'");
 report.consent={entrances:['simple','full','progress','long'],languageState:true,themeState:true,exitRestore:true,rapidAgree:true};

 // Extra challenge preparation: start-extra enters stimulus directly, cleanup on exit
 for(const [id,extra] of [['progress',true],['long',true]]){
  await reset();await installWorkerCounter();await click('#'+id);await wait("document.querySelector('#app').dataset.screen==='consent'");await click('#agree');await wait("document.querySelector('#app').dataset.screen==='tutorial'");
  assert.equal(await ev("!!document.querySelector('#start-extra')"),true);
  await click('#start-extra');await wait("document.querySelector('#app').dataset.screen==='stimulus'");await wait("!!document.querySelector('.board-card[data-state=running]')");
  await wait('window.__aw.active===2',10000);
  await click('#exit');await wait("document.querySelector('#app').dataset.screen==='exit'");await click('#confirm-exit');await wait("document.querySelector('#app').dataset.screen==='landing'");await wait('window.__aw.active===0',5000);
  assert.equal(await ev("document.querySelector('#theme').disabled||document.querySelector('#language').disabled"),false);
 }
 report.extraEntrances={progress:true,long:true,cleanup:true};

 // C. Practice/selection/exit cancel/worker cleanup/locks/touch
 await reset({w:390,h:844,m:true});await installWorkerCounter();
 const pt=await ev("(()=>{const b=document.querySelector('#simple');b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
 await command('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});await command('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await wait("document.querySelector('#app').dataset.screen==='consent'");await click('#agree');await wait("document.querySelector('#app').dataset.screen==='tutorial'");
 assert.equal(await ev("document.querySelector('#theme').disabled&&document.querySelector('#language').disabled"),true);
 await click('#practice');await wait("document.querySelector('#app').dataset.screen==='stimulus'");await wait("window.__aw.active===2");
 const lockedTheme=await ev('document.documentElement.dataset.theme');await ev("document.querySelector('#theme').click()");assert.equal(await ev('document.documentElement.dataset.theme'),lockedTheme);
 // exit cancel during active practice restarts safely
 await click('#exit');await wait("document.querySelector('#app').dataset.screen==='exit'");assert.equal(await ev("document.querySelector('#theme').disabled"),true);
 await click('#cancel-exit');await wait("document.querySelector('#app').dataset.screen==='stimulus'");await wait("window.__aw.active===2");
 await wait("document.querySelector('#app').dataset.screen==='answer'",20000);assert.equal(await ev('window.__aw.active'),0);
 // all six rankings + tie + change choice
 const rankings=[];
 for(const first of 'ABC')for(const last of 'ABC')if(first!==last){
  if(await ev("!!document.querySelector('#change-choice')"))await click('#change-choice');
  await click('#choice-'+first);assert.equal(await ev("document.querySelector('.board-card.fastest')?.dataset.label"),first);
  await click('#choice-'+last);assert.equal(await ev("document.querySelector('.board-card.slowest')?.dataset.label"),last);
  assert.equal(await ev("!!document.querySelector('#continue')"),true);rankings.push(first+'>'+last);
 }
 assert.equal(rankings.length,6);
 if(await ev("!!document.querySelector('#change-choice')"))await click('#change-choice');
 await click('#indistinguishable');assert.equal(await ev("!!document.querySelector('#continue')"),true);
 // exit cancel on answer restores exact DOM/state
 const answerHtml=await ev("document.querySelector('#app').innerHTML");
 await click('#exit');await wait("document.querySelector('#app').dataset.screen==='exit'");
 await click('#cancel-exit');await wait("document.querySelector('#app').dataset.screen==='answer'");
 assert.equal(await ev("document.querySelector('#app').innerHTML"),answerHtml);assert.equal(await ev('window.__aw.active'),0);
 // practice continue (rapid double click) -> one formal round; exit cancel during active restarts; confirm exit cleans up
 await ev("const b=document.querySelector('#continue');b.click();b.click();");await wait("document.querySelector('#app').dataset.screen==='stimulus'");await wait("window.__aw.active===2");assert.equal(await ev('window.__aw.peak'),2);
 await click('#exit');await wait("document.querySelector('#app').dataset.screen==='exit'");await click('#cancel-exit');await wait("document.querySelector('#app').dataset.screen==='stimulus'");await wait("window.__aw.active===2");
 await click('#exit');await wait("document.querySelector('#app').dataset.screen==='exit'");await click('#confirm-exit');await wait("document.querySelector('#app').dataset.screen==='landing'");
 await wait('window.__aw.active===0');assert.equal(await ev("document.querySelector('#theme').disabled||document.querySelector('#language').disabled"),false);
 await shot('practice-after-cancel');
 report.practice={touchEntrance:true,lock:true,exitCancelActive:true,rankings,answerRestore:true,exitCancelAnswer:true,exitCleanup:true};
 await reload();await wait("document.querySelector('#app')?.dataset.screen==='landing'&&!!document.querySelector('#simple')");

 // D. Main report fixture: language/theme switching, ideal lifecycle, save guard
 await reset();
 await ev(`(async()=>{
  const p='/chronogestalt/${namespace}/';
  const app=await import(p+'ui/app.mjs'),ui=await import(p+'ui/public-ui.mjs'),reg=await import(p+'candidate/preview-registry.mjs');
  const {sceneV2}=await import(p+'candidate/presentation-v2.mjs'),{runPreviewTimed}=await import(p+'candidate/run-v4.mjs');
  const {statesFor}=await import(p+'candidate/random-v4.mjs'),{CONFIGS}=await import(p+'candidate/strategies.mjs');
  window.__fixtureStats={role:'ACTIVITY',completed:12,distinctRounds:10,tieRounds:2,invalidRounds:0,secondary:['FLOW'],rows:[{id:'ACTIVITY',nSeen:6,nPos:4,wins:4,total:6,ties:1,rounds:[{orderIndex:0,wins:1,losses:0,ties:0}]},{id:'CLARITY',nSeen:4,nPos:2,wins:2,total:4,ties:0,rounds:[]}],observations:[],reportVersion:'0.7.0-candidate-report.1'};
  app.configureGame({protocol:reg.PREVIEW_PROTOCOL,designUI:ui,extras:[],directRounds:true,healthUI:null,
   createSession:async(mode)=>{const s={sessionId:'fixture',seed:'fixture',mode,language:'zh',extra:false,protocol:reg.PREVIEW_PROTOCOL.version,parameters:reg.PREVIEW_PROTOCOL.parameters,responses:Array.from({length:12},(_,i)=>({orderIndex:i,questionId:'Q'+(i+1),status:'valid',tie:false,groups:[['A'],['B'],['C']],secondary:{}})),trials:[]};window.__fixtureSession=s;return s;},
   hash:async()=> 'fixture-hash',profile:()=>window.__fixtureStats,run:runPreviewTimed,scene:sceneV2,
   ideal:(role,config)=>({...config,id:'P12',params:CONFIGS.P12,activity:'I02',frequency:5,lines:6,showProgress:true,relevance:'related'}),
   prepareIdeal:async condition=>({...condition,...await statesFor('0123456789abcdef0123456789abcdef','main','ideal')})
  });
 })()`);
 await wait("document.querySelector('#app')?.dataset.screen==='landing'&&!!document.querySelector('#simple')");
 await click('#simple');await wait("document.querySelector('#app').dataset.screen==='consent'");await click('#agree');await wait("document.querySelector('#app').dataset.screen==='tutorial'");
 await click('.exit');await wait("document.querySelector('#app').dataset.screen==='exit'");await wait("!!document.querySelector('#view-report')");
 await click('#view-report');await wait("document.querySelector('#app').dataset.screen==='report'");
 await wait("!!document.querySelector('.character-article')&&!!document.querySelector('.character-nav a')",20000);
 assert.equal(await ev("document.querySelector('#theme').disabled||document.querySelector('#language').disabled"),false);
 assert.equal(await ev("window.__fixtureSession.reportShownAt.length"),1);
 assert.equal(await ev("document.querySelector('.character-hero h1').textContent"),'活动捕捉者');
 assert.equal(await ev("document.querySelector('#save-card').disabled"),false);
 // language switch preserves report/session and does not duplicate reportShownAt
 await click('#language');await wait("document.documentElement.lang==='en'&&document.querySelector('.character-hero h1')?.textContent==='Activity Spotter'",20000);
 assert.equal(await screens(),'report');assert.equal(await ev("window.__fixtureSession.reportShownAt.length"),1);
 assert.match(await ev("document.querySelector('.report-count').textContent"),/12 valid rounds/);
 await click('#theme');assert.equal(await screens(),'report');assert.equal(await ev("document.documentElement.dataset.theme"),'light');
 // brand exit cancel returns report (refresh path)
 await click('.brand');await wait("document.querySelector('#app').dataset.screen==='exit'");await click('#cancel-exit');await wait("document.querySelector('#app').dataset.screen==='report'");
 await wait("!!document.querySelector('.character-article')&&!!document.querySelector('.character-nav a')",20000);assert.equal(await ev("document.querySelector('#theme').disabled||document.querySelector('#language').disabled"),false);
 await click('#language');await wait("document.documentElement.lang==='zh'&&document.querySelector('.character-hero h1')?.textContent==='活动捕捉者'",20000);
 assert.equal(await ev("window.__fixtureSession.reportShownAt.length"),1);
 // ideal simulation state consistency + release
 await installWorkerCounter();
 const status=()=>ev("document.querySelector('.report-ideal [role=status]').textContent");
 assert.equal(await status(),'由你主动开始。');await click('#pause-ideal');assert.equal(await status(),'由你主动开始。');
 await click('#replay-ideal');await wait('window.__aw.active===2',10000);assert.equal(await status(),'模拟运行中。');
 await click('#replay-ideal');await wait('window.__aw.active===2',10000);await delay(100);assert.equal(await status(),'模拟运行中。');
 await click('#pause-ideal');await wait('window.__aw.active===0',10000);assert.equal(await status(),'已停止；重播将开始新的模拟。');
 await click('#pause-ideal');assert.equal(await status(),'已停止；重播将开始新的模拟。');
 await click('#replay-ideal');await wait("document.querySelector('.report-ideal [role=status]').textContent==='模拟完成。'",15000);assert.equal(await ev('window.__aw.active'),0);
 await click('#pause-ideal');assert.equal(await status(),'模拟完成。');
 await click('#replay-ideal');await wait('window.__aw.active===2',10000);await click('#end-ideal');await wait('window.__aw.active===0',10000);assert.equal(await status(),'已结束。');
 assert.equal(await ev("!!document.querySelector('.report-ideal .task-window')&&!document.querySelector('.report-ideal .task-window.task-complete')"),true);
 // language switch during ideal simulation aborts/releases workers and rerenders report
 await click('#replay-ideal');await wait('window.__aw.active===2',10000);
 await click('#language');await wait("document.documentElement.lang==='en'",15000);await wait('window.__aw.active===0',10000);assert.equal(await screens(),'report');
 await wait("!!document.querySelector('.character-article')&&!!document.querySelector('.report-ideal [role=status]')",20000);
 assert.equal(await status(),'Start when you are ready.');
 // theme switch during running preserves simulation state
 await click('#replay-ideal');await wait('window.__aw.active===2',10000);await click('#theme');await delay(150);assert.equal(await ev('window.__aw.active'),2);assert.equal(await status(),'Simulation running.');await click('#pause-ideal');await wait('window.__aw.active===0',10000);
 // save poster guarded against rapid double click
 await wait("!document.querySelector('#save-card').disabled",15000);
 if(cinematic){
  const posterReady="document.querySelector('#share-poster img:not([hidden])')?.naturalWidth===1080";
  const posterUrl="document.querySelector('#share-poster img')?.src";
  await command('Network.enable');
  await command('Network.setBlockedURLs',{urls:['*/enposters/ChronoGestalt_ACTIVITY.png']});
  await click('#save-card');
  await wait("document.querySelector('#share-poster [role=status]')?.textContent.includes('Could not load')");
  assert.equal(await ev(posterUrl),undefined);
  await command('Network.setBlockedURLs',{urls:[]});
  await ev(`window.__shares=0;window.__abortedFiles=0;window.__originalFetch=window.fetch;
   navigator.canShare=({files})=>files?.[0]?.type==='image/png';
   navigator.share=({files})=>{window.__shares++;window.__sharedFile=files[0];return new Promise((resolve,reject)=>{window.__rejectShare=reject;});};
  `);
  await click('#share-poster button');await wait(posterReady);
  await wait("document.querySelector('.poster-actions button:last-child')?.textContent==='Share PNG'");
  const english=await ev(posterUrl);
  const filename='ChronoGestalt-ACTIVITY-en.png';
  const approved=(JSON.parse(await readFile('ChronoGestalt_Character_Report_Pack/ChronoGestalt_Cinematic_Posters_10/poster-manifest.json','utf8'))).roles.ACTIVITY.en.sha256;
  if(publicRun){
   const downloadPath=join(profile,'downloads');
   await mkdir(downloadPath);
   await command('Browser.setDownloadBehavior',{behavior:'allow',downloadPath});
   await click('.poster-actions button');
   let bytes;
   for(let attempt=0;attempt<100&&!bytes;attempt++){
    bytes=await readFile(join(downloadPath,filename)).catch(error=>{if(error.code!=='ENOENT')throw error;});
    if(!bytes)await delay(50);
   }
   assert(bytes,'Browser download from public HTTPS');
   assert.equal(hash('sha256',bytes),approved);
   report.publicDownload={filename,sha256:approved,bytes:bytes.length};
  }
  await click('#theme');assert.equal(await ev(posterUrl),english);
  await ev("const share=document.querySelector('.poster-actions button:last-child');share.click();share.click()");
  assert.equal(await ev('window.__shares'),1);
  assert.deepEqual(await ev(`(async()=>{const f=window.__sharedFile;return [f.name,f.type,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('')];})()`),
   [filename,'image/png',approved]);
  await ev("window.__rejectShare(new DOMException('cancel','AbortError'))");
  assert.equal(await ev("document.querySelector('#share-poster [role=status]').textContent"),'');
  await click('.poster-actions button:last-child');
  await ev("window.__rejectShare(new Error('fixture share failure'))");
  assert.match(await ev("document.querySelector('#share-poster [role=status]').textContent"),/Sharing failed/);
  await click('#save-card');await ev("window.__canShare=navigator.canShare;navigator.canShare=()=>false");
  await click('#save-card');await wait(posterReady);
  assert(await ev("!!document.querySelector('.poster-actions a[href]')&&document.querySelectorAll('.poster-actions button').length===1"));
  await ev("navigator.canShare=window.__canShare");
  await ev(`window.fetch=(url,options)=>String(url).includes('/report/posters/')?new Promise((resolve,reject)=>{
    options.signal.addEventListener('abort',()=>{window.__abortedFiles++;reject(options.signal.reason)},{once:true});
  }):window.__originalFetch(url,options);`);
  await click('#save-card');await click('#save-card');await wait(posterReady);
  await delay(50);await click('#language');await wait(posterReady);
  assert((await ev(posterUrl)).endsWith('/chposters/ChronoGestalt_ACTIVITY.png'));
  await wait('window.__abortedFiles===1');
  await click('#language');await wait(posterReady);assert.equal(await ev(posterUrl),english);
  await ev("document.querySelector('#language').click();document.querySelector('#language').click()");
  await wait(posterReady);assert.equal(await ev(posterUrl),english);
  await click('#restart');await wait("document.querySelector('#app').dataset.screen==='landing'");
  assert.equal(await ev("!!document.querySelector('#share-poster')"),false);
  await wait('window.__abortedFiles>=2');
  report.poster={imageFailureRetry:true,shareFileVerified:true,duplicateShareGuard:true,cancelSilent:true,shareErrorFallback:true,unsupportedFileFallback:true,themeStable:true,languageAbort:true,restartCleanup:true};
 }else{
 await ev("window.__downloads=0;const orig=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download==='ChronoGestalt-result.png'){window.__downloads++;return;}return orig.call(this);};");
 await ev("document.querySelector('#save-card').click();document.querySelector('#save-card').click();");
 await wait('window.__downloads>=1',15000);await delay(400);assert.equal(await ev('window.__downloads'),1);assert.equal(await ev("document.querySelector('#save-card').disabled"),false);
 await shot('main-report-en');
 report.report={languageState:true,themeState:true,reportShownAt:1,idealLifecycle:true,idealLanguageAbort:true,idealThemeStable:true,saveGuard:true,downloads:1};
 }
 // Extra report: settings unlock, language relay, play-again clears session
 await reset();
 await ev(`(async()=>{
  const p='/chronogestalt/${namespace}/';
  const app=await import(p+'ui/app.mjs'),ui=await import(p+'ui/public-ui.mjs'),reg=await import(p+'candidate/preview-registry.mjs');
  app.configureGame({protocol:reg.PREVIEW_PROTOCOL,designUI:ui,directRounds:true,healthUI:null,
   extras:[{mode:'progress',title:['进度策略探索','Progress Strategy Lab'],length:['4轮 · 约4–5分钟','4 rounds · about 4–5 min'],description:['比较不同进度反馈方式','Compare different progress feedback styles']}],
   createSession:async(mode)=>{const s={sessionId:'fixture-extra',seed:'fixture',mode:'progress',language:'zh',extra:true,protocol:reg.PREVIEW_PROTOCOL.version,parameters:{...reg.PREVIEW_PROTOCOL.parameters,extraRatingsEnabled:false},responses:[{orderIndex:0,questionId:'XP01',status:'valid',tie:false,groups:[['A'],['B'],['C']],secondary:{}}],trials:Array.from({length:4},()=>({conditions:[]}))};window.__fixtureSession=s;return s;},
   hash:async()=> 'fixture-hash',profile:()=>{},run:async()=>{},scene:()=>()=>{} });
 })()`);
 await wait("document.querySelector('#app')?.dataset.screen==='landing'&&!!document.querySelector('#progress')");
 await click('#progress');await wait("document.querySelector('#app').dataset.screen==='consent'");await click('#agree');await wait("document.querySelector('#app').dataset.screen==='tutorial'");
 assert.equal(await ev("!!document.querySelector('#start-extra')"),true);
 await click('.exit');await wait("document.querySelector('#app').dataset.screen==='exit'");await click('#view-report');await wait("document.querySelector('#app').dataset.screen==='report'");
 assert.match(await ev("document.querySelector('#app h1').textContent"),/本次体验回顾/);
 assert.equal(await ev("document.querySelector('#theme').disabled||document.querySelector('#language').disabled"),false);
 await click('#language');assert.equal(await screens(),'report');assert.match(await ev("document.querySelector('#app h1').textContent"),/experiment experience/);
 assert.match(await ev("document.querySelector('#app').textContent"),/1 completed/);
 await click('#theme');assert.equal(await screens(),'report');
 await click('#restart-extra');await wait("document.querySelector('#app').dataset.screen==='consent'");
 await click('.brand');await wait("document.querySelector('#app').dataset.screen==='landing'");
 assert.notEqual(await screens(),'exit');assert.equal(await ev("document.querySelector('#theme').disabled||document.querySelector('#language').disabled"),false);
 report.extraReport={settingsUnlocked:true,languageState:true,themeState:true,playAgainClearsSession:true};
 await reload();await wait("document.querySelector('#app')?.dataset.screen==='landing'&&!!document.querySelector('#simple')");

 // E. Timing Health Check lock/cancel/cleanup and no effect on later challenge
 await reset();await installWorkerCounter();
 await click('#timing-check');await wait("document.querySelector('#app').dataset.screen==='timing-health'");
 assert.equal(await ev("document.querySelector('#theme').disabled&&document.querySelector('#language').disabled"),true);
 await click('#timing-start');await wait('window.__aw.active===1',5000);await click('#timing-back');await wait("document.querySelector('#app').dataset.screen==='landing'");
 await wait('window.__aw.active===0',5000);assert.equal(await ev("document.querySelector('#theme').disabled||document.querySelector('#language').disabled"),false);
 await click('#timing-check');await wait("document.querySelector('#app').dataset.screen==='timing-health'");await click('#timing-back');await wait("document.querySelector('#app').dataset.screen==='landing'");
 await click('#simple');await wait("document.querySelector('#app').dataset.screen==='consent'");await click('#agree');await wait("document.querySelector('#app').dataset.screen==='tutorial'");assert.equal(await ev("!!document.querySelector('#practice')"),true);
 await click('.exit');await wait("document.querySelector('#app').dataset.screen==='exit'");await click('#confirm-exit');await wait("document.querySelector('#app').dataset.screen==='landing'");
 report.timingHealth={locked:true,cancelRelease:true,returnUnlock:true,cleanNextFlow:true};
 assert.deepEqual(issues,[]);
 await writeFile(join(OUT,'acceptance.json'),JSON.stringify({status:'PASS',version,protocolVersion:'0.7.3-preview.3',publicRun,timestamp:new Date().toISOString(),report,issues},null,2));
 console.log('PASS interaction acceptance: consent/settings/challenges/exit/selection/report/ideal/extra/timing',JSON.stringify(report));
}finally{socket?.close();chrome.kill('SIGTERM');await rm(profile,{recursive:true,force:true}).catch(()=>{});server?.close();}
