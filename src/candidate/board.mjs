import {LABELS} from '../ui/game-model.mjs';

export function createBoard(parent,trial,language,scene){
 const tr=(zh,en)=>language==='zh'?zh:en;
 const make=(tag,cls,text,container)=>{const node=document.createElement(tag);node.className=cls;if(text!==undefined)node.textContent=text;container.append(node);return node;};
 const prompt=make('div','board-prompt',undefined,parent);prompt.setAttribute('role','status');
 const title=make('h1','',tr('感受三次等待。','Feel the three waits.'),prompt);
 const note=make('p','',tr('三个任务依次运行，不必刻意数秒。','Tasks run one at a time. No need to count seconds.'),prompt);
 const grid=make('div','board-grid',undefined,parent),cards=new Map();
 for(const label of LABELS){
  const condition=trial.conditions.find(item=>item.label===label);
  const card=make('section','board-card',undefined,grid);card.dataset.label=label;card.dataset.state='pending';
  const header=make('div','board-card-header',undefined,card);make('strong','board-letter',label,header);const badge=make('span','board-badge',tr('未开始','Not started'),header);
  const body=make('div','board-body',undefined,card),render=scene(body,condition,language);
  body.firstElementChild.setAttribute('aria-hidden','true');
  make('div','board-placeholder',tr('等待开始','Waiting to start'),body);
  const choice=make('button','board-choice',undefined,card);choice.type='button';choice.id=`choice-${label}`;choice.disabled=true;choice.setAttribute('aria-label',`${label}`);
  cards.set(label,{card,badge,body,choice,render});
 }
 const controls=make('div','board-controls',undefined,parent);
 return {prompt,controls,start(label){
  const item=cards.get(label);item.card.dataset.state='running';item.badge.textContent=tr('运行中','Running');item.body.firstElementChild.removeAttribute('aria-hidden');
  if(matchMedia('(max-width: 760px)').matches)item.card.scrollIntoView({block:'nearest',behavior:'instant'});
  return item.render;
 },finish(label){const item=cards.get(label);item.card.dataset.state='completed';item.badge.textContent=tr('已完成','Completed');},gap(){},choose({fastest,slowest,groups,select}){
  title.textContent=groups?tr('选择完成','Choice complete'):fastest?tr('2 / 2 · 哪一次感觉最慢？','2 / 2 · Which felt longest?'):tr('1 / 2 · 哪一次感觉最快？','1 / 2 · Which felt shortest?');
  note.textContent=groups?.length===1?tr('三个任务无法区分。','The three tasks felt indistinguishable.'):groups?tr('可重选，或继续下一轮。','Change your choice or continue.'):tr('直接点击原任务卡片。','Select the original task card.');
  for(const [label,item] of cards){
   const selected=label===fastest||label===slowest;item.card.classList.toggle('fastest',label===fastest);item.card.classList.toggle('slowest',label===slowest);
   item.badge.textContent=label===fastest?tr('⚡ 最快','⚡ Shortest'):label===slowest?tr('⌛ 最慢','⌛ Longest'):tr('已完成','Completed');
   item.choice.disabled=!!groups||label===fastest;item.choice.setAttribute('aria-pressed',String(selected));item.choice.setAttribute('aria-label',`${label} · ${item.badge.textContent}`);item.choice.onclick=()=>select(label);
  }
 }};
}
