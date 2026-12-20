# ChronoGestalt v0.7.1 候选增补规范
## 技术日志模板库 / Beta Extra：P13 独立验证与长时等待实验

日期：2026-12-20  
项目负责人：Hyatin (Weiyan Jiang)  
执行基线：私有 develop，58ba00a（请先核对当前实际 HEAD）  
依赖规范：ChronoGestalt_v0.6.3_v0.7.0_Engineering_Research_Spec.md  
配套文件：ChronoGestalt_LogTemplates_v2.json（完整、具体、可解析的 216 条模板，不是样例）  
性质：独立候选开发规范。保留现有 v0.6.3 公网稳定版、v0.7.0-candidate.1 及历史协议，不开启科研采集。

## 0. 给 Codex 的任务

完整阅读本文及配套 JSON。上轮源码审查确认技术日志每场景只有 3 个模板，与原规范至少16个的要求不符。此次必须使用配套模板文件完成修正，并在现有12/20轮主页入口下方增加两个真正可以独立运行的 Beta Extra 测试。不要只制作静态按钮、模拟结果或 README。

本次不重构已有项目，不采购任何 API，不改变既有 20 轮的策略、条件数量、T 分布、随机分配规则或类型报告；日志属于实验刺激内容变化，因此应在私有新候选协议中升级 contentVersion 并生成新协议/审查 hash，不能悄悄修改已经冻结的候选.1。Extra 使用独立 registry、session、版本、报告和测试记录，不能混入 core/extension。R0 公网安全封堵继续保留，不开放 Inspector、配置导出或轨迹。新候选先在私有 8766 审查入口工作；负责人批准公开 Beta 演示后，才将相应独立入口加入公网 allowlist。此次文件不授权切换公网默认协议、公开私有审查接口或正式招募/采集研究数据。

允许自动完成正常工程开发及私有仓库提交，无需逐阶段请示。优先复用现有代码和已经匹配的测试证据，针对改动新增测试，不重新跑无关的耗时矩阵。最终明确区分自动测试、人工体验、候选协议批准三个状态。

## 1. 技术日志模板：必须按配套 JSON 实现

### 1.1 数据量与结构

配套 ChronoGestalt_LogTemplates_v2.json 包含：
- richRelated：install（安装）、generate（内容生成）、render（渲染）、data（数据处理）四场景。
- 每场景按既有 TASK_ACTIVITY.kind 的 process、verify、load 三类，各12条不同模板，共36条/场景、144条。
- q18Matched：Q18 专用 related、generic、unrelated 三组，每组按三个事件 kind 各8条，共24条/组、72条。
- 总共216条明确的模板槽位，而不是3条字符串加随机编号。禁止再以“增加不同编号数量”充当模板丰富度。

把 JSON 作为私有源文件引入仓库（例如 src/candidate/log-templates-v2.mjs 或同等模块，内容应与交付文件完全一致，可以用脚本生成 ESM 模块以避免额外请求）。版本名 synthetic-log-v2-draft.1。既有 frozen renderer/模板库保留；新候选使用新的 presentation factory。代码应对缺失场景、非法 kind、空模板、无效占位符进行校验，不静默使用其他场景。

正常技术日志示例（模板中每一条已经在 JSON 中给出）：

| 场景 | process | verify | load |
|---|---|---|---|
| 安装 | [EXTRACT] packages/core/archive_@ID@.bin | [VERIFY] packages/core/runtime_@ID@.sha256 | [LOAD] runtime/modules/engine_@ID@.dll |
| AI内容生成 | [DECODE] output/stream/segment_@ID@ | [CHECK] output/fragment/schema_@ID@ | [LOAD] input/context/fragment_@ID@ |
| 视频渲染 | [RENDER] scene/layer_@ID@/tile_@HEX@ | [CHECK] render/buffer/frame_@ID@ | [LOAD] scene/geometry/mesh_@ID@ |
| 数据处理 | [SCAN] dataset/partition_@ID@/key_@HEX@ | [CHECK] dataset/schema/field_@ID@ | [LOAD] dataset/partition/block_@ID@ |

