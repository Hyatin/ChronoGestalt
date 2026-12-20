import {random} from '../engine/random.mjs';
export const SEED_VERSION='mulberry32-fnv1a-v1';
export function seedFor(seed,domain){let hash=(2166136261^seed)>>>0;for(const letter of domain)hash=Math.imul(hash^letter.charCodeAt(0),16777619)>>>0;return Math.floor(random(hash)()*2**32);}
