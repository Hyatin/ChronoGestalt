import {hash} from 'node:crypto';
import {mkdir,copyFile,writeFile,access,readFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {previewAssets,readyAssets,timingAssets,characterAssets,designAssets,cinematicAssets} from '../src/preview-assets.mjs';
import {CANDIDATE,candidateHash} from '../src/candidate/registry.mjs';
import {CANDIDATE_V2} from '../src/candidate/registry-v2.mjs';
import {EXTRA_PROTOCOLS} from '../src/candidate/extra-registry.mjs';
import {PREVIEW_PROTOCOL,PREVIEW_EXTRAS,previewHash,READY_PROTOCOL,READY_EXTRAS,readyHash,CHARACTER_PROTOCOL,CHARACTER_EXTRAS,characterHash,POLISHED_PROTOCOL,POLISHED_EXTRAS,polishedHash,UNIFIED_PROTOCOL,UNIFIED_EXTRAS,unifiedHash} from '../src/candidate/preview-registry.mjs';
const cinematic=process.argv.includes('--preview0736'),next=cinematic||process.argv.includes('--preview0735'),patch=next||process.argv.includes('--preview0734'),design=patch||process.argv.includes('--preview0733'),polished=design||process.argv.includes('--preview0732'),character=polished||process.argv.includes('--preview073'),timing=character||process.argv.includes('--preview3'),revised=timing||process.argv.includes('--preview2'),protocol=design?UNIFIED_PROTOCOL:polished?POLISHED_PROTOCOL:character?CHARACTER_PROTOCOL:revised?READY_PROTOCOL:PREVIEW_PROTOCOL,extras=design?UNIFIED_EXTRAS:polished?POLISHED_EXTRAS:character?CHARACTER_EXTRAS:revised?READY_EXTRAS:PREVIEW_EXTRAS,hashFor=design?unifiedHash:polished?polishedHash:character?characterHash:revised?readyHash:previewHash,assets=cinematic?cinematicAssets:design?designAssets:character?characterAssets:timing?timingAssets:revised?readyAssets:previewAssets;
const target=resolve(process.argv.find(arg=>arg.startsWith('--output='))?.slice(9)??(cinematic?'data/preview-073-6':next?'data/preview-073-5':patch?'data/preview-073-4':design?'data/preview-073-3':polished?'data/preview-073-2':character?'data/preview-073':timing?'data/preview-072-3':revised?'data/preview-072-2':'data/preview-072'));
if(await access(resolve(target,'release.json')).then(()=>true,()=>false))throw Error(`Release already exists; choose a fresh --output directory: ${target}`);
const runtime=protocol=>({version:protocol.version,parameters:protocol.parameters,questions:protocol.questions.map(({purpose,limitation,controls,...question})=>question)});
const runtimes=protocols=>Object.fromEntries(Object.entries(protocols).map(([mode,protocol])=>[mode,runtime(protocol)]));
const exportsFor=Object.fromEntries(await Promise.all([undefined,'progress','long'].map(async mode=>[mode??'main',await hashFor(mode)])));
const generated={
 'candidate/registry.mjs':`export const CANDIDATE=${JSON.stringify(runtime(CANDIDATE))};export const candidateHash=async()=>${JSON.stringify(await candidateHash())};`,
 'candidate/registry-v2.mjs':`export const CANDIDATE_V2=${JSON.stringify(runtime(CANDIDATE_V2))};`,
 'candidate/extra-registry.mjs':`export const EXTRA_PROTOCOLS=${JSON.stringify(runtimes(EXTRA_PROTOCOLS))};`,
 'candidate/preview-registry.mjs':`export const PREVIEW_PROTOCOL=${JSON.stringify(runtime(protocol))};export const PREVIEW_EXTRAS=${JSON.stringify(runtimes(extras))};const hashes=${JSON.stringify(exportsFor)};export const previewHash=async mode=>hashes[mode]??hashes.main;`
};
const reportPack=resolve('ChronoGestalt_Character_Report_Pack');
const posterPack=resolve(reportPack,'ChronoGestalt_Cinematic_Posters_10');
const posterPrefix='report/posters/';
const expectedPosters=new Map();
if(cinematic){
 const manifest=JSON.parse(await readFile(resolve(posterPack,'poster-manifest.json'),'utf8'));
 for(const variants of Object.values(manifest.roles))for(const entry of Object.values(variants)){
  expectedPosters.set(posterPrefix+entry.path,entry.sha256);
 }
 const planned=assets.filter(asset=>asset.startsWith(posterPrefix));
 if(expectedPosters.size!==planned.length||planned.some(asset=>!expectedPosters.has(asset))){
  throw Error('Approved poster manifest differs from the release allowlist');
 }
}
for(const asset of [...assets,'ui/index.html']){
 const path=resolve(target,asset);
 await mkdir(dirname(path),{recursive:true,mode:0o700});
 if(Object.hasOwn(generated,asset))await writeFile(path,generated[asset],{mode:0o600});
 else if(expectedPosters.has(asset)){
  const bytes=await readFile(resolve(posterPack,asset.slice(posterPrefix.length)));
  if(hash('sha256',bytes)!==expectedPosters.get(asset))throw Error(`Approved PNG hash mismatch: ${asset}`);
  await writeFile(path,bytes,{mode:0o600});
 }else await copyFile(asset.startsWith('report/')?resolve(reportPack,asset.slice(7)):resolve('src',asset),path);
}
await writeFile(resolve(target,'release.json'),JSON.stringify({version:cinematic?'0.7.3-preview.6':next?'0.7.3-preview.5':patch?'0.7.3-preview.4':design?'0.7.3-preview.3':character?protocol.version:timing?'0.7.2-preview.3':protocol.version,...(timing?{protocolVersion:protocol.version}:{}),hashes:exportsFor,assets}),{mode:0o600});
console.log(`Built ${assets.length} game-only assets at ${target}`);
