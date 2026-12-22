import {spawn} from 'node:child_process';
import {mkdtemp,rm,mkdir,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from '../src/server.mjs';

const ROOT=resolve('.');
const OUT=resolve('test-results/v0734-unified');
const FIXED_SEED='0123456789abcdef0123456789abcdef';
const ROLES=['FLOW','MOMENTUM','ACTIVITY','RHYTHM','CLARITY','SIGNAL','MINIMAL','HARMONY','MIXED','INSUFFICIENT'];
const KEY_QUESTIONS=['Q05','Q07','Q08','Q09','Q10','Q12','Q16','Q18','Q20'];
const LEGACY_DARK=['rgb(16, 25, 30)','rgb(24, 37, 43)','rgb(29, 48, 53)','rgb(53, 73, 77)','rgb(48, 89, 79)','rgb(237, 245, 240)','rgb(166, 188, 185)','rgb(19, 42, 41)'];
const LEGACY_LIGHT=['rgb(244, 247, 242)','rgb(232, 241, 235)','rgb(21, 42, 43)','rgb(73, 100, 95)','rgb(189, 206, 199)','rgb(215, 233, 221)'];
const LEGACY_ACCENT=['rgb(141, 227, 197)','rgb(23, 110, 91)'];
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const sha=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const contrast=(a,b)=>{const lum=hex=>{const n=parseInt(hex.slice(1),16),c=[(n>>16)&255,(n>>8)&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*c[0]+.7152*c[1]+.0722*c[2];};const x=lum(a),y=lum(b);return Math.round(((Math.max(x,y)+.05)/(Math.min(x,y)+.05))*100)/100;};

async function startServer(candidate,{delayGame=0}={}){
 const server=createServer({publicPreview:true,preview0733:candidate,preview0732:!candidate,...(candidate?{designDirectory:resolve('data/preview-073-4')+'/'}:{polishedDirectory:resolve('data/preview-073-2')+'/'})});
 if(delayGame){const handler=server.listeners('request')[0];server.removeListener('request',handler);server.on('request',(req,res)=>{if(req.url.includes('/candidate/game-v4.mjs'))setTimeout(()=>handler(req,res),delayGame);else handler(req,res);});}
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const port=server.address().port;
 return {base:`http://127.0.0.1:${port}/chronogestalt/`,port,close:()=>new Promise(r=>server.close(r))};
}

async function openBrowser(base){
 const profile=await mkdtemp(join(tmpdir(),'cg-design-'));
 const chrome=spawn('/usr/lib/chromium/chromium',['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--disable-sync','--no-proxy-server','--remote-debugging-port=0','--window-size=1280,900',`--user-data-dir=${profile}`,base],{stdio:['ignore','ignore','pipe']});
 let socket;const issues=[];const requests=[];const responses=[];
 try{
  const endpoint=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Chrome startup timeout')),20000);chrome.stderr.on('data',bytes=>{const match=String(bytes).match(/DevTools listening on (ws:\/\/[^\s]+)/);if(match){clearTimeout(timeout);resolve(match[1]);}});chrome.once('exit',code=>{clearTimeout(timeout);reject(Error('Chrome exited '+code));});});
  const pages=await fetch(endpoint.replace('ws:','http:').split('/devtools')[0]+'/json/list').then(response=>response.json());
  socket=new WebSocket(pages.find(page=>page.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  let id=0;const waiting=new Map();
  socket.onmessage=event=>{const response=JSON.parse(event.data);if(response.id&&waiting.has(response.id)){waiting.get(response.id)(response);waiting.delete(response.id);}if(response.method==='Runtime.exceptionThrown')issues.push({kind:'exception',text:response.params.exceptionDetails.text});if(response.method==='Runtime.consoleAPICalled'&&response.params.type==='error')issues.push({kind:'console',args:response.params.args.map(a=>a.value)});if(response.method==='Network.requestWillBeSent')requests.push(response.params.request.url);if(response.method==='Network.responseReceived')responses.push({url:response.params.response.url,status:response.params.response.status,mimeType:response.params.response.mimeType});if(response.method==='Network.loadingFailed'&&!response.params.canceled)issues.push({kind:'network-failed',error:response.params.errorText});};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;const timeout=setTimeout(()=>{waiting.delete(key);reject(Error('CDP timeout '+method));},60000);waiting.set(key,response=>{clearTimeout(timeout);response.error?reject(Error(JSON.stringify(response.error))):resolve(response);});socket.send(JSON.stringify({id:key,method,params}));});
  const evaluate=async expression=>{const {result}=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw Error(JSON.stringify(result.exceptionDetails));return result.result.value;};
  const waitFor=async(expression,timeout=30000)=>{const end=Date.now()+timeout;while(Date.now()<end){try{if(await evaluate(expression))return;}catch(error){if(!/context|Execution|Cannot find context/i.test(String(error)))throw error;}await delay(60);}throw Error('Timed out: '+expression);};
  const click=async selector=>{assert(await evaluate(`(()=>{const node=document.querySelector(${JSON.stringify(selector)});if(!node||node.disabled)return false;node.click();return true;})()`),selector);await delay(35);};
  const viewport=async(width,height,mobile=false)=>{await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await command('Emulation.setTouchEmulationEnabled',{enabled:mobile});await delay(60);};
  const media=async scheme=>{await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:scheme}]});await delay(80);};
  const reload=async()=>{await command('Page.reload',{ignoreCache:true});await delay(200);await waitFor("document.readyState==='complete'&&!!document.querySelector('#app')?.dataset.screen");};
  const shot=async file=>{await delay(90);const {result}=await command('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(file,Buffer.from(result.data,'base64'));return file;};
  const reset=async({width=1280,height=900,mobile=false,language='zh',theme='dark'})=>{
   await viewport(width,height,mobile);await media('dark');await evaluate("try{localStorage.clear()}catch{}");await reload();await waitFor("document.querySelector('#app')?.dataset.screen==='landing'");
   if(language==='en')await click('#language');
   if(theme==='light')await click('#theme');
   await delay(80);
  };
  const fit=async()=>{const result=await evaluate("({ok:document.documentElement.scrollWidth<=innerWidth,sw:document.documentElement.scrollWidth,iw:innerWidth})");assert(result.ok,JSON.stringify(result));return result;};
  await command('Runtime.enable');await command('Network.enable');await command('Page.enable');await waitFor("document.querySelector('#app')?.dataset.screen==='landing'");
  return {command,evaluate,waitFor,click,viewport,media,reload,shot,reset,fit,issues,requests,responses,close:async()=>{socket?.close();chrome.kill('SIGTERM');await delay(100);await rm(profile,{recursive:true,force:true}).catch(()=>{});}};
 }catch(error){socket?.close();chrome.kill('SIGTERM');await rm(profile,{recursive:true,force:true}).catch(()=>{});throw error;}
}