模板路径完全虚构、不读取真实文件、无绝对地址、用户名、密码、真实用户 AI 内容、剩余总量或 ETA。不渲染命令、可点击链接，不执行日志所述操作。界面持续标注模拟任务 / SIMULATION。AI 场景不伪造模型真实思考过程，也不将日志描述为实际内部推理。

### 1.2 填充、随机化、事件关联

- 只有真实收到的合法模拟 TASK_ACTIVITY 才能生成一条动态日志；START/COMPLETE 不生成额外日志用于提高频率。严格使用 event.kind 选择对应模板组，禁止用 verify 事件生成复制、安装等 process 日志。配套组中的动词属于该 kind 的模拟活动类别。
- 保持各独立 PRNG 域。模板索引由 logSeed、event.kind、event.eventId 的稳定哈希确定；编号由独立域派生。建议复用现有 seedFor：模板域 log-template-v2:<kind>:<eventId>，十进制域 log-decimal-v2:<eventId>，十六进制域 log-hex-v2:<eventId>。模板索引 = hash mod pool.length，十进制 = hash mod 10000 后 padStart(4,'0')；十六进制 = hash mod 65536 转大写 hex 后 padStart(4,'0')。同一事件中重复同一占位符值一致，全部替换。
- 所有编号非连续、无百分比、无总分母，不编码 T、任务剩余时间或完成状态。不用外部随机 API。相同 seed+事件流应字节级复现模板序列。
- 防止连续实际显示同一模板：在单次 stimulus 的局部日志渲染器中保存上个模板 ID；若同一 kind 的本次候选和上次实际展示模板相同，则选 (index+1) mod pool.length。跨 kind 不必强行改变；不同 stimulus 重置状态。不要用全局共享状态污染后续条件。Q18 三组使用相同模板索引规则与组内序号（见 §1.3）。
- 记录 templateId（例如 install.process.01）、eventId、kind、显示时戳、visible row count 和 logContentVersion；仅私有/本地审查，不向参与者展示 templateId 或 seed。
- UI 使用 textContent 等安全文本渲染；保留原进度条、任务卡布局、字体、行高、颜色、动态日志容器高度、Q16 的可见1/3/6行规则。禁止增加对照条件的额外闪烁、音效、百分比、计时器、强制滚屏。不要让模板更长导致卡片增高或横向滚动；单行截断，记录实际截断比例，手机尤需检查。
- 旧 I00 无信息、I01 静态、I02 自然语言、I04 数字、I05 非文字活动保留现有语义，避免本次富化 I03 时无意改变其他实验因素。若 I02/I04/I05 的字宽、视觉变化等与 I03 不匹配，应在 Q07/Q08 记录局限，不能声称纯语义实验。对真实 UI 的报告演示可以用同一新版模板库。

### 1.3 Q18 独立的匹配模板池（必须实现）

Q18 特意比较 relevance，如果直接拿丰富安装器样式和短无关词比较，会让文本宽度、标记、字符密度等同时变化。使用配套 JSON 的 q18Matched，而非 richRelated。

- 三条件为 data 场景；相关 / 通用 / 与任务不相关；固定 I03@5Hz、3行、同一字号、等宽字体、日志布局、配色。每类事件共用前缀（process=[PROC]，verify=[VRFY]，load=[LOAD]）。
- 每条固定 32 个 ASCII 字符（变量替换后），3个六字符词、2个“/”、连字符、4位编号。比如：
  - related: [PROC] record/rowset/column-0427
  - generic: [PROC] object/bundle/module-0427
  - unrelated: [PROC] garden/flower/petals-0427
- 用同一事件 kind、同一组内索引、同一编号选择三组各自对应的模板；不能随 relevance 派生不同编号。相同 eventId 在三条件应匹配长度、前缀、编号与视觉容器。
- 该规则仅 Q18 使用；由 renderer 的独立 presentation option 选择，不把题目 ID/模板组/场景发给 Feedback Worker。普通 I03 richRelated 使用每场景36条具体模板。
- 字符数一致不等于语义/视觉面积完全一致。分别记录字宽、截断、字体、语言、更新数；人工 pilot 检查“通用”与“不相关”的可辨认度，未验证前不声称操纵成功。各字符串是虚构刺激，不暗示可执行命令、不让无关条件像错误状态。

