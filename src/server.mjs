import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {PROTOCOL_VERSION, PARAMETERS,configHash} from './experiments/registry.mjs';
import {EXPERIENCE, experienceHash} from './experiments/experience.mjs';
import {manifest, strategies} from './inspector/design.mjs';
import {representativeTraces} from './inspector/traces.mjs';
import {previewAssets,readyAssets,timingAssets,characterAssets} from './preview-assets.mjs';
const root=fileURLToPath(new URL('.',import.meta.url));
const prefix='/chronogestalt';
const assets=new Set(['ui/style.css','ui/app.mjs','ui/run.mjs','ui/game-model.mjs','ui/scene.mjs','engine/task-worker.mjs','engine/feedback-worker.mjs','engine/task.mjs','engine/feedback.mjs','engine/protocol.mjs','engine/strategies.mjs','engine/random.mjs','experiments/registry.mjs','experiments/experience.mjs','experiments/session.mjs','inspector/app.mjs','inspector/style.css','inspector/design.mjs','inspector/diagnostics.mjs']);
const candidateAssets=new Set(['registry','random','strategies','activity','feedback','feedback-worker','task-worker','virtual','presentation','game','report','review','design'].map(name=>`candidate/${name}.mjs`));
for(const name of ['log-templates-v2','presentation-v2','registry-v2','game-v2','extra-registry','gap-task-worker'])candidateAssets.add(`candidate/${name}.mjs`);
for(const name of ['board.mjs','board-registry.mjs','board.css','random-v3.mjs'])candidateAssets.add(`candidate/${name}`);
for(const name of ['random-state.mjs','random-v4.mjs','feedback-worker-v4.mjs','task-worker-v4-core.mjs','task-worker-v4.mjs','gap-task-worker-v4.mjs','preview-registry.mjs','game-v4.mjs','run-v4.mjs','preview.css','report-contrasts.mjs'])candidateAssets.add(`candidate/${name}`);
let tracesJson;
export function createServer({inspector=false,publicPreview=false,preview2=false,preview3=false,preview073=false,preview0732=false,polishedDirectory=root+'../data/preview-073-2/',characterDirectory=root+'../data/preview-073/',timingDirectory=root+'../data/preview-072-3/',previewDirectory=root+'../data/preview-072/',readyDirectory=root+'../data/preview-072-2/'}={}){return http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; worker-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
 const original=req.url?.split('?')[0];const base=original===prefix||original?.startsWith(prefix+'/')?prefix:'';const path=(original?.slice(base.length)||'/');
 const json=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value));};
 if(req.method!=='GET'){json(403,{error:'demo_only'});return;}
 if(path==='/api/health'){json(200,{status:'ok',demoOnly:true,researchEnabled:false});return;}
 if(publicPreview&&!inspector&&(preview073||preview0732)&&(path==='/'||path==='/api/protocol'||path.startsWith('/preview-073/')||(preview0732&&path.startsWith('/preview-073-2/')))){
  const polished=preview0732&&!path.startsWith('/preview-073/'),namespace=polished?'preview-073-2':'preview-073',directory=polished?polishedDirectory:characterDirectory,asset=path.slice(namespace.length+2);
  if(path!=='/'&&path!=='/api/protocol'&&!characterAssets.includes(asset)){json(404,{error:'not_found'});return;}
  try{
   if(path==='/api/protocol'){const release=JSON.parse(await readFile(directory+'release.json','utf8'));json(200,{version:release.version,protocolVersion:release.protocolVersion,hash:release.hashes.main,extraHashes:{progress:release.hashes.progress,long:release.hashes.long},researchEnabled:false});return;}
   const bytes=await readFile(directory+(path==='/'?'ui/index.html':asset));
   const mime=path==='/'?'text/html':asset.endsWith('.css')?'text/css':asset.endsWith('.json')?'application/json':asset.endsWith('.webp')?'image/webp':'text/javascript';
   res.writeHead(200,{'Content-Type':mime});res.end(path==='/'?bytes.toString().replaceAll('__BASE__',base).replace('/ui/style.css',`/${namespace}/ui/style.css`).replace('/ui/app.mjs',`/${namespace}/candidate/game-v4.mjs`).replace('0.6.3 · PREVIEW',`${polished?'0.7.3-preview.2':'0.7.3-preview.1'} · PREVIEW`).replace('</head>',`${['candidate/board.css','candidate/preview.css','ui/timing-health.css','ui/character-report.css'].map(name=>`<link rel="stylesheet" href="${base}/${namespace}/${name}">`).join('')}</head>`):bytes);
  }catch{json(503,{error:'preview_unavailable'});}return;
 }
 if(publicPreview&&!inspector&&(path==='/'||path==='/api/protocol'||path.startsWith('/preview-072/')||((preview2||preview3)&&path.startsWith('/preview-072-2/'))||(preview3&&path.startsWith('/preview-072-3/')))){
  const timing=preview3&&!path.startsWith('/preview-072/')&&!path.startsWith('/preview-072-2/'),revised=(preview2||preview3)&&!path.startsWith('/preview-072/'),namespace=timing?'preview-072-3':revised?'preview-072-2':'preview-072',asset=path.slice(namespace.length+2),directory=timing?timingDirectory:revised?readyDirectory:previewDirectory;
  if(path!=='/'&&path!=='/api/protocol'&&!(timing?timingAssets:revised?readyAssets:previewAssets).includes(asset)){json(404,{error:'not_found'});return;}
  try{if(path==='/api/protocol'){const release=JSON.parse(await readFile(directory+'release.json','utf8'));json(200,{version:release.version,...(timing?{protocolVersion:release.protocolVersion}:{}),hash:release.hashes.main,extraHashes:{progress:release.hashes.progress,long:release.hashes.long},researchEnabled:false});return;}
   const bytes=await readFile(directory+(path==='/'?'ui/index.html':asset));res.writeHead(200,{'Content-Type':`${path==='/'?'text/html':asset.endsWith('.css')?'text/css':'text/javascript'}; charset=utf-8`});res.end(path==='/'?bytes.toString().replaceAll('__BASE__',base).replace('/ui/style.css',`/${namespace}/ui/style.css`).replace('/ui/app.mjs',`/${namespace}/candidate/game-v4.mjs`).replace('0.6.3 · PREVIEW',`0.7.2-preview.${timing?3:revised?2:1} · PREVIEW`).replace('</head>',`<link rel="stylesheet" href="${base}/${namespace}/candidate/board.css"><link rel="stylesheet" href="${base}/${namespace}/candidate/preview.css">${timing?`<link rel="stylesheet" href="${base}/${namespace}/ui/timing-health.css">`:""}</head>`):bytes);
  }catch{json(503,{error:'preview_unavailable'});}return;
 }
 if(path==='/api/protocol'){json(200,{version:EXPERIENCE.version,parameters:EXPERIENCE.parameters,hash:await experienceHash(),legacy:{version:PROTOCOL_VERSION,parameters:PARAMETERS,hash:await configHash()}});return;}
 if((base||!inspector)&&(path==='/inspector'||path.startsWith('/inspector/'))){json(404,{error:'not_found'});return;}
 if((base||!inspector)&&(path==='/candidate'||path.startsWith('/candidate/'))){json(404,{error:'not_found'});return;}
 if(['/candidate/v2/board/manifest.json','/candidate/v2/board/legacy/manifest.json'].includes(path)){const registry=await import('./candidate/board-registry.mjs'),legacy=path.includes('/legacy/'),protocol=legacy?registry.BOARD_PROTOCOL:registry.RANDOMIZED_PROTOCOL,extras=legacy?registry.BOARD_EXTRAS:registry.RANDOMIZED_EXTRAS,hash=legacy?registry.boardHash:registry.randomizedHash;json(200,{candidate:{...protocol,hash:await hash()},extras:Object.fromEntries(await Promise.all(Object.entries(extras).map(async([mode,protocol])=>[mode,{...protocol,hash:await hash(mode)}])))});return;}
 if(path==='/candidate/manifest.json'){const {reviewManifest}=await import('./candidate/design.mjs');json(200,await reviewManifest());return;}
 if(path==='/candidate/v2/manifest.json'){const {CANDIDATE_V2,candidateV2Hash}=await import('./candidate/registry-v2.mjs');const {EXTRA_PROTOCOLS,extraHash}=await import('./candidate/extra-registry.mjs');const review={rendererCommit:'31fa92d',candidate:{...CANDIDATE_V2,hash:await candidateV2Hash()},extras:Object.fromEntries(await Promise.all(Object.entries(EXTRA_PROTOCOLS).map(async([name,protocol])=>[name,{...protocol,hash:await extraHash(name)}]))),contrasts:{XP01:['C-A','C-B'],XP02:['C-A','C-B'],XP03:['A-B','A-C'],XP04:['A-B'],XL01:['C-A','C-B'],XL02:['C-A','C-B']},limitations:['Q07/Q08 visual format and semantics differ','Q18 equal character counts do not guarantee semantic or visual equivalence','Extra groups are self-selected; rankings are not independent; human validation pending']};json(200,{...review,reviewHash:await experienceHash(review)});return;}
 if(path==='/candidate/strategies.json'||path==='/candidate/traces.json'){const review=await import('./candidate/review.mjs');json(200,path.endsWith('strategies.json')?review.strategyManifest:review.representative());return;}
 if(path==='/inspector/manifest.json'){json(200,await manifest());return;}
 if(path==='/inspector/strategies.json'){json(200,strategies);return;}
 if(path==='/inspector/traces.json'){tracesJson??=JSON.stringify(representativeTraces());res.writeHead(200,{'Content-Type':'application/json'});res.end(tracesJson);return;}
 const preview=path==='/candidate/v072/';
 if(path==='/candidate/v072/manifest.json'){const {PREVIEW_PROTOCOL,PREVIEW_EXTRAS,previewHash}=await import('./candidate/preview-registry.mjs');json(200,{candidate:{...PREVIEW_PROTOCOL,hash:await previewHash()},extras:Object.fromEntries(await Promise.all(Object.entries(PREVIEW_EXTRAS).map(async([mode,protocol])=>[mode,{...protocol,hash:await previewHash(mode)}])))});return;}
 const board=path==='/candidate/v2/board/'||path==='/candidate/v2/board/legacy/'||preview;
 const page=(board||['/candidate/game/','/candidate/v2/'].includes(path))?'ui/index.html':path==='/candidate/inspector/'?'inspector/index.html':path==='/'?'ui/index.html':path==='/inspector'||path==='/inspector/'?'inspector/index.html':null;
 const asset=page??path.slice(1);
 if(!page&&!assets.has(asset)&&!(inspector&&!base&&candidateAssets.has(asset))){json(404,{error:'not_found'});return;}
 try{const bytes=await readFile(root+asset);const mime=page?'text/html':asset.endsWith('.css')?'text/css':'text/javascript';res.writeHead(200,{'Content-Type':`${mime}; charset=utf-8`});res.end(page?bytes.toString().replaceAll('__BASE__',base).replace('/ui/app.mjs',preview?'/candidate/game-v4.mjs':board||path==='/candidate/v2/'?'/candidate/game-v2.mjs':path==='/candidate/game/'?'/candidate/game.mjs':'/ui/app.mjs').replace('0.6.3 · PREVIEW',preview?'0.7.2-preview.1 · PRIVATE':board?(path.includes('/legacy/')?'0.7.1 CANDIDATE.2 · PRIVATE':'0.7.1 CANDIDATE.3 · PRIVATE'):path==='/candidate/v2/'?'0.7.1 CANDIDATE · PRIVATE':path==='/candidate/game/'?'0.7.0 CANDIDATE · PRIVATE':'0.6.3 · PREVIEW').replace('</head>',board?`<link rel="stylesheet" href="/candidate/board.css">${preview?'<link rel="stylesheet" href="/candidate/preview.css">':''}</head>`:'</head>'):bytes);}catch{json(404,{error:'not_found'});}
});}
if(process.argv[1]===fileURLToPath(import.meta.url)){const preview0732=process.argv.includes('--preview-073-2'),preview073=preview0732||process.argv.includes('--preview-073'),preview3=preview073||process.argv.includes('--preview-072-3'),preview2=preview3||process.argv.includes('--preview-072-2');createServer({inspector:process.argv.includes('--inspector'),publicPreview:preview3||preview2||process.argv.includes('--preview-072'),preview2,preview3,preview073,preview0732}).listen(Number(process.env.PORT??(process.argv.includes('--inspector')?8766:8765)),'127.0.0.1',()=>console.log('ChronoGestalt preview: loopback only'));}