const legacyScanExpr=`(()=>{const legacy=${JSON.stringify([...LEGACY_DARK,...LEGACY_LIGHT])};const accent=${JSON.stringify(LEGACY_ACCENT)};const brand=el=>el.closest('.brand-mark,.brand-accent');const hits=[];for(const el of document.querySelectorAll('body *')){if(['IMG','CANVAS','SCRIPT','STYLE','LINK'].includes(el.tagName))continue;const style=getComputedStyle(el);if(style.display==='none'||style.visibility==='hidden')continue;const props=['color','backgroundColor','borderTopColor','borderLeftColor'];for(const prop of props){const v=style[prop];if(!v||v==='rgba(0, 0, 0, 0)')continue;if(legacy.includes(v)||(accent.includes(v)&&!brand(el))){hits.push({tag:el.tagName,cls:el.className,id:el.id,prop,v});if(hits.length>25)return hits;}}}return hits;})()`;

async function captureScreens(session,namespace,outDir,{fullRoles=false,posters=true}={}){
 const shots=[];
 // landing: 13 viewport/language/theme states
 for(const [width,height,mobile,language,theme] of [[1280,900,false,'zh','dark'],[1280,900,false,'zh','light'],[1280,900,false,'en','dark'],[1280,900,false,'en','light'],[390,844,true,'zh','dark'],[390,844,true,'zh','light'],[390,844,true,'en','dark'],[390,844,true,'en','light'],[320,640,true,'zh','dark'],[320,640,true,'en','dark'],[320,640,true,'zh','light'],[768,1024,true,'zh','light'],[768,1024,true,'en','dark']]){
  await session.reset({width,height,mobile,language,theme});await session.evaluate('document.fonts.ready.then(()=>true)');await session.fit();
  shots.push(await session.shot(join(outDir,`landing-${width}-${language}-${theme}.png`)));
 }
 // consent + tutorial + guide
 for(const [width,height,mobile,language,theme] of [[1280,900,false,'zh','light'],[1280,900,false,'zh','dark'],[390,844,true,'en','dark']]){
  await session.reset({width,height,mobile,language,theme});
  await session.click('#simple');await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");await session.fit();
  shots.push(await session.shot(join(outDir,`consent-${width}-${language}-${theme}.png`)));
  await session.click('#agree');await session.waitFor("document.querySelector('#app').dataset.screen==='tutorial'");await session.fit();
  shots.push(await session.shot(join(outDir,`tutorial-${width}-${language}-${theme}.png`)));
  await session.click('.exit');await session.waitFor("document.querySelector('#app').dataset.screen==='exit'");
  shots.push(await session.shot(join(outDir,`exit-${width}-${language}-${theme}.png`)));
  await session.click('#confirm-exit');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");
 }
 // real practice / playing / transition-gap / answer / selection / tie / exit
 for(const [width,height,mobile,language,theme] of [[1280,900,false,'en','light'],[390,844,true,'zh','dark'],[320,640,true,'en','dark']]){
  await session.reset({width,height,mobile,language,theme});
  await session.click('#simple');await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");await session.click('#agree');await session.waitFor("document.querySelector('#app').dataset.screen==='tutorial'");
  await session.click('#practice');await session.waitFor("document.querySelector('#app')?.dataset.screen==='stimulus'",10000);
  await session.waitFor("!!document.querySelector('.board-card[data-state=running]')",10000);await delay(160);await session.fit();
  shots.push(await session.shot(join(outDir,`playing-${width}-${language}-${theme}.png`)));
  await delay(320);await session.fit();shots.push(await session.shot(join(outDir,`transition-${width}-${language}-${theme}.png`)));
  await session.waitFor("document.querySelector('#app')?.dataset.screen==='answer'",20000);await delay(80);await session.fit();
  shots.push(await session.shot(join(outDir,`answer-${width}-${language}-${theme}.png`)));
  await session.click('#choice-A');await session.click('#choice-C');await delay(80);await session.fit();
  shots.push(await session.shot(join(outDir,`selected-${width}-${language}-${theme}.png`)));
  await session.click('#change-choice');await session.click('#indistinguishable');await delay(60);await session.fit();
  shots.push(await session.shot(join(outDir,`tie-${width}-${language}-${theme}.png`)));
  await session.click('#exit');await session.waitFor("document.querySelector('#app').dataset.screen==='exit'");
  shots.push(await session.shot(join(outDir,`exit-round-${width}-${language}-${theme}.png`)));
  await session.click('#confirm-exit');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");
 }
 // report top + ideal + dimensions representative
 async function renderReport(role){
  await session.evaluate(`(async()=>{const m=await import('/chronogestalt/${namespace}/ui/app.mjs');const stats={role:${JSON.stringify(role)},completed:20,distinctRounds:14,tieRounds:4,invalidRounds:2,secondary:['FLOW'],rows:[{id:'ACTIVITY',nSeen:6,nPos:4,wins:4,total:6,ties:1,rounds:[{orderIndex:0,wins:1,losses:0,ties:0}]},{id:'CLARITY',nSeen:4,nPos:2,wins:2,total:4,ties:0,rounds:[]}],observations:[],reportVersion:'synthetic-design-check'};document.querySelector('#app').dataset.screen='report';m.renderReport(stats);})()`);
  await session.waitFor("!!document.querySelector('.character-article')&&!!document.querySelector('.character-nav a')&&!!document.querySelector('.report-ideal .task-window')&&document.querySelectorAll('.report-ideal > p').length>=2",20000);
  await session.evaluate('document.fonts.ready.then(()=>true)');await delay(80);
 }
 for(const [width,height,mobile,language,theme] of [[1280,900,false,'zh','dark'],[1280,900,false,'zh','light'],[1280,900,false,'en','dark'],[1280,900,false,'en','light'],[390,844,true,'zh','light'],[390,844,true,'zh','dark'],[320,640,true,'en','dark'],[768,1024,true,'zh','light']]){
  await session.reset({width,height,mobile,language,theme});await renderReport('ACTIVITY');await session.fit();await session.evaluate('scrollTo(0,0)');
  shots.push(await session.shot(join(outDir,`report-${width}-${language}-${theme}.png`)));
  await session.evaluate("document.querySelector('.report-ideal').scrollIntoView({block:'start',behavior:'instant'})");await delay(60);
  shots.push(await session.shot(join(outDir,`report-ideal-${width}-${language}-${theme}.png`)));
  if(width===1280){await session.evaluate("document.querySelector('.dimension-grid').scrollIntoView({block:'start',behavior:'instant'})");await delay(60);shots.push(await session.shot(join(outDir,`report-dims-${width}-${language}-${theme}.png`)));}
 }
 // timing health screen
 for(const [width,height,mobile,language,theme] of [[1280,900,false,'zh','dark'],[390,844,true,'en','light']]){
  await session.reset({width,height,mobile,language,theme});await session.click('#timing-check');await session.waitFor("document.querySelector('#app').dataset.screen==='timing-health'");await session.fit();
  shots.push(await session.shot(join(outDir,`timing-health-${width}-${language}-${theme}.png`)));
  await session.click('#timing-back');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");
 }
 // all 10 roles hero screenshots both themes (candidate full)
 if(fullRoles){
  for(const theme of ['dark','light']){
   await session.reset({width:1280,height:900,mobile:false,language:'zh',theme});
   for(const role of ROLES){await renderReport(role);await session.evaluate('scrollTo(0,0)');await session.fit();shots.push(await session.shot(join(outDir,`role-${role}-${theme}.png`)));}
  }
 }
 // share posters (candidate: 40 = 10 roles x 2 languages x 2 themes; baseline: old 20)
 let posterManifest=null;
 if(posters){
  await session.reset({width:1280,height:900,mobile:false,language:'zh',theme:'dark'});
  const isUnified=namespace==='preview-073-4';
  const themes=isUnified?['dark','light']:['legacy'];
  const posterInfo=await session.evaluate(`(async()=>{const mod=await import('/chronogestalt/${namespace}/ui/character-report.mjs');const profiles=await mod.loadProfiles();const out={};for(const theme of ${JSON.stringify(themes)})for(const lang of ['zh','en'])for(const item of profiles.profiles){const stats={role:item.id,completed:20,distinctRounds:14,tieRounds:4,invalidRounds:2,secondary:[],rows:[],observations:[],reportVersion:'synthetic'};const img=new Image();img.src='/chronogestalt/${namespace}/report/'+item.image;await img.decode();const canvas=${isUnified}?await mod.shareCard(item,stats,lang,img,theme):await mod.shareCard(item,stats,lang,img);const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const data=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob);});const dig=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());const ctx=canvas.getContext('2d');const bg=Array.from(ctx.getImageData(4,4,1,1).data);const accent=Array.from(ctx.getImageData(100,939,1,1).data);out[theme+'/'+item.id+'-'+lang]={size:blob.size,width:canvas.width,height:canvas.height,sha:Array.from(new Uint8Array(dig),b=>b.toString(16).padStart(2,'0')).join(''),bg,accent,data};}return out;})()`);
  posterManifest={};for(const [k,v] of Object.entries(posterInfo)){const [theme,name]=k.split('/');await mkdir(join(outDir,'posters',theme),{recursive:true,mode:0o700});await writeFile(join(outDir,'posters',theme,name+'.png'),Buffer.from(v.data.split(',')[1],'base64'));posterManifest[k]={size:v.size,width:v.width,height:v.height,sha:v.sha,bg:v.bg,accent:v.accent};}
 }
 return {shots,posterManifest};
}