### 1.4 验收

1. 自动统计四场景 × 三类型 ×12=144；Q18 三组 × 三类型 ×8=72。检查合法占位符、无重复组内模板、全部冻结。实际截图可见动态多种动词与路径，而不是只有编号；任意连续100个真实来源事件的序列进行模板覆盖统计（无需每轮覆盖全部36条）。
2. 同 seed/事件复现；不同 seed 产生变化；同事件 kind 选同一类别；同 Q18 匹配事件跨三条件字符串长度/前缀/编号一致；任意高密度显示都不产生未收到的事件。不读 T；保持 Mode B。
3. 实际浏览器选择 Q06 15Hz、Q07/Q08、Q16 6行、Q18 三条件以及一轮 AI/安装场景；对比旧新版截图和显示计数。至少一遍新版 12/20 流程（如版本已改内容，需确认影响过的所有条件，由轻量测试优先），记录设备与实际时长。不需要重复已匹配源码的旧版全套测试。
4. 新候选协议只变更内容版本、renderer 选择和必要 hash/metadata，冻结 v0.7.0-candidate.1 exact hash 及旧 renderer 可复跑。增加新 content hash（JSON canonical SHA-256）并在审查元数据中记录具体 renderer commit。任何新日志变化不影响 progress seed、Task Worker、策略参数和时长分布。

## 2. 首页 Beta Extra 入口

原有标准12轮与完整20轮两张主入口完全保留其位置与玩法。在它们下方（移动端垂直排列）增加次级、可清楚识别的区域，标题：

**Beta Extra · 实验室附加测试** / **Beta Extra · Lab experiments**

说明：“独立于标准挑战的可选体验，不影响你的等待类型报告。” / Optional experiments, separate from the main challenge. They do not affect your waiting profile.

| 卡片 | 中文标题/短说明 | English title/description | 显示 |
|---|---|---|---|
| P13 | 进度策略探索；比较不同进度反馈方式 | Progress Strategy Lab; Compare different progress feedback styles | 4轮，约4–5分钟 |
| 长时 | 长时间等待挑战；体验持续更久的模拟任务 | Long Wait Lab; Experience longer simulated tasks | 2轮，约5–9分钟；单次可能持续2分钟 |

卡片上使用轻量 Beta 标签，不使用“P13一定更快”“随机更好”“更科学”等引导。公开参与者标题不得暴露具体策略身份 P13/P07/P12、时长精确列表、正确答案或实验假设；这些仅私有 Inspector 使用。两卡片点击明确进入独立测试，非标准/完整版强制延长。原12/20结果页可有次级“探索 Beta Extra”链接，不改报告或自动启动。

私有候选页面须实际可进入两测试。公网当前 v0.6.3 保持原样，待负责人决定发布公开 Extra 演示时，仅开放普通游戏入口和必要资产，继续封堵所有实验审查/轨迹/manifest/策略下载，禁止采集。无须为了本任务新增公网域名、外部 API 或 GitHub public 仓库。

### 2.1 统一交互

