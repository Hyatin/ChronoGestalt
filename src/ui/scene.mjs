export const SCENE_TEXT = {
  install: {icon:'⬡', title:['软件安装','Software setup'], file:['组件安装程序','Package installer'], verbs:{load:['加载组件','Load package'],process:['安装组件','Install package'],verify:['校验文件','Verify file']}},
  generate: {icon:'✧', title:['内容生成','Content generation'], file:['模拟生成任务','Simulated generator'], verbs:{load:['加载素材','Load asset'],process:['处理片段','Process segment'],verify:['校验片段','Verify segment']}},
  render: {icon:'▱', title:['视频渲染','Video rendering'], file:['媒体处理任务','Media rendering job'], verbs:{load:['读取素材','Load media'],process:['渲染片段','Render segment'],verify:['校验片段','Verify segment']}},
  data: {icon:'▤', title:['数据处理','Data processing'], file:['批量数据任务','Batch processing job'], verbs:{load:['读取数据','Read data'],process:['处理数据','Process data'],verify:['校验记录','Verify record']}},
};
const localized = (pair, language) => pair[language === 'zh' ? 0 : 1];
export function activityText(event, config, scene, language) {
  const tr = (zh,en) => localized([zh,en],language);
  if (config.relevance === 'unrelated') return tr(`实验文字 · 色彩 ${event.eventId}`,`Stimulus text · color ${event.eventId}`);
  if (config.relevance === 'generic') return tr(`活动 ${event.eventId}`,`Activity ${event.eventId}`);
  const name = localized(SCENE_TEXT[scene].verbs[event.kind],language);
  if (config.activity === 'I02') return `${name} ${event.payload.block}`;
  if (config.activity === 'I04') return `# ${String(event.payload.block).padStart(4,'0')}`;
  if (config.activity === 'I05') return '●'.repeat(event.eventId % 5 + 1);
  return `[${event.kind.toUpperCase().padEnd(7)}] ${tr('对象','object')}-${String(event.payload.block).padStart(4,'0')}`;
}
export function sceneView(parent, condition, language, textFor=activityText) {
  const tr = (zh,en) => localized([zh,en],language);
  const scene = SCENE_TEXT[condition.scene || 'install'];
  const make = (tag, className, text, node=parent) => {const result=document.createElement(tag);result.className=className; if(text!==undefined)result.textContent=text;node.append(result);return result;};
  const panel = make('article','task-window');panel.dataset.scene=condition.scene || 'install';
  const titlebar=make('div','task-titlebar',undefined,panel);
  make('span','task-icon',scene.icon,titlebar);make('span','task-title',localized(scene.title,language),titlebar);make('span','simulation-label',tr('模拟任务','SIMULATION'),titlebar);
  const content=make('div','task-content',undefined,panel);
  make('div','task-file',localized(scene.file,language),content);
  const status=make('p','task-status',tr('正在处理…','Processing…'),content);status.setAttribute('role','status');
  const bar=make('div',`progress-track${condition.config.showProgress?'':' hidden-channel'}`,undefined,content);bar.setAttribute('role','progressbar');bar.setAttribute('aria-label',tr('任务进度','Task progress'));bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow','0');
  const fill=make('div','progress-fill',undefined,bar);
  const log=make('div','activity-panel',undefined,content);log.setAttribute('aria-hidden','true');
  const lines=make('div','activity-lines',undefined,log);
  if (condition.config.activity==='I01') make('div','log-line',tr('处理中…','Working…'),lines);
  return frame => {
    const percent=frame.state==='completed'?100:Math.min(99,frame.progress*100);
    fill.style.width=`${percent}%`;bar.setAttribute('aria-valuenow',String(Math.floor(percent)));
    if(frame.activityDelta&&!['I00','I01'].includes(condition.config.activity)) {
      const row=make('div','log-line',textFor(frame.activityDelta,condition.config,condition.scene||'install',language,condition.logSeed),lines);
      while(lines.children.length>condition.config.lines) lines.firstElementChild.remove();
      if(condition.config.activity==='I05') row.classList.add('visual-log');
    }
    if(frame.state==='completed') {status.textContent=tr('任务完成','Task complete');panel.classList.add('task-complete');}
    return {width:percent,pixelWidth:fill.getBoundingClientRect().width,trackWidth:bar.getBoundingClientRect().width,dpr:devicePixelRatio, activityText:frame.activityDelta?lines.lastElementChild?.textContent??null:null};
  };
}
