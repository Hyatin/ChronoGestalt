import {CANDIDATE_V2} from './registry-v2.mjs';
import {EXTRA_PROTOCOLS} from './extra-registry.mjs';
import {experienceHash} from '../experiments/experience.mjs';
import {RANDOMIZATION_VERSION} from './random-v3.mjs';

export const presentationVersion='same-screen-sequential-v1';
function revise(protocol){return Object.freeze({...protocol,version:protocol.version.replace(/\.1$/,'.2'),parameters:Object.freeze({...protocol.parameters,presentationVersion,rendererVersion:'scene-log-v2-board.1',baseProtocolVersion:protocol.version})});}
export const BOARD_PROTOCOL=revise(CANDIDATE_V2);
export const BOARD_EXTRAS=Object.freeze(Object.fromEntries(Object.entries(EXTRA_PROTOCOLS).map(([mode,protocol])=>[mode,revise(protocol)])));
export const boardHash=(mode,parameters)=>{const protocol=BOARD_EXTRAS[mode]??BOARD_PROTOCOL;return experienceHash(parameters?{...protocol,parameters}:protocol);};
function randomized(protocol){return Object.freeze({...protocol,version:protocol.version.replace(/\.2$/,'.3'),parameters:Object.freeze({...protocol.parameters,prng:RANDOMIZATION_VERSION,allocationVersion:'domain-isolated-unbiased-v1',rootSeedBits:128,workerSeedVersion:'mulberry32-fnv1a-v1'})});}
export const RANDOMIZED_PROTOCOL=randomized(BOARD_PROTOCOL);
export const RANDOMIZED_EXTRAS=Object.freeze(Object.fromEntries(Object.entries(BOARD_EXTRAS).map(([mode,protocol])=>[mode,randomized(protocol)])));
export const randomizedHash=(mode,parameters)=>{const protocol=RANDOMIZED_EXTRAS[mode]??RANDOMIZED_PROTOCOL;return experienceHash(parameters?{...protocol,parameters}:protocol);};
