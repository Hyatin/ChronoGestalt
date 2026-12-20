import {RANDOMIZED_PROTOCOL,RANDOMIZED_EXTRAS} from './board-registry.mjs';
import {experienceHash} from '../experiments/experience.mjs';
import {WORKER_RANDOM_VERSION} from './random-v4.mjs';
const revise=(protocol,version)=>Object.freeze({...protocol,version,parameters:Object.freeze({...protocol.parameters,workerSeedVersion:WORKER_RANDOM_VERSION,presentationVersion:'same-screen-sequential-v2',rendererVersion:'scene-log-v2-board.2',baseProtocolVersion:protocol.version})});
export const PREVIEW_PROTOCOL=revise(RANDOMIZED_PROTOCOL,'0.7.2-preview.1');
export const PREVIEW_EXTRAS=Object.freeze(Object.fromEntries(Object.entries(RANDOMIZED_EXTRAS).map(([mode,protocol])=>[mode,revise(protocol,`0.7.2-extra-${mode}-preview.1`)])));
export const previewHash=mode=>experienceHash(PREVIEW_EXTRAS[mode]??PREVIEW_PROTOCOL);
