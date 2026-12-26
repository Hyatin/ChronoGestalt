import {createSession, canFinish} from '../experiments/session.mjs';
import {EXPERIENCE, experienceHash} from '../experiments/experience.mjs';
import {LABELS, ranking, indistinguishable, profile} from './game-model.mjs';
import {sceneView} from './scene.mjs';
import {runStimulus} from './run.mjs';

let gameProtocol=EXPERIENCE, makeSession=createSession, hashProtocol=experienceHash, makeProfile=profile, playRun=runStimulus, renderScene=sceneView, idealConfig=null,extraOptions=[],roundBoard=null,prepareIdeal=null,directRounds=false,healthUI=null,designUI=null;
export function configureGame(options){({protocol:gameProtocol,createSession:makeSession,hash:hashProtocol,profile:makeProfile,run:playRun,scene:renderScene}=options);idealConfig=options.ideal??null;extraOptions=options.extras??[];roundBoard=options.roundBoard??null;prepareIdeal=options.prepareIdeal??null;directRounds=options.directRounds??false;healthUI=options.healthUI??null;designUI=options.designUI??null;if(designUI){const initial=designUI.init({language,onResolvedTheme:value=>{if(['landing','consent'].includes(app.dataset.screen)){theme=value;settings();return true;}return false;}});language=initial.language??language;theme=initial.theme??theme;}landing();}
const isExtra=()=>!!session?.extra;
const reportReady=count=>isExtra()?count>0:canFinish(count);
const characterRelease=()=>['0.7.3-preview.1','0.7.3-preview.2','0.7.3-preview.3'].includes(gameProtocol.version);
const compactRun=({label,durationMs,visibleElapsedMs,taskElapsedMs,completionLatencyMs,quality,actualActivityHz,precompleteProgress,trace})=>({label,durationMs,visibleElapsedMs,taskElapsedMs,completionLatencyMs,actualActivityHz,precompleteProgress,complete:trace.at(-1)?.progress===1,quality:{timingValid:quality.timingValid,diagnostic:quality.diagnostic}});
function rememberInterruption(owned,entry){owned.interruptions??=[];owned.interruptions.push(characterRelease()?{orderIndex:entry.orderIndex,reason:entry.reason,runs:entry.runs.map(compactRun),attempt}:entry);if(characterRelease()&&owned.interruptions.length>20)owned.interruptions.shift();}
const app = document.querySelector('#app');
const languageButton = document.querySelector('#language');
const themeButton = document.querySelector('#theme');
let language = 'zh', session = null, controller = null, attempt = 0, target = 12, busy = false,startGeneration=0,consentMode=null,exitRestart=null;
let theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
let reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tr = (zh,en) => language === 'zh' ? zh : en;
function syncDesign(){designUI?.sync?.({screen:app.dataset.screen??'landing',language,theme});}
const el = (tag, text, parent=app, className='') => {
  const node=document.createElement(tag);node.className=className;
  if(text!==undefined)node.textContent=text;parent.append(node);return node;
};
function button(text, action, parent=app, className='primary', id) {
  const node=el('button',text,parent,className);node.type='button';node.onclick=action;
  if(id)node.id=id;return node;
}
function settings(locked=false) {
  document.documentElement.lang=language;document.documentElement.dataset.theme=theme;
  document.documentElement.dataset.motion=reducedMotion?'reduced':'full';
  languageButton.textContent=tr('EN','中文');
  themeButton.textContent=theme==='dark'?'☾':'☀';themeButton.setAttribute('aria-label',tr('切换明暗主题','Switch light/dark theme'));
  for(const node of [languageButton,themeButton])node.disabled=locked;
  document.querySelector('#footer-note').textContent=tr('独立探索 · 非正式实验预览','Independent exploration · Research preview only');
  syncDesign();
}
function screen(name, className='') {app.replaceChildren();app.dataset.screen=name;app.className=className;syncDesign();return app;}
function heading(eyebrow,title,description,parent=app) {
  el('div',eyebrow,parent,'eyebrow');const h=el('h1',title,parent);h.tabIndex=-1;
  if(description)el('p',description,parent,'lede');return h;
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const extraDelay=(ms,signal)=>new Promise((resolve,reject)=>{if(signal.aborted){reject(Error('interrupted'));return;}const finish=()=>{signal.removeEventListener('abort',cancel);resolve();};const timer=setTimeout(finish,ms);const cancel=()=>{clearTimeout(timer);signal.removeEventListener('abort',cancel);reject(Error('interrupted'));};signal.addEventListener('abort',cancel,{once:true});});
function actions(parent=app) {return el('div',undefined,parent,'actions');}
function exitButton(parent=app) {button(tr('退出挑战','Exit challenge'),exit,parent,'quiet exit','exit');}
function progress(parent=app,practice=false,phase='') {
  const line=el('div',undefined,parent,'game-progress');
  const count=session.responses.length;
  el('span',practice?tr('练习 · 不计入结果','PRACTICE · NOT SCORED'):tr(`第 ${Math.min(count+1,target)} / ${target} 轮`,`ROUND ${Math.min(count+1,target)} / ${target}`),line,'eyebrow');
  el('span',phase,line,'muted');
  const track=el('div',undefined,parent,'round-track');track.setAttribute('aria-label',tr(`已完成 ${count} 轮`,`Completed ${count} rounds`));
  for(let index=0;index<target;index++){const part=el('i',undefined,track,index<count?'done':'');if(index===count&&!practice)part.classList.add('current');}
}
function landing() {
  controller?.abort();controller=null;session=null;busy=false;startGeneration++;consentMode=null;exitRestart=null;settings();screen('landing','landing');
  const hero=el('div',undefined,app,'hero');const copy=el('div',undefined,hero,'hero-copy');
  heading('THE WAITING LAB  /  01',tr('你的时间感，可靠吗？','How reliable is your sense of time?'),tr('同样是等待，为什么有时飞快，有时漫长？用直觉探索你的等待感知。','Why does one wait fly by while another drags on? Explore how waiting feels to you.'),copy);
  el('p','Time is measured. Waiting is felt.',copy,'tagline');
  const art=el('div',undefined,hero,'hero-art');art.setAttribute('aria-hidden','true');
  for(const [index,text] of ['01','02','03'].entries()){const orbit=el('div',undefined,art,`orbit orbit-${index}`);el('span',text,orbit);}
  const center=el('div',undefined,art,'orbit-center');el('span','◉',center);el('small','TIME / FEEL',center);
  const choices=el('div',undefined,app,'challenge-grid');
  for(const item of [{mode:'simple',number:'01',name:tr('快速挑战','Quick challenge'),length:tr('12 轮 · 约 3–4 分钟','12 rounds · about 3–4 min'),copy:tr('凭第一感觉，解锁你的等待感知报告。','Follow your intuition and unlock your waiting profile.')},{mode:'full',number:'02',name:tr('深度探索','Deep exploration'),length:tr('20 轮 · 约 6–7 分钟','20 rounds · about 6–7 min'),copy:tr('更多微妙的等待体验，探索更丰富的选择。','Explore subtler waiting experiences and more choices.')}]) {
    const card=button('',()=>consent(item.mode),choices,`challenge-card${item.mode==='simple'?' primary-challenge':''}`,item.mode);el('span',item.number,card,'card-index');el('strong',item.name,card);el('span',item.length,card,'card-time');el('span',item.copy,card,'card-copy');el('span','↗',card,'card-arrow');
  }
  if(extraOptions.length){const section=el('section',undefined,app,'beta-extras');el('h2',tr('Beta Extra · 实验室附加测试','Beta Extra · Lab experiments'),section);el('p',tr('独立于标准挑战的可选体验，不影响你的等待类型报告。','Optional experiments, separate from the main challenge. They do not affect your waiting profile.'),section,'muted');const grid=el('div',undefined,section,'challenge-grid');for(const item of extraOptions){const card=button('',()=>consent(item.mode),grid,'challenge-card',item.mode);el('span','BETA',card,'card-index');el('strong',tr(...item.title),card);el('span',tr(...item.length),card,'card-time');el('span',tr(...item.description),card,'card-copy');}}
  el('p',tr('无需登录 · 无正确答案 · 仅模拟任务 · 不上传科研数据','No sign-in · No correct answers · Simulated tasks only · No research uploads'),app,'privacy-line');
  if(healthUI)button(tr('检测运行环境','Check Timing Environment'),()=>{controller?.abort();controller=new AbortController();settings(true);screen('timing-health','center-screen timing-health');healthUI.showTimingHealth(app,controller.signal,tr,landing);},app,'quiet timing-link','timing-check');
}
function consent(mode) {
  consentMode=mode;screen('consent','center-screen');heading(tr('开始之前','BEFORE YOU BEGIN'),tr('一次关于等待的探索','An exploration of waiting'),tr('这是一场演示体验，不是正式研究，也不是心理测验。','This is a demo experience, not a formal study or psychological assessment.'));
  const panel=el('div',undefined,app,'info-panel');
  const extra=extraOptions.find(item=>item.mode===mode);if(extra)el('p',tr(...extra.length),panel);
  for(const text of [tr('每轮观看三个未知时长的模拟任务，并选择感觉最快与最慢的动画。','Watch three simulated tasks of unknown duration, then choose which felt quickest and slowest.'),tr('本次选择与计时记录仅保存在当前页面内存，不上传。你可以随时退出。','Choices and timings stay in this page’s memory and are not uploaded. You may exit anytime.'),tr('结果反映本次体验，不用于人格诊断或心理测量。','Results describe this experience only, not personality or mental health.')])el('p',text,panel);
  const row=actions();button(tr('同意并继续','Agree and continue'),()=>start(mode),row,'primary','agree');button(tr('返回','Back'),landing,row,'secondary');
}
async function start(mode) {
  if(busy)return;busy=true;settings(true);const generation=++startGeneration;let created;try{const pending=makeSession(mode,language,gameProtocol);created=pending instanceof Promise?await pending:pending;}catch{if(generation===startGeneration)landing();return;}if(generation!==startGeneration)return;session=created;target=created.extra?created.trials.length:mode==='simple'?12:20;
  created.presentation={theme,reducedMotion,sceneVersion:gameProtocol.parameters.sceneVersion,uiVersion:created.parameters.presentationVersion??'0.6.3-r1',tutorialShownAt:performance.now()};
  try{created.configHash=await (created.extra?hashProtocol(created):hashProtocol());}catch{if(generation===startGeneration&&session===created)landing();return;}if(session!==created)return;
  screen('tutorial','center-screen');heading(tr('挑战指南','HOW TO PLAY'),tr('只需要相信直觉','Trust your intuition'),created.extra?tr('不要计时，也不必寻找规律。','No need to count time or look for patterns.'):tr('先做一次短练习。不要计时，也不必寻找规律。','Try one short practice round. No need to count time or look for patterns.'));
  const steps=el('div',undefined,app,'tutorial-steps');
  if(created.extra&&created.parameters.extraRatingsEnabled)el('p',tr('排序后可选择补充体验评分，所有问题均可跳过。','After ranking, optional experience ratings can all be skipped.'),app,'muted');
  for(const [index,pair] of [[tr('观看 A、B、C','Watch A, B, C'),roundBoard?tr('三张卡片同屏，任务依次运行。','Three cards stay on screen; tasks run one at a time.'):tr('三个任务依次出现。','Three tasks play in sequence.')],[tr('选出感觉最快','Choose the quickest'),tr('凭感觉点选一张卡片。','Tap the card that felt quickest.')],[tr('再选感觉最慢','Choose the slowest'),tr('如果无法区分，也可以跳过判断。','If indistinguishable, you can say so.')]].entries()){
    const step=el('div',undefined,steps,'tutorial-step');el('span',`0${index+1}`,step,'card-index');el('strong',pair[0],step);el('p',pair[1],step);
  }
  const row=actions();if(created.extra)button(tr('开始实验','Start experiment'),intro,row,'primary','start-extra');else button(tr('开始练习','Start practice'),()=>play(true),row,'primary','practice');exitButton(row);busy=false;
}
function exit() {
  if(!session){landing();return;}
  if(app.dataset.screen==='exit')return;
  const from=app.dataset.screen,wasPlaying=busy,wasLocked=themeButton.disabled,restart=exitRestart,stash={screen:from,className:app.className,children:[...app.childNodes]};
  controller?.abort();busy=false;screen('exit','center-screen');settings(true);heading(tr('暂停探索','LEAVE CHALLENGE'),tr('要结束本次挑战吗？','End this challenge?'),tr('未完成的轮次不会产生有效排序。退出后，本页中的演示记录将被清除。','An unfinished round will not produce a valid ranking. Leaving clears this page’s demo records.'));
  const cancel=()=>{if(from==='report'){showReport(true);return;}if(wasPlaying&&restart){if(!wasLocked)settings(false);restart();return;}app.replaceChildren(...stash.children);app.dataset.screen=stash.screen;app.className=stash.className;settings(wasLocked);syncDesign();};
  const row=actions();button(tr('取消退出','Cancel exit'),cancel,row,'secondary','cancel-exit');button(tr('确认退出','Confirm exit'),landing,row,'primary','confirm-exit');
  if(reportReady(session.responses.length))button(tr('查看已有报告','View existing report'),()=>showReport(),row,'secondary','view-report');if(isExtra())button(tr('继续实验','Resume experiment'),intro,row,'secondary','resume');
}
function intro() {
  if(directRounds&&session.responses.length<target){attempt=0;busy=false;play(false);return;}
  busy=false;attempt=0;screen('intro','center-screen');const count=session.responses.length;
  progress(app,false,tr('准备就绪','READY'));
  heading(tr('下一次等待','NEXT EXPERIENCE'),tr('相信你的第一感觉。','Trust your first impression.'),count===12?tr('报告已经解锁。也可以继续探索。','Your report is unlocked. Continue exploring if you like.'):tr('不必刻意计时或寻找标准答案。','No need to time it or look for a correct answer.'));
  const row=actions();
  if(count<target)button(tr('开始下一轮','Start next round'),()=>play(false),row,'primary','next-round');
  if(reportReady(count)){button(tr('查看报告','View report'),showReport,row,'secondary','view-report');if(target===12&&count===12)button(tr('继续深度探索','Explore 8 more rounds'),()=>{session.extensionContinuedAt??=[];session.extensionContinuedAt.push({at:performance.now(),round:session.responses.length});target=20;intro();},row,'secondary','extend');}
  exitButton(row);
}
function taskScreen(condition,practice) {
  screen('stimulus','game-screen');progress(app,practice,tr('观察中','OBSERVE'));
  const title=el('div',undefined,app,'stimulus-heading');
  const text=el('div',undefined,title);el('h1',tr('感受这一次等待。','Feel this wait.'),text);el('p',tr('不必刻意数秒，凭你的第一感觉。',"Don't count seconds; trust your first impression."),text,'wait-instruction');
  const position=el('div',undefined,title,'sequence');for(const label of LABELS)el('span',label,position,label===condition.label?'selected':'');
  const render=renderScene(app,condition,language);const row=actions();exitButton(row);return render;
}
function gapScreen(practice,next) {
  screen('gap','game-screen');progress(app,practice,tr('准备中','GET READY'));
  const gap=el('div',undefined,app,'gap-panel');el('span',next,gap,'stimulus-letter');el('p',tr('下一段动画','Next animation'),gap,'muted');exitButton(actions());
}
async function play(practice) {
  if(busy||!session)return;busy=true;if(characterRelease())settings(true);const owned=session;controller=new AbortController();const signal=controller.signal;exitRestart=()=>{busy=false;attempt=0;play(practice);};
  const original=owned.trials[owned.responses.length];
  const trial=practice?{...original,scene:'install',conditions:original.conditions.map(condition=>({...condition,scene:'install',durationMs:owned.parameters.tutorialMs}))}:original;
  if(!trial){intro();return;}
  if(practice)owned.presentation.tutorialStartedAt=performance.now();
  const runs=[];let hidden=false;const visibility=()=>{if(document.hidden)hidden=true;};document.addEventListener('visibilitychange',visibility);
  const check=()=>{if(signal.aborted||document.hidden||hidden||session!==owned)throw Error(directRounds&&(document.hidden||hidden)?'visibility':'interrupted');};
  try {
    let board=null;
    if(roundBoard){screen('stimulus','game-screen board-screen');progress(app,practice,tr('观察中','OBSERVE'));board=roundBoard(app,trial,language,renderScene);exitButton(actions());}
    for(const [index,condition] of trial.conditions.entries()) {
      check();let render;if(board&&directRounds){if(characterRelease())board.prepare(condition.label);let activeRender;render=frame=>{activeRender??=board.start(condition.label);return activeRender(frame);};}else render=board?board.start(condition.label):taskScreen(condition,practice);const result=await playRun(condition,render,signal,owned.parameters);runs.push(result);board?.finish(condition.label);
      await (board||owned.extra?extraDelay(owned.parameters.completionMs,signal):delay(owned.parameters.completionMs));check();
      if(index<2){if(board)board.gap();else gapScreen(practice,trial.conditions[index+1].label);await (board||owned.extra?extraDelay(owned.parameters.gapMs,signal):delay(owned.parameters.gapMs));check();}
    }
    busy=false;if(!practice&&runs.some(run=>!run.quality.timingValid))throw Error(directRounds?runs.find(run=>!run.quality.timingValid).quality.diagnostic?.reason??'timing':'timing');answer(trial,runs,practice,board);
  } catch(error) {
    if(session!==owned||signal.aborted){if(owned.extra&&!practice)rememberInterruption(owned,{orderIndex:trial.orderIndex,reason:'abort',runs});return;}busy=false;screen('interrupted','center-screen');heading(tr('技术中断','TECHNICAL INTERRUPTION'),tr('这一轮需要重新体验','This round was interrupted'),tr('本轮不会生成有效排序。','No valid ranking will be saved for this attempt.'));
    if(directRounds){const reasons={'initial-render':tr('首次渲染延迟','Initial render delay'),'frame-scheduling':tr('帧调度异常','Frame scheduling delay'),'message-delay':tr('消息延迟','Message delay'),'completion-render':tr('完成渲染延迟','Completion render delay'),'worker-error':tr('Worker 异常','Worker error'),unknown:tr('原因尚未确定','Unknown cause'),visibility:tr('页面离开前台','Page left the foreground'),'task-timing':tr('任务计时偏差','Task timing deviation'),'visual-timing':tr('画面或消息调度延迟','Display or message scheduling delay'),'worker-startup':tr('动画资源启动失败或超时','Animation startup failure or timeout'),watchdog:tr('动画响应超时','Animation response timeout'),'task-worker':tr('任务 Worker 异常','Task Worker error'),'feedback-worker':tr('反馈 Worker 异常','Feedback Worker error'),'worker-message':tr('Worker 消息异常','Worker message error'),'feedback-reject':tr('反馈协议拒绝','Feedback protocol rejection'),'feedback-message':tr('反馈消息异常','Feedback message error'),'task-message':tr('任务消息异常','Task message error'),'task-terminal':tr('任务未成功完成','Task did not complete successfully'),'renderer-error':tr('画面渲染异常','Rendering error')};const classified=healthUI?error.diagnostic?.reason??error.message:error.message;const reason=Object.hasOwn(reasons,classified)?classified:'other';owned.lastInterruption={reason,flags:[error.diagnostic,...runs.filter(run=>!run.quality.timingValid).map(run=>run.quality.diagnostic)].filter(Boolean)};const note=el('p',tr('原因：','Reason: ')+(reasons[reason]??tr('其他技术异常','Other technical interruption')),app,'muted');note.id='interruption-reason';note.dataset.reason=reason;if(healthUI)healthUI.copyButton(app,owned.lastInterruption,tr);}
    if(!practice)rememberInterruption(owned,{orderIndex:trial.orderIndex,reason:error.message,runs,...(healthUI?{timingPhases:error.timingPhases}: {})});
    const row=actions();if(attempt===0)button(tr('重试整轮','Retry round'),()=>{attempt++;play(practice);},row,'primary','retry-round');
    button(tr('跳过此轮','Skip round'),()=>{if(app.dataset.screen!=='interrupted')return;if(!practice)record(trial,{status:'invalid',runs});intro();},row,'secondary','skip-round');exitButton(row);
  } finally {document.removeEventListener('visibilitychange',visibility);}
}
function record(trial,response) {
  const row={orderIndex:trial.orderIndex,questionId:trial.questionId,block:trial.block,scene:trial.scene,protocol:session.protocol,protocolHash:session.configHash,recordedAtMono:performance.now(),...response};session.responses.push(row);
  document.dispatchEvent(new CustomEvent('cg:trial-recorded',{detail:{orderIndex:row.orderIndex,questionId:row.questionId,scene:row.scene,protocol:row.protocol,status:row.status,groups:row.groups,runs:row.runs.map(run=>({label:run.label,scene:run.scene,durationMs:run.durationMs,visibleElapsedMs:run.visibleElapsedMs,taskElapsedMs:run.taskElapsedMs,completionLatencyMs:run.completionLatencyMs,timingValid:run.quality.timingValid,precomplete:run.precompleteProgress,complete:run.trace.at(-1)?.progress===1,actualActivityHz:run.actualActivityHz,...(characterRelease()?{diagnostic:run.quality.diagnostic}: {})}))}}));
  if(characterRelease())row.runs=row.runs.map(compactRun);
}
function answer(trial,runs,practice,board=null) {
  const started=performance.now();let fastest=null,slowest=null,groups=null,secondary={},submitted=false,reselectCount=0;
  const submit=(next=intro)=>{if(submitted)return;submitted=true;if(!practice)record(trial,{status:'valid',groups,responseMs:performance.now()-started,fastest,slowest,tie:groups.length===1,reselectCount,secondary,runs});next();};
  if(board){
    app.dataset.screen='answer';app.querySelector('.game-progress .muted').textContent=tr('直觉选择','YOUR IMPRESSION');
    const redrawBoard=()=>{
      board.choose({fastest,slowest,groups,select:label=>{if(groups||label===fastest)return;if(fastest===null)fastest=label;else{slowest=label;groups=ranking(fastest,slowest);}redrawBoard();}});
      board.controls.replaceChildren();const row=actions(board.controls);
      if(!groups)button(tr('这三次感觉差不多',"Can't tell them apart"),()=>{fastest=null;slowest=null;groups=indistinguishable();redrawBoard();},row,'quiet','indistinguishable');
      if(fastest!==null||groups)button(tr('重选','Change choice'),()=>{reselectCount++;fastest=null;slowest=null;groups=null;secondary={};redrawBoard();},row,'quiet','change-choice');
      if(groups){
        if(!practice)metricPanel(trial,secondary,board.controls);
        const navigation=actions(board.controls),count=session.responses.length+1;
        if(practice)button(tr('继续挑战','Continue challenge'),()=>submit(),navigation,'primary','continue');
        else if(count<target){button(tr('开始下一轮','Start next round'),()=>submit(()=>{attempt=0;play(false);}),navigation,'primary','continue');if(reportReady(count))button(tr('查看报告','View report'),()=>submit(showReport),navigation,'secondary','view-report');}
        else button(tr('查看报告','View report'),()=>submit(showReport),navigation,'primary','continue');
      }
    };redrawBoard();if(!board.compact)board.prompt.scrollIntoView({block:'nearest',behavior:'instant'});return;
  }
  const redraw=()=>{
    screen('answer','game-screen');progress(app,practice,tr('直觉选择','YOUR IMPRESSION'));
    const step=fastest===null?1:2;const complete=groups!==null;
    heading(complete?tr('选择已准备','CHOICE READY'):tr(`选择 ${step} / 2`,`CHOICE ${step} / 2`),complete?tr('相信你的第一感觉。','Trust your first impression.'):step===1?tr('哪一次等待感觉最快？','Which wait felt shortest?'):tr('哪一次等待感觉最慢？','Which wait felt longest?'),complete?tr('没有正确答案，继续下一轮。','There is no correct answer. Continue when ready.'):tr('凭感觉选择，不必回想实际秒数。','Go with your impression, not the clock.'));
    const cards=el('div',undefined,app,'answer-grid');
    for(const label of LABELS){const card=button('',()=>{if(complete)return;if(fastest===null){fastest=label;}else if(label!==fastest){slowest=label;groups=ranking(fastest,slowest);}redraw();},cards,'answer-card',`choice-${label}`);el('span',label,card,'answer-letter');el('span',label===fastest?tr('⚡ 最快','⚡ Shortest'):label===slowest?tr('⌛ 最慢','⌛ Longest'):tr(`动画 ${label}`,`Animation ${label}`),card,'answer-caption');card.disabled=complete||label===fastest;card.setAttribute('aria-pressed',String(label===fastest||label===slowest));card.setAttribute('aria-label',label===fastest?tr(`动画 ${label}，已选最快`,`Animation ${label}, chosen quickest`):label===slowest?tr(`动画 ${label}，已选最慢`,`Animation ${label}, chosen slowest`):tr(`选择动画 ${label}`,`Choose animation ${label}`));if(label===fastest)card.classList.add('fastest');if(label===slowest)card.classList.add('slowest');}
    if(complete&&groups.length===1)el('p',tr('已选择：三个动画无法区分。','Selected: the three animations felt indistinguishable.'),app,'choice-note');
    const row=actions();
    if(!complete)button(tr('这三次感觉差不多',"Can't tell them apart"),()=>{fastest=null;slowest=null;groups=indistinguishable();redraw();},row,'quiet','indistinguishable');
    if(fastest!==null||complete)button(tr('重选','Change choice'),()=>{reselectCount++;fastest=null;slowest=null;groups=null;secondary={};redraw();},row,'quiet','change-choice');
    if(complete){if(!practice)metricPanel(trial,secondary);button(tr('继续挑战','Continue challenge'),()=>submit(),actions(),'primary','continue');}
    exitButton(actions());
    queueMicrotask(()=>{const node=document.querySelector('.answer-card:not(:disabled)')||document.querySelector('#continue');node?.focus({preventScroll:true});});
  };redraw();
}
const METRICS={activity:['活动感','Activity'],anxiety:['焦虑感','Anxiety'],trust:['信任感','Trust'],preference:['偏好','Preference'],understanding:['理解度','Understanding'],load:['负荷感','Mental load'],cancel:['取消倾向','Urge to cancel']};
function metricPanel(trial,secondary,parent=app) {
  if(isExtra()){if(!session.parameters.extraRatingsEnabled)return;const panel=el('details',undefined,parent,'metric-panel');el('summary',tr('可选：补充你的体验','Optional: tell us how it felt'),panel);secondary.ratings??={shownAt:performance.now(),answers:{}};for(const label of LABELS)for(const [key,zh,en] of [['impatience','等待时我有多不耐烦？','How impatient did you feel while waiting?'],['confidence','我有多相信系统仍在正常工作？','How confident were you that the system was still working?'],['trust','这个反馈界面有多可信？','How trustworthy did this feedback seem?']]){const group=el('div',undefined,panel,'metric-group');el('p',`${label} · ${tr(zh,en)} (0–6)`,group);const scale=el('div',undefined,group,'scale'),id=`${label}.${key}`;for(let value=0;value<=6;value++){const chip=button(String(value),()=>{const answers=secondary.ratings.answers;if(answers[id]?.value===value)delete answers[id];else answers[id]={value,at:performance.now()};for(const node of scale.children)node.setAttribute('aria-pressed',String(Number(node.textContent)===answers[id]?.value));},scale,'chip');chip.setAttribute('aria-pressed',String(secondary.ratings.answers[id]?.value===value));}}return;}
  if(!trial.metric&&!['Q09','Q10'].includes(trial.questionId))return;
  const panel=el('details',undefined,parent,'metric-panel');el('summary',tr('可选 · 补充感受','Optional · Additional impressions'),panel);
  function chips(label,get,set){const group=el('div',undefined,panel,'metric-group');el('p',label,group);const scale=el('div',undefined,group,'scale');for(const value of [1,2,3,4,5,6,7]){const chip=button(String(value),()=>{set(get()===value?null:value);for(const node of scale.children)node.setAttribute('aria-pressed',String(Number(node.textContent)===get()));},scale,'chip');chip.setAttribute('aria-pressed',String(get()===value));}}
  if(trial.metric){const name=METRICS[trial.metric];chips(tr(`${name[0]}（低 → 高）`,`${name[1]} (low → high)`),()=>secondary[trial.metric],value=>secondary[trial.metric]=value);}
  if(['Q09','Q10'].includes(trial.questionId))for(const label of LABELS)chips(tr(`动画 ${label} 等待感（短 → 长）`,`Animation ${label} perceived wait (short → long)`),()=>secondary.wait?.[label],value=>{secondary.wait??={};secondary.wait[label]=value;});
}
const roles={
 FLOW:['流动追踪者','Flow Tracker','你更常把持续变化的界面判断为较快。即使结束时间未知，一点点推进也可能让等待感觉可控。','Continuous change felt shorter more often. Gradual movement may make uncertain waiting feel more manageable.','安装、渲染或整理数据时，可尝试平滑的长尾指示与简短真实状态。不要在长时间等待时宣称快完成。','Try smooth long-tail feedback with brief real status during setup, rendering or data processing. Do not promise imminent completion.','不代表你在生活中更有耐心或重视秩序。','This does not establish patience or preference for order.','I02',1],
 MOMENTUM:['动量探索者','Momentum Explorer','你较多把较早出现明显推进的界面感觉为较快。立即响应可能更符合你的直觉。','Early visible advancement often felt shorter. Immediate feedback may suit your impression.','可尝试快速启动反馈，随后保留长期处理空间。快速封顶也可能带来落差。','Try a responsive start followed by reserved space for later processing. Early saturation may also disappoint.','不推断一般性冲动或行动力。','This does not establish impulsivity or initiative.','I02',1],
 ACTIVITY:['活动捕捉者','Activity Seeker','动态处理信息更常让你感觉任务过得快。界面变化本身或许形成了正在工作的线索。','Dynamic information often felt shorter. Change itself may signal ongoing work.','可尝试安装式日志、组件活动和状态摘要；总任务量未知时也能显示真实活动。','Try installer-style logs, component activity and status summaries even when total work is unknown.','不能判断你焦虑更高或容易分心。','This does not establish anxiety or distractibility.','I03',5],
 RHYTHM:['节奏观察者','Rhythm Observer','本次多轮高频更新相对较少更新更常被选为较快。','In this session frequent updates felt shorter more often than less frequent updates.','持续更新可能形成连续感，过快也可能妨碍阅读；可尝试安全的密集更新。','Ongoing updates may create continuity, but excessive speed can impair reading. Try safe, frequent updates.','并非越快越好，也不代表一般性注意力。','This does not mean faster is always better or measure attention.','I03',15],
 CLARITY:['清晰解读者','Clarity Seeker','你更常选择易理解、贴近任务的提示。知道系统正在做什么可能比单纯看到变化更适合你。','Readable, task-related cues often felt shorter. Knowing what is happening may suit you more than change alone.','可尝试准确简洁的校验、准备输出等状态，避免披露不必要的路径或编号。','Try concise real verification or output preparation messages without unnecessary paths or identifiers.','不能推断理解能力或一般人格。','This does not assess comprehension or personality.','I02',5],
 SIGNAL:['符号感知者','Signal Reader','部分对照中技术标记、路径或编号变化更常被你感觉为较快。动态符号可能形成活动感。','Technical markers or changing identifiers often felt shorter. Dynamic symbols may convey activity.','可尝试真实技术日志，等宽字体、稳定布局、适量滚动，支持安静模式。','Try real technical logs with monospace text, stable layout, moderate scrolling and a quiet option.','不能判断你是否读懂信息或推断技术能力。','This does not establish understanding or technical ability.','I03',10],
 MINIMAL:['极简专注者','Minimalist','你更常把简洁、信息较少的界面判断为较快。密集变化未必是你需要的。','Simpler feedback with less information often felt shorter. Dense change may not suit you.','可尝试单一活动指示与必要时变化的真实状态，复杂日志按需展开。','Try a single indicator and meaningful status changes, with detailed logs on demand.','不推断内向或低注意力。','This does not establish introversion or low attention.','I01',0],
 HARMONY:['协同感知者','Harmony Explorer','一些对照中进度与活动同时提供更常被你感觉为较快。一种信号减弱时，另一种可能帮助形成持续工作感。','Combined progress and activity often felt shorter. One cue may help when another weakens.','可尝试进度趋缓时显示最新有效活动，总量未知时明确说明；任务完成即时终止。','Try showing recent real activity as progress slows, clearly noting unknown work and stopping immediately on completion.','不能证明统计协同或一般性多任务能力。','This does not prove statistical synergy or multitasking ability.','I03','adaptive'],
 MIXED:['综合探索者','Mixed Explorer','本次选择随反馈形式变化，没有单一可靠胜出。不同场景可能需要不同等待提示。','Choices varied across feedback types; no single reliable winner emerged. Different tasks may need different cues.','可尝试平滑指示与低频相关活动，在完整版进一步探索。','Try smooth feedback with occasional relevant activity and explore further in the full challenge.','不强行给你贴单一标签。','No single label is warranted.','I02',1],
 INSUFFICIENT:['尚待探索','Still Exploring','能区分的相关对照不足。本次已有观察仍可保留，不强行判定类型。','There is not enough distinct evidence for a profile. Existing observations are still useful.','可以尝试中性界面，或继续探索更多对照。','Try a neutral example or explore more comparisons.','无法区分不是失败，不代表低稳定度。','Ties are not failures and do not imply low stability.','I02',1]
};
const roleText=(id,index=0)=>roles[id][index+(language==='zh'?0:1)];
const disclaimer=()=>tr('这是根据你本次选择生成的等待体验画像，不是经过验证的人格或心理健康测评。','This is a descriptive profile based on your choices in this session, not a validated personality or mental-health assessment.');
function saveCard(stats){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=720;const ctx=canvas.getContext('2d');ctx.fillStyle='#13222b';ctx.fillRect(0,0,1080,720);ctx.fillStyle='#74d6be';ctx.font='bold 30px sans-serif';ctx.fillText('CHRONOGESTALT / TIME IS FELT',64,75);ctx.fillStyle='#f3f6f1';ctx.font='bold 58px sans-serif';ctx.fillText(roleText(stats.role),64,170,950);ctx.font='30px sans-serif';ctx.fillText(tr(`完成 ${stats.completed} · 可区分 ${stats.distinctRounds} · 并列 ${stats.tieRounds}`,`${stats.completed} completed · ${stats.distinctRounds} distinct · ${stats.tieRounds} tied`),64,235,950);ctx.font='28px sans-serif';ctx.fillText(tr('本次选择描述 · 非心理诊断','Description of this session · Not a psychological diagnosis'),64,610,950);ctx.fillText(stats.reportVersion,64,670);canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='ChronoGestalt-result.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);},'image/png');
}
function showReport(refresh=false){
 if(!session||!reportReady(session.responses.length))return;const isRefresh=refresh===true,mode=session.mode,posterOpen=isRefresh&&app.querySelector('#save-card')?.getAttribute('aria-expanded')==='true';controller?.abort();screen('report','report-screen');settings();if(isExtra()){const valid=session.responses.filter(row=>row.status==='valid'),ties=valid.filter(row=>row.tie).length;heading('BETA EXTRA',tr('本次体验回顾','Your experiment experience'),tr('结果仅描述本次体验，不影响等待类型报告。','These observations describe this experience only and do not affect your waiting profile.'));el('p',tr(`完成 ${valid.length} 轮 · 可区分 ${valid.length-ties} · 无法区分 ${ties}`,`${valid.length} completed · ${valid.length-ties} distinct · ${ties} indistinguishable`));if(session.parameters.extraRatingsEnabled){const shown=valid.filter(item=>item.secondary?.ratings).length,answered=valid.reduce((sum,item)=>sum+Object.keys(item.secondary?.ratings?.answers??{}).length,0);el('p',tr(`可选体验问题：已答 ${answered} 项 · 跳过 ${shown*9-answered} 项`,`Optional experience items: ${answered} answered · ${shown*9-answered} skipped`),app,'muted');}const row=actions();if(session.responses.length<target)button(tr('继续实验','Resume experiment'),intro,row,'secondary','resume');button(tr('重玩','Play again'),()=>{controller?.abort();controller=null;session=null;busy=false;startGeneration++;settings();consent(mode);},row,'primary','restart-extra');button(tr('返回首页','Return home'),landing,row,'secondary','restart');return;}const stats=makeProfile(session);if(!isRefresh){session.reportShownAt??=[];session.reportShownAt.push({round:session.responses.length,at:performance.now(),version:stats.reportVersion});}
 renderReport(stats,posterOpen);
}
export function renderReport(stats,posterOpen=false){
 controller?.abort();screen('report','report-screen');let idealRunning=false;
 const character=characterRelease(),polished=['0.7.3-preview.2','0.7.3-preview.3'].includes(gameProtocol.version),reportOwner=session;
 const hero=el('div',undefined,app,'report-hero');heading(tr('你的等待感知报告','YOUR WAITING PROFILE'),roleText(stats.role),roleText(stats.role,2),hero);el('div',tr(`完成 ${stats.completed} 轮 · 可区分 ${stats.distinctRounds} · 无法区分 ${stats.tieRounds} · 无效 ${stats.invalidRounds}`,`${stats.completed} completed · ${stats.distinctRounds} distinct · ${stats.tieRounds} tied · ${stats.invalidRounds} invalid`),hero,'report-count');if(stats.secondary.length)el('p',tr('其他倾向：','Other tendencies: ')+stats.secondary.map(id=>roleText(id)).join(' · '),hero);
 const ideal=el('article',undefined,app,'ideal-card report-ideal');el('h2',tr('你的理想等待界面 · 建议示意','Your ideal waiting experience · Example'),ideal);const container=document.createElement('div');const copy=roles[stats.role];const base=stats.role==='MOMENTUM'?EXPERIENCE.questions[2].conditions[0].config:EXPERIENCE.questions[0].conditions[1].config;const config={...base,activity:copy[8],frequency:copy[9]};if(stats.role==='HARMONY'){Object.assign(config,EXPERIENCE.questions[2].conditions[2].config,{activity:copy[8],frequency:copy[9]});}const preview={scene:'install',config:idealConfig?idealConfig(stats.role,config):config};renderScene(container,preview,language);button(tr('播放模拟示例','Play simulated example'),async()=>{if(reducedMotion){container.replaceChildren();renderScene(container,preview,language);el('p',tr('已减少动效：静态示意。','Reduced motion: static example.'),container);return;}controller?.abort();controller=new AbortController();container.replaceChildren();const seeds=crypto.getRandomValues(new Uint32Array(3));try{const signal=controller.signal,condition={...preview,durationMs:5000+seeds[0]%4001,taskSeed:seeds[1],strategySeed:seeds[2],logSeed:seeds[1]^seeds[2]},prepared=prepareIdeal?await prepareIdeal(condition):condition;if(!signal.aborted)await playRun(prepared,renderScene(container,prepared,language),signal,gameProtocol.parameters);}catch{}},ideal,'secondary','replay-ideal');ideal.append(container);el('h3',tr('为什么值得尝试','Why it may suit you'),ideal);const evidence=stats.rows.find(row=>row.id===stats.role);if(evidence?.nSeen){el('p',tr(`来自 ${evidence.nSeen} 轮相关对照，其中 ${evidence.nPos} 轮支持这一方向。`,`${evidence.nSeen} relevant rounds, including ${evidence.nPos} supporting this direction.`),ideal);}el('p',roleText(stats.role,4),ideal);el('p',roleText(stats.role,6),ideal);
 const dims=el('div',undefined,app,'dimension-grid');for(const row of stats.rows){const card=el('article',undefined,dims,'dimension-card');el('h2',roleText(row.id),card);el('strong',row.total?`${row.wins}/${row.total}`:'—',card,'dimension-number');el('p',row.total?tr(`较快的成对选择 · ${row.nSeen} 轮；${row.ties} 次并列`,`Quicker pairwise choices · ${row.nSeen} rounds; ${row.ties} ties`):tr('相关观测不足','Insufficient observations'),card,'muted');if(row.nSeen){const details=el('details',undefined,card);el('summary',tr('逐轮观察','Round observations'),details);for(const item of row.rounds)el('p',tr(`第 ${item.orderIndex+1} 轮：较快 ${item.wins} / ${item.wins+item.losses+item.ties}，并列 ${item.ties}`,`Round ${item.orderIndex+1}: shorter ${item.wins} / ${item.wins+item.losses+item.ties}, ties ${item.ties}`),details);}}if(stats.observations?.length){const details=el('details',undefined,app,'dimension-card');el('summary',tr('独立观察（不计入角色）','Separate observations (not scored as roles)'),details);for(const item of stats.observations)el('p',tr(`第 ${item.orderIndex+1} 轮：${item.description?.[0]??item.label} 感觉最快。${item.midVsLow===undefined?'':`中频相对低频${item.midVsLow?'较快':'较慢'}，相对高频${item.midVsHigh?'较快':'较慢'}。`}`,`Round ${item.orderIndex+1}: ${item.description?.[1]??item.label} felt shortest.${item.midVsLow===undefined?'':` Moderate frequency felt ${item.midVsLow?'shorter':'longer'} than low and ${item.midVsHigh?'shorter':'longer'} than high.`}`),details);}el('p',disclaimer(),app,'privacy-line');el('p',tr('成对选择不是独立样本，建议示意未经验证。','Pairwise choices are not independent samples; the example is not validated.'),app,'privacy-line');
 const row=actions();const saveButton=button(tr('保存结果卡片','Save result card'),character?()=>{}:()=>saveCard(stats),row,'primary','save-card');if(character){saveButton.disabled=true;if(posterOpen)saveButton.setAttribute('aria-expanded','true');}if(session&&session.responses.length<20)button(tr('继续深度探索','Continue exploring'),()=>{controller?.abort();session.extensionContinuedAt??=[];session.extensionContinuedAt.push({at:performance.now(),round:session.responses.length});target=20;intro();},row,'secondary','extend');button(tr('重新挑战','Challenge again'),()=>{controller?.abort();landing();},row,'secondary','restart');
 if(character){if(polished){container.className='ideal-display';container.dataset.activity=preview.config.activity;if(stats.role==='MINIMAL'){container.classList.add('ideal-details-hidden');const details=el('button',tr('展开技术详情','Show technical details'),ideal,'secondary');details.type='button';details.setAttribute('aria-expanded','false');container.before(details);details.onclick=()=>{const hidden=container.classList.toggle('ideal-details-hidden');details.setAttribute('aria-expanded',String(!hidden));details.textContent=hidden?tr('展开技术详情','Show technical details'):tr('收起技术详情','Hide technical details');};}}settings();const reportHero=hero,reportLanguage=language,playButton=ideal.querySelector('#replay-ideal'),controls=el('div',undefined,ideal,'ideal-controls');ideal.insertBefore(controls,container);controls.append(playButton);playButton.textContent=tr('开始 / 重播','Start / Replay');button(polished?tr('停止模拟','Stop simulation'):tr('暂停','Pause'),()=>{if(!idealRunning)return;controller?.abort();idealRunning=false;simulationStatus.textContent=polished?tr('已停止；重播将开始新的模拟。','Stopped; replay starts a new simulation.'):tr('已暂停；重播将开始新的模拟。','Paused; replay starts a new simulation.');},controls,'secondary','pause-ideal');button(tr('结束模拟','End simulation'),()=>{controller?.abort();idealRunning=false;container.replaceChildren();renderScene(container,preview,language);simulationStatus.textContent=tr('已结束。','Ended.');},controls,'secondary','end-ideal');const simulationStatus=el('div',tr('由你主动开始。','Start when you are ready.'),ideal,'muted');simulationStatus.setAttribute('role','status');controls.after(simulationStatus);playButton.onclick=async()=>{controller?.abort();const current=new AbortController();controller=current;idealRunning=true;container.replaceChildren();simulationStatus.textContent=tr('模拟运行中。','Simulation running.');try{const seeds=crypto.getRandomValues(new Uint32Array(3)),condition={...preview,durationMs:5000+seeds[0]%4001,taskSeed:seeds[1],strategySeed:seeds[2],logSeed:seeds[1]^seeds[2]},prepared=prepareIdeal?await prepareIdeal(condition):condition;if(current.signal.aborted||controller!==current)return;const result=await playRun(prepared,renderScene(container,prepared,reportLanguage),current.signal,gameProtocol.parameters);if(controller===current&&!current.signal.aborted){idealRunning=false;simulationStatus.textContent=result.quality.timingValid?tr('模拟完成。','Simulation complete.'):tr('模拟计时异常。','Simulation timing was irregular.');}}catch{if(controller===current){idealRunning=false;if(!current.signal.aborted)simulationStatus.textContent=tr('模拟中断，可重播。','Simulation interrupted; replay is available.');}}};import('./character-report.mjs').then(async module=>{const profiles=await module.loadProfiles();if(session===reportOwner&&reportHero.isConnected&&language===reportLanguage)module.renderCharacterContent(app,stats,reportLanguage,!!reportOwner&&reportOwner.responses.slice(12).some(response=>response.status==='valid'),profiles,posterOpen);}).catch(()=>{if(reportHero.isConnected)el('p',tr('长篇报告暂时无法加载，请重试。','Long report could not load; please try again.'),reportHero);});}
}
function rerenderForLanguage(){const current=app.dataset.screen;if(current==='landing'){landing();return;}if(current==='consent'&&consentMode){consent(consentMode);return;}if(current==='report'&&session){showReport(true);return;}settings();}
languageButton.onclick=()=>{if(languageButton.disabled)return;language=language==='zh'?'en':'zh';designUI?.saveLanguage?.(language);settings();rerenderForLanguage();};themeButton.onclick=()=>{if(themeButton.disabled)return;theme=theme==='dark'?'light':'dark';designUI?.saveTheme?.(theme);settings();};
document.querySelector('.brand').onclick=event=>{event.preventDefault();if(session)exit();else landing();};
if(!import.meta.url.includes('/preview-'))landing();
