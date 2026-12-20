import {spawn} from 'node:child_process';
import {mkdtemp, rm, mkdir, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createServer} from '../src/server.mjs';

const rolesOnly=process.argv.includes('--roles');
const candidateRun=process.argv.includes('--candidate');
const publicRun=process.argv.includes('--public');
const smoke=process.argv.includes('--r1-smoke');
const output=resolve(smoke?'test-results/v063-r1':candidateRun?'test-results/v070-game':publicRun?'test-results/v063-r3':rolesOnly?'test-results/v063-roles':'test-results/v063-r2');await mkdir(output,{recursive:true});
const server=createServer({inspector:candidateRun});await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const local=`http://127.0.0.1:${server.address().port}/`;
const base=publicRun?'https://hyatin.com/chronogestalt/':candidateRun?local+'candidate/game/':local;
const allowed=publicRun?base.replace(/\/$/,''):local;
const profile=await mkdtemp(join(tmpdir(),'cg-v061-'));
const chrome=spawn('/usr/lib/chromium/chromium',['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--disable-sync','--no-proxy-server','--remote-debugging-port=0','--window-size=1280,900',`--user-data-dir=${profile}`,base],{stdio:['ignore','ignore','pipe']});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let socket;const results=[];
try {
  const endpoint=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Chrome startup timeout')),20000);chrome.stderr.on('data',bytes=>{const match=String(bytes).match(/DevTools listening on (ws:\/\/[^\s]+)/);if(match){clearTimeout(timeout);resolve(match[1]);}});chrome.once('exit',code=>{clearTimeout(timeout);reject(Error(`Chrome exited ${code}`));});});
  const pages=await fetch(endpoint.replace('ws:','http:').split('/devtools')[0]+'/json/list').then(response=>response.json());
  socket=new WebSocket(pages.find(page=>page.type==='page'&&page.url.startsWith(base.replace(/\/$/,''))).webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});let id=0;const waiting=new Map();const issues=[];const network=[];
  socket.onmessage=event=>{const response=JSON.parse(event.data);if(response.id&&waiting.has(response.id)){waiting.get(response.id)(response);waiting.delete(response.id);}if(response.method==='Runtime.exceptionThrown')issues.push(response.params.exceptionDetails.text);if(response.method==='Network.requestWillBeSent')network.push({url:response.params.request.url,method:response.params.request.method});};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;const timeout=setTimeout(()=>{waiting.delete(key);reject(Error('CDP timeout '+method));},20000);waiting.set(key,result=>{clearTimeout(timeout);result.error?reject(Error(JSON.stringify(result.error))):resolve(result);});socket.send(JSON.stringify({id:key,method,params}));});
  const evaluate=async expression=>{const {result}=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw Error(JSON.stringify(result.exceptionDetails));return result.result.value;};
  const until=async(expression,timeout=40000)=>{const end=Date.now()+timeout;while(Date.now()<end){if(await evaluate(expression))return;await delay(60);}throw Error('Timed out: '+expression);};
  const screen=name=>until(`document.querySelector('#app')?.dataset.screen===${JSON.stringify(name)}`);
  const click=async selector=>{assert(await evaluate(`(()=>{const node=document.querySelector(${JSON.stringify(selector)});if(!node||node.disabled)return false;node.click();return true;})()`),selector);};
  const fit=async()=>assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'), 'viewport overflow');
  const shot=async name=>{await fit();await delay(80);const {result}=await command('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(join(output,`${name}.png`),Buffer.from(result.data,'base64'));};
  await command('Runtime.enable');await command('Network.enable');await screen('landing');
  await command('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await evaluate("window.cgRecords=[];document.addEventListener('cg:trial-recorded',event=>window.cgRecords.push(event.detail));");
  await shot('desktop-home');await click('#theme');await shot('desktop-dark');await click('#theme');
  const choice=async(tie=false)=>{await screen('answer');assert(await evaluate("document.querySelectorAll('.answer-card').length===3 && !document.querySelector('select')"));if(tie){await click('#indistinguishable');}else{await click('#choice-A');assert(await evaluate("document.querySelector('#choice-A').disabled&&!document.querySelector('#choice-B').disabled"));await click('#choice-C');}await click('#continue');await screen('intro');};
  async function begin(mode,count,viewport){
    const started=Date.now();await evaluate('window.cgRecords=[]');await click(`#${mode}`);await screen('consent');await click('#agree');await screen('tutorial');await click('#practice');await choice(false);assert.equal(await evaluate('window.cgRecords.length'),0);
    for(let index=0;index<count;index++){
      await click('#next-round');await screen('stimulus');if(index===0){await shot(`${viewport}-animation`);}
      await until("['answer','interrupted'].includes(document.querySelector('#app')?.dataset.screen)");
      if(await evaluate("document.querySelector('#app').dataset.screen==='interrupted'")){console.log(`${mode} round ${index+1}: timing interruption, retry`);await click('#retry-round');await screen('answer');}
      if(index===0){await click('#choice-A');assert(await evaluate("document.querySelector('#choice-A').disabled"));await shot(`${viewport}-answer`);await click('#choice-C');await click('#change-choice');}
      await choice(index===1);assert.equal(await evaluate('window.cgRecords.length'),index+1);
      if(index===11&&count===20){assert(await evaluate("!!document.querySelector('#view-report')"));}
      if((index+1)%4===0)console.log(`${mode}: ${index+1}/${count} actual rounds`);
    }
    await click('#view-report');await screen('report');await shot(`${viewport}-report`);assert(await evaluate("!!document.querySelector('#replay-ideal')"));await click('#replay-ideal');await until("document.querySelector('.report-ideal .task-complete')!==null",15000);await shot(`${viewport}-ideal`);
    const records=await evaluate('window.cgRecords');const runs=records.flatMap(row=>row.runs);
    assert.equal(records.length,count);assert.equal(runs.length,count*3);assert(records.every(row=>row.status==='valid'&&row.protocol===(candidateRun?'0.7.0-candidate.1':'0.6.1-experience-draft.1')&&row.scene&&row.runs.every(run=>run.scene===row.scene)));
    assert(records.every((row,index)=>row.groups.length===(index===1?1:3)));assert(runs.every(run=>run.timingValid&&run.complete&&run.precomplete<1&&run.completionLatencyMs>=0));assert.equal(new Set(records.map(row=>row.questionId)).size,count);assert(records.slice(0,12).every(row=>Number(row.questionId.slice(1))<=12));assert(records.slice(12).every(row=>Number(row.questionId.slice(1))>12));
    const summary={mode,viewport,count,wallMs:Date.now()-started,plannedMs:runs.reduce((sum,run)=>sum+run.durationMs,0),visibleMs:runs.reduce((sum,run)=>sum+run.visibleElapsedMs,0),maxTimingErrorMs:Math.max(...runs.map(run=>Math.abs(run.visibleElapsedMs-run.durationMs))),maxCompletionLatencyMs:Math.max(...runs.map(run=>run.completionLatencyMs)),records};
    results.push(summary);await writeFile(join(output,'timings.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({...summary,records:undefined}));await click('#restart');await screen('landing');
  }
  if(rolesOnly){
    const {profile:profileFor,REPORT_PROTOCOL_HASH}=await import('../src/ui/game-model.mjs');const {allocate}=await import('../src/experiments/session.mjs');const {EXPERIENCE}=await import('../src/experiments/experience.mjs');const {random}=await import('../src/engine/random.mjs');const rng=random(20261220),trials=allocate(42,null,EXPERIENCE.questions),orders=['ABC','ACB','BAC','BCA','CAB','CBA'],fixtures={};
    for(let i=0;i<2000;i++){const responses=trials.map(trial=>({questionId:trial.questionId,orderIndex:trial.orderIndex,status:'valid',groups:[...orders[Math.floor(rng()*6)]].map(label=>[label])}));const stats=profileFor({trials,responses,configHash:REPORT_PROTOCOL_HASH});fixtures[stats.role]??=stats;}
    fixtures.INSUFFICIENT=profileFor({trials,responses:trials.map(trial=>({questionId:trial.questionId,orderIndex:trial.orderIndex,status:'valid',groups:[['A','B','C']]})),configHash:REPORT_PROTOCOL_HASH});assert.equal(Object.keys(fixtures).length,10);
    await evaluate(`window.activeWorkers=0;const Native=Worker;window.Worker=class extends Native{constructor(...args){super(...args);window.activeWorkers++}terminate(){if(!this.closed){this.closed=true;window.activeWorkers--}super.terminate()}};window.pngs=[];const originalBlob=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(callback,type){originalBlob.call(this,async blob=>{const image=await createImageBitmap(blob);window.pngs.push([blob.type,image.width,image.height,blob.size]);image.close();callback(blob)},type)};HTMLAnchorElement.prototype.click=function(){window.lastDownload=this.download};`);
    for(const lang of ['zh','en']){if(lang==='en')await click('#language');for(const [role,stats] of Object.entries(fixtures)){await command('Emulation.setDeviceMetricsOverride',{width:lang==='zh'?1280:390,height:900,deviceScaleFactor:1,mobile:lang==='en'});await evaluate(`import('/ui/app.mjs').then(m=>m.renderReport(${JSON.stringify(stats)}))`);await shot(`role-${lang}-${role}`);await click('#save-card');await click('#replay-ideal');await until('window.activeWorkers===2');await click('#replay-ideal');await until('window.activeWorkers===2');await click('#restart');await until('window.activeWorkers===0');}}
    await until('window.pngs.length===20');assert(await evaluate("window.pngs.every(p=>p[0]==='image/png'&&p[1]===1080&&p[2]===720&&p[3]>1000)"));assert.equal(issues.length,0);console.log('PASS 20 role renders and PNG exports, replay cancellation and worker cleanup');
  }else if(smoke){
    for(const [width,height] of [[320,740],[375,812],[390,844],[768,900],[1440,900]]){
      await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<768});await shot(`home-${width}`);
    }
    await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await click('#simple');await click('#agree');await screen('tutorial');await shot('tutorial');await click('#practice');await screen('stimulus');await shot('animation');await screen('answer');await shot('fastest');await click('#choice-A');await shot('slowest');assert(await evaluate("document.querySelector('#choice-A').disabled&&document.querySelector('#choice-A').getAttribute('aria-pressed')==='true'"));await click('#choice-C');await shot('confirmed');await click('#change-choice');await click('#indistinguishable');await shot('tie');await click('#continue');await screen('intro');await shot('intro');await click('#exit');await click('#confirm-exit');await screen('landing');assert.equal(issues.length,0);assert(network.every(item=>item.method==='GET'&&item.url.startsWith(allowed)));console.log('PASS R1 viewport and practice interaction smoke');
  }else{
  await begin('simple',12,'desktop');
  if(!publicRun){await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await command('Emulation.setTouchEmulationEnabled',{enabled:true});await click('#language');await shot('mobile-home');await begin('full',20,'mobile');}
  await click('#simple');await click('#agree');await screen('tutorial');await click('#practice');await screen('stimulus');await click('#exit');await screen('exit');await click('#confirm-exit');await screen('landing');
  assert.equal(issues.length,0,JSON.stringify(issues));assert(network.every(item=>item.method==='GET'&&item.url.startsWith(allowed)),JSON.stringify(network.filter(item=>item.method!=='GET'||!item.url.startsWith(allowed))));
  assert.equal((await fetch((publicRun?base:local)+'api/sessions',{method:'POST',body:'{}'})).status,403);
  console.log('PASS real-length 12 + 20 separate sessions, mobile/desktop, two-step ranking, tie, exit, scenes, no uploads');}
} finally {socket?.close();chrome.kill();await new Promise(resolve=>{if(chrome.exitCode!==null)resolve();else chrome.once('exit',resolve);});await new Promise(resolve=>server.close(resolve));await rm(profile,{recursive:true,force:true});}
