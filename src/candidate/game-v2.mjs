import {configureGame} from '../ui/app.mjs';
import {CANDIDATE_V2,candidateV2Hash,allocateV2} from './registry-v2.mjs';
import {candidateHash} from './registry.mjs';
import {CONFIGS} from './strategies.mjs';
import {sceneV2,runV2} from './presentation-v2.mjs';
import {VERSIONS} from './design.mjs';
import {candidateProfile} from './report.mjs';
const hash=await candidateV2Hash(),legacyHash=await candidateHash();
configureGame({protocol:CANDIDATE_V2,createSession:(mode,language)=>{const seed=crypto.getRandomValues(new Uint32Array(1))[0];return {sessionId:crypto.randomUUID(),seed,mode,language,protocol:CANDIDATE_V2.version,versions:{...VERSIONS,protocol:CANDIDATE_V2.version,content:CANDIDATE_V2.parameters.contentVersion},parameters:CANDIDATE_V2.parameters,trials:allocateV2(seed),responses:[]};},hash:async()=>hash,profile:session=>candidateProfile({...session,configHash:session.configHash===hash?legacyHash:session.configHash}),run:runV2,scene:sceneV2,ideal:(role,config)=>{const id=role==='HARMONY'?'P13':role==='MOMENTUM'?'P07':'P12';return {...config,id,params:CONFIGS[id],relevance:'related'};}});
