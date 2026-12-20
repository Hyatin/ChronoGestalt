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