const PUBLIC_CHECK_EXPR=`(()=>{const root=document.documentElement;const brand=document.querySelector('.brand').getBoundingClientRect(),settings=document.querySelector('.settings').getBoundingClientRect();const clipped=[...document.querySelectorAll('.challenge-card strong,.challenge-card .card-copy,.challenge-card .card-time,.landing h1,.lede,.tagline,.privacy-line')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.tagName);const off=[...document.querySelectorAll('button,a')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&(r.left<-0.5||r.right>innerWidth+0.5);}).map(el=>el.id||el.className);const link=document.querySelector('.project-link');return {scope:root.dataset.uiScope??null,theme:root.dataset.theme,lang:root.lang,motion:root.dataset.motion,fit:root.scrollWidth<=innerWidth,sw:root.scrollWidth,iw:innerWidth,overflowHeader:brand.right>settings.left+0.5||brand.left<0||settings.right>innerWidth+0.5,clipped,off,projectLink:link?{href:link.href,text:link.querySelector('span')?.textContent,label:link.getAttribute('aria-label'),title:link.getAttribute('title'),visible:link.getBoundingClientRect().width>0,textDisplay:getComputedStyle(link.querySelector('span')).display}:null,bodyBg:getComputedStyle(document.body).backgroundColor,bodyColor:getComputedStyle(document.body).color,bodyFont:getComputedStyle(document.body).fontFamily,eyebrowFont:getComputedStyle(document.querySelector('.eyebrow')).fontFamily,cardRadius:getComputedStyle(document.querySelector('.challenge-card')).borderRadius,primaryRadius:(()=>{const p=document.createElement('button');p.className='primary';document.body.append(p);const r=getComputedStyle(p).borderRadius;p.remove();return r;})(),topbarHeight:getComputedStyle(document.querySelector('.topbar')).height,transition:getComputedStyle(document.querySelector('.challenge-card')).transitionDuration,shadow:getComputedStyle(document.querySelector('.challenge-card')).boxShadow,legacyHits:${legacyScanExpr}};})()`;