- 每个 Extra 独立 sessionId、protocolId、seed、题库和版本。没有强制先完成12/20轮；直接进或从结果页进入均可。之前是否做过标准游戏/看过报告可在本地记录，未来有同意时才用于研究协变量；不要上传。完成 Extra 不改已有角色、计数或报告配置。
- 每轮仍三动画，顺次播 A/B/C，独立随机排列；选感觉最快、最慢或三次差不多。不允许同时并排（仅 Inspector 可以）。轮序随机，长任务两轮亦独立随机；入场提前说明可能等待范围，不能告知当轮具体 T。首次启动前有不超过一轮的简短玩法说明；不重复展示 P13 假设。
- Extra 实验不适合人格定型。结果页显示完成轮数、可区分轮数、无法区分轮数、描述性体验回顾和返回/重玩入口；不把策略揭盲显示给尚可能参与同主题研究的玩家。可显示“完成2轮；不同反馈在你本次体验中有/无明显主观差异”之类的有限陈述，不根据两轮生成“耐心指数”或“心理稳定度”。分享/保存可选，不计算主画像。
- 任何时刻都能退出；在完成任意一轮后允许查看阶段结果，不强制完成。中断中的刺激不能记成已完成/最慢，保留明确 invalid/abort 状态供私有工程调试。重新开始用新 seed；正常继续保留已确定但未暴露的计划。退出后 Worker/port/计时器及动画全部释放。
- 如需主观焦虑/信任数据，应在 Extra 内单独设计可选、非强制测量，见 §5；标准12/20游戏不增加表单。未批准科研前，所有回答只在本次浏览器内存使用。

## 3. Beta Extra A：Progress Strategy Lab（独立 P13 验证）

协议名：0.7.1-extra-progress-draft.1（待负责人批准）。固定4轮，每轮3动画，共12个刺激。所有等时轮随机抽一个 T 三条件共享（每轮均匀离散抽取），条件显示顺序独立随机。保留现有算法及配置精确版本，不临时为特定 T 调参。

目的：把现有 Q20 “综合产品包”比较拆解成单独的进度策略对照；验证 P13 与传统快涨/封顶、确定性长尾、独立随机/活动/预算机制的差异。所有条件同一场景/视觉布局/颜色/完成语义/信息形式，且同一轮活动流来自独立匹配 task seed；除策略参数外，非目标因素固定。

| ID | 时长候选（每条件，秒） | 场景 | 三条件原始定义 A/B/C | 活动输入和显示 | 研究目的 |
|---|---|---|---|---|---|
| XP01 | 8/10/12 | render | P07 / P12 / P13 | dense；I03 5Hz, 3行 | 短/中时长下，独立比较三种进度策略 |
| XP02 | 12/15/18 | render | P07 / P12 / P13 | dense；I03 5Hz, 3行 | 用较长时长重复相同对照，检查优势是否随 T 变化 |
| XP03 | 12/15/18 | render | P13 / P13-deterministic / P13-noactivity | gap；I03 5Hz, 3行 | 完整 ASR vs 移除随机性 vs 移除活动调节；两项预先登记的对比 A-B 与 A-C |
| XP04 | 22/26/30 | render | P13 / P13-nobudget / P13-noactivity | gap；I03 5Hz, 3行 | 给剩余预算软阈值足够触发时间；完整 ASR vs 移除预算因子，以及活动调节重复参照；A-B 为主要对比 |

XP03/04 不宣称 B-C 单独识别一种机制。现有 P13 三个 ablation ID 已在策略配置中实现，直接复用：
- P13-deterministic: delta=0，其他不动。
- P13-noactivity: gA=1，活动输入/显示本身仍保留，对照只取消进度预算的活动调节。
- P13-nobudget: gB=1，其他不变，不是允许突破 cap 或无限预算。
- P07/P12/P13 公式和其 validator 的 canonical params 保持原样。

dense 使用现有任务源，每25ms一个模拟事件（正常调度误差记录），独立于 T。gap 使用固定12秒周期：从 START 计时，周期内[3,7)秒不产生 TASK_ACTIVITY，其余时段25ms产生事件，事件 ID 只在实际生成时递增，禁止补发欠账；周期无限重复直到真实完成。这个固定周期不依赖任务时长。每轮三条件同 seed、同源 profile、同显示规则，同事件前缀（终态除外）。在 gap 期间日志自然停止刷新，不生成假的“正在工作”日志；任务卡原有静态状态仍保留。使用固定独立 extra gap Task Worker 入口复用现有 taskEvent/INIT 白名单；无需将 source profile、题目 ID、T 分布传给 Feedback Worker。若选择向 task simulator 增加 versioned source profile 字段，必须单独证明其不泄露到 feedback，优先使用独立入口避免破坏历史协议。source profile 与 T 独立，不能按比例把 gap 安排在真实完成前。

