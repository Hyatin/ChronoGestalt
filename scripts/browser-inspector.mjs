import {spawn} from 'node:child_process';
import {mkdtemp, rm, mkdir, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createServer} from '../src/server.mjs';

const candidate=process.argv.includes('--candidate');
const longRun=process.argv.includes('--long');
const secondSeed=process.argv.includes('--seed99');
const output=resolve(candidate?(longRun?'test-results/v070-long':secondSeed?'test-results/v070-inspector-seed99':'test-results/v070-inspector'):'test-results/v063-r0');await mkdir(output,{recursive:true,mode:0o700});
const publicPreview=process.argv.includes('--public');
const server=publicPreview?null:createServer({inspector:true});if(server)await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const base=publicPreview?'https://hyatin.com/chronogestalt/':`http://127.0.0.1:${server.address().port}/`;
const profile=await mkdtemp(join(tmpdir(),'cg-v062-'));
const chrome=spawn('/usr/lib/chromium/chromium',['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--disable-sync','--no-proxy-server','--remote-debugging-port=0','--window-size=1280,900',`--user-data-dir=${profile}`,base],{stdio:['ignore','ignore','pipe']});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let socket;const results=[];
try {
  const endpoint=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Chrome startup timeout')),20000);chrome.stderr.on('data',bytes=>{const match=String(bytes).match(/DevTools listening on (ws:\/\/[^\s]+)/);if(match){clearTimeout(timeout);resolve(match[1]);}});chrome.once('exit',code=>{clearTimeout(timeout);reject(Error(`Chrome exited ${code}`));});});
  const pages=await fetch(endpoint.replace('ws:','http:').split('/devtools')[0]+'/json/list').then(response=>response.json());
  socket=new WebSocket(pages.find(page=>page.type==='page'&&page.url.startsWith(base.slice(0,-1))).webSocketDebuggerUrl);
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
  await click('#simple');await click('#agree');await screen('tutorial');await click('#practice');await screen('stimulus');if(publicPreview){await screen('answer');await click('#choice-A');await click('#choice-C');await click('#continue');await screen('intro');await click('#next-round');await screen('stimulus');await screen('answer');await click('#indistinguishable');await click('#continue');await screen('intro');await shot('public-game');}await click('#exit');await screen('exit');await click('#confirm-exit');await screen('landing');
  if(publicPreview){assert.equal((await fetch(base+'inspector/')).status,404);assert.equal(issues.length,0);assert(network.every(item=>item.method==='GET'));console.log('PASS public game round; Inspector blocked');}else{
  await command('Page.navigate',{url:base+'inspector/'});await until("document.querySelectorAll('[data-question]').length===20");if(candidate){await evaluate("document.querySelector('#protocol').value='candidate';document.querySelector('#protocol').dispatchEvent(new Event('change'));window.cgRuns=[];document.addEventListener('cg:inspector-run',event=>window.cgRuns.push(event.detail));");if(secondSeed)await evaluate("document.querySelector('#seed').value='99';document.querySelector('#seed').dispatchEvent(new Event('change'));");}
  for(const index of longRun?[13,19,20,9]:Array.from({length:publicPreview?1:20},(_,i)=>i+1)){
    const id=`Q${String(index).padStart(2,'0')}`;await click(`[data-question="${id}"]`);if(longRun)await evaluate(`document.querySelector('#duration').value=${JSON.stringify(index===20?'120':index===9?'20':'')}`);await click('[data-play="parallel"]');await until("document.querySelector('#status').textContent.includes('Complete')",longRun?135000:20000);
    assert(await evaluate("document.querySelectorAll('#runs > article').length===3 && [...document.querySelectorAll('#runs > article pre')].every(node=>node.textContent.includes('State: completed') && node.textContent.includes('Progress: 100.00%'))"));console.log(id+' actual 3 conditions PASS');if(candidate){await writeFile(join(output,id+'.json'),JSON.stringify(await evaluate('window.cgRuns.splice(0)')),{mode:0o600});await shot(id);}
  }
  if(!publicPreview){await click('[data-question="Q04"]');await evaluate("document.querySelector('#duration').value='3'");await click('[data-play="sequence"]');await until("document.querySelector('#status').textContent.includes('Complete')",20000);assert(await evaluate("document.querySelectorAll('#runs > article').length===3"));
  await evaluate("document.querySelector('#protocol').value='legacy';document.querySelector('#duration').value='' ");await click('[data-play="A"]');await until("document.querySelector('#status').textContent.includes('Complete')",15000);assert(await evaluate("document.querySelectorAll('#runs > article').length===1 && document.querySelector('#status').textContent.includes('0.6.0-draft.1')"));
  }await shot(publicPreview?'public-inspector':'inspector');await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await fit();await shot(publicPreview?'public-inspector-mobile':'inspector-mobile');
  await evaluate("document.querySelector('#duration').value='120'");await click('[data-play="parallel"]');await until("document.querySelectorAll('#runs > article').length===3");await click('#stop');await until("document.querySelector('#status').textContent.includes('Interrupted')");
  assert.equal(issues.length,0,JSON.stringify(issues));assert(network.every(item=>item.method==='GET'&&(item.url.startsWith(base)||item.url===base.slice(0,-1)||item.url===base+'inspector'||item.url===new URL('/favicon.ico',base).href)),JSON.stringify(network.filter(item=>item.method!=='GET'||!(item.url.startsWith(base)||item.url===base.slice(0,-1)||item.url===base+'inspector'||item.url===new URL('/favicon.ico',base).href))));console.log(publicPreview?'PASS public HTTPS game round + inspector actual three conditions, stop':'PASS 20 independent questions, 60 actual conditions, sequential, original, sandbox, stop, private game and inspector');}
} finally {socket?.close();chrome.kill();await new Promise(resolve=>{if(chrome.exitCode!==null)resolve();else chrome.once('exit',resolve);});if(server)await new Promise(resolve=>server.close(resolve));await rm(profile,{recursive:true,force:true});}
