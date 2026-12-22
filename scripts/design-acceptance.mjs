import {spawn} from 'node:child_process';
import {mkdtemp,rm,mkdir,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from '../src/server.mjs';

const ROOT=resolve('.');
const OUT=resolve('test-results/design-v0733');
const FIXED_SEED='0123456789abcdef0123456789abcdef';
const ROLES=['FLOW','MOMENTUM','ACTIVITY','RHYTHM','CLARITY','SIGNAL','MINIMAL','HARMONY','MIXED','INSUFFICIENT'];
const KEY_QUESTIONS=['Q05','Q07','Q08','Q09','Q10','Q12','Q16','Q18','Q20'];
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const sha=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');

async function startServer(candidate){
 const server=createServer({publicPreview:true,preview0733:candidate,preview0732:!candidate,...(candidate?{designDirectory:resolve('data/preview-073-3')+'/'}:{polishedDirectory:resolve('data/preview-073-2')+'/'})});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const port=server.address().port;
 return {base:`http://127.0.0.1:${port}/chronogestalt/`,close:()=>new Promise(r=>server.close(r))};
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
  socket.onmessage=event=>{const response=JSON.parse(event.data);if(response.id&&waiting.has(response.id)){waiting.get(response.id)(response);waiting.delete(response.id);}if(response.method==='Runtime.exceptionThrown')issues.push({kind:'exception',text:response.params.exceptionDetails.text});if(response.method==='Runtime.consoleAPICalled'&&response.params.type==='error')issues.push({kind:'console',args:response.params.args.map(a=>a.value)});if(response.method==='Network.requestWillBeSent')requests.push(response.params.request.url);if(response.method==='Network.responseReceived')responses.push({url:response.params.response.url,status:response.params.response.status,mimeType:response.params.response.mimeType});if(response.method==='Network.loadingFailed')issues.push({kind:'network-failed',error:response.params.errorText,canceled:response.params.canceled});};
  const command=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;const timeout=setTimeout(()=>{waiting.delete(key);reject(Error('CDP timeout '+method));},60000);waiting.set(key,response=>{clearTimeout(timeout);response.error?reject(Error(JSON.stringify(response.error))):resolve(response);});socket.send(JSON.stringify({id:key,method,params}));});
  const evaluate=async expression=>{const {result}=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw Error(JSON.stringify(result.exceptionDetails));return result.result.value;};
  const waitFor=async(expression,timeout=30000)=>{const end=Date.now()+timeout;while(Date.now()<end){if(await evaluate(expression))return;await delay(60);}throw Error('Timed out: '+expression);};
  const click=async selector=>{assert(await evaluate(`(()=>{const node=document.querySelector(${JSON.stringify(selector)});if(!node||node.disabled)return false;node.click();return true;})()`),selector);await delay(30);};
  const viewport=async(width,height,mobile=false)=>{await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await command('Emulation.setTouchEmulationEnabled',{enabled:mobile});await delay(60);};
  const media=async scheme=>{await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:scheme}]});await delay(80);};
  const reload=async()=>{await command('Page.reload',{ignoreCache:true});await delay(200);await waitFor("document.readyState==='complete'&&!!document.querySelector('#app')?.dataset.screen");};
  const shot=async file=>{await delay(100);const {result}=await command('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(file,Buffer.from(result.data,'base64'));return file;};
  const reset=async({width=1280,height=900,mobile=false,language='zh',theme='dark',motion='full'})=>{
   await viewport(width,height,mobile);await media('dark');await evaluate("try{localStorage.clear()}catch{}");await reload();await waitFor("document.querySelector('#app')?.dataset.screen==='landing'");
   if(language==='en')await click('#language');
   if(theme==='light')await click('#theme');
   if(motion==='reduced')await click('#motion');
   await delay(80);
  };
  await command('Runtime.enable');await command('Network.enable');await command('Page.enable');await waitFor("document.querySelector('#app')?.dataset.screen==='landing'");
  return {command,evaluate,waitFor,click,viewport,media,reload,shot,reset,issues,requests,responses,close:async()=>{socket?.close();chrome.kill('SIGTERM');await delay(100);await rm(profile,{recursive:true,force:true}).catch(()=>{});}};
 }catch(error){socket?.close();chrome.kill('SIGTERM');await rm(profile,{recursive:true,force:true}).catch(()=>{});throw error;}
}

