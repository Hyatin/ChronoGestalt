import {configureGame} from '../ui/app.mjs';
import {CANDIDATE,candidateHash,allocateCandidate} from './registry.mjs';
import {CONFIGS} from './strategies.mjs';
import {candidateScene,candidateRun} from './presentation.mjs';
import {VERSIONS} from './design.mjs';
import {candidateProfile} from './report.mjs';
const hash=await candidateHash();
configureGame({protocol:CANDIDATE,createSession:(mode,language)=>{const seed=crypto.getRandomValues(new Uint32Array(1))[0];return {sessionId:crypto.randomUUID(),seed,mode,language,protocol:CANDIDATE.version,versions:VERSIONS,parameters:CANDIDATE.parameters,trials:allocateCandidate(seed),responses:[]};},hash:async()=>hash,profile:candidateProfile,run:candidateRun,scene:candidateScene,ideal:(role,config)=>{const id=role==='HARMONY'?'P13':role==='MOMENTUM'?'P07':'P12';return {...config,id,params:CONFIGS[id]};}});
