import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createServer} from '../src/server.mjs';

const output=resolve('test-results/v070-firefox');await mkdir(output,{recursive:true,mode:0o700});
const profile=await mkdtemp(join(tmpdir(),'cg-firefox-'));
await writeFile(join(profile,'user.js'),[
  ['datareporting.healthreport.uploadEnabled',false],['toolkit.telemetry.enabled',false],['datareporting.policy.dataSubmissionEnabled',false],['app.update.enabled',false],['network.proxy.type',1],['network.proxy.http','127.0.0.1'],['network.proxy.http_port',1],['network.proxy.ssl','127.0.0.1'],['network.proxy.ssl_port',1],['network.proxy.no_proxies_on','localhost,127.0.0.1']
].map(([key,value])=>`user_pref(${JSON.stringify(key)}, ${JSON.stringify(value)});`).join('\n'));
const server=createServer({inspector:true});await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const base=`http://127.0.0.1:${server.address().port}/`;
const launched=Date.now();const firefox=spawn('/usr/bin/firefox',['--headless','--no-remote','--profile',profile,'--remote-debugging-port','0','about:blank'],{stdio:['ignore','pipe','pipe']});
let socket;const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
  const endpoint=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Firefox BiDi startup timeout')),30000);const receive=bytes=>{const match=String(bytes).match(/WebDriver BiDi listening on (ws:\/\/[^\s]+)/);if(match){clearTimeout(timeout);resolve(match[1]);}};firefox.stderr.on('data',receive);firefox.stdout.on('data',receive);firefox.once('exit',code=>{clearTimeout(timeout);reject(Error(`Firefox exited ${code}`));});});
  socket=new WebSocket(endpoint+'/session');await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});let serial=0;const waiting=new Map(),network=[],issues=[];
  socket.onmessage=event=>{const message=JSON.parse(event.data);if(waiting.has(message.id)){waiting.get(message.id)(message);waiting.delete(message.id);}if(message.method==='network.beforeRequestSent')network.push({url:message.params.request.url,method:message.params.request.method});if(message.method==='log.entryAdded'&&message.params.type==='javascript'&&message.params.level==='error')issues.push(message.params.text);};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;const timeout=setTimeout(()=>{waiting.delete(id);reject(Error(method+' timeout'));},30000);waiting.set(id,message=>{clearTimeout(timeout);message.type==='error'?reject(Error(JSON.stringify(message))):resolve(message.result);});socket.send(JSON.stringify({id,method,params}));});
  const session=await command('session.new',{capabilities:{}});const tree=await command('browsingContext.getTree');const context=tree.contexts[0].context;
  await command('session.subscribe',{events:['network.beforeRequestSent','log.entryAdded'],contexts:[context]});
  const evaluate=async expression=>{const result=await command('script.evaluate',{expression,target:{context},awaitPromise:true});if(result.type==='exception')throw Error(JSON.stringify(result.exceptionDetails));return result.result.value;};
  const until=async expression=>{const deadline=Date.now()+40000;while(Date.now()<deadline){if(await evaluate(expression))return;await delay(60);}throw Error('Timed out: '+expression);};
  const screen=name=>until(`document.querySelector('#app')?.dataset.screen===${JSON.stringify(name)}`);
  const click=async selector=>assert(await evaluate(`(()=>{const node=document.querySelector(${JSON.stringify(selector)});if(!node||node.disabled)return false;node.click();return true;})()`),selector);
  const shot=async name=>{assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));const {data}=await command('browsingContext.captureScreenshot',{context});await writeFile(join(output,`${name}.png`),Buffer.from(data,'base64'),{mode:0o600});};
  const results=[];
  for(const [name,path] of [['legacy',''],['candidate','candidate/game/']]){
    await command('browsingContext.navigate',{context,url:base+path,wait:'complete'});await screen('landing');await evaluate(`window.activeWorkers=0;const Native=Worker;window.Worker=class extends Native{constructor(...args){super(...args);window.activeWorkers++}terminate(){if(!this.closed){this.closed=true;window.activeWorkers--}super.terminate()}};true`);await command('browsingContext.setViewport',{context,viewport:{width:390,height:844},devicePixelRatio:1});await shot(`${name}-home`);await click('#language');await click('#theme');await shot(`${name}-english-dark`);await click('#simple');await screen('consent');await click('#agree');await screen('tutorial');await click('#practice');await screen('stimulus');await shot(`${name}-animation`);await screen('answer');await click('#choice-B');assert(await evaluate("document.querySelector('#choice-B').disabled"));await click('#choice-C');await shot(`${name}-answer`);await click('#continue');await screen('intro');await click('#next-round');await screen('stimulus');await click('#exit');await screen('exit');await click('#confirm-exit');await screen('landing');await until('window.activeWorkers===0');results.push({name,practice:'PASS',ranking:'PASS',exit:'PASS',workers:0});
  }
  assert.equal(issues.length,0,JSON.stringify(issues));assert(network.every(item=>item.method==='GET'&&item.url.startsWith(base)),JSON.stringify(network.filter(item=>item.method!=='GET'||!item.url.startsWith(base))));await writeFile(join(output,'firefox.json'),JSON.stringify({browser:session.capabilities.browserVersion,elapsedMs:Date.now()-launched,results,network,issues},null,2),{mode:0o600});console.log('PASS Firefox legacy/candidate real practice, ranking, exit, screenshots and no uploads');await command('session.end');
}finally{socket?.close();firefox.kill();await new Promise(resolve=>{if(firefox.exitCode!==null||firefox.signalCode!==null)resolve();else firefox.once('exit',resolve);});await new Promise(resolve=>server.close(resolve));await rm(profile,{recursive:true,force:true});}