const publicStateExpr=`(()=>{const s=document.documentElement;const brand=document.querySelector('.brand').getBoundingClientRect(),settings=document.querySelector('.settings').getBoundingClientRect();const clipped=[...document.querySelectorAll('.challenge-card strong,.challenge-card .card-copy,.challenge-card .card-time,.landing h1,.lede,.tagline,.privacy-line')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.tagName);const off=[...document.querySelectorAll('button,a')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&(r.left<-0.5||r.right>innerWidth+0.5);}).map(el=>el.id||el.className);return {screen:document.querySelector('#app').dataset.screen,scope:s.dataset.uiScope??null,theme:s.dataset.theme,lang:s.lang,motion:s.dataset.motion,fit:document.documentElement.scrollWidth<=innerWidth,scrollWidth:document.documentElement.scrollWidth,innerWidth,headerOverlap:brand.right>settings.left+0.5,brandInside:brand.left>=0&&settings.right<=innerWidth+0.5,clipped,off,controls:{theme:document.querySelector('#theme').getBoundingClientRect().toJSON(),motion:document.querySelector('#motion').getBoundingClientRect().toJSON(),language:document.querySelector('#language').getBoundingClientRect().toJSON()},bodyBackground:getComputedStyle(document.body).backgroundColor,bodyColor:getComputedStyle(document.body).color,bodyFont:getComputedStyle(document.body).fontFamily,eyebrowFont:getComputedStyle(document.querySelector('.eyebrow')).fontFamily,cardRadius:getComputedStyle(document.querySelector('.challenge-card')).borderRadius,topbarHeight:getComputedStyle(document.querySelector('.topbar')).height,cardText:[...document.querySelectorAll('.challenge-card strong')].map(el=>el.textContent),entrances:['simple','full','progress','long'].map(id=>!!document.getElementById(id))};})()`;

async function capturePublic(session,namespace,outDir,candidate){
 const screenshots=[];const layouts=[];const tokens={};
 const states=[[1280,900,false,'zh','dark'],[1280,900,false,'zh','light'],[1280,900,false,'en','dark'],[1280,900,false,'en','light'],[390,844,true,'zh','dark'],[390,844,true,'zh','light'],[390,844,true,'en','dark'],[390,844,true,'en','light'],[320,640,true,'zh','dark'],[320,640,true,'en','dark'],[320,640,true,'zh','light'],[768,1024,true,'zh','light'],[768,1024,true,'en','dark']];
 for(const [width,height,mobile,language,theme] of states){
  await session.reset({width,height,mobile,language,theme});
  await session.evaluate('document.fonts.ready.then(()=>true)');
  const info=await session.evaluate(publicStateExpr);
  assert(info.fit,`${width} overflow ${JSON.stringify(info)}`);assert(!info.headerOverlap,`header overlap ${width}`);assert(info.brandInside,`header outside ${width}`);assert.deepEqual(info.clipped,[]);assert.deepEqual(info.off,[]);assert(info.entrances.every(Boolean),`entrances ${width}`);
  const file=join(outDir,`landing-${width}-${language}-${theme}.png`);await session.shot(file);screenshots.push(file);
  layouts.push({width,height,language,theme,fit:info.fit,scrollWidth:info.scrollWidth,innerWidth:info.innerWidth,headerOverlap:info.headerOverlap,brandInside:info.brandInside,clipped:info.clipped,off:info.off,controls:info.controls,bodyBackground:info.bodyBackground,bodyColor:info.bodyColor,bodyFont:info.bodyFont,eyebrowFont:info.eyebrowFont,cardRadius:info.cardRadius,topbarHeight:info.topbarHeight,cardText:info.cardText});
  if(width===1280&&language==='zh'&&theme==='dark')Object.assign(tokens,info);
 }
 // consent and timing-health before/after screenshots
 for(const [width,height,mobile,language,theme] of [[1280,900,false,'zh','dark'],[390,844,true,'en','light'],[320,640,true,'zh','dark']]){
  await session.reset({width,height,mobile,language,theme});
  await session.click('#simple');await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");
  let info=await session.evaluate("({fit:document.documentElement.scrollWidth<=innerWidth,scope:document.documentElement.dataset.uiScope??null,panel:!!document.querySelector('.info-panel'),agree:!!document.querySelector('#agree')})");
  assert(info.fit);assert(info.panel&&info.agree);
  screenshots.push(await session.shot(join(outDir,`consent-${width}-${language}-${theme}.png`)));
  await session.click('#app .actions .secondary');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");
  await session.click('#timing-check');await session.waitFor("document.querySelector('#app').dataset.screen==='timing-health'");
  info=await session.evaluate("({fit:document.documentElement.scrollWidth<=innerWidth,scope:document.documentElement.dataset.uiScope??null,start:!!document.querySelector('#timing-start'),back:!!document.querySelector('#timing-back'),overflow:[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&(r.left<0||r.right>innerWidth+0.5);}).length})");
  assert(info.fit);assert(info.start&&info.back);assert.equal(info.overflow,0);
  screenshots.push(await session.shot(join(outDir,`timing-health-${width}-${language}-${theme}.png`)));
  await session.click('#timing-back');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");
 }
 return {screenshots,layouts,tokens};
}

