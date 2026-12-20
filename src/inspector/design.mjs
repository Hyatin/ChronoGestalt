import {EXPERIENCE, LEGACY, experienceHash} from '../experiments/experience.mjs';
import {configHash} from '../experiments/registry.mjs';
import {STRATEGIES, VERSION} from '../engine/strategies.mjs';
import {SETTINGS} from '../engine/feedback.mjs';
import {allocate} from '../experiments/session.mjs';

const design = [
 ['增长分布 / Growth shape','线性、减速、先慢后快','短时曝光减少后期饱和'],
 ['连续性与停滞 / Continuity and stall','连续、阶梯、初始跳跃后停滞','候选时长短于 P04 的 12s 停滞阈值，无法观察恢复'],
 ['有限预算 / Finite budget','快速上限、渐近、随机增长','上限后观察时间缩短'],
 ['时间辨别 / Duration discrimination','真实时长交叉平衡','自然截断也改变可见进度，非纯时间能力测量'],
 ['信息存在 / Information presence','无信息、静态、动态','存在性、动态性及文本内容同时变化'],
 ['更新频率 / Update frequency','1/5/15 Hz','总更新量与频率耦合'],
 ['语义可理解性 / Semantic clarity','事件文本、技术日志、编号','语义与格式同时变化'],
 ['视觉变化 / Visual activity','技术日志、编号、点阵','字符形态及信息量同时变化'],
 ['停滞补偿 / Stall compensation','P04 上的无/低/高频活动','7s 不覆盖恢复；与 Q10 时长不同，不能直接估计交互'],
 ['连续增长对照 / Continuous control','P01 上的无/低/高频活动','与 Q09 时长不同，排名集合不可直接比较'],
 ['时间分配 / Temporal allocation','固定、递减、递增频率','累计事件量不保证相等'],
 ['通道组合 / Feedback channels','仅进度、仅活动、两者','通道数与信息量耦合'],
 ['增量随机性 / Increment randomness','固定、低扰动、高扰动','实际随机轨迹为中介，较少更新步'],
 ['上限策略 / Progress caps','60/80/95% 上限','实际完成前值不保证等于上限，单轮不能验证锚点学习'],
 ['时差补偿 / Duration compensation','增长策略 × 时长交叉平衡','相对时差增大，需考虑交叉分配'],
 ['可见密度 / Visible density','1/3/6 行','容器相同，行数改变信息量'],
 ['高频边界 / High-frequency boundary','5/10/15 Hz','实际安全降级配置，非原文30Hz；实际频率受调度影响'],
 ['相关性 / Relevance','相关、通用、无关文字','文本形式与语义同时变化'],
 ['动态补偿 / Dynamic compensation','固定、随机、自适应频率','总更新量不等；自适应为启发式算法'],
 ['综合策略 / Combined strategies','进度与活动联合变化','组合探索，不能单独识别因果机制'],
];
const modules = ['','CG-01 Progress / 进度','CG-02 Activity / 活动信息','CG-03 Combined / 联合反馈'];
const names = ['','Linear capped / 线性限幅','Exponential / 指数渐近','Quadratic exponential / 二次指数','Initial jump and stall / 初始跳跃与停滞','Staircase / 阶梯','Random remaining fraction / 随机剩余比例','Fast capped / 快速限幅','Fixed remaining fraction / 固定剩余比例','Low jitter / 低扰动','High jitter / 高扰动','Variable cap / 可变上限'];
const formulas = ['','min(c,v*t)','1-exp(-k*t)','min(c,1-exp(-a*t²))','min(c,j*min(1,t/ramp)+v*max(0,t-s))','min(c,d*floor(t/h))','每 step 秒：alpha=min+(max-min)*U; p=min(.99,p+alpha*(1-p))','min(c,v*t)','每 step 秒：alpha=mu*(1+delta*(2U-1)); p=min(.99,p+alpha*(1-p))','同 P08（delta=.3）','同 P08（delta=.9）','min(c,v*t)'];
const activity = ['None / 无','Static / 静态','Event text / 事件文字','Technical log / 技术日志','Numeric / 编号','Visual dots / 点阵'];
export const strategies = {version:VERSION, timeUnit:'seconds (elapsedMs / 1000)', progress: Object.entries(STRATEGIES).map(([id,defaults])=>({id,name:names[Number(id.slice(1))],formula:formulas[Number(id.slice(1))],defaults,allowedVariants:id==='P11'?{c:[.60,.80,.95]}:{},random:id==='P06'||['P08','P09','P10'].includes(id)?'Mulberry32(strategySeed), one draw per step (including delta=0)':'No random draws',initial:0,clamp:'max(previous,min(.99,next)); only TASK_COMPLETE sets 1',inputs:['elapsedMs','strategySeed','validated params','previous progress and step count'],output:'progress fraction',source:'src/engine/strategies.mjs:14'})),activity:activity.map((name,index)=>({id:`I0${index}`,name,algorithm:['no displayed activity','static Working text','localized event kind and block','event kind + padded object id','padded block number','eventId % 5 + 1 dots'][index],source:'src/ui/scene.mjs:8',inputs:['activityDelta','config','scene','language'],output:'displayed activity text or none'})),frequency:{defaults:SETTINGS,formulas:{fixed:'hz=config.frequency',decrease:'1+8*exp(-t/4)',increase:'1+8*(1-exp(-t/4))',random:'1+14*U every estimateMs',adaptive:'1+14*(1-clamp(speed/.09,0,1)); speed from retained history approx 1s, every estimateMs'},random:'Mulberry32(strategySeed XOR 0x9e3779b9), independent from progress stream',scheduler:'Task sends activity every 25ms; feedback buffers latest 100; activityTick every 10ms emits oldest queued event if elapsed >= nextActivity, then nextActivity=elapsed+1000/hz. Progress tick 100ms. No activity after terminal.',inputs:['elapsedMs','strategySeed','progress history','TASK_ACTIVITY events','validated config'],output:'FRAME with requestedHz and optional activityDelta',source:'src/engine/feedback.mjs:4',terminal:'TASK_COMPLETE → progress=1; failed/cancelled retain previous progress'},prngSource:'src/engine/random.mjs:1',feedbackInitKeys:['type','runId','config','strategySeed'],taskEventSource:'src/engine/protocol.mjs:7'};
export async function manifest(){return {preview:true,researchEnabled:false,mode:'B',protocols:[{version:EXPERIENCE.version,hash:await experienceHash(),parameters:EXPERIENCE.parameters},{version:LEGACY.version,hash:await configHash(),parameters:LEGACY.parameters}],questions:EXPERIENCE.questions.map((question,index)=>({...question,moduleName:modules[question.module],purpose:design[index][0],researchQuestion:`${design[index][1]}是否改变本轮主观最快/最慢选择？ / Do these conditions differ in perceived waiting?`,independentVariable:design[index][1],limitations:design[index][2]+'；场景与题目绑定，非独立因素；均为候选协议。',controlVariables:['same task scene + layout','common task/strategy seeds within question','same completion semantics','unchanged non-target configuration'],legacyDurationsMs:LEGACY.questions[index].durationsMs,legacyScene:'install (legacy renderer default)',protocol:EXPERIENCE.version,durationAssignment:'independent permutation (all six possible); not fixed per condition when unequal',conditions:question.conditions.map(condition=>({...condition,progressName:names[Number(condition.config.id.slice(1))],activityName:activity[Number(condition.config.activity.slice(1))]}))}))};}
export function inspectorTrial(questionId,seed,legacy=false,override=null){
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||override!==null&&(!Number.isInteger(override)||override<3000||override>120000))throw Error('Invalid sandbox parameters');
 const protocol=legacy?LEGACY:EXPERIENCE;
 const trial=allocate(seed,null,protocol.questions).find(row=>row.questionId===questionId);
 if(!trial)throw Error('Unknown question');
 return {...trial,scene:trial.scene||'install',conditions:trial.conditions.map(condition=>({...condition,scene:condition.scene||'install',durationMs:override??condition.durationMs}))};
}