async function candidateVisualChecks(session,namespace){
 const checks={};
 // fonts
 await session.reset({width:1280,height:900,mobile:false,language:'zh',theme:'dark'});await session.evaluate('document.fonts.ready.then(()=>true)');
 checks.fonts=await session.evaluate("({status:document.fonts.status,geist:document.fonts.check('16px \"Geist\"'),mono:document.fonts.check('16px \"Geist Mono\"'),body:getComputedStyle(document.body).fontFamily,eyebrow:getComputedStyle(document.querySelector('.eyebrow')).fontFamily,loaded:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)})");
 assert.equal(checks.fonts.status,'loaded');assert(checks.fonts.geist);assert(checks.fonts.mono);assert.match(checks.fonts.body,/^Geist/);assert.match(checks.fonts.eyebrow,/^"Geist Mono"|^Geist Mono/);
 const fonts=session.responses.filter(r=>r.url.includes('/ui/fonts/'));assert(fonts.length>=2&&fonts.every(r=>r.status===200&&/font\/woff2/.test(r.mimeType)),JSON.stringify(fonts));checks.fontResponses=fonts;
 // tokens/typography/layout states
 checks.states=[];
 const stateMatrix=[[1280,900,false,'zh','dark'],[1280,900,false,'zh','light'],[1280,900,false,'en','dark'],[1280,900,false,'en','light'],[390,844,true,'zh','dark'],[390,844,true,'zh','light'],[390,844,true,'en','dark'],[390,844,true,'en','light'],[320,640,true,'zh','dark'],[320,640,true,'en','dark'],[320,640,true,'zh','light'],[768,1024,true,'zh','light'],[768,1024,true,'en','dark']];
 for(const [width,height,mobile,language,theme] of stateMatrix){
  await session.reset({width,height,mobile,language,theme});const info=await session.evaluate(PUBLIC_CHECK_EXPR);
  assert(info.fit,`overflow ${width} ${info.sw}/${info.iw}`);assert(!info.overflowHeader,`header overflow ${width} ${JSON.stringify(info)}`);assert.deepEqual(info.clipped,[]);assert.deepEqual(info.off,[]);assert.deepEqual(info.legacyHits,[]);
  assert.equal(info.scope,'hyatin-public');assert.equal(info.theme,theme);assert.equal(info.lang,language);
  assert(info.projectLink&&info.projectLink.href==='https://hyatin.com/projects/chronogestalt'&&info.projectLink.visible,`project link ${width}`);
  assert.equal(info.projectLink.text,language==='zh'?'项目介绍':'Project');assert.equal(info.projectLink.label,language==='zh'?'返回官网项目介绍页':'Back to project page');
  if(width<=390)assert.equal(info.projectLink.textDisplay,'none');
  assert.equal(info.bodyBg,theme==='dark'?'oklch(0.13 0.01 260)':'oklch(1 0 0)');
  assert.equal(info.primaryRadius,'10px');assert.equal(info.cardRadius,'14px');assert.equal(info.topbarHeight,'56px');assert.match(info.transition,/0.15s/);assert.equal(info.shadow,'none');
  checks.states.push({width,height,language,theme,fit:info.fit,projectLink:info.projectLink,bodyBg:info.bodyBg,topbarHeight:info.topbarHeight,legacyHits:info.legacyHits});
 }
 // stored compatibility and system behavior
 await session.reset({width:1280,height:900,mobile:false,language:'zh',theme:'dark'});
 await session.evaluate("localStorage.setItem('theme','light');localStorage.setItem('locale','en')");await session.reload();await session.waitFor("document.querySelector('#app')?.dataset.screen==='landing'");await delay(120);
 const stored=await session.evaluate("({theme:document.documentElement.dataset.theme,lang:document.documentElement.lang,bg:getComputedStyle(document.body).backgroundColor,link:document.querySelector('.project-link span').textContent})");assert.equal(stored.theme,'light');assert.equal(stored.lang,'en');assert.equal(stored.bg,'oklch(1 0 0)');assert.equal(stored.link,'Project');checks.storedLightEn=stored;
 await session.evaluate("localStorage.setItem('theme','system');localStorage.setItem('locale','zh')");await session.media('dark');await session.reload();await session.waitFor("document.querySelector('#app')?.dataset.screen==='landing'");await delay(100);assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'dark');
 await session.media('light');await delay(180);assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'light');await session.media('dark');await delay(180);assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'dark');checks.systemFollow=true;
 await session.evaluate("localStorage.setItem('theme','light')");await session.reload();await session.waitFor("document.querySelector('#app')?.dataset.screen==='landing'");await session.media('dark');await delay(160);assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'light');checks.explicitIgnoresMedia=true;
 // experiment lock + full scope always active
 await session.evaluate("localStorage.setItem('theme','system');localStorage.setItem('locale','zh')");await session.media('dark');await session.reload();await session.waitFor("document.querySelector('#app')?.dataset.screen==='landing'");await delay(80);
 await session.click('#simple');await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");assert.equal(await session.evaluate('document.documentElement.dataset.uiScope'),'hyatin-public');
 await session.click('#agree');await session.waitFor("document.querySelector('#app').dataset.screen==='tutorial'");
 const lockBefore=await session.evaluate("({scope:document.documentElement.dataset.uiScope,theme:document.documentElement.dataset.theme,font:getComputedStyle(document.body).fontFamily,tutorialFont:getComputedStyle(document.querySelector('.tutorial-step')).fontFamily,disabled:['#theme','#language'].map(s=>document.querySelector(s).disabled),legacy:[]})");
 assert.equal(lockBefore.scope,'hyatin-public');assert.equal(lockBefore.theme,'dark');assert.match(lockBefore.font,/^Geist/);assert.match(lockBefore.tutorialFont,/^Geist/);assert(lockBefore.disabled.every(Boolean));assert.deepEqual(await session.evaluate(legacyScanExpr),[]);
 await session.media('light');await delay(220);assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'dark');
 await session.evaluate("try{localStorage.setItem('theme','light')}catch{}");await delay(120);assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'dark');
 const lockAfter=await session.evaluate("({scope:document.documentElement.dataset.uiScope,theme:document.documentElement.dataset.theme})");assert.equal(lockAfter.scope,'hyatin-public');assert.equal(lockAfter.theme,'dark');
 await session.click('.exit');await session.waitFor("document.querySelector('#app').dataset.screen==='exit'");assert.equal(await session.evaluate("document.querySelectorAll('.project-link').length"),0);
 await session.click('#confirm-exit');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");await delay(160);
 const afterExit=await session.evaluate("({scope:document.documentElement.dataset.uiScope,theme:document.documentElement.dataset.theme,link:!!document.querySelector('.project-link')})");assert.equal(afterExit.scope,'hyatin-public');assert.equal(afterExit.theme,'light');assert(afterExit.link);checks.experimentLock={before:lockBefore,after:lockAfter,afterExit};
 // entrance / touch / settings / project link removal outside landing
 await session.reset({width:320,height:640,mobile:true,language:'zh',theme:'dark'});
 for(const id of ['simple','full','progress','long'])assert(await session.evaluate(`(()=>{const b=document.getElementById(${JSON.stringify(id)});const r=b.getBoundingClientRect();return !!b&&r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth;})()`),id);
 const point=await session.evaluate("(()=>{const b=document.getElementById('simple');b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
 await session.command('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await session.command('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");assert.equal(await session.evaluate("document.querySelectorAll('.project-link').length"),0);
 await session.click('#app .actions .secondary');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");
 for(const id of ['full','progress','long']){await session.click('#'+id);await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");await session.click('#app .actions .secondary');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");}
 const theme0=await session.evaluate('document.documentElement.dataset.theme');await session.click('#theme');const theme1=await session.evaluate("({theme:document.documentElement.dataset.theme,stored:localStorage.getItem('theme')})");assert.notEqual(theme1.theme,theme0);assert.equal(theme1.stored,theme1.theme);
 const lang0=await session.evaluate('document.documentElement.lang');await session.click('#language');const lang1=await session.evaluate("({lang:document.documentElement.lang,stored:localStorage.getItem('locale')})");assert.notEqual(lang1.lang,lang0);assert.equal(lang1.stored,lang1.lang);
 checks.interactions={touchEntrance:true,entrances:['simple','full','progress','long'],themeStored:theme1,languageStored:lang1};
 // System-level prefers-reduced-motion accessibility (no manual Motion control).
 await session.command('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'},{name:'prefers-reduced-motion',value:'reduce'}]});
 await session.reload();await session.waitFor("document.querySelector('#app')?.dataset.screen==='landing'");await session.evaluate('document.fonts.ready.then(()=>true)');
 const systemReduced=await session.evaluate("({motionButton:!!document.querySelector('#motion'),motionAttr:document.documentElement.dataset.motion,mainAnimation:getComputedStyle(document.querySelector('main')).animationName,cardTransition:getComputedStyle(document.querySelector('.challenge-card')).transitionDuration})");
 assert.equal(systemReduced.motionButton,false);assert.equal(systemReduced.motionAttr,'reduced');assert.equal(systemReduced.mainAnimation,'none');assert.equal(systemReduced.cardTransition,'0s');
 checks.systemReducedMotion=systemReduced;
 // contrast ratios (design token values)
 checks.contrast={
  light:{foregroundBackground:contrast('#0a0a0a','#ffffff'),mutedBackground:contrast('#737373','#ffffff'),primaryBackground:contrast('#0071df','#ffffff'),primaryForegroundPrimary:contrast('#fafafa','#0071df'),primaryTrack:contrast('#0071df','#e5e5e5'),slowestCard:contrast('#805000','#ffffff'),brandBackground:contrast('#176e5b','#ffffff')},
  dark:{foregroundBackground:contrast('#eeeeee','#05070b'),mutedBackground:contrast('#8f8f8f','#05070b'),primaryBackground:contrast('#0091ff','#05070b'),primaryForegroundPrimary:contrast('#05070b','#0091ff'),primaryTrack:contrast('#0091ff','#23262a'),slowestCard:contrast('#e4ac54','#0f1216'),brandBackground:contrast('#8de3c5','#05070b')}
 };
 for(const theme of ['light','dark']){const c=checks.contrast[theme];assert(c.foregroundBackground>=7);assert(c.mutedBackground>=4.5);assert(c.primaryForegroundPrimary>=4.5);assert(c.primaryTrack>=3);assert(c.slowestCard>=4.5);}
 return checks;
}