async function candidatePublicChecks(session,namespace){
 const checks={};
 // Geist / Geist Mono actual loading
 await session.reset({width:1280,height:900,mobile:false,language:'zh',theme:'dark'});
 await session.evaluate('document.fonts.ready.then(()=>true)');
 checks.fonts=await session.evaluate("({status:document.fonts.status,geist:document.fonts.check('16px \"Geist\"'),mono:document.fonts.check('16px \"Geist Mono\"'),body:getComputedStyle(document.body).fontFamily,monoApplied:getComputedStyle(document.querySelector('.eyebrow')).fontFamily,familyLoaded:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)})");
 assert.equal(checks.fonts.status,'loaded');assert(checks.fonts.geist);assert(checks.fonts.mono);assert.match(checks.fonts.body,/^Geist/);assert.match(checks.fonts.monoApplied,/^"Geist Mono"|^Geist Mono/);
 const fontResponses=session.responses.filter(r=>r.url.includes('/ui/fonts/'));
 assert(fontResponses.length>=2,JSON.stringify(fontResponses));assert(fontResponses.every(r=>r.status===200&&/font\/woff2/.test(r.mimeType)),JSON.stringify(fontResponses));
 checks.fontResponses=fontResponses;
 // tokens, radii, nav height, duration, brand color
 checks.tokens=await session.evaluate(`(()=>{const s=getComputedStyle(document.documentElement),dummy=document.createElement('span');dummy.style.color='var(--cg-accent)';document.body.append(dummy);const brand=getComputedStyle(document.querySelector('.brand-mark')),probe=document.createElement('button');probe.className='primary';document.body.append(probe);const primary=getComputedStyle(probe),card=getComputedStyle(document.querySelector('.challenge-card')),topbar=getComputedStyle(document.querySelector('.topbar'));const out={background:s.getPropertyValue('--background').trim(),foreground:s.getPropertyValue('--foreground').trim(),card:s.getPropertyValue('--card').trim(),primary:s.getPropertyValue('--primary').trim(),radius:s.getPropertyValue('--radius').trim(),nav:s.getPropertyValue('--hy-nav-height').trim(),sans:s.getPropertyValue('--hy-font-sans').trim(),mono:s.getPropertyValue('--hy-font-mono').trim(),brandColor:brand.borderTopColor,expectedBrand:getComputedStyle(dummy).color,primaryRadius:primary.borderRadius,cardRadius:card.borderRadius,topbarHeight:topbar.height,transition:card.transitionDuration,shadow:card.boxShadow};dummy.remove();probe.remove();return out;})()`);
 assert.equal(checks.tokens.background,'oklch(0.13 0.01 260)');assert.equal(checks.tokens.card,'oklch(0.18 0.01 260)');assert.equal(checks.tokens.primary,'oklch(0.65 0.2 250)');assert.equal(checks.tokens.radius,'0.625rem');assert.equal(checks.tokens.nav,'3.5rem');assert.match(checks.tokens.sans,/Geist/);assert.match(checks.tokens.mono,/Geist Mono/);assert.equal(checks.tokens.primaryRadius,'10px');assert.equal(checks.tokens.cardRadius,'14px');assert.equal(checks.tokens.topbarHeight,'56px');assert.match(checks.tokens.transition,/0.15s/);assert.equal(checks.tokens.shadow,'none');assert.equal(checks.tokens.brandColor,checks.tokens.expectedBrand);
 // dark/light system compatibility and persistence
 await session.reset({width:1280,height:900,mobile:false,language:'zh',theme:'dark'});
 await session.evaluate("localStorage.setItem('theme','light');localStorage.setItem('locale','en');");await session.reload();await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");await delay(150);
 checks.storedLightEn=await session.evaluate("({theme:document.documentElement.dataset.theme,lang:document.documentElement.lang,heading:document.querySelector('.hero h1').textContent,background:getComputedStyle(document.documentElement).getPropertyValue('--background').trim()})");
 assert.equal(checks.storedLightEn.theme,'light');assert.equal(checks.storedLightEn.lang,'en');assert.match(checks.storedLightEn.heading,/How reliable/);assert.equal(checks.storedLightEn.background,'oklch(1 0 0)');
 await session.evaluate("localStorage.setItem('theme','system');localStorage.setItem('locale','zh');");await session.media('dark');await session.reload();await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");await delay(120);
 assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'dark');
 await session.media('light');await delay(180);assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'light');
 await session.media('dark');await delay(180);assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'dark');
 checks.systemFollow=true;
 // explicit preference ignores media changes
 await session.evaluate("localStorage.setItem('theme','light')");await session.reload();await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");await session.media('dark');await delay(160);
 assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'light');
 checks.explicitIgnoresMedia=true;
 // Experiment screens ignore external theme changes and never receive public scope.
 await session.evaluate("localStorage.setItem('theme','system');localStorage.setItem('locale','zh')");await session.media('dark');await session.reload();await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");await delay(100);
 assert.equal(await session.evaluate('document.documentElement.dataset.theme'),'dark');
 await session.click('#simple');await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");
 await session.click('#agree');await session.waitFor("document.querySelector('#app').dataset.screen==='tutorial'");
 const beforeChange=await session.evaluate("({scope:document.documentElement.dataset.uiScope??null,theme:document.documentElement.dataset.theme,font:getComputedStyle(document.querySelector('.tutorial-step')).fontFamily,color:getComputedStyle(document.querySelector('.tutorial-step')).backgroundColor,bg:getComputedStyle(document.querySelector('.tutorial-step')).borderRadius,themeButton:document.querySelector('#theme').textContent})");
 assert.equal(beforeChange.scope,null);assert.equal(beforeChange.theme,'dark');assert.match(beforeChange.font,/^Inter/);assert.equal(beforeChange.themeButton,'☾');
 await session.media('light');await delay(250);
 const afterChange=await session.evaluate("({scope:document.documentElement.dataset.uiScope??null,theme:document.documentElement.dataset.theme})");
 assert.equal(afterChange.scope,null);assert.equal(afterChange.theme,'dark');
 await session.click('#exit');await session.waitFor("document.querySelector('#app').dataset.screen==='exit'");assert.equal(await session.evaluate("document.documentElement.dataset.uiScope??null"),null);
 await session.click('#confirm-exit');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");await delay(200);
 const afterExit=await session.evaluate("({scope:document.documentElement.dataset.uiScope??null,theme:document.documentElement.dataset.theme})");
 assert.equal(afterExit.scope,'hyatin-public');assert.equal(afterExit.theme,'light');
 checks.experimentIsolation={beforeChange,afterChange,afterExit};
 // Entrance cards, controls, touch and settings persistence.
 await session.reset({width:320,height:640,mobile:true,language:'zh',theme:'dark'});
 for(const id of ['simple','full','progress','long']){
  assert(await session.evaluate(`(()=>{const b=document.getElementById(${JSON.stringify(id)});const r=b.getBoundingClientRect();return !!b&&r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth;})()`),id);
 }
 // touch tap on quick challenge card
 const point=await session.evaluate("(()=>{const b=document.getElementById('simple');b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
 await session.command('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await session.command('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");await session.click('#app .actions .secondary');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");
 for(const id of ['full','progress','long']){await session.click('#'+id);await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");await session.click('#app .actions .secondary');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");}
 const theme0=await session.evaluate('document.documentElement.dataset.theme');await session.click('#theme');const theme1=await session.evaluate("({theme:document.documentElement.dataset.theme,stored:localStorage.getItem('theme')})");assert.notEqual(theme1.theme,theme0);assert.equal(theme1.stored,theme1.theme);
 const lang0=await session.evaluate('document.documentElement.lang');await session.click('#language');const lang1=await session.evaluate("({lang:document.documentElement.lang,stored:localStorage.getItem('locale')})");assert.notEqual(lang1.lang,lang0);assert.equal(lang1.stored,lang1.lang);
 const motion0=await session.evaluate('document.documentElement.dataset.motion');await session.click('#motion');const motion1=await session.evaluate("({motion:document.documentElement.dataset.motion,pressed:document.querySelector('#motion').getAttribute('aria-pressed')})");assert.notEqual(motion1.motion,motion0);assert.equal(motion1.pressed,motion1.motion==='reduced'?'true':'false');
 checks.interactions={touchEntrance:true,entrances:['simple','full','progress','long'],themeStored:theme1,languageStored:lang1,motion:motion1};
 return checks;
}

