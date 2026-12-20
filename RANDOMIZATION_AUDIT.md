# 随机化专项审计 · v0.7.1-candidate.3（私有）

## 0.7.2-preview.1 补充：128位 Worker 状态修复（2026-12-21）

M1 PASS。保留 `.3` 的已审计分配流输入、无偏抽样与 `allocationPlan`；复用下方四百万次分配、572项检验证据，不重跑。新版 `sha256-xoshiro128ss-state-v2` 直接使用用途、命名空间、题目作用域与根的 SHA-256 前128位；task / progress / activity / log-template / log-decimal / log-hex 独立，题内共同随机数和 Q09/Q10 有意共享。Worker 不接收根，反馈仅接收 `type,runId,config,progressState,activityState`， task 接收 `type,runId,durationMs,taskState`。留存 `.3` 旧32位接口和所有历史哈希。详细定义见 `STRATEGY_SPEC_v0.7.2-preview.1.md`。

`scripts/preview-random-audit.mjs` 在同批100万 CSPRNG 根上逐域计算状态，流式复用一个 8 MB BigUint64Array 排序检查64位前缀（前缀无重复意味着该批完整128位状态无重复），根缓冲16 MB；不存会话、不重新抽签。每一行 N=1,000,000：

| 域 | 前缀碰撞/完整状态碰撞上界 |
|---|---:|
| root | 0 / 0 |
| core-order | 0 / 0 |
| extension-order | 0 / 0 |
| extra-order (Progress) | 0 / 0 |
| condition-order | 0 / 0 |
| duration | 0 / 0 |
| task | 0 / 0 |
| progress | 0 / 0 |
| activity | 0 / 0 |
| log-template | 0 / 0 |
| log-decimal | 0 / 0 |
| log-hex | 0 / 0 |

旧进度374–442、活动361–392次/100万（下表各入口，旧32位理论约116.4对）；新代表域均0，不计有意共享种子。均匀128位理论期望约1.47×10^-27对，有限采样不证明数学零碰撞。主域代表题 Q01；Extra 排序代表 Progress。未对所有题/所有域合并、所有 Extra 命名空间分别百万次或高阶密码学随机性做新一轮全面证明。xoshiro128** 非密码学 PRNG。

实际代码策略回归：每策略各10,000样本，3/12/120s，使用相同确定性活动观察函数；全策略最大均值绝对差0.001741、方差绝对差0.000109、5/50/95分位差0.004449（进度0–1；最大均值及分位差来自 P10-v2 3s）。未调整策略参数。P13 随机性、活动补偿、同种子前缀、异种子变化、精确 INIT 拒绝注入字段、4入口×16根分配实际比较（共64次）、Q09/Q10 同状态及配对T均 PASS。真实 Node 双 Worker dense/gap 3s 对120s前缀（截于3.1s，仅真实成功到1）PASS；真实 Chromium 114个刺激、INIT键集与并发数审计 PASS。策略有限采样结果并非形式化分布等价证明。

私有证据：`test-results/v072-random/audit.json`，`tests/preview.test.mjs`，`tests/preview-worker.test.mjs`，`test-results/v072-{simple,full,progress,long}/audit.json`。以下 `.3` 内容是历史原文，依旧保留。

2026-12-20 · 工程审计 PASS；人类体验、科研协议批准和公网发布均未批准。四百万次均为虚拟分配，无真实参与者、无等待动画、无上传。

## 1. 历史算法与新版本

