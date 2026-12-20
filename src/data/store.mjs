import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {allocate,validRanking,canFinish} from '../experiments/session.mjs';
import {PROTOCOL_VERSION,configHash} from '../experiments/registry.mjs';
const hash=value=>createHash('sha256').update(value).digest('hex');
const token=()=>randomBytes(32).toString('hex');
const matches=(actual,expected)=>typeof actual==='string'&&actual.length===64&&timingSafeEqual(Buffer.from(hash(actual),'hex'),Buffer.from(expected,'hex'));
export async function openTestStore(path,{syntheticOnly=false}={}){
 if(!syntheticOnly)throw Error('Research collection not approved');
 const db=new DatabaseSync(path);db.exec('PRAGMA journal_mode=WAL;');db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
 const versionHash=await configHash();
 const transaction=fn=>{db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}};
 const get=id=>db.prepare('SELECT * FROM sessions WHERE id=?').get(id);
 const auth=(id,credential,withdraw=false)=>{const row=get(id);if(!row||!matches(credential,withdraw?row.withdrawal_hash:row.credential_hash))throw Error('Unauthorized');return row;};
 function create(seed,assignment){if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Number.isInteger(assignment)||assignment<0)throw Error('Invalid allocation');const id=crypto.randomUUID(),credential=token(),withdrawal=token(),trials=allocate(seed,assignment);db.prepare('INSERT INTO sessions VALUES (?,?,?,?,?,?,?,?)').run(id,hash(credential),hash(withdrawal),PROTOCOL_VERSION,versionHash,JSON.stringify({seed,assignment,trials}),'active',new Date().toISOString());return {id,credential,withdrawal,trials,configHash:versionHash};}
 function submit(id,credential,response){return transaction(()=>{const row=auth(id,credential);const allocation=JSON.parse(row.allocation_json);const index=response?.orderIndex,trial=allocation.trials[index];if(!Number.isInteger(index)||!trial||!['valid','invalid'].includes(response.status)||response.status==='valid'&&!validRanking(response.groups)||!Array.isArray(response.runs)||response.runs.length>3||response.status==='valid'&&response.runs.length!==3)throw Error('Invalid trial');const content=JSON.stringify(response);if(content.length>2_000_000)throw Error('Too large');for(const [position,run] of response.runs.entries()){const expected=trial.conditions[position];if(run.id!==expected.id||run.label!==expected.label||run.durationMs!==expected.durationMs||run.strategySeed!==expected.strategySeed||run.taskSeed!==expected.taskSeed||JSON.stringify(run.config)!==JSON.stringify(expected.config)||!Array.isArray(run.trace)||!run.trace.every((frame,index)=>Number.isFinite(frame.progress)&&frame.progress>=0&&frame.progress<=1&&(frame.progress<1||frame.state==='completed')&&(!index||frame.seq>run.trace[index-1].seq&&frame.progress>=run.trace[index-1].progress)))throw Error('Invalid run');}const prior=db.prepare('SELECT content FROM trials WHERE session_id=? AND order_index=?').get(id,index);if(prior){if(prior.content!==content)throw Error('Conflict');return {duplicate:true};}if(row.status!=='active')throw Error('Finished');const count=db.prepare('SELECT COUNT(*) AS count FROM trials WHERE session_id=?').get(id).count;if(index!==count)throw Error('Out of order');db.prepare('INSERT INTO trials VALUES (?,?,?)').run(id,index,content);return {duplicate:false};});}
 function finish(id,credential){return transaction(()=>{auth(id,credential);const count=db.prepare('SELECT COUNT(*) AS count FROM trials WHERE session_id=?').get(id).count;if(!canFinish(count))throw Error('Incomplete');db.prepare("UPDATE sessions SET status='finished' WHERE id=?").run(id);});}
 function withdraw(id,credential){return transaction(()=>{auth(id,credential,true);db.prepare('DELETE FROM sessions WHERE id=?').run(id);db.prepare('INSERT INTO withdrawn VALUES (?)').run(id);});}
 function exportRows(){return {sessions:db.prepare('SELECT id,protocol,config_hash,allocation_json,status,created_at FROM sessions ORDER BY id').all(),trials:db.prepare('SELECT * FROM trials ORDER BY session_id,order_index').all()};}
 return {create,submit,finish,withdraw,exportRows,close:()=>db.close()};
}