async function renderReport(session,namespace,role){
 await session.evaluate(`(async()=>{const m=await import('/chronogestalt/${namespace}/ui/app.mjs');const stats={role:${JSON.stringify(role)},completed:20,distinctRounds:14,tieRounds:4,invalidRounds:2,secondary:[],rows:[],observations:[],reportVersion:'synthetic-design-check'};document.querySelector('#app').dataset.screen='report';m.renderReport(stats);})()`);
 await session.waitFor("!!document.querySelector('.character-article')&&!!document.querySelector('.character-nav a')&&!!document.querySelector('.report-ideal .task-window')&&document.querySelectorAll('.report-ideal > p').length>=2");
 await session.evaluate('document.fonts.ready.then(()=>true)');await delay(80);
}

async function idealAndPosterEvidence(session,namespace){
 const ideal={};const hashes={};
 for(const role of ROLES){
  await renderReport(session,namespace,role);
  const snapshot=await session.evaluate(`(()=>{const root=document.querySelector('.report-ideal .task-window');const origin=root.getBoundingClientRect();const lines=root.querySelector('.activity-lines');if(lines){const row=document.createElement('div');row.className='log-line';row.textContent='[PROCESS] object-0005';lines.append(row);}const fill=root.querySelector('.progress-fill');if(fill)fill.style.width='62%';const props=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','borderTopWidth','borderTopStyle','borderTopColor','borderRadius','width','height','boxSizing','overflow','display','visibility','whiteSpace','textAlign','boxShadow','paddingTop','paddingLeft','marginTop','marginBottom'];const pick=el=>{const c=getComputedStyle(el),r=el.getBoundingClientRect();const o={};for(const p of props)o[p]=c[p];o.rect=r.width===0&&r.height===0?[0,0,0,0]:[r.x-origin.x,r.y-origin.y,r.width,r.height].map(v=>Math.round(v*1000)/1000);return o;};const nodes=[root,...root.querySelectorAll('*')];return {activity:document.querySelector('.ideal-display')?.dataset.activity??null,html:root.outerHTML,styles:nodes.map(el=>({node:el.tagName+'.'+el.className,style:pick(el)}))};})()`);
  const json=JSON.stringify(snapshot);ideal[role]={hash:sha(json),activity:snapshot.activity,nodes:snapshot.styles.length,html:snapshot.html,styles:snapshot.styles};
 }
 const posters=await session.evaluate(`(async()=>{const mod=await import('/chronogestalt/${namespace}/ui/character-report.mjs');const profiles=await mod.loadProfiles();const out={};for(const lang of ['zh','en'])for(const item of profiles.profiles){const stats={role:item.id,completed:20,distinctRounds:14,tieRounds:4,invalidRounds:2,secondary:[],rows:[],observations:[],reportVersion:'synthetic'};const img=new Image();img.src='/chronogestalt/${namespace}/report/'+item.image;await img.decode();const canvas=await mod.shareCard(item,stats,lang,img);const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const dig=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());out[item.id+'-'+lang]={width:canvas.width,height:canvas.height,size:blob.size,sha:Array.from(new Uint8Array(dig),b=>b.toString(16).padStart(2,'0')).join('')};}return out;})()`);
 return {ideal,posters};
}

