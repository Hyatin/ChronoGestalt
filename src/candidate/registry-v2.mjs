import {CANDIDATE,allocateCandidate} from './registry.mjs';
import {experienceHash} from '../experiments/experience.mjs';
import {templates} from './presentation-v2.mjs';
const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])):value;
export const contentHash=await experienceHash(canonical(templates));
export const contentMetadata=Object.freeze({contentVersion:templates.version,contentHash,rendererVersion:'scene-log-v2-draft.1'});
export const CANDIDATE_V2=Object.freeze({...CANDIDATE,version:'0.7.1-candidate.1',parameters:Object.freeze({...CANDIDATE.parameters,...contentMetadata})});
export const candidateV2Hash=()=>experienceHash(CANDIDATE_V2);
export const allocateV2=seed=>allocateCandidate(seed).map(trial=>({...trial,conditions:trial.conditions.map(condition=>({...condition,...(trial.questionId==='Q18'?{presentationMode:'q18'}:{})}))}));