实际试验前，虚拟测试逐个 XP 刺激验证：相同 T、同源、同显示调度、同 strategy seed 的匹配；同种策略非预见性；dense/gap 输入的变化可被 P13 利用；XP04 预先报告实际 gB<1 的持续时间与占比，若多数种子和所有候选 T 内仍未激活预算因子，则本轮不能解释预算消融，先通过私有审查调整更长 T 并重新版本化。不后验筛掉不利随机种子。

估计纯播放均值 3×(10+15+15+26)=198 秒，范围 162–234 秒，加选择和轮间交互约4–5分钟，真人可能更长。入口时间为透明预估，不是承诺。体验疲劳高再考虑调整，不预先分拆或删除题目。

## 4. Beta Extra B：Long Wait Lab（长时间等待实验）

协议名：0.7.1-extra-long-draft.1（待负责人批准）。独立2轮、每轮3动画（6刺激）；每轮随机抽一个共同 T，三条件共享，显示顺序和轮序独立随机。核心比较仍然 P07 / P12 / P13；它与 XP01/XP02 的共同条件可供跨时长探索，但不同实验入口的用户自选、预期、疲劳与时长分布不同，不能直接当作随机化后的同一人群。

| ID | T候选（每个动画，秒） | 场景 | A/B/C | 信息控制 | 目的 |
|---|---|---|---|---|---|
| XL01 | 20/30/40 | render | P07 / P12 / P13 | dense；I03 5Hz, 3行 | 观察30秒量级固定封顶与长尾预算的体验差异 |
| XL02 | 60/90/120 | render | P07 / P12 / P13 | dense；I03 5Hz, 3行 | 观察持续1–2分钟时，长尾/自适应预算是否比长期固定停滞更有价值 |

使用同场景/同日志池/同源活动/同显示频率，使进度策略成为唯一计划内操纵因素。控制器不知道用户最终如何选择；每次播放实际等待至 Task Worker 完成事件，禁止倍速、倒计时、自动跳转、模拟读条时间缩短。成功立即完成，不人为多等。任务长到100%之前不能假完成。

两轮平均纯播放 3×(30+90)=360秒=6分钟；范围 240–480秒（4–8分钟），加答题、引导与轮间间隔约5–9分钟，真人可能更久。单次最长120秒，入场请明确时长负担，支持任意时刻退出。退出是有效产品行为，不施加损失、责备或强迫提示。

注意：P13 在 dense 输入下活动因子接近1，是合理的对照。独立活动自适应变化看 XP03/XP04 的 gap 操纵。长时实验不因日志仍持续就证明焦虑下降，需要直接主观测量。另需 300秒及极长任务的虚拟/工程审查，不默认把300秒三次塞入真人游戏。重复锚点学习（P14）属于后续独立实验，不把本次两轮当作锚点学习证据。

## 5. Extra 独立结果与研究测量

### 5.1 用户默认流程

默认仍仅最快/最慢（含三次差不多），不改变原有游戏的轻量体验。Extra 为实验区，可在本轮排序后出现“可选：补充你的体验 / Optional: tell us how it felt”小面板；可跳过，默认展开需经体验评审，绝不因跳过不能继续/看报告。第一轮曝光前说明可选问题。避免在一条动画运行中打断观看。

如果负责人后续批准在 Extra 里直接测量：
- 排序后，分别显示 A/B/C 的可选三项（可跳过 per item）：
  1. 等待时我有多不耐烦？ How impatient did you feel while waiting? 0 完全没有 / 6 非常强。
  2. 我有多相信系统仍在正常工作？ How confident were you that the system was still working? 0 完全不相信 / 6 非常相信。
  3. 这个反馈界面有多可信？ How trustworthy did this feedback seem? 0 完全不可信 / 6 非常可信。