async function reportScreenshots(session,namespace,outDir){
 const shots=[];
 for(const [width,height,mobile,language,theme] of [[1280,900,false,'zh','dark'],[1280,900,false,'en','light'],[390,844,true,'zh','light'],[320,640,true,'en','dark']]){
  await session.reset({width,height,mobile,language,theme});
  await renderReport(session,namespace,'ACTIVITY');
  const fit=await session.evaluate('document.documentElement.scrollWidth<=innerWidth');
  assert(fit,`report overflow ${width}`);
  await session.evaluate('scrollTo(0,0)');
  shots.push(await session.shot(join(outDir,`report-${width}-${language}-${theme}.png`)));
  await session.evaluate("document.querySelector('.report-ideal').scrollIntoView({block:'start',behavior:'instant'})");
  shots.push(await session.shot(join(outDir,`report-ideal-${width}-${language}-${theme}.png`)));
 }
 return shots;
}

const CARD_SELECTORS=['.task-window','.task-titlebar','.task-icon','.task-title','.simulation-label','.task-content','.task-file','.task-status','.progress-track','.progress-fill','.activity-panel','.activity-lines','.log-line','.board-card-header','.board-letter','.board-badge','.board-body','.board-placeholder','.board-choice'];
const COMMON_SELECTORS=['.shell','.topbar','.brand','.brand-mark','.settings','#theme','#motion','#language','.board-screen','.board-prompt','.board-prompt h1','.board-prompt p','.board-grid','.board-controls','footer'];

async function enterFrozen(session,{width,height,mobile,language,theme}){
 await session.reset({width,height,mobile,language,theme});
 await session.click('#simple');await session.waitFor("document.querySelector('#app').dataset.screen==='consent'");
 await session.click('#agree');await session.waitFor("document.querySelector('#app').dataset.screen==='tutorial'");
 assert.equal(await session.evaluate("document.documentElement.dataset.uiScope??null"),null);
 await delay(60);
}