- v0.6.x、v0.7.0、v0.7.1 `.1` 及同屏 `.2`：浏览器 `crypto.getRandomValues(Uint32Array(1))` 产生 32 位根；Mulberry32 PRNG。v0.7.x 使用用途标识 FNV-1a 风格混合再取 Mulberry32 首个输出；主实验用单一 allocation stream 先洗 core 再洗 extension，独立 conditionOrder/durationPermutation stream；Extra 用协议版本、用途、题号派生。原 Fisher–Yates 使用 `floor(U*n)`，对于 32 位离散 U 存在微小模偏差；六种排列同样取 `floor(U*6)`，未发现随机 sort 比较器。旧实现不改，旧种子/哈希可复现。
- 新根：`crypto.getRandomValues(new Uint8Array(16))`，32 位十六进制字符（128 bits，保持字节序），存入内存 session.seed。`simple/full` 共用 main 命名空间，保证相同根的标准前缀与完整版一致；`progress/long` 独立命名空间。
- 用 UTF-8 `ChronoGestalt|sha256-xoshiro128ss-reject-v1|<namespace>|<purpose>|<rootHex>` 做 SHA-256；摘要前 16 字节按 little-endian uint32 × 4 初始化 xoshiro128**，全零状态改为最后字 1。输出 uint32；`uniformInt` 拒绝 `x >= 2^32 - (2^32 mod n)`，余数算索引。洗牌为从尾到头、独立均匀选 `[0,i]` 的 Fisher–Yates；六排列均匀抽取。没有随机 sort。
- 用途：`core-order`、`extension-order`（Extra 为 `extra-order`），`condition-order`、`duration`、`task`、`feedback`、`log`。条件、时长、三类种子在**题库规范顺序**中抽取，再应用题目乱序；改变播放/洗牌流不改变其他抽样。每轮随机将条件 ID 映射至固定 A/B/C，严格按 A→B→C 播放。Q04/Q15 的时长由独立 Fisher–Yates 映射至条件 ID；其他 shared T 每题抽一次；Q09/Q10 共用 T（6/7秒）、task/feedback/log 及衍生进度/活动种子。各 Extra 的既有共享 T、dense/gap 输入与消融参数不变。
- Worker 仍仅用 uint32：taskSeed、strategySeed；反馈 Worker 内继续用 `seedFor(strategySeed,'progressRandom'/'activitySchedule')`，日志用原有模板/decimal/hex 派生。此下游 FNV/Mulberry 映射**非单射**，不能将 128 位根误称为 128 位 Worker 种子。为保持 Worker、刺激和历史约束，本阶段保留它；如未来要改反馈内部 PRNG，应另立协议、验证前缀与策略输出。反馈 INIT 严格为 type/runId/config/strategySeed，根、taskSeed、T、场景、日志文本/种子均不进入反馈 Worker。

## 2. 执行方法与证据

`node scripts/randomization-audit.mjs 1000000`：四种模式各 1,000,000 个独立 CSPRNG 128 位根（离线 Node `randomBytes`），共 4,000,000 次。使用与浏览器相同 `seedInput`、`streamFromDigest`、`allocationPlan`；Node 原生 SHA-256 与浏览器 SubtleCrypto 的输出由测试逐域比较。单次计划使用后丢弃；按题累加整数计数/列联表，根仅保留当模式 16MB 随机输入与 8MB 前缀碰撞表，另五个 4MB uint32 样本数组用于排序碰撞统计，不保存完整会话或根到磁盘。标准统计实际 core12，完整版20；两者均检查 core/extension 首位独立性（标准仍规划 extension 供继续探索）。Extra 分别4/2题。

完整逐题数据、期望计算输入、χ²/自由度/p 值和证据 SHA-256（私有本机 `test-results/v071-randomization/`，Git 忽略，禁止公开）：

| 文件 | SHA-256 |
|---|---|
| `simple.json` | `9b46cb16855abab31b0eaa711670ee57bdb2b949e58137de8a2db10cd0ab605e` |
| `full.json` | `93ff6a181d1a2561ee0710d71c4eeadbae47bac77309db7f3eb6fa14b416ea3a` |
| `progress.json` | `450a72aa0531ee56935295244d425ebea26e54cb90b448df7f7b5f7ce71f89c3` |
| `long.json` | `a88935de5f0552f66e2d2a6b6141ffcf6589fe85ca3cf84a193ff19ebd174138` |
| `summary.json` | `3e107e70dc6a9cfd2f4bb5d3348a6de87b693e86bf383deedee36283a08d8f56` |

JSON `questionDistributions` 字段：positions（块内各位置）、permutations（ABC/ACB/BAC/BCA/CAB/CBA）、abc（原条件 × 固定位置）、duration（shared 候选或六种时长排列）、timesByPosition/Condition（时长候选 × ABC）、positionPermutation、positionDuration、permutationDuration；`blockJoint` 为 core/extension 首位列联。Q04 等相同策略 ID 的不同条件仍按原条件 ID 统计。