- 上述是探索性单项自评，不是已验证焦虑/信任量表，不声称心理诊断。若正式论文要主张 anxiety reduction 或 trust preservation，研究负责人须确定合适的量表、验证翻译、采样与分析方案；从纯排名不能证明。
- 可先实现 feature flag extraRatingsEnabled=false 可在私有 Inspector 开启本地 demo；不默认给普通试玩者增加最多9个问题/轮。只在同意、伦理和科研数据方案批准后允许正式采集。记录是否显示过/何时作答、是否跳过；不要把缺失当0。报告不展示“耐心分值”，仅本次回答摘要。允许后续将专项自评作为独立随机化实验。

### 5.2 数据边界与版本

Extra 不计入 12/20 progress counter，不参与原 8+2 角色评分。原报告不引用 Extra 选择；不把 Extra 当作“第21–26轮”。各 Extra session 独立分支，使用自身 protocol hash、strategy/content/renderer/allocation/seed/sourceProfile/metric 版本。记录实际计划和时长、真实 Task terminal、feedback terminal、可见 frame/DOM update、视窗/设备、各事件/模板序列、排名、退出/隐藏、完成前 progress、实际活动数、活动间隙、PX变化、终点跳幅、所用 P13 factors 的诊断（仅本地引擎审查），字段按原数据字典扩充。

模拟环境通过 requestAnimationFrame 记录 DOM 更新时刻只是可见时序近似，不声称精确物理光子显示时间。证据要区分任务实际耗时、feedback 接收、UI 更新延迟。正式科研需知情同意、退出、匿名化、撤回权限、保存期限、数据入口与伦理审批；此次不得新增外部上传 POST、遥测或持久化真实用户回答。运维数据与研究数据区分。

## 6. 代码与协议实现要求

- 保持 v0.7.0-candidate.1 含20轮、历史两个协议以及原 report role logic 可复现。新日志内容的候选版可命名 0.7.1-candidate.1，完整 registry 仍 Q01–Q20，12/8分块；metadata hash 明确包含内容库和 renderer 版本。若现有运行参数继承旧 version，应明确更新新的组合 ID，不能出现协议显示新内容但 hash 没变。
- Extra 两个 registry 独立，复用 allocate、runStimulus、sceneView、best-worst、visibility/abort/timing 逻辑；避免把 Extra 直接追加到 CANDIDATE.questions 造成 core/extension 串题。可重构通用函数但旧行为回归必须通过。
- 推荐独立文件：src/candidate/log-templates-v2.mjs、src/candidate/presentation-v2.mjs、src/extra/registry.mjs、src/extra/allocate.mjs、src/extra/gap-task-worker.mjs、src/extra/app.mjs 或相同职责模块。实际命名可根据仓库结构调整；不为这些路径另建重复引擎。
- 反馈初始化仍仅 type/runId/config/strategySeed；Task Worker 掌握 durationMs/taskSeed；feedback 不得读取 profile/T/题 ID/实际未来活动计划。新模式前缀对照 T_short=3/8秒 与 T_long=120秒，保证在短任务真实完成前所有允许输入同前缀时的轨迹一致。
- 私有 Inspector 增加“Beta Extra”协议 selector、单轮三条件、顺序或并排、指定 seed、真实时长、时长 sandbox、公式、源 profile、匿名日志文本列表和对应 event.kind、参数与版本导出。管理员路径继续受保护。普通 UI 不泄露研究设计。任何未来公开游戏前端自然可被检查，不宣称密码级盲法。
- 可选记录用户此前做过主游戏，但不得通过画像改变 Extra 分配或 T；不要把自选参与者直接当随机样本进行跨组因果推断。未来建模预先指定 trial/strategy/T/顺序/参与者，排名与三对比较非独立。
- 不为“科学验证”挑选某些 seed 使 P13 看上去更好。虚拟工程数据明确为合成，浏览器测试为自动化，不是人类数据。统计候选预先登记 XP01/02 P13 vs P12、P13 vs P07；XP03 A-B 与 A-C；XP04 A-B；XL01/02 P13 vs P12、P13 vs P07，不事后选择显著题目。

## 7. 验收与交付

