import {mkdir,copyFile,writeFile,access} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {previewAssets} from '../src/preview-assets.mjs';
import {CANDIDATE,candidateHash} from '../src/candidate/registry.mjs';
import {CANDIDATE_V2} from '../src/candidate/registry-v2.mjs';
import {EXTRA_PROTOCOLS} from '../src/candidate/extra-registry.mjs';
import {PREVIEW_PROTOCOL,PREVIEW_EXTRAS,previewHash} from '../src/candidate/preview-registry.mjs';
const target=resolve(process.argv.find(arg=>arg.startsWith('--output='))?.slice(9)??'data/preview-072');
if(await access(resolve(target,'release.json')).then(()=>true,()=>false))throw Error(`Release already exists; choose a fresh --output directory: ${target}`);
const runtime=protocol=>({version:protocol.version,parameters:protocol.parameters,questions:protocol.questions.map(({purpose,limitation,controls,...question})=>question)});
const runtimes=protocols=>Object.fromEntries(Object.entries(protocols).map(([mode,protocol])=>[mode,runtime(protocol)]));
const exportsFor=Object.fromEntries(await Promise.all([undefined,'progress','long'].map(async mode=>[mode??'main',await previewHash(mode)])));
const generated={
 'candidate/registry.mjs':`export const CANDIDATE=${JSON.stringify(runtime(CANDIDATE))};export const candidateHash=async()=>${JSON.stringify(await candidateHash())};`,
 'candidate/registry-v2.mjs':`export const CANDIDATE_V2=${JSON.stringify(runtime(CANDIDATE_V2))};`,
 'candidate/extra-registry.mjs':`export const EXTRA_PROTOCOLS=${JSON.stringify(runtimes(EXTRA_PROTOCOLS))};`,
 'candidate/preview-registry.mjs':`export const PREVIEW_PROTOCOL=${JSON.stringify(runtime(PREVIEW_PROTOCOL))};export const PREVIEW_EXTRAS=${JSON.stringify(runtimes(PREVIEW_EXTRAS))};const hashes=${JSON.stringify(exportsFor)};export const previewHash=async mode=>hashes[mode]??hashes.main;`
};
for(const asset of [...previewAssets,'ui/index.html']){const path=resolve(target,asset);await mkdir(dirname(path),{recursive:true,mode:0o700});if(Object.hasOwn(generated,asset))await writeFile(path,generated[asset],{mode:0o600});else await copyFile(resolve('src',asset),path);}
await writeFile(resolve(target,'release.json'),JSON.stringify({version:PREVIEW_PROTOCOL.version,hashes:exportsFor,assets:previewAssets}),{mode:0o600});
console.log(`Built ${previewAssets.length} game-only assets at ${target}`);
