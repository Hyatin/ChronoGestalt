import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {templates,logRenderer} from '../src/candidate/presentation-v2.mjs';
import {activitySource} from '../src/engine/task.mjs';
test('all supplied slots, deterministic rendering, matched Q18 and no adjacent repeats',async()=>{
 assert.deepEqual(templates,JSON.parse(await readFile(new URL('../ChronoGestalt_LogTemplates_v2.json',import.meta.url))));
 let total=0;for(const [family,groups] of Object.entries(templates).filter(([key])=>['richRelated','q18Matched'].includes(key)))for(const [group,kinds] of Object.entries(groups))for(const pool of Object.values(kinds)){total+=pool.length;assert.equal(pool.length,family==='richRelated'?12:8);assert.ok(Object.isFrozen(pool));}
 assert.equal(total,216);
 const source=activitySource('test',7),events=Array.from({length:100},()=>source());
 for(const scene of Object.keys(templates.richRelated)){
  const sequence=seed=>{const renderer=logRenderer({logSeed:seed},'en');return events.map(event=>{const text=renderer.text(event,{activity:'I03'},scene);return {text,...renderer.metadata()};});};
  const rows=sequence(123);assert.deepEqual(rows,sequence(123));assert.notDeepEqual(rows,sequence(124));const ids=new Set(rows.map(row=>row.templateId));assert.ok(ids.size>=25);console.log(scene,'100 source events template IDs:',[...ids].sort().join(','));for(const [index,row] of rows.entries()){assert.equal(row.kind,events[index].kind);assert.notEqual(row.templateId,rows[index-1]?.templateId);assert.doesNotMatch(row.text,/@|\\|:/);}
 }
 const renderers=['related','generic','unrelated'].map(relevance=>({relevance,renderer:logRenderer({logSeed:7,presentationMode:'q18'},'en')}));
 for(const event of events){const rows=renderers.map(({relevance,renderer})=>renderer.text(event,{activity:'I03',relevance},'data'));assert.ok(rows.every(row=>row.length===32&&row.slice(0,7)===rows[0].slice(0,7)&&row.slice(-4)===rows[0].slice(-4)));}
 const covered=new Set();for(const [family,groups] of [['richRelated',Object.keys(templates.richRelated)],['q18Matched',Object.keys(templates.q18Matched)]])for(const group of groups)for(let seed=0;seed<8;seed++){const matched=family==='q18Matched',renderer=logRenderer({logSeed:seed,presentationMode:matched?'q18':undefined},'en');for(const event of events){renderer.text(event,{activity:'I03',relevance:matched?group:'related'},matched?'data':group);covered.add(renderer.metadata().templateId);}}assert.equal(covered.size,216);console.log('Full rendered template ID coverage:',covered.size);
});
