import {configureGame} from '../ui/app.mjs';
import {CANDIDATE,candidateHash,allocateCandidate} from './registry.mjs';
import {candidateScene,candidateRun} from './presentation.mjs';
import {candidateProfile} from './report.mjs';
const hash=await candidateHash();
configureGame({protocol:CANDIDATE,createSession:(mode,language)=>{const seed=crypto.getRandomValues(new Uint32Array(1))[0];return {sessionId:crypto.randomUUID(),seed,mode,language,protocol:CANDIDATE.version,parameters:CANDIDATE.parameters,trials:allocateCandidate(seed),responses:[]};},hash:async()=>hash,profile:candidateProfile,run:candidateRun,scene:candidateScene});