| ID | 必须通过的具体验收 |
|---|---|
| LOG-01 | JSON 216条模板槽位验证；每场景36、每 Q18 组24；event.kind、seed复现、防相邻重复、无T/PII/未授权实际路径；输出真实模板ID覆盖 |
| LOG-02 | Q18 每条32字符、匹配前缀、匹配 seed/ID、布局和实际更新计数；桌面+375px移动视窗抽查；Q06/Q16高频密度截图 |
| VER-01 | v0.6.0/v0.6.1/v0.7.0-candidate.1 frozen hash、老运行配置不变；新内容 hash 及 Extra 两套协议 hash；历史角色/分块回归 |
| EX-01 | 首页选项：12/20 原位置不变，下方独立2张 Beta 卡，中文/英文、深浅主题、键盘/移动触控；点击实际启动对应 4/2 轮 session |
| EX-02 | 各至少1000组虚拟 session allocation；T 同一 triad、三条件标签随机、轮序随机、Extra 不混入主题组，独立种子；退出/重玩与阶段结果 |
| EX-03 | 4轮12刺激的 P13 Extra 实际完整时长浏览器流程；真实时序及计数；单独源 gap 预测隔离与消融（至少100种子虚拟，真实 worker 代表性短/长验证）；记录 gB 激活 |
| EX-04 | 2轮6刺激的长时 Extra 真实浏览器全程；要求代表性长轮含 T=120s 三个实际刺激（固定审查 seed 或 sandbox，不改变普通随机算法）；同时确认中途退出和资源释放 |
| EX-05 | 每轮最快/最慢6种排列与全并列、退出/继续、结果页独立、键盘/移动触控；可选 rating flag 开闭和跳过；旧报告不变 |
| SEC-01 | 普通公网游戏正常；Inspector、3份旧导出、candidate/extra 私有审查与新导出路径均外部匿名不可访问；GET/HEAD/POST、no-store；不得开放采集 |
| OPS-01 | 复用旧证据，跑新增/受影响的回归；真实时长证据区分缩短测试和实测；记录 Git、CPU/RSS、Worker 退出后0、无额外依赖、其他生产服务状态 |

每阶段独立 commit：L1 模板库与 Q18、L2 版本/界面入口、L3 Extra registry/运行、L4 验收及私有证据。保持 develop 私有，未授权不合并 main、不修改现有公网默认协议、不开启正式科研数据采集。若单项测试失败，保留 FAIL/NOT RUN，不能以“自动化测试通过”代替人工真机体验与科研审核。

交付：更新 DEVELOPMENT_STATUS.md、CHANGELOG.md、TEST_REPORT.md、DATA_DICTIONARY.md、README.md；新增 Beta Extra 协议和模板规范、模板库 canonical hash、配置差异、真实截图/轨迹的本地索引、私有访问办法。说明 216 模板是否实际进入 renderer、Extra 两个试验运行结果、T 隔离和实际活动输入、长任务时长与退出、未解决混杂、人类研究未批准。

## 8. 直接发送给 Codex 的启动指令

> 完整读取 ChronoGestalt_v0.7.1_BetaExtra_Log_Implementation_Spec.md 和 ChronoGestalt_LogTemplates_v2.json。按本文实施 L1–L4；必须使用 JSON 中144条丰富场景模板与72条 Q18 受控模板，不得自行缩减为几个模板加随机数字。按第3、4章完成两个独立 Beta Extra 实验，保持原12/20轮、角色报告、历史 hash 不变。先在私有候选入口实际可玩，复用已有引擎，保持双 Worker 未知T隔离，完成真实时长和安全测试，独立提交并推送私有 develop。禁止正式科研上传或擅自切换公网版本。无需重新阅读大型旧轨迹、重复未受影响的已通过耗时测试。最后报告实际结果与明确待负责人批准事项，不要只输出计划。

---

本文件中的具体模板已编制、机器校验；四轮短中时长 Extra、两轮长时 Extra 的题量、时长、活动 gap 与测量阈值为新提出的候选设计，尚未经真人实验验证。需要通过私有体验及负责人审核再正式启用。