async function experimentFixtures(session,namespace,{width,height,mobile,language,theme,mode,questionIds}){
 await enterFrozen(session,{width,height,mobile,language,theme});
 const result=await session.evaluate(`(async()=>{const prefix='/chronogestalt/${namespace}/candidate/';const {createBoard}=await import(prefix+'board.mjs');const {allocatePreview}=await import(prefix+'random-v4.mjs');const {applyDisplayCapacity,sceneV2}=await import(prefix+'presentation-v2.mjs');const reg=await import(prefix+'preview-registry.mjs');const protocol=${JSON.stringify(mode)}==='full'?reg.PREVIEW_PROTOCOL:reg.PREVIEW_EXTRAS[${JSON.stringify(mode)}];let trials=await allocatePreview(${JSON.stringify(mode)},${JSON.stringify(FIXED_SEED)});trials=applyDisplayCapacity(trials,protocol);const filter=${JSON.stringify(questionIds)};if(filter)trials=trials.filter(t=>filter.includes(t.questionId));const host=document.querySelector('#app');const props=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','borderTopWidth','borderTopStyle','borderTopColor','borderBottomWidth','borderLeftWidth','borderRadius','width','height','boxSizing','overflow','display','visibility','position','whiteSpace','textAlign','boxShadow','paddingTop','paddingLeft','marginTop','marginBottom','opacity'];const baseProps=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','borderTopWidth','borderTopStyle','borderTopColor','borderRadius','width','height','overflow','display','visibility','position','whiteSpace','boxShadow','paddingTop','paddingLeft','marginTop'];const hash=s=>{let h1=0x811c9dc5,h2=0x9e3779b9;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,16777619);h2=Math.imul(h2^c,0x85ebca6b)+i|0;}return (h1>>>0).toString(16).padStart(8,'0')+(h2>>>0).toString(16).padStart(8,'0');};const pick=(el,list)=>{if(!el)return null;const c=getComputedStyle(el),r=el.getBoundingClientRect();const o={};for(const p of list)o[p]=c[p];o.rect=[r.x,r.y,r.width,r.height].map(v=>Math.round(v*1000)/1000);return o;};const captureCard=card=>{const o={};for(const sel of ${JSON.stringify(CARD_SELECTORS)})o[sel]=pick(card.querySelector(sel),baseProps);o.logs=[...card.querySelectorAll('.log-line')].map(row=>row.textContent);o.logCount=card.querySelectorAll('.log-line').length;o.state=card.dataset.state;o.htmlHash=hash(card.outerHTML);return o;};const captureCommon=()=>{const o={};for(const sel of ${JSON.stringify(COMMON_SELECTORS)})o[sel]=pick(document.querySelector(sel),baseProps);const progress=document.querySelector('.game-progress');o.gameProgress=progress?pick(progress,baseProps):null;const track=document.querySelector('.round-track');o.roundTrack=track?pick(track,baseProps):null;return o;};const out={};for(const trial of trials){host.replaceChildren();host.className='game-screen board-screen';const board=createBoard(host,trial,${JSON.stringify(language)},sceneV2,true);const running={};for(const label of ['A','B','C']){const condition=trial.conditions.find(c=>c.label===label);const render=board.start(label);for(let i=1;i<=6;i++){const activity=condition.config.activity;const delta=['I00','I01'].includes(activity)?null:{type:'TASK_ACTIVITY',runId:'fixture',eventId:i,kind:['process','verify','load'][i%3],payload:{block:i}};render({state:'running',progress:Math.min(.99,.14*i),activityDelta:delta,requestedHz:condition.config.frequency});}board.finish(label);running[label]=captureCard(host.querySelector('.board-card[data-label="'+label+'"]'));}const beforeCommon=captureCommon();board.choose({fastest:'A',slowest:null,groups:null,select:()=>{}});board.choose({fastest:'A',slowest:'C',groups:[['A'],['B'],['C']],select:()=>{}});const chosen={};for(const label of ['A','B','C'])chosen[label]=captureCard(host.querySelector('.board-card[data-label="'+label+'"]'));const afterCommon=captureCommon();const conditions=trial.conditions.map(condition=>({label:condition.label,id:condition.id,activity:condition.config.activity,lines:condition.config.lines,showProgress:condition.config.showProgress,relevance:condition.config.relevance}));out[trial.questionId]={conditions,capacity:trial.conditions.map(c=>c.config.lines),running,chosen,beforeCommon,afterCommon,hash:hash(JSON.stringify({conditions,running,chosen,beforeCommon,afterCommon}))};}return out;})()`);
 return result;
}

async function realPracticeSnapshot(session,namespace){
 await enterFrozen(session,{width:1280,height:900,mobile:false,language:'zh',theme:'dark'});
 const tutorial=await session.evaluate(`(()=>{const props=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','borderTopWidth','borderTopColor','borderRadius','width','height','display','overflow','boxShadow','paddingTop','paddingLeft'];const pick=el=>{if(!el)return null;const c=getComputedStyle(el),r=el.getBoundingClientRect();const o={};for(const p of props)o[p]=c[p];o.rect=[r.x,r.y,r.width,r.height].map(v=>Math.round(v*1000)/1000);return o;};const out={};for(const sel of ['.topbar','.brand','.brand-mark','.eyebrow','h1','.lede','.tutorial-steps','.tutorial-step','.tutorial-step strong','.tutorial-step p','.primary','.secondary','.exit','footer'])out[sel]=pick(document.querySelector(sel));return out;})()`);
 await session.click('#practice');
 await session.waitFor("document.querySelector('#app')?.dataset.screen==='answer'",20000);
 await delay(100);
 const answerBefore=await session.evaluate(`(()=>{const props=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','borderTopWidth','borderTopColor','borderRadius','width','height','display','overflow','boxShadow','paddingTop','paddingLeft'];const pick=el=>{if(!el)return null;const c=getComputedStyle(el),r=el.getBoundingClientRect();const o={};for(const p of props)o[p]=c[p];o.rect=[r.x,r.y,r.width,r.height].map(v=>Math.round(v*1000)/1000);return o;};const out={};for(const sel of ['.game-progress','.round-track','.round-track .done','.round-track .current','.board-screen','.board-prompt','.board-prompt h1','.board-prompt p','.board-grid','.board-card','.board-card-header','.board-letter','.board-badge','.board-body','.board-placeholder','.board-choice','.board-controls','.task-window','.task-titlebar','.task-title','.task-content','.task-file','.task-status','.progress-track','.progress-fill','.activity-panel','.activity-lines','footer'])out[sel]=pick(document.querySelector(sel));return out;})()`);
 await session.click('#choice-A');await session.click('#choice-C');await delay(80);
 const answerAfter=await session.evaluate(`(()=>{const props=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','borderTopWidth','borderTopColor','borderBottomColor','borderRadius','width','height','display','overflow','boxShadow'];const pick=el=>{if(!el)return null;const c=getComputedStyle(el),r=el.getBoundingClientRect();const o={};for(const p of props)o[p]=c[p];o.rect=[r.x,r.y,r.width,r.height].map(v=>Math.round(v*1000)/1000);return o;};const out={};for(const sel of ['.board-card.fastest','.board-card.slowest','.board-card.fastest .board-badge','.board-card.slowest .board-badge','.board-card.fastest .board-letter','.board-card.slowest .board-letter','#indistinguishable','#change-choice','#continue','#change-choice','.board-card[data-state=completed]'])out[sel]=pick(document.querySelector(sel));return out;})()`);
 await session.click('#change-choice');await session.click('#indistinguishable');await session.click('#continue');
 await session.waitFor("document.querySelector('#app').dataset.screen==='stimulus'",5000);
 await session.click('#exit');await session.waitFor("document.querySelector('#app').dataset.screen==='exit'");
 await session.click('#confirm-exit');await session.waitFor("document.querySelector('#app').dataset.screen==='landing'");
 return {tutorial,answerBefore,answerAfter,hash:sha(JSON.stringify({tutorial,answerBefore,answerAfter}))};
}

