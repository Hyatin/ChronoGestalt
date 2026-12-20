import {STRATEGIES,VERSION} from '../engine/strategies.mjs';
export const PROTOCOL_VERSION='0.6.0-draft.1';
export const PARAMETERS=Object.freeze({gapMs:1000,completionMs:500,percentage:false,core:12,total:20,coreMetrics:6,extensionMetrics:4,timingMs:100,timingFraction:.02,activityBoundary:'5/10/15Hz safety fallback',strategyVersion:VERSION,uiVersion:PROTOCOL_VERSION,prng:'mulberry32-v1',mode:'B',languageVersion:PROTOCOL_VERSION,reportVersion:PROTOCOL_VERSION});
const condition=(id='P01',activity='I00',frequency=0,overrides={})=>({id,params:{...STRATEGIES[id]},activity,frequency,lines:3,showProgress:true,relevance:'related',...overrides});
const progress=(...ids)=>ids.map(id=>condition(id));
const logs=(id,...rates)=>rates.map(rate=>condition(id,'I03',rate));
const question=(number,module,durations,conditions)=>({id:`Q${String(number).padStart(2,'0')}`,module,block:number<=12?'core':'extension',mode:'B',durationsMs:(Array.isArray(durations)?durations:[durations,durations,durations]).map(value=>value*1000),conditions:conditions.map((config,index)=>({id:'ABC'[index],config}))});
export const QUESTIONS=[
 question(1,1,6,progress('P01','P02','P03')),
 question(2,1,8,progress('P01','P05','P04')),
 question(3,1,10,progress('P07','P02','P06')),
 question(4,1,[5,6,7],progress('P01','P01','P01')),
 question(5,2,6,[condition(),condition('P01','I01'),condition('P01','I02',1)]),
 question(6,2,6,logs('P01',1,5,15)),
 question(7,2,6,['I02','I03','I04'].map(activity=>condition('P01',activity,5))),
 question(8,2,6,['I03','I04','I05'].map(activity=>condition('P01',activity,5))),
 question(9,3,8,[condition('P04'),...logs('P04',1,15)]),
 question(10,3,8,[condition(),...logs('P01',1,15)]),
 question(11,3,8,logs('P02',5,'decrease','increase')),
 question(12,3,8,[condition('P02'),condition('P02','I03',5,{showProgress:false}),condition('P02','I03',5)]),
 question(13,1,8,progress('P08','P09','P10')),
 question(14,1,8,[.60,.80,.95].map(c=>condition('P11','I00',0,{params:{...STRATEGIES.P11,c}}))),
 question(15,1,[6,7,8],progress('P07','P02','P06')),
 question(16,2,6,[1,3,6].map(lines=>condition('P01','I03',5,{lines}))),
 question(17,2,6,logs('P01',5,10,15)),
 question(18,2,6,['related','generic','unrelated'].map(relevance=>condition('P01','I03',5,{relevance}))),
 question(19,3,12,logs('P02',5,'random','adaptive')),
 question(20,3,15,[condition('P07','I01'),condition('P07','I03',5),condition('P06','I03','adaptive')])
];
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
freeze(QUESTIONS);
export async function configHash(){const bytes=new TextEncoder().encode(JSON.stringify({PARAMETERS,QUESTIONS}));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),byte=>byte.toString(16).padStart(2,'0')).join('');}
