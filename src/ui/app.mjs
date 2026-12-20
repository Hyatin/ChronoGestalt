import {createSession, canFinish} from '../experiments/session.mjs';
import {EXPERIENCE, experienceHash} from '../experiments/experience.mjs';
import {LABELS, ranking, indistinguishable, impressions} from './game-model.mjs';
import {sceneView} from './scene.mjs';
import {runStimulus} from './run.mjs';

const app = document.querySelector('#app');
const languageButton = document.querySelector('#language');
const themeButton = document.querySelector('#theme');
const motionButton = document.querySelector('#motion');
let language = 'zh', session = null, controller = null, attempt = 0, target = 12, busy = false;
let theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
let reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tr = (zh,en) => language === 'zh' ? zh : en;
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
  motionButton.textContent=reducedMotion?'—':'≈';motionButton.setAttribute('aria-pressed',String(reducedMotion));motionButton.setAttribute('aria-label',tr('减少动态效果','Reduce motion'));
  for(const node of [languageButton,themeButton,motionButton])node.disabled=locked;
  document.querySelector('#footer-note').textContent=tr('独立探索 · 非正式实验预览','Independent exploration · Research preview only');
}
function screen(name, className='') {app.replaceChildren();app.dataset.screen=name;app.className=className;return app;}
function heading(eyebrow,title,description,parent=app) {
  el('div',eyebrow,parent,'eyebrow');const h=el('h1',title,parent);h.tabIndex=-1;
  if(description)el('p',description,parent,'lede');return h;
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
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
  controller?.abort();session=null;busy=false;settings();screen('landing','landing');
  const hero=el('div',undefined,app,'hero');const copy=el('div',undefined,hero,'hero-copy');
  heading('THE WAITING LAB  /  01',tr('你的时间感，可靠吗？','How reliable is your sense of time?'),tr('同样是等待，为什么有时飞快，有时漫长？用直觉探索你的等待感知。','Why does one wait fly by while another drags on? Explore how waiting feels to you.'),copy);
  el('p','Time is measured. Waiting is felt.',copy,'tagline');
  const art=el('div',undefined,hero,'hero-art');art.setAttribute('aria-hidden','true');
  for(const [index,text] of ['01','02','03'].entries()){const orbit=el('div',undefined,art,`orbit orbit-${index}`);el('span',text,orbit);}
  const center=el('div',undefined,art,'orbit-center');el('span','◉',center);el('small','TIME / FEEL',center);
  const choices=el('div',undefined,app,'challenge-grid');
  for(const item of [{mode:'simple',number:'01',name:tr('快速挑战','Quick challenge'),length:tr('12 轮 · 约 3–4 分钟','12 rounds · about 3–4 min'),copy:tr('凭第一感觉，解锁你的等待感知报告。','Follow your intuition and unlock your waiting profile.')},{mode:'full',number:'02',name:tr('深度探索','Deep exploration'),length:tr('20 轮 · 约 6–7 分钟','20 rounds · about 6–7 min'),copy:tr('更多微妙的等待体验，探索更丰富的选择。','Explore subtler waiting experiences and more choices.')}]) {
    const card=button('',()=>consent(item.mode),choices,'challenge-card',item.mode);el('span',item.number,card,'card-index');el('strong',item.name,card);el('span',item.length,card,'card-time');el('span',item.copy,card,'card-copy');el('span','↗',card,'card-arrow');
  }
  el('p',tr('无需登录 · 无正确答案 · 仅模拟任务 · 不上传科研数据','No sign-in · No correct answers · Simulated tasks only · No research uploads'),app,'privacy-line');
}
function consent(mode) {
  screen('consent','center-screen');heading(tr('开始之前','BEFORE YOU BEGIN'),tr('一次关于等待的探索','An exploration of waiting'),tr('这是一场演示体验，不是正式研究，也不是心理测验。','This is a demo experience, not a formal study or psychological assessment.'));
  const panel=el('div',undefined,app,'info-panel');
  for(const text of [tr('每轮观看三个未知时长的模拟任务，并选择感觉最快与最慢的动画。','Watch three simulated tasks of unknown duration, then choose which felt quickest and slowest.'),tr('本次选择与计时记录仅保存在当前页面内存，不上传。你可以随时退出。','Choices and timings stay in this page’s memory and are not uploaded. You may exit anytime.'),tr('结果反映本次体验，不用于人格诊断或心理测量。','Results describe this experience only, not personality or mental health.')])el('p',text,panel);
  const row=actions();button(tr('同意并继续','Agree and continue'),()=>start(mode),row,'primary','agree');button(tr('返回','Back'),landing,row,'secondary');
}
async function start(mode) {
  const created=createSession(mode,language,EXPERIENCE);session=created;target=mode==='simple'?12:20;settings(true);
  created.presentation={theme,reducedMotion,sceneVersion:EXPERIENCE.parameters.sceneVersion,uiVersion:'0.6.3-r1',tutorialShownAt:performance.now()};
  created.configHash=await experienceHash();if(session!==created)return;
  screen('tutorial','center-screen');heading(tr('挑战指南','HOW TO PLAY'),tr('只需要相信直觉','Trust your intuition'),tr('先做一次短练习。不要计时，也不必寻找规律。','Try one short practice round. No need to count time or look for patterns.'));
  const steps=el('div',undefined,app,'tutorial-steps');
  for(const [index,pair] of [[tr('观看 A、B、C','Watch A, B, C'),tr('三个任务依次出现。','Three tasks play in sequence.')],[tr('选出感觉最快','Choose the quickest'),tr('凭感觉点选一张卡片。','Tap the card that felt quickest.')],[tr('再选感觉最慢','Choose the slowest'),tr('如果无法区分，也可以跳过判断。','If indistinguishable, you can say so.')]].entries()){
    const step=el('div',undefined,steps,'tutorial-step');el('span',`0${index+1}`,step,'card-index');el('strong',pair[0],step);el('p',pair[1],step);
  }
  const row=actions();button(tr('开始练习','Start practice'),()=>play(true),row,'primary','practice');exitButton(row);
}
function exit() {
  if(!session){landing();return;}
  controller?.abort();busy=false;screen('exit','center-screen');heading(tr('暂停探索','LEAVE CHALLENGE'),tr('要结束本次挑战吗？','End this challenge?'),tr('未完成的轮次不会产生有效排序。退出后，本页中的演示记录将被清除。','An unfinished round will not produce a valid ranking. Leaving clears this page’s demo records.'));
  const row=actions();button(tr('确认退出','Confirm exit'),landing,row,'primary','confirm-exit');
  if(canFinish(session.responses.length))button(tr('查看已有报告','View existing report'),showReport,row,'secondary','view-report');
}
function intro() {
  busy=false;attempt=0;screen('intro','center-screen');const count=session.responses.length;
  progress(app,false,tr('准备就绪','READY'));
  heading(tr('下一次等待','NEXT EXPERIENCE'),tr('相信你的第一感觉。','Trust your first impression.'),count===12?tr('报告已经解锁。也可以继续探索。','Your report is unlocked. Continue exploring if you like.'):tr('不必刻意计时或寻找标准答案。','No need to time it or look for a correct answer.'));
  const row=actions();
  if(count<target)button(tr('开始下一轮','Start next round'),()=>play(false),row,'primary','next-round');
  if(canFinish(count)){button(tr('查看报告','View report'),showReport,row,'secondary','view-report');if(target===12&&count===12)button(tr('继续深度探索','Explore 8 more rounds'),()=>{target=20;intro();},row,'secondary','extend');}
  exitButton(row);
}
function taskScreen(condition,practice) {
  screen('stimulus','game-screen');progress(app,practice,tr('观察中','OBSERVE'));
  const title=el('div',undefined,app,'stimulus-heading');
  const text=el('div',undefined,title);el('h1',tr('感受这一次等待。','Feel this wait.'),text);el('p',tr('不必刻意数秒，凭你的第一感觉。',"Don't count seconds; trust your first impression."),text,'wait-instruction');
  const position=el('div',undefined,title,'sequence');for(const label of LABELS)el('span',label,position,label===condition.label?'selected':'');
  const render=sceneView(app,condition,language);const row=actions();exitButton(row);return render;
}
function gapScreen(practice,next) {
  screen('gap','game-screen');progress(app,practice,tr('准备中','GET READY'));
  const gap=el('div',undefined,app,'gap-panel');el('span',next,gap,'stimulus-letter');el('p',tr('下一段动画','Next animation'),gap,'muted');exitButton(actions());
}
async function play(practice) {
  if(busy||!session)return;busy=true;const owned=session;controller=new AbortController();const signal=controller.signal;
  const original=owned.trials[owned.responses.length];
  const trial=practice?{...original,scene:'install',conditions:original.conditions.map(condition=>({...condition,scene:'install',durationMs:owned.parameters.tutorialMs}))}:original;
  if(!trial){intro();return;}
  if(practice)owned.presentation.tutorialStartedAt=performance.now();
  const runs=[];let hidden=false;const visibility=()=>{if(document.hidden)hidden=true;};document.addEventListener('visibilitychange',visibility);
  const check=()=>{if(signal.aborted||document.hidden||hidden||session!==owned)throw Error('interrupted');};
  try {
    for(const [index,condition] of trial.conditions.entries()) {
      check();const result=await runStimulus(condition,taskScreen(condition,practice),signal,owned.parameters);runs.push(result);
      await delay(owned.parameters.completionMs);check();
      if(index<2){gapScreen(practice,trial.conditions[index+1].label);await delay(owned.parameters.gapMs);check();}
    }
    busy=false;if(!practice&&runs.some(run=>!run.quality.timingValid))throw Error('timing');answer(trial,runs,practice);
  } catch(error) {
    if(session!==owned||signal.aborted)return;busy=false;screen('interrupted','center-screen');heading(tr('技术中断','TECHNICAL INTERRUPTION'),tr('这一轮需要重新体验','This round was interrupted'),tr('本轮不会生成有效排序。','No valid ranking will be saved for this attempt.'));
    if(!practice){owned.interruptions??=[];owned.interruptions.push({orderIndex:trial.orderIndex,reason:error.message,runs});}
    const row=actions();if(attempt===0)button(tr('重试整轮','Retry round'),()=>{attempt++;play(practice);},row,'primary','retry-round');
    button(tr('跳过此轮','Skip round'),()=>{if(!practice)record(trial,{status:'invalid',runs});intro();},row,'secondary','skip-round');exitButton(row);
  } finally {document.removeEventListener('visibilitychange',visibility);}
}
function record(trial,response) {
  const row={orderIndex:trial.orderIndex,questionId:trial.questionId,scene:trial.scene,protocol:session.protocol,...response};session.responses.push(row);
  document.dispatchEvent(new CustomEvent('cg:trial-recorded',{detail:{orderIndex:row.orderIndex,questionId:row.questionId,scene:row.scene,protocol:row.protocol,status:row.status,groups:row.groups,runs:row.runs.map(run=>({label:run.label,scene:run.scene,durationMs:run.durationMs,visibleElapsedMs:run.visibleElapsedMs,taskElapsedMs:run.taskElapsedMs,completionLatencyMs:run.completionLatencyMs,timingValid:run.quality.timingValid,precomplete:run.precompleteProgress,complete:run.trace.at(-1)?.progress===1,actualActivityHz:run.actualActivityHz}))}}));
}
function answer(trial,runs,practice) {
  const started=performance.now();let fastest=null,slowest=null,groups=null,secondary={};
  const redraw=()=>{
    screen('answer','game-screen');progress(app,practice,tr('直觉选择','YOUR IMPRESSION'));
    const step=fastest===null?1:2;const complete=groups!==null;
    heading(complete?tr('选择已准备','CHOICE READY'):tr(`选择 ${step} / 2`,`CHOICE ${step} / 2`),complete?tr('相信你的第一感觉。','Trust your first impression.'):step===1?tr('哪一次等待感觉最快？','Which wait felt shortest?'):tr('哪一次等待感觉最慢？','Which wait felt longest?'),complete?tr('没有正确答案，继续下一轮。','There is no correct answer. Continue when ready.'):tr('凭感觉选择，不必回想实际秒数。','Go with your impression, not the clock.'));
    const cards=el('div',undefined,app,'answer-grid');
    for(const label of LABELS){const card=button('',()=>{if(complete)return;if(fastest===null){fastest=label;}else if(label!==fastest){slowest=label;groups=ranking(fastest,slowest);}redraw();},cards,'answer-card',`choice-${label}`);el('span',label,card,'answer-letter');el('span',label===fastest?tr('⚡ 最快','⚡ Shortest'):label===slowest?tr('⌛ 最慢','⌛ Longest'):tr(`动画 ${label}`,`Animation ${label}`),card,'answer-caption');card.disabled=complete||label===fastest;card.setAttribute('aria-pressed',String(label===fastest||label===slowest));card.setAttribute('aria-label',label===fastest?tr(`动画 ${label}，已选最快`,`Animation ${label}, chosen quickest`):label===slowest?tr(`动画 ${label}，已选最慢`,`Animation ${label}, chosen slowest`):tr(`选择动画 ${label}`,`Choose animation ${label}`));if(label===fastest)card.classList.add('fastest');if(label===slowest)card.classList.add('slowest');}
    if(complete&&groups.length===1)el('p',tr('已选择：三个动画无法区分。','Selected: the three animations felt indistinguishable.'),app,'choice-note');
    const row=actions();
    if(!complete)button(tr('这三次感觉差不多',"Can't tell them apart"),()=>{fastest=null;slowest=null;groups=indistinguishable();redraw();},row,'quiet','indistinguishable');
    if(fastest!==null||complete)button(tr('重选','Change choice'),()=>{fastest=null;slowest=null;groups=null;redraw();},row,'quiet','change-choice');
    if(complete){if(!practice)metricPanel(trial,secondary);button(tr('继续挑战','Continue challenge'),()=>{if(!practice)record(trial,{status:'valid',groups,responseMs:performance.now()-started,secondary,runs});intro();},actions(),'primary','continue');}
    exitButton(actions());
    queueMicrotask(()=>{const node=document.querySelector('.answer-card:not(:disabled)')||document.querySelector('#continue');node?.focus({preventScroll:true});});
  };redraw();
}
const METRICS={activity:['活动感','Activity'],anxiety:['焦虑感','Anxiety'],trust:['信任感','Trust'],preference:['偏好','Preference'],understanding:['理解度','Understanding'],load:['负荷感','Mental load'],cancel:['取消倾向','Urge to cancel']};
function metricPanel(trial,secondary) {
  if(!trial.metric&&!['Q09','Q10'].includes(trial.questionId))return;
  const panel=el('details',undefined,app,'metric-panel');el('summary',tr('可选 · 补充感受','Optional · Additional impressions'),panel);
  function chips(label,get,set){const group=el('div',undefined,panel,'metric-group');el('p',label,group);const scale=el('div',undefined,group,'scale');for(const value of [1,2,3,4,5,6,7]){const chip=button(String(value),()=>{set(get()===value?null:value);for(const node of scale.children)node.setAttribute('aria-pressed',String(Number(node.textContent)===get()));},scale,'chip');chip.setAttribute('aria-pressed',String(get()===value));}}
  if(trial.metric){const name=METRICS[trial.metric];chips(tr(`${name[0]}（低 → 高）`,`${name[1]} (low → high)`),()=>secondary[trial.metric],value=>secondary[trial.metric]=value);}
  if(['Q09','Q10'].includes(trial.questionId))for(const label of LABELS)chips(tr(`动画 ${label} 等待感（短 → 长）`,`Animation ${label} perceived wait (short → long)`),()=>secondary.wait?.[label],value=>{secondary.wait??={};secondary.wait[label]=value;});
}
const dimensionText=id=>({activity:tr('动态信息','Dynamic information'),pace:tr('连续推进','Steady advancement'),frequency:tr('高频活动','Frequent activity')})[id];
function tendency(stats) {return {activity:tr('信息观察者','Information explorer'),pace:tr('进度追踪者','Progress watcher'),frequency:tr('节奏观察者','Rhythm explorer'),balanced:tr('情境探索者','Context explorer')}[stats.standout];}
function interpretation(stats) {return {activity:tr('在多轮对照中，动态信息更常被你感知为较快。','Across several comparisons, dynamic information felt quicker more often.'),pace:tr('在本次增长方式比较中，连续推进更常被你感知为较快。','In the growth-pattern comparisons, steady advancement felt quicker more often.'),frequency:tr('在多轮频率对照中，较高活动频率更常被你感知为较快。','Across frequency comparisons, frequent activity felt quicker more often.'),balanced:tr('你的本次选择没有显示出明显、重复的单一偏向。','Your choices did not show a clear, repeated preference for a single pattern.')}[stats.standout];}
function saveCard(stats) {
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=720;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#13222b';ctx.fillRect(0,0,1080,720);ctx.fillStyle='#74d6be';ctx.font='bold 30px sans-serif';ctx.fillText('CHRONOGESTALT / TIME IS FELT',64,75);ctx.fillStyle='#f3f6f1';ctx.font='bold 58px sans-serif';ctx.fillText(tendency(stats),64,170);ctx.font='30px sans-serif';ctx.fillText(tr(`本次有效选择 ${stats.valid} 轮 · 无法区分 ${stats.tied} 轮`,`${stats.valid} valid rounds · ${stats.tied} indistinguishable`),64,235);
  stats.rows.forEach((row,index)=>{ctx.font='32px sans-serif';ctx.fillStyle='#d5e0dc';ctx.fillText(dimensionText(row.id),64,320+index*83);ctx.fillStyle='#74d6be';ctx.fillText(`${row.wins} / ${row.total}`,730,320+index*83);});
  ctx.font='25px sans-serif';ctx.fillStyle='#b8c5c6';ctx.fillText(tr('本次选择描述 · 非心理诊断','Description of this session · Not a psychological diagnosis'),64,642);ctx.fillText('0.6.1 EXPERIENCE DRAFT',64,680);
  canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='ChronoGestalt-result.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);},'image/png');
}
function showReport() {
  if(!session||!canFinish(session.responses.length))return;screen('report','report-screen');const stats=impressions(session);
  const hero=el('div',undefined,app,'report-hero');heading(tr('你的等待感知报告','YOUR WAITING PROFILE'),tendency(stats),interpretation(stats),hero);el('div',tr(`${stats.valid} 次有效判断 · ${stats.completed} 轮完成`,`${stats.valid} valid judgments · ${stats.completed} rounds completed`),hero,'report-count');
  const dims=el('div',undefined,app,'dimension-grid');for(const row of stats.rows){const card=el('article',undefined,dims,'dimension-card');el('h2',dimensionText(row.id),card);el('strong',row.total?`${row.wins}/${row.total}`:'—',card,'dimension-number');el('p',row.total?tr(`较快的成对选择 · ${row.trials} 轮；${row.ties} 次并列`,`Quicker pairwise choices · ${row.trials} rounds; ${row.ties} ties`):tr('相关观测不足','Insufficient observations'),card,'muted');if(row.total){const bar=el('div',undefined,card,'result-track');const fill=el('i',undefined,bar);fill.style.width=`${row.wins/row.total*100}%`;}}
  const ideal=el('article',undefined,app,'ideal-card');const copy=el('div',undefined,ideal);el('div',tr('你的理想等待界面 · 示意','YOUR IDEAL WAITING INTERFACE · CONCEPT'),copy,'eyebrow');el('h2',tr('一个值得尝试的等待方式','One waiting style to try'),copy);el('p',stats.standout==='activity'||stats.standout==='frequency'?tr('保留明确进度，并提供可读、适量的活动反馈。','Keep clear progress and provide readable activity feedback.'):tr('清晰的进度与简洁的状态，让等待更容易理解。','Clear progress and concise status may make waiting easier to understand.'),copy);const mock=el('div',undefined,ideal,'ideal-mock');el('span',tr('模拟界面示意','ILLUSTRATIVE MOCKUP'),mock,'eyebrow');el('strong',tr('正在处理…','Processing…'),mock);const track=el('div',undefined,mock,'result-track');el('i',undefined,track).style.width='62%';if(['activity','frequency'].includes(stats.standout))el('p',tr('加载组件 · 校验文件','Load package · Verify file'),mock,'muted');
  el('p',tr(`核心有效 ${stats.core}/12；无法区分 ${stats.tied} 轮。数字为本次成对选择次数，非独立样本、非心理分数。示意不代表经过验证的推荐或诊断。`,`Valid core ${stats.core}/12; ${stats.tied} indistinguishable rounds. Counts describe pairwise choices, not independent samples or psychological scores. The concept is not a validated recommendation or diagnosis.`),app,'privacy-line');
  const row=actions();button(tr('保存结果卡片','Save result card'),()=>saveCard(stats),row,'primary','save-card');if(session.responses.length<20)button(tr('继续深度探索','Continue exploring'),()=>{target=20;intro();},row,'secondary','extend');button(tr('重新挑战','Challenge again'),landing,row,'secondary','restart');
}
languageButton.onclick=()=>{language=language==='zh'?'en':'zh';landing();};themeButton.onclick=()=>{theme=theme==='dark'?'light':'dark';settings();};motionButton.onclick=()=>{reducedMotion=!reducedMotion;settings();};
document.querySelector('.brand').onclick=event=>{event.preventDefault();if(session)exit();else landing();};
landing();