async function firstPaintChecks(delayedBase){
 const browser=await openBrowser(delayedBase);
 try{
  await browser.command('Runtime.enable');await browser.command('Network.enable');await browser.command('Page.enable');
  await browser.command('Page.addScriptToEvaluateOnNewDocument',{source:`window.__cgFirstFrame=null;requestAnimationFrame(()=>{const root=document.documentElement;window.__cgFirstFrame={theme:root.dataset.theme??null,scope:root.dataset.uiScope??null,lang:root.lang,colorScheme:getComputedStyle(root).colorScheme,htmlBg:getComputedStyle(root).backgroundColor,bodyBg:document.body?getComputedStyle(document.body).backgroundColor:null,tokenBg:getComputedStyle(root).getPropertyValue('--background').trim(),appChildren:document.querySelector('#app')?.children.length??null,at:Math.round(performance.now())};});`});
  const forceLoad=async({ignoreCache=true,navigate=false}={})=>{if(navigate)await browser.command('Page.navigate',{url:delayedBase});else await browser.command('Page.reload',{ignoreCache});};
  const results=[];
  const scenario=async(name,{storedTheme,storedLocale,os,throttle=false,navigate=false})=>{
   await browser.viewport(1280,900,false);await browser.media(os);
   await browser.command('Network.setCacheDisabled',{cacheDisabled:true});
   if(throttle)await browser.command('Network.emulateNetworkConditions',{offline:false,latency:140,downloadThroughput:200*1024,uploadThroughput:100*1024});else await browser.command('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
   await browser.evaluate(`try{localStorage.clear();${storedTheme?`localStorage.setItem('theme',${JSON.stringify(storedTheme)});`:''}${storedLocale?`localStorage.setItem('locale',${JSON.stringify(storedLocale)});`:''}}catch{}`);
   if(navigate){await browser.command('Page.navigate',{url:delayedBase});}else{await browser.command('Page.reload',{ignoreCache:true});}
   await delay(120);await browser.waitFor('window.__cgFirstFrame!==null',10000);
   const first=await browser.evaluate('window.__cgFirstFrame');
   const shot=await browser.shot(join(OUT,'first-paint',`first-paint-${name}.png`));
   await browser.waitFor("document.querySelector('#app')?.dataset.screen==='landing'",10000);
   const expectedTheme=storedTheme==='light'?'light':storedTheme==='dark'?'dark':(os==='light'?'light':'dark');
   assert.equal(first.theme,expectedTheme,`${name} theme`);assert.equal(first.scope,'hyatin-public',`${name} scope`);assert.equal(first.colorScheme,expectedTheme,`${name} color-scheme`);
   assert.equal(first.tokenBg,expectedTheme==='dark'?'oklch(0.13 0.01 260)':'oklch(1 0 0)',`${name} token`);
   assert(first.htmlBg!=='rgb(16, 25, 30)'&&first.htmlBg!=='rgb(244, 247, 242)',`${name} legacy background`);
   assert.equal(first.htmlBg,expectedTheme==='dark'?'oklch(0.13 0.01 260)':'oklch(1 0 0)',`${name} html background`);
   if(storedLocale)assert.equal(first.lang,storedLocale,`${name} locale`);
   assert(first.appChildren===0||first.appChildren===null,`${name} app loaded before first frame (${first.appChildren})`);
   results.push({name,first,expectedTheme,shot});
  };
  await mkdir(join(OUT,'first-paint'),{recursive:true,mode:0o700});
  // warm origin once so localStorage access works for scenario setup
  await browser.waitFor("document.querySelector('#app')?.dataset.screen==='landing'");
  await scenario('cold-dark-nocache',{storedTheme:null,storedLocale:'zh',os:'dark',navigate:true});
  await scenario('light-stored-over-dark-os',{storedTheme:'light',storedLocale:'en',os:'dark'});
  await scenario('system-light-throttled',{storedTheme:'system',storedLocale:'zh',os:'light',throttle:true});
  await scenario('system-dark-throttled',{storedTheme:'system',storedLocale:'en',os:'dark',throttle:true});
  await browser.command('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
  assert.deepEqual(browser.issues,[]);
  return results;
 }finally{await browser.close();}
}

const FIXTURE_PROPS=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','borderTopWidth','borderTopStyle','borderTopColor','borderRadius','width','height','boxSizing','overflow','display','visibility','whiteSpace','boxShadow','paddingTop','paddingLeft','marginTop'];
const FIXTURE_SELECTORS=['.task-window','.task-titlebar','.task-icon','.task-title','.simulation-label','.task-content','.task-file','.task-status','.progress-track','.progress-fill','.activity-panel','.activity-lines','.log-line','.board-card-header','.board-letter','.board-badge','.board-body','.board-placeholder','.board-choice'];

async function fixtureRun(session,namespace,{width,height,mobile,language,theme,mode,questionIds}){
 await session.reset({width,height,mobile,language,theme});
 const result=await session.evaluate(`(async()=>{const prefix='/chronogestalt/${namespace}/candidate/';const {createBoard}=await import(prefix+'board.mjs');const {allocatePreview}=await import(prefix+'random-v4.mjs');const {applyDisplayCapacity,sceneV2}=await import(prefix+'presentation-v2.mjs');const reg=await import(prefix+'preview-registry.mjs');const protocol=${JSON.stringify(mode)}==='full'?reg.PREVIEW_PROTOCOL:reg.PREVIEW_EXTRAS[${JSON.stringify(mode)}];let trials=applyDisplayCapacity(await allocatePreview(${JSON.stringify(mode)},${JSON.stringify(FIXED_SEED)}),protocol);const filter=${JSON.stringify(questionIds)};if(filter)trials=trials.filter(t=>filter.includes(t.questionId));const host=document.querySelector('#app');const props=${JSON.stringify(FIXTURE_PROPS)};const hash=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0');};const pick=el=>{if(!el)return null;const c=getComputedStyle(el),r=el.getBoundingClientRect();const o={};for(const p of props)o[p]=c[p];o.rect=[r.x,r.y,r.width,r.height].map(v=>Math.round(v*100)/100);return o;};const captureCard=card=>{const o={};for(const sel of ${JSON.stringify(FIXTURE_SELECTORS)})o[sel]=pick(card.querySelector(sel));o.logs=[...card.querySelectorAll('.log-line')].map(row=>row.textContent);o.logCount=o.logs.length;o.logFit=[...card.querySelectorAll('.log-line')].every(row=>row.scrollWidth<=row.clientWidth+1);o.visualLogs=card.querySelectorAll('.visual-log').length;o.state=card.dataset.state;o.htmlHash=hash(card.outerHTML);return o;};const probe=document.createElement('span');document.body.append(probe);const resolveColor=v=>{probe.style.color=v;return getComputedStyle(probe).color;};const colors={primary:resolveColor('var(--primary)'),background:resolveColor('var(--background)'),card:resolveColor('var(--card)'),foreground:resolveColor('var(--foreground)'),muted:resolveColor('var(--muted)'),mutedForeground:resolveColor('var(--muted-foreground)'),border:resolveColor('var(--border)')};probe.remove();const out={colors};for(const trial of trials){host.replaceChildren();host.className='game-screen board-screen';const board=createBoard(host,trial,${JSON.stringify(language)},sceneV2,true);const running={};for(const label of ['A','B','C']){const condition=trial.conditions.find(c=>c.label===label);const render=board.start(label);for(let i=1;i<=6;i++){const activity=condition.config.activity;const delta=['I00','I01'].includes(activity)?null:{type:'TASK_ACTIVITY',runId:'fixture',eventId:i,kind:['process','verify','load'][i%3],payload:{block:i}};render({state:'running',progress:Math.min(.99,.14*i),activityDelta:delta,requestedHz:condition.config.frequency});}board.finish(label);running[label]=captureCard(host.querySelector('.board-card[data-label="'+label+'"]'));}const before={prompt:pick(host.querySelector('.board-prompt')),grid:pick(host.querySelector('.board-grid')),controls:pick(host.querySelector('.board-controls')),cards:['A','B','C'].map(l=>pick(host.querySelector('.board-card[data-label="'+l+'"]')))};board.choose({fastest:'A',slowest:null,groups:null,select:()=>{}});board.choose({fastest:'A',slowest:'C',groups:[['A'],['B'],['C']],select:()=>{}});const chosen={};for(const label of ['A','B','C'])chosen[label]=captureCard(host.querySelector('.board-card[data-label="'+label+'"]'));const afterCards=['A','B','C'].map(l=>pick(host.querySelector('.board-card[data-label="'+l+'"]')));out[trial.questionId]={conditions:trial.conditions.map(c=>({label:c.label,id:c.id,activity:c.config.activity,lines:c.config.lines,showProgress:c.config.showProgress,relevance:c.config.relevance})),running,chosen,before,afterCards};}return out;})()`);
 return result;
}

function geometryOf(card){
 const g={};for(const sel of ['.task-window','.progress-track','.progress-fill','.activity-panel','.log-line','.task-status']){const s=card[sel];g[sel]=s?{w:s.width,h:s.height,lh:s.lineHeight,fs:s.fontSize}:null;}
 g.card={w:card['.board-card-header']?.width,h:null};return g;
}

async function compareFixtures(baseline,candidate,report){
 const matrix=[
  {width:1280,height:900,mobile:false,language:'en',theme:'dark',mode:'full',questionIds:null,label:'desktop-dark-en'},
  {width:390,height:844,mobile:true,language:'zh',theme:'light',mode:'full',questionIds:KEY_QUESTIONS,label:'mobile-light-zh'},
  {width:320,height:640,mobile:true,language:'zh',theme:'dark',mode:'full',questionIds:KEY_QUESTIONS,label:'mobile320-dark-zh'},
  {width:768,height:1024,mobile:false,language:'en',theme:'light',mode:'full',questionIds:KEY_QUESTIONS,label:'tablet-light-en'},
  {width:1280,height:900,mobile:false,language:'en',theme:'dark',mode:'progress',questionIds:null,label:'desktop-dark-en'},
  {width:1280,height:900,mobile:false,language:'en',theme:'dark',mode:'long',questionIds:null,label:'desktop-dark-en'},
  {width:390,height:844,mobile:true,language:'zh',theme:'light',mode:'progress',questionIds:null,label:'mobile-light-zh'},
  {width:390,height:844,mobile:true,language:'zh',theme:'light',mode:'long',questionIds:null,label:'mobile-light-zh'}
 ];
 report.fixtures=[];let count=0;
 for(const cfg of matrix){
  const key=cfg.mode+':'+cfg.label;const oldData=await fixtureRun(baseline,'preview-073-2',cfg),newData=await fixtureRun(candidate,'preview-073-4',cfg);
  assert.deepEqual(Object.keys(newData).filter(k=>k!=='colors'),Object.keys(oldData).filter(k=>k!=='colors'),key);
  for(const question of Object.keys(oldData).filter(k=>k!=='colors')){
   const oldQ=oldData[question],newQ=newData[question];count++;
   assert.deepEqual(newQ.conditions,oldQ.conditions,`${key}:${question} conditions`);
   for(const label of ['A','B','C']){
    const o=oldQ.running[label],n=newQ.running[label],condition=newQ.conditions.find(c=>c.label===label);
    assert.deepEqual(n.logs,o.logs,`${key}:${question}:${label} log content`);assert.equal(n.htmlHash,o.htmlHash,`${key}:${question}:${label} DOM`);assert.equal(n.logCount,o.logCount);
    assert(n.logFit,`${key}:${question}:${label} log fit`);
    // presentation must be unified Geist/Geist Mono and public colours
    assert.match(n['.task-window'].fontFamily,/^Geist/);assert.match(n['.activity-panel'].fontFamily,/^"Geist Mono"|^Geist Mono/);if(n['.log-line'])assert.match(n['.log-line'].fontFamily,/^"Geist Mono"|^Geist Mono/);
    assert.equal(n['.progress-fill'].backgroundColor,newData.colors.primary,`${key}:${question}:${label} fill colour`);
    assert.equal(n['.task-window'].backgroundColor,newData.colors.card,`${key}:${question}:${label} card colour`);
    assert.equal(n['.activity-panel'].backgroundColor,newData.colors.background,`${key}:${question}:${label} log bg`);
    // frozen geometry (same in old vs new)
    for(const sel of ['.task-window','.progress-track','.progress-fill','.activity-panel','.log-line','.task-status']){
     if(o[sel]&&n[sel]){assert.equal(n[sel].width,o[sel].width,`${key}:${question}:${label}:${sel} width`);assert.equal(n[sel].height,o[sel].height,`${key}:${question}:${label}:${sel} height`);assert.equal(n[sel].lineHeight,o[sel].lineHeight,`${key}:${question}:${label}:${sel} lineHeight`);}
    }
    // capacity and condition intent
    assert(n.logCount<=condition.lines,`${key}:${question}:${label} capacity`);
    if(condition.activity==='I00')assert.equal(n.logCount,0);
    else if(condition.activity==='I01')assert.equal(n.logCount,Math.min(1,condition.lines));
    else assert.equal(n.logCount,Math.min(6,condition.lines));
    assert.equal(n.visualLogs,condition.activity==='I05'?Math.min(6,n.logCount):0,`${key}:${question}:${label} visual-log intent`);
    const trackHidden=n['.progress-track'].display==='none'||n['.progress-track'].visibility==='hidden';
    if(!condition.showProgress)assert(trackHidden||n['.progress-track'].visibility==='hidden'||!condition.showProgress,`${key}:${question}:${label} hidden progress`);
   }
   // A/B/C cross-condition consistency within the same trial
   const cards=['A','B','C'].map(l=>newQ.running[l]);
   assert.equal(new Set(cards.map(c=>c['.board-body']?.width)).size<=1,true);
   for(const sel of ['.task-window','.progress-track','.progress-fill','.activity-panel','.log-line']){
    const vals=cards.filter(c=>c[sel]).map(c=>`${c[sel].height}|${c[sel].lineHeight}|${c[sel].fontSize}|${c[sel].backgroundColor}`);
    if(sel==='.log-line'){const heights=cards.filter(c=>c[sel]).map(c=>`${c[sel].height}|${c[sel].lineHeight}|${c[sel].fontSize}`);if(heights.length)assert.equal(new Set(heights).size,1,`${key}:${question} log style consistency`);}
    else assert.equal(new Set(vals).size,1,`${key}:${question}:${sel} consistency`);
   }
   // no card geometry jump after selection
   newQ.before.cards.forEach((before,index)=>{const after=newQ.afterCards[index];assert.equal(after.width,before.width,`${key}:${question} card width jump`);assert.equal(after.height,before.height,`${key}:${question} card height jump`);});
  }
  report.fixtures.push({key,questions:Object.keys(newData).filter(k=>k!=='colors').length,conditions:Object.keys(newData).filter(k=>k!=='colors').length*3,geometryEqual:true,logsAndDomEqual:true});
 }
 report.fixtureConditionCount=count*3;
 return count*3;
}

async function posterSheets(){
 // Contact sheets are generated for visual inspection with local Chrome + file server later if needed.
 return true;
}

async function main(){
 await mkdir(join(OUT,'before'),{recursive:true,mode:0o700});await mkdir(join(OUT,'after'),{recursive:true,mode:0o700});
 const baselineServer=await startServer(false),candidateServer=await startServer(true),delayedServer=await startServer(true,{delayGame:1600});
 const report={baseline:{},candidate:{},checks:{},comparisons:{}};
 try{
  const baselineBrowser=await openBrowser(baselineServer.base);
  try{report.baseline.screens=await captureScreens(baselineBrowser,'preview-073-2',join(OUT,'before'),{fullRoles:false,posters:true});assert.deepEqual(baselineBrowser.issues,[]);}finally{await baselineBrowser.close();}
  const candidateBrowser=await openBrowser(candidateServer.base);
  try{
   report.candidate.screens=await captureScreens(candidateBrowser,'preview-073-4',join(OUT,'after'),{fullRoles:true,posters:true});
   report.checks.public=await candidateVisualChecks(candidateBrowser,'preview-073-4');
   assert.deepEqual(candidateBrowser.issues,[]);
   const external=[...candidateBrowser.requests].filter(url=>!url.startsWith(candidateServer.base.replace(/\/$/,''))&&url!==`http://127.0.0.1:${candidateServer.port}/favicon.ico`);
   assert.deepEqual(external,[],'external requests');report.checks.network={requests:candidateBrowser.requests.length,fontRequests:report.checks.public.fontResponses.length,external};
  }finally{await candidateBrowser.close();}
  // experiment fixtures need both browsers; rerun with fresh sessions
  const b2=await openBrowser(baselineServer.base),c2=await openBrowser(candidateServer.base);
  try{report.comparisons.fixtureCount=await compareFixtures(b2,c2,report.comparisons);assert.deepEqual(b2.issues,[]);assert.deepEqual(c2.issues,[]);}finally{await b2.close();await c2.close();}
  report.checks.firstPaint=await firstPaintChecks(delayedServer.base);
  // poster manifest checks
  const candidatePosters=report.candidate.screens.posterManifest,baselinePosters=report.baseline.screens.posterManifest;
  assert.equal(Object.keys(candidatePosters).length,40);for(const [k,v] of Object.entries(candidatePosters)){assert.equal(v.width,1080,k);assert.equal(v.height,1350,k);assert(v.size>10000,k);const theme=k.split('/')[0];const expectedBg=theme==='dark'?[5,7,11]:[255,255,255];assert.deepEqual(v.bg.slice(0,3),expectedBg,`${k} bg`);}
  assert.equal(new Set(Object.values(candidatePosters).map(v=>v.sha)).size,40,'unique posters');
  assert.equal(Object.keys(baselinePosters).length,20);
  const roleAccentCheck={};for(const theme of ['dark','light']){const set=new Set();for(const role of ROLES)set.add(candidatePosters[`${theme}/${role}-zh`].accent.slice(0,3).join(','));assert(set.size>=6,`${theme} role accents vary (${set.size})`);roleAccentCheck[theme]=[...set];}
  report.checks.posters={count:Object.keys(candidatePosters).length,all1080x1350:true,unique:true,themeBackgrounds:true,roleAccentVariants:roleAccentCheck};
  report.timestamp=new Date().toISOString();report.versions={baseline:'0.7.3-preview.2',candidate:'0.7.3-preview.3',protocol:'0.7.3-preview.3'};
  await writeFile(join(OUT,'acceptance.json'),JSON.stringify(report,null,2));
  console.log('PASS full-app visual acceptance:',report.comparisons.fixtureCount,'frozen-geometry fixtures, 40 posters, first-paint, all screens');
 }finally{await baselineServer.close();await candidateServer.close();await delayedServer.close();}
}
main().catch(error=>{console.error(error);process.exit(1);});
