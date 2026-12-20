import {QUESTIONS, PARAMETERS, PROTOCOL_VERSION} from './registry.mjs';

export const EXPERIENCE_VERSION = '0.6.1-experience-draft.1';
export const SCENES = Object.freeze(['install', 'generate', 'render', 'data']);
const durations = [3.8, 5, 6.5, [3, 4, 5], 3.5, 4, 3.5, 3.5, 7, 4, 5, 4.5, 5, 5, [3, 4, 5], 3.5, 3.5, 3.5, 8, 9];
const scenes = ['install', 'generate', 'render', 'data', 'generate', 'render', 'data', 'install', 'render', 'data', 'install', 'generate', 'data', 'render', 'generate', 'install', 'render', 'data', 'install', 'generate'];
const questions = QUESTIONS.map((question, index) => Object.freeze({
  ...question,
  scene: scenes[index],
  durationsMs: Object.freeze((Array.isArray(durations[index]) ? durations[index] : Array(3).fill(durations[index])).map(seconds => seconds * 1000)),
}));
export const EXPERIENCE = Object.freeze({
  version: EXPERIENCE_VERSION,
  parameters: Object.freeze({...PARAMETERS, gapMs: 450, completionMs: 220, tutorialMs: 950,
    uiVersion: EXPERIENCE_VERSION, languageVersion: EXPERIENCE_VERSION, reportVersion: EXPERIENCE_VERSION,
    sceneVersion: 'scene-0.6.1-draft.1', rankingVersion: 'best-worst-or-all-tie-v1',
    partialTies: false, sceneAssignment: 'fixed-by-question-v1',
  }),
  questions: Object.freeze(questions),
});
export const LEGACY = Object.freeze({version: PROTOCOL_VERSION, parameters: PARAMETERS, questions: QUESTIONS});
export async function experienceHash(protocol = EXPERIENCE) {
  const bytes = new TextEncoder().encode(JSON.stringify(protocol));
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), byte => byte.toString(16).padStart(2, '0')).join('');
}
export function playbackBudget(protocol, count) {
  return protocol.questions.slice(0, count).reduce((sum, question) => sum + question.durationsMs.reduce((total, ms) => total + ms, 0) + 3 * protocol.parameters.completionMs + 2 * protocol.parameters.gapMs, 0);
}