async function main(){
 await mkdir(join(OUT,'before'),{recursive:true,mode:0o700});await mkdir(join(OUT,'after'),{recursive:true,mode:0o700});
 const baselineServer=await startServer(false),candidateServer=await startServer(true);
 const report={baseline:{},candidate:{},comparisons:{},checks:{}};
 const baselineBrowser=await openBrowser(baselineServer.base);
 try{
  report.baseline.public=await capturePublic(baselineBrowser,'preview-073-2',join(OUT,'before'),false);
  report.baseline.reportScreenshots=await reportScreenshots(baselineBrowser,'preview-073-2',join(OUT,'before'));
  const baselineReport=await idealAndPosterEvidence(baselineBrowser,'preview-073-2');
  report.baseline.ideal=Object.fromEntries(Object.entries(baselineReport.ideal).map(([role,value])=>[role,{hash:value.hash,activity:value.activity,nodes:value.nodes}]));
  report.baseline.posters=baselineReport.posters;
  report.baseline.idealGlobal=baselineReport.ideal;
  report.baseline.practice=await realPracticeSnapshot(baselineBrowser,'preview-073-2');
  // baseline fixture hashes all formal conditions and key viewports
  report.baseline.fixtures={};
  for(const cfg of [
   {width:1280,height:900,mobile:false,language:'en',theme:'dark',mode:'full',questionIds:null,label:'desktop-dark-en'},
   {width:390,height:844,mobile:true,language:'zh',theme:'light',mode:'full',questionIds:KEY_QUESTIONS,label:'mobile-light-zh'},
   {width:320,height:640,mobile:true,language:'zh',theme:'dark',mode:'full',questionIds:KEY_QUESTIONS,label:'mobile320-dark-zh'},
   {width:768,height:1024,mobile:false,language:'en',theme:'light',mode:'full',questionIds:KEY_QUESTIONS,label:'tablet-light-en'},
   {width:1280,height:900,mobile:false,language:'en',theme:'dark',mode:'progress',questionIds:null,label:'desktop-dark-en'},
   {width:1280,height:900,mobile:false,language:'en',theme:'dark',mode:'long',questionIds:null,label:'desktop-dark-en'},
   {width:390,height:844,mobile:true,language:'zh',theme:'light',mode:'progress',questionIds:null,label:'mobile-light-zh'},
   {width:390,height:844,mobile:true,language:'zh',theme:'light',mode:'long',questionIds:null,label:'mobile-light-zh'}
  ]){
   const key=cfg.mode+':'+cfg.label;report.baseline.fixtures[key]=await experimentFixtures(baselineBrowser,'preview-073-2',cfg);
  }
  assert.deepEqual(baselineBrowser.issues,[]);
 }finally{await baselineBrowser.close();}
 const candidateBrowser=await openBrowser(candidateServer.base);
 try{
  report.candidate.public=await capturePublic(candidateBrowser,'preview-073-3',join(OUT,'after'),true);
  report.checks.public=await candidatePublicChecks(candidateBrowser,'preview-073-3');
  report.candidate.reportScreenshots=await reportScreenshots(candidateBrowser,'preview-073-3',join(OUT,'after'));
  const candidateReport=await idealAndPosterEvidence(candidateBrowser,'preview-073-3');
  report.candidate.ideal=Object.fromEntries(Object.entries(candidateReport.ideal).map(([role,value])=>[role,{hash:value.hash,activity:value.activity,nodes:value.nodes}]));
  report.candidate.posters=candidateReport.posters;
  // Compare ideal displays and posters exactly against baseline.
  const idealDiff=[];for(const role of ROLES){const before=JSON.stringify(report.baseline.idealGlobal[role]),after=JSON.stringify(candidateReport.ideal[role]);if(before!==after){let detail=null;if(report.baseline.idealGlobal[role].html!==candidateReport.ideal[role].html)detail='html differs';else{for(let i=0;i<report.baseline.idealGlobal[role].styles.length;i++){const a=JSON.stringify(report.baseline.idealGlobal[role].styles[i]),b=JSON.stringify(candidateReport.ideal[role].styles[i]);if(a!==b){detail={node:report.baseline.idealGlobal[role].styles[i].node,before:a,after:b};break;}}}idealDiff.push({role,detail});}}
  assert.deepEqual(idealDiff,[],'ideal display style invariance');report.comparisons.ideal=ROLES.map(role=>({role,baselineHash:report.baseline.ideal[role].hash,candidateHash:report.candidate.ideal[role].hash,equal:true}));delete report.baseline.idealGlobal;
  assert.deepEqual(candidateReport.posters,report.baseline.posters,'poster invariance');report.comparisons.posters={count:Object.keys(candidateReport.posters).length,allEqual:true,sha256:Object.fromEntries(Object.entries(candidateReport.posters).map(([key,value])=>[key,value.sha]))};
  report.candidate.practice=await realPracticeSnapshot(candidateBrowser,'preview-073-3');
  assert.equal(report.candidate.practice.hash,report.baseline.practice.hash,'practice/tutorial/answer computed style invariance');
  report.comparisons.practice={baselineHash:report.baseline.practice.hash,candidateHash:report.candidate.practice.hash,equal:true};
  report.candidate.fixtures={};
  for(const cfg of [
   {width:1280,height:900,mobile:false,language:'en',theme:'dark',mode:'full',questionIds:null,label:'desktop-dark-en'},
   {width:390,height:844,mobile:true,language:'zh',theme:'light',mode:'full',questionIds:KEY_QUESTIONS,label:'mobile-light-zh'},
   {width:320,height:640,mobile:true,language:'zh',theme:'dark',mode:'full',questionIds:KEY_QUESTIONS,label:'mobile320-dark-zh'},
   {width:768,height:1024,mobile:false,language:'en',theme:'light',mode:'full',questionIds:KEY_QUESTIONS,label:'tablet-light-en'},
   {width:1280,height:900,mobile:false,language:'en',theme:'dark',mode:'progress',questionIds:null,label:'desktop-dark-en'},
   {width:1280,height:900,mobile:false,language:'en',theme:'dark',mode:'long',questionIds:null,label:'desktop-dark-en'},
   {width:390,height:844,mobile:true,language:'zh',theme:'light',mode:'progress',questionIds:null,label:'mobile-light-zh'},
   {width:390,height:844,mobile:true,language:'zh',theme:'light',mode:'long',questionIds:null,label:'mobile-light-zh'}
  ]){
   const key=cfg.mode+':'+cfg.label;const baseline=report.baseline.fixtures[key],candidate=await experimentFixtures(candidateBrowser,'preview-073-3',cfg);report.candidate.fixtures[key]=candidate;
   const questions=Object.keys(baseline);assert.deepEqual(Object.keys(candidate),questions,key);
   for(const question of questions){
    const b=baseline[question],c=candidate[question];assert.deepEqual(c.conditions,b.conditions,`${key}:${question} conditions`);assert.deepEqual(c.capacity,b.capacity);assert.equal(c.hash,b.hash,`${key}:${question} style hash`);
    for(const label of ['A','B','C']){
     const count=c.running[label].logCount,capacity=c.running[label].logs.length?c.capacity[['A','B','C'].indexOf(label)]:0;
     const condition=c.conditions.find(item=>item.label===label);
     assert(count<=condition.lines,`${key}:${question}:${label} log capacity ${count}>${condition.lines}`);
     if(!['I00','I01'].includes(condition.activity))assert.equal(count,Math.min(6,condition.lines),`${key}:${question}:${label} rows ${count}`);
     if(condition.activity==='I00')assert.equal(count,0);if(condition.activity==='I01')assert.equal(count,Math.min(1,condition.lines));
    }
   }
   report.comparisons.fixtures=report.comparisons.fixtures??[];report.comparisons.fixtures.push({key,questions:questions.length,equal:true});
  }
  assert.deepEqual(candidateBrowser.issues,[]);
  const allRequests=[...candidateBrowser.requests];
  const external=allRequests.filter(url=>!url.startsWith(candidateServer.base.replace(/\/$/,''))&&url!=='http://127.0.0.1:'+new URL(candidateServer.base).port+'/favicon.ico');
  assert.deepEqual(external,[],'external requests');report.checks.network={requests:allRequests.length,fontRequests:report.checks.public.fontResponses.length,external};
 }finally{await candidateBrowser.close();}
 await baselineServer.close();await candidateServer.close();
 report.timestamp=new Date().toISOString();
 report.versions={baseline:'0.7.3-preview.2',candidate:'0.7.3-preview.3',protocol:'0.7.3-preview.2'};
 await writeFile(join(OUT,'acceptance.json'),JSON.stringify(report,null,2));
 console.log('PASS design acceptance: public screenshots/checks, 10 ideal styles, 20 posters, frozen experiment fixtures and real practice invariance');
}
main().catch(error=>{console.error(error);process.exit(1);});
