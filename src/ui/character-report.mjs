const posterUI = import.meta.url.includes('/preview-073-6/') ? await import('./share-poster.mjs') : null;
export const reportContentVersion='character-report-v1';
const contentURL=new URL('../report/content/profiles.json',import.meta.url);
let contentPromise;
export function loadProfiles(){return contentPromise??=fetch(contentURL).then(response=>{if(!response.ok)throw Error('Report content unavailable');return response.json();}).catch(error=>{contentPromise=null;throw error;});}
const node=(tag,text,parent,className='')=>{const el=document.createElement(tag);el.className=className;if(text!==undefined)el.textContent=text;parent.append(el);return el;};
const palettes={FLOW:['#1e3b3c','#a0e8d9'],MOMENTUM:['#453228','#ffcc92'],ACTIVITY:['#203a50','#a9d8ff'],RHYTHM:['#382b4c','#d7bbff'],CLARITY:['#24454b','#b2e9f4'],SIGNAL:['#292f50','#c2caff'],MINIMAL:['#473d32','#f0d7b3'],HARMONY:['#254439','#b5e5bb'],MIXED:['#413832','#e1c8b6'],INSUFFICIENT:['#34414e','#c5d5e5']};
const POSTER_SANS='Geist, "Geist Fallback", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const POSTER_MONO='"Geist Mono", "Geist Mono Fallback", ui-monospace, SFMono-Regular, Menlo, monospace';
const POSTER_THEMES={light:{background:'#ffffff',card:'#ffffff',soft:'#f5f5f5',foreground:'#0a0a0a',muted:'#737373',border:'#e5e5e5',brand:'#176e5b'},dark:{background:'#05070b',card:'#0f1216',soft:'#181b1f',foreground:'#eeeeee',muted:'#8f8f8f',border:'rgba(255,255,255,0.14)',brand:'#8de3c5'}};
export async function shareCard(item,stats,language,portrait,theme){
 const resolvedTheme=theme==='light'?'light':theme==='dark'?'dark':(document.documentElement.dataset.theme==='light'?'light':'dark');
 const c=POSTER_THEMES[resolvedTheme];
 await portrait.decode();await document.fonts.ready;
 try{await Promise.all([document.fonts.load('600 36px "Geist"','ChronoGestalt'),document.fonts.load('16px "Geist Mono"','0123456789')]);}catch{}
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext('2d');
 const [deep,lightAccent]=palettes[item.id],roleAccent=resolvedTheme==='light'?deep:lightAccent;
 ctx.fillStyle=c.background;ctx.fillRect(0,0,1080,1350);
 const tr=(zh,en)=>language==='zh'?zh:en,copy=item[language];
 const text=(value,x,y,size,color=c.foreground,weight='normal',max=960,family=POSTER_SANS)=>{ctx.fillStyle=color;ctx.font=`${weight} ${size}px ${family}`;while(ctx.measureText(value).width>max&&size>15)ctx.font=`${weight} ${--size}px ${family}`;ctx.fillText(value,x,y);return ctx.measureText(value).width;};
 const rightText=(value,y,size,color=c.muted,weight='normal',max=460,family=POSTER_SANS)=>{ctx.font=`${weight} ${size}px ${family}`;let s=size;while(ctx.measureText(value).width>max&&s>15)ctx.font=`${weight} ${--s}px ${family}`;ctx.fillStyle=color;const w=ctx.measureText(value).width;ctx.fillText(value,1020-w,y);return w;};
 // Official brand mark (concentric circles) and wordmark keep brand colours.
 ctx.strokeStyle=c.brand;ctx.lineWidth=1.8;for(const [offset,radius] of [[0,28],[-6,20],[6,20]]){ctx.beginPath();ctx.arc(88+offset,78,radius,0,Math.PI*2);ctx.stroke();}
 ctx.fillStyle=c.brand;ctx.beginPath();ctx.arc(88,78,5,0,Math.PI*2);ctx.fill();
 const brandWidth=text('Chrono',134,85,36,c.foreground,'bold');text('Gestalt',134+brandWidth,85,36,c.brand,'bold');
 text('时间统感',134,112,20,c.muted);
 rightText(tr('我的等待感知画像','My waiting profile'),88,24,c.muted,'normal',290);
 // Neutral portrait frame; preserve original image and full face (contain).
 ctx.save();ctx.beginPath();ctx.roundRect(60,138,960,640,24);ctx.clip();ctx.fillStyle=c.soft;ctx.fillRect(60,138,960,640);
 const scale=Math.min(960/portrait.naturalWidth,640/portrait.naturalHeight),width=portrait.naturalWidth*scale,height=portrait.naturalHeight*scale;
 ctx.drawImage(portrait,60+(960-width)/2,138+(640-height)/2,width,height);ctx.restore();
 ctx.strokeStyle=c.border;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(61,139,958,638,23);ctx.stroke();
 // Neutral typography with role palette as identification accent only.
 text(copy.name,60,875,language==='zh'?68:60,c.foreground,'bold');
 text(item[language==='zh'?'en':'zh'].name,62,919,31,roleAccent,'normal');
 const rule=y=>{ctx.strokeStyle=c.border;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(60,y);ctx.lineTo(1020,y);ctx.stroke();};
 rule(939);ctx.strokeStyle=roleAccent;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(60,939);ctx.lineTo(168,939);ctx.stroke();
 const quote=`“${copy.quote}”`,tokens=language==='zh'?[...quote]:quote.split(/(?<=\s)/);let lines=[],size=33;
 for(;size>=22;size--){ctx.font=`${size}px ${POSTER_SANS}`;lines=[];let line='';for(const token of tokens){if(line&&ctx.measureText(line+token).width>960){lines.push(line.trimEnd());line=token.trimStart();}else line+=token;}if(line)lines.push(line.trimEnd());if(lines.length<=3)break;}
 lines.forEach((line,index)=>text(line,60,985+index*(size+9),size,c.foreground));
 text(tr(`${stats.completed} 有效轮  ·  ${stats.distinctRounds} 可区分  ·  ${stats.tieRounds} 无法区分  ·  ${stats.invalidRounds} 无效`,`${stats.completed} valid  ·  ${stats.distinctRounds} distinct  ·  ${stats.tieRounds} tied  ·  ${stats.invalidRounds} invalid`),60,1117,26,c.muted,'normal',960,POSTER_MONO);
 rule(1145);
 text('Time is measured.',60,1195,32,roleAccent,'italic 500',500);text('Waiting is felt.',60,1235,32,roleAccent,'italic 500',500);
 text('时间可以度量，等待需要感知。',60,1281,21,c.muted);
 rightText('hyatin.com/chronogestalt/',1214,27,c.foreground,'bold',560,POSTER_MONO);
 rightText(tr('本次选择画像 · 非心理诊断','Choice profile · Not a psychological diagnosis'),1261,20,c.muted,'normal',460);
 return canvas;
}
export function renderCharacterContent(host,stats,language,extended,profiles,posterOpen=false){
 const tr=(zh,en)=>language==='zh'?zh:en;
 const item=profiles.profiles.find(profile=>profile.id===stats.role);
 if(!item)throw Error('Unknown report role');
 const copy=item[language],hero=host.querySelector('.report-hero');
 hero.classList.add('character-hero');hero.replaceChildren();host.classList.add('character-report');host.dataset.reportContentVersion=reportContentVersion;
 const portrait=node('img',undefined,hero);portrait.src=new URL(`../report/${item.image}`,import.meta.url).href;portrait.alt=tr(`${copy.name}原创人物插画`,`${copy.name} original character illustration`);
 const intro=node('div',undefined,hero);node('div',tr('基于本次选择的描述性画像','Descriptive profile based on your choices'),intro,'eyebrow');node('h1',copy.name,intro);node('blockquote',`“${copy.quote}”`,intro);
 node('p',tr(`有效 ${stats.completed} 轮 · 可区分 ${stats.distinctRounds} · 无法区分 ${stats.tieRounds} · 无效 ${stats.invalidRounds}`,`${stats.completed} valid rounds · ${stats.distinctRounds} distinct · ${stats.tieRounds} tied · ${stats.invalidRounds} invalid`),intro,'report-count');
 const article=document.createElement('article');article.className='character-article';host.querySelector('.report-ideal').after(article);
 node('h2',tr('你的等待感知文章','Your waiting experience'),article);const nav=node('nav',undefined,article,'character-nav');nav.setAttribute('aria-label',tr('章节导航','Chapter navigation'));
 for(const [index,chapter] of copy.chapters.entries()){
  if(chapter.extendedOnly&&!extended)continue;
  const id=`character-chapter-${index+1}`,link=node('a',chapter.heading,nav);link.href=`#${id}`;link.onclick=event=>{event.preventDefault();document.getElementById(id)?.scrollIntoView();document.getElementById(id)?.focus({preventScroll:true});};
  const section=node('section',undefined,article);section.id=id;section.tabIndex=-1;node('h2',chapter.heading,section);for(const paragraph of chapter.paragraphs)node('p',paragraph,section);
 }
 const evidence=node('section',undefined,article);node('h2',tr('本次选择的独立证据','Evidence from this session'),evidence);
 const names=id=>profiles.profiles.find(profile=>profile.id===id)?.[language].name??id;
 const relevant=stats.rows.filter(row=>row.nSeen);
 if(!relevant.length)node('p',tr('尚无有效相关对照。','No valid relevant contrasts yet.'),evidence);
 for(const row of relevant){const opposite=row.rounds.filter(round=>round.x<0),support=row.rounds.filter(round=>round.x>0);node('h3',names(row.id),evidence);node('p',tr(`相关独立轮 ${row.nSeen}；支持 ${support.length}；反向 ${opposite.length}；无方向 ${row.nSeen-support.length-opposite.length}。`,`${row.nSeen} independent relevant rounds; ${support.length} supporting, ${opposite.length} opposing, ${row.nSeen-support.length-opposite.length} without direction.`),evidence);if(opposite.length)node('p',tr(`反向观察：第 ${opposite.map(round=>round.orderIndex+1).join('、')} 轮。`,`Opposing observations: rounds ${opposite.map(round=>round.orderIndex+1).join(', ')}.`),evidence);}
 if(stats.secondary.length)node('p',tr('次倾向：','Other tendencies: ')+stats.secondary.map(names).join(' · '),evidence);
 node('p',tr('比例不代表人格强度、科学置信度或人口百分位。未测试维度不作推断。','Ratios do not measure personality strength, confidence or population percentiles. Untested dimensions are not inferred.'),evidence);
 const ideal=host.querySelector('.report-ideal'),fallback=item.kind!=='profile';
 ideal.querySelector('h2').textContent=fallback?tr('可尝试的中性等待界面','Neutral waiting example'):tr('你的理想等待界面 · 建议示意','Your ideal waiting experience · Example');
 for(const child of [...ideal.children])if(['P','H3'].includes(child.tagName))child.remove();
 const explanation=node('p',copy.ideal,ideal);ideal.querySelector('h2').after(explanation);
 node('p',tr('模拟示意，并非真实任务的完成比例；设计建议未经验证。','Simulation only, not actual task completion percentages; design suggestion not validated.'),ideal);
 const supported=stats.rows.find(row=>row.id===stats.role);if(!fallback&&supported?.nSeen)node('p',tr(`${supported.nPos} / ${supported.nSeen} 轮独立相关对照支持此方向，建议仅基于本次选择。`,`${supported.nPos} of ${supported.nSeen} independent relevant rounds support this direction; the suggestion is based only on these choices.`),ideal);
 const cards=host.querySelectorAll('.dimension-grid .dimension-card');for(const [index,row] of stats.rows.entries())if(cards[index])cards[index].querySelector('h2').textContent=names(row.id);
 const save=host.querySelector('#save-card');
 if(posterUI){posterUI.mountSharePoster(host,save,item.id,language,copy.name,posterOpen);return item;}
 let saving=false;save.disabled=false;save.onclick=async()=>{
  if(saving)return;saving=true;save.disabled=true;try{
  const theme=document.documentElement.dataset.theme==='light'?'light':'dark';
  const canvas=await shareCard(item,stats,language,portrait,theme);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(blob){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='ChronoGestalt-result.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  }finally{saving=false;save.disabled=false;}
 };
 return item;
}