## 3. 统计结果

每格对应期望为 N/k，以下为各模式逐题、各类别最大相对偏差百分比（非百分点）；χ² 拟合优度/独立性检验共572项，Bonferroni 家族 α=.05，阈值 0.000087412587；0 项拒绝。

| 模式 | 次数 | 题位 | 六排列 | ABC | 时长 | 检验数 | 最小 p | 耗时(s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 标准 | 1,000,000 | 0.830% | 0.582% | 0.353% | 0.354% | 181 | .031359 | 48.31 |
| 完整 | 1,000,000 | 0.724% | 0.599% | 0.348% | 0.417% | 301 | .004015 | 56.46 |
| Progress | 1,000,000 | 0.313% | 0.532% | 0.353% | 0.223% | 60 | .034491 | 31.16 |
| Long | 1,000,000 | 0.191% | 0.477% | 0.349% | 0.254% | 30 | .021329 | 28.78 |

同会话排除刻意共享 Q09/Q10 后，task/feedback/log 跨题/域重复值均观察0次；Q09/Q10 配对失败0次。每模式一百万根的 64 位前缀无重复（因此该批完整128位根无重复；没有跨模式组合全量查重）。以下为固定代表题 Q01/Q01/XP01/XL01 各域的跨会话重复额外样本数（不把三个条件的刻意复用算碰撞）。理想均匀32位预期约116.4对：

| 模式 | 根 | task | feedback | log | progress | activity |
|---|---:|---:|---:|---:|---:|---:|
| 标准 | 0 | 124 | 126 | 129 | 442 | 381 |
| 完整 | 0 | 111 | 106 | 115 | 374 | 364 |
| Progress | 0 | 115 | 120 | 116 | 396 | 361 |
| Long | 0 | 103 | 120 | 134 | 378 | 392 |

直接子种子符合 32 位生日碰撞数量级；旧 Worker 下游 `seedFor` 碰撞明显较多（观察约3–4倍），单独记录为遗留局限，不宣称无碰撞或密码学意义上的独立性。各代表题 task-feedback / task-log / feedback-log Pearson r：

| 模式 | task-feedback | task-log | feedback-log |
|---|---:|---:|---:|
| 标准 | -.000750 | -.000749 | .002926 |
| 完整 | -.000586 | .000075 | .000551 |
| Progress | .000674 | -.000465 | -.000203 |
| Long | .000594 | -.000953 | -.001016 |

最大绝对 r=.002926（N=1M，零相关正态近似双侧 p≈.00343；在单独12项 Pearson 检验家族中属弱统计信号，效应极小；若与572项检验合并进行保守 Bonferroni，阈值 .00008562，未拒绝）。不把未拒绝解释为数学独立证明；相同条件的配对相关性是设计目标，并非缺陷。逐题位置×排列、位置×时长、排列×时长及 core/extension 首位的 χ² 检验在完整证据中。未做全 PRNG 密码学/高阶统计认证，xoshiro128** 本身不是密码学 PRNG；未做所有题跨会话合并碰撞、跨模式根前缀合并查重或每个下游种子关联的全量检验。

## 4. 版本与验收

`tests/randomization.test.mjs`：浏览器 API 128-bit 根、SHA256 同步/异步等价、拒绝边界、隔离流扰动、同根复现/不同根变化、128根×3模式实际分配不变约束、Q09/Q10 前缀、INIT 严格验证 PASS。`tests/candidate.test.mjs` 的真实双 Worker 短/长前缀和虚拟前缀继续 PASS。最终浏览器四入口真实轮次验证六个 INIT/轮、反馈 DTO 键集合、仅两 Worker 同时存活、退出归零 PASS。根种子不进入反馈 Worker。研究采集关闭；所有候选配置/审计/原始轨迹对公网不开放。

随机化协议版本与哈希见 `EXPERIMENT_PROTOCOL_v0.7.1.md`；历史 `.1`、同屏旧根 `.2`、新根 `.3` 独立，不能混作同一科研版本。实际分配审计不等于心理测量有效性、招募均衡、操作系统 CSPRNG 源认证或人类体验批准。
