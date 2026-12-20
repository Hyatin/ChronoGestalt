import {runStimulus} from '../ui/run.mjs';
export const runPreview=(condition,render,signal,parameters)=>runStimulus(condition,render,signal,parameters,new URL('./feedback-worker-v4.mjs',import.meta.url),new URL(condition.sourceProfile==='gap'?'./gap-task-worker-v4.mjs':'./task-worker-v4.mjs',import.meta.url),true);
