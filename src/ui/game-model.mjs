import {validRanking} from '../experiments/session.mjs';

export const LABELS = Object.freeze(['A', 'B', 'C']);
export function ranking(fastest, slowest) {
  if (!LABELS.includes(fastest) || !LABELS.includes(slowest) || fastest === slowest) return null;
  return [[fastest], [LABELS.find(label => label !== fastest && label !== slowest)], [slowest]];
}
export const indistinguishable = () => [[...LABELS]];

const dimensions = [
  {id:'activity', questions:['Q05','Q09','Q10'], matches: config => !['I00','I01'].includes(config.activity), other: config => config.activity === 'I00'},
  {id:'pace', questions:['Q01','Q03'], matches: config => ['P01','P07'].includes(config.id), other: config => ['P02','P03','P06'].includes(config.id)},
  {id:'frequency', questions:['Q06','Q09','Q10','Q17'], matches: config => config.frequency === 15, other: config => config.frequency === 1 || config.frequency === 5 || config.frequency === 10},
];
export function impressions(session) {
  const valid = session.responses.filter(response => response.status === 'valid' && validRanking(response.groups));
  const rows = dimensions.map(dimension => {
    let wins = 0, losses = 0, ties = 0, trials = 0;
    for (const response of valid) {
      const trial = session.trials[response.orderIndex];
      if (!dimension.questions.includes(trial.questionId)) continue;
      const left = trial.conditions.filter(condition => dimension.matches(condition.config));
      const right = trial.conditions.filter(condition => dimension.other(condition.config));
      if (!left.length || !right.length) continue;
      trials++;
      for (const first of left) for (const second of right) {
        const rank = label => response.groups.findIndex(group => group.includes(label));
        const difference = rank(first.label) - rank(second.label);
        if (difference < 0) wins++; else if (difference > 0) losses++; else ties++;
      }
    }
    return {id:dimension.id, wins, losses, ties, trials, total:wins+losses+ties};
  });
  const core = valid.filter(response => response.orderIndex < 12).length;
  const tied = valid.filter(response => response.groups.length === 1).length;
  const standout = rows.filter(row => row.trials >= 2 && row.wins > row.losses).sort((left,right) => (right.wins-right.losses)/right.total - (left.wins-left.losses)/left.total)[0]?.id ?? 'balanced';
  return {rows, core, valid:valid.length, tied, completed:session.responses.length, standout};
}

import {EXPERIENCE} from '../experiments/experience.mjs';
export const REPORT_VERSION='0.6.3-report.1';
export const REPORT_PROTOCOL_HASH='69e6855a168917309971740c13676b09fbece80e2f112f9828228a0dab82a051';
const definitions={FLOW:{Q02:['AC','BC'],Q03:['BA','CA']},MOMENTUM:{Q01:['BA','BC'],Q03:['AB','AC']},ACTIVITY:{Q05:['CA','CB'],Q09:['BA','CA'],Q10:['BA','CA']},RHYTHM:{Q06:['CA','CB'],Q09:['CB'],Q10:['CB'],Q17:['CA','CB']},CLARITY:{Q07:['AB','AC'],Q18:['AB','AC']},SIGNAL:{Q07:['BA','CA'],Q08:['AC','BC']},MINIMAL:{Q05:['AC','BC'],Q06:['AC'],Q09:['AB','AC'],Q10:['AB','AC'],Q16:['AB','AC']},HARMONY:{Q12:['CA','CB'],Q09:['BA','CA'],Q10:['BA','CA']}};
export const contrasts=Object.freeze(Object.entries(definitions).flatMap(([role,questions])=>Object.entries(questions).flatMap(([questionId,pairs])=>pairs.map(([left,right])=>Object.freeze({role,questionId,left,right,limitation: ['Q09','Q10'].includes(questionId)?'activity contrasts overlap; not independent interaction':'descriptive within-round contrast; not a diagnostic measure'})))));
function strictOrTie(groups){return Array.isArray(groups)&&groups.every(Array.isArray)&&[1,3].includes(groups.length)&&groups.every(group=>group.length===(groups.length===1?3:1))&&groups.flat().sort().join('')==='ABC';}
export function classify(rows){const eligible=rows.filter(row=>row.nDir>=2&&row.nPos>=2&&row.score>=.25&&(row.id!=='HARMONY'||row.anchor)).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));if(!eligible.length)return {role:(rows.some(row=>row.nDir>=2)||new Set(rows.flatMap(row=>(row.rounds??[]).filter(round=>round.x!==0).map(round=>round.questionId))).size>=2)?'MIXED':'INSUFFICIENT',secondary:[]};if(eligible[1]&&eligible[0].score-eligible[1].score<.15)return {role:'MIXED',secondary:eligible.slice(0,2).map(row=>row.id)};return {role:eligible[0].id,secondary:eligible.slice(1,3).map(row=>row.id)};}
export function profile(session,{designProtocol=EXPERIENCE,protocolHash=REPORT_PROTOCOL_HASH,contrastRegistry=contrasts,version=REPORT_VERSION,anchors=['Q12']}={}){
 const counts={attempted:session.responses.length,completed:0,validResponses:0,distinctRounds:0,tieRounds:0,invalidRounds:0};const accepted=new Map();const seen=new Set();
 for(const response of session.responses){const trial=session.trials[response.orderIndex];const design=designProtocol.questions.find(question=>question.id===trial?.questionId);const matches=design&&Array.isArray(trial.conditions)&&trial.conditions.length===3&&trial.conditions.map(c=>c.id).sort().join('')==='ABC'&&trial.conditions.map(c=>c.label).sort().join('')==='ABC'&&trial.conditions.every(c=>JSON.stringify(c.config)===JSON.stringify(design.conditions.find(d=>d.id===c.id)?.config));if(session.configHash!==protocolHash||!matches||seen.has(response.orderIndex)||response.questionId!==trial.questionId||response.status!=='valid'||!strictOrTie(response.groups)){counts.invalidRounds++;continue;}seen.add(response.orderIndex);counts.completed++;counts.validResponses++;counts[response.groups.length===1?'tieRounds':'distinctRounds']++;accepted.set(trial.questionId,{trial,response});}
 const rows=Object.keys(definitions).map(id=>{const rounds=[];for(const [questionId,entry] of accepted){const pairs=contrastRegistry.filter(c=>c.role===id&&c.questionId===questionId);if(!pairs.length)continue;const rank=conditionId=>entry.response.groups.findIndex(group=>group.includes(entry.trial.conditions.find(condition=>condition.id===conditionId).label));let wins=0,losses=0,ties=0;for(const pair of pairs){const diff=rank(pair.left)-rank(pair.right);if(diff<0)wins++;else if(diff>0)losses++;else ties++;}rounds.push({questionId,orderIndex:entry.trial.orderIndex,wins,losses,ties,x:(wins-losses)/pairs.length});}const totals=rounds.reduce((sum,row)=>({wins:sum.wins+row.wins,losses:sum.losses+row.losses,ties:sum.ties+row.ties}),{wins:0,losses:0,ties:0});return {id,...totals,total:totals.wins+totals.losses+totals.ties,nSeen:rounds.length,nDir:rounds.filter(r=>r.x!==0).length,nPos:rounds.filter(r=>r.x>0).length,score:rounds.length?rounds.reduce((sum,r)=>sum+r.x,0)/rounds.length:0,anchor:rounds.some(r=>anchors.includes(r.questionId)&&r.wins===2),rounds};});
 return {...counts,rows,...classify(rows),reportVersion:version};
}
