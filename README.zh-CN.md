<p align="center"><img src="docs/assets/chronogestalt-logo.png" width="170" alt="ChronoGestalt 官方字标与同心圆标志"></p>

# ChronoGestalt / 时间统感

**Time is measured. Waiting is felt.**

[English](README.md) · [简体中文](README.zh-CN.md)

[在线体验](https://hyatin.com/chronogestalt/) · [官网项目介绍](https://hyatin.com/projects/chronogestalt)

![应用 0.7.3-preview.6](https://img.shields.io/badge/application-0.7.3--preview.6-176e5b)
![产品阶段已归档](https://img.shields.io/badge/status-product%20milestone%20archived-555)
![原生 JavaScript 与 Node.js 24+](https://img.shields.io/badge/stack-native%20JavaScript%20%2F%20Node.js%2024%2B-185a8d)

时间统感是一款探索**等待感受**的双语人机交互原型。公网应用版本为 `0.7.3-preview.6`，实验呈现协议为 `0.7.3-preview.3`，界面采用 Hyatin Design System v1.0.0。本轮产品开发已完成，下一阶段进入科研专项审核。当前关闭正式数据采集（`demoOnly: true`，`researchEnabled: false`）。

![时间统感公网首页，展示标准挑战和完整挑战](docs/assets/home.webp)

## 研究问题

时钟可以测量实际经过的时间。**主观等待体验**（Subjective Waiting Experience）描述的是人如何感受这段时间。在不可预测的计算任务中，系统启动时可能无法知道真实工作量、剩余时间或完成时刻。这引出一个关于人机交互（HCI）与**时间感知**（Time Perception）的问题。实际时长得到控制时，**进度反馈**（Progress Feedback）会如何影响等待体验？

**有限视觉进度预算**（Finite Visual Progress Budget）将完成前进度条的可见变化视为有限额度。**自适应随机进度反馈**（Adaptive Stochastic Progress Feedback）探索利用有界随机性和近期活动等允许信号调节这一额度的消耗节奏。这些是生成和对比反馈条件的工程思路。它们是否影响感知时长或偏好、在什么条件下产生影响，仍待研究。目前的证据用于确认实现行为和版本发布完整性。

## 当前体验

| 体验 | 内容 |
|---|---|
| 标准挑战 | 12 轮，36 次刺激呈现 |
| 完整挑战 | 20 轮，60 次刺激呈现。第 12–19 轮完成后可查看阶段报告或继续挑战，第 20 轮后可查看最终报告。 |
| 排序选择 | 每轮依次体验三种反馈。选出感觉最快及最慢的一项，也可以选择三项无法区分。 |
| Progress Extra 与 Long Extra | 独立的进度策略及长时等待实验，各有自己的体验回顾 |
| 等待偏好报告 | 根据本次选择给出个性化、多维描述，包含八种角色、MIXED 和 INSUFFICIENT 两种特殊结果，以及十种可交互的等待界面示意 |
| 分享海报 | 十种结果各有中英文成品，共 20 张原始 1080 × 1920 PNG。可预览、下载原图，或在支持文件分享的浏览器中分享 PNG。 |
| 界面和计时 | 中英文、响应式布局、明暗主题与系统默认主题，以及 Timing Health Check（计时环境检查） |

角色画像属于描述性结果，尚未通过心理测量学验证。报告中的等待界面属于建议示意。

## 技术架构

界面以浏览器原生模块渲染，由应用协调 ES 模块 Web Worker。Node.js 服务在自托管 Raspberry Pi 5 上提供版本化构建。

```mermaid
flowchart TD
    Pi["Raspberry Pi 5 · Node.js release server"] --> UI
    subgraph Browser["Browser"]
        UI["Bilingual UI and stimulus renderer"] --> CTL["Experiment controller"]
        PROTO["Versioned protocol"] --> ALLOC["Randomization and stimulus allocation"]
        ALLOC --> CTL
        CTL -->|"Duration and task random state"| TASK["Task Simulator Worker"]
        CTL -->|"Feedback config and separate random states"| FB["Feedback Strategy Worker"]
        TASK -->|"Allowlisted start, activity and terminal events via MessagePort"| FB
        TASK -->|"Task trace"| LIFE["Timing validation and run lifecycle"]
        FB -->|"Frames · successful completion triggers 100%"| UI
        UI -->|"Visible timing"| LIFE
        LIFE -->|"Validated runs and cleanup"| CTL
        CTL -->|"Recorded choices"| REPORT["Profile report, ideal replay and static poster"]
    end
```

控制器只向 Task Simulator Worker 提供计划时长。Feedback Strategy Worker 有独立的配置和随机状态，通过严格允许的消息接收启动、活动和终止事件，消息中没有计划时长或任务种子。任务运行时进度低于 100%，只有成功的 `TASK_COMPLETE` 事件会使终止帧显示 100%。控制器核对观测到的任务耗时与可见耗时，并在相应的结束路径释放 Worker、消息端口、动画帧和定时器。详见[实验呈现协议](EXPERIMENT_PROTOCOL_v0.7.3-preview.3.md)与 [Worker 运行器](src/ui/run.mjs)。

**每轮流程**　分配 → 依次呈现 A、B、C → 记录排序或并列 → 下一轮或已解锁的报告 → 可选择继续至第 20 轮。

## 界面展示

| 实验体验 | 多维结果报告 · 开发演示 |
|---|---|
| ![等待任务运行时的三张顺序呈现卡片](docs/assets/experiment.webp) | ![含报告统计的 MIXED 多维画像](docs/assets/report.webp) |

| 理想等待界面 · 合成测试 | 分享海报 · 合成测试 | 移动端首页 |
|---|---|---|
| ![交互式等待模拟已完成](docs/assets/ideal-wait.webp) | ![分享区展示原始 ACTIVITY 海报](docs/assets/poster-preview.webp) | ![深色模式下的响应式移动端首页](docs/assets/mobile-home.webp) |

展示图复用 preview.6 浏览器验收截图。报告使用开发演示选择或合成测试数据。[截图来源](docs/PREVIEW_0736_ARCHIVE.md#screenshot-provenance--截图来源)

## 工程验收证据

Preview.6 源码测试 **59/59** 通过。按真实时长运行的浏览器验收覆盖标准 12 轮、完整 20 轮、第 12–19 轮阶段报告与继续挑战，以及两个 Extra 各一轮代表性流程。10 种理想等待界面的生命周期均通过。发布验证覆盖 20 张海报逐字节下载、60 项二维码解码、96 项公网资源哈希和 225 项公网封堵断言。Main、Progress 和 Long 的协议哈希与上一版本一致。

首次并发运行的长流程触发了现有计时阈值。串行复验沿用原阈值并通过。真机分享界面、手机摄像头扫码、微信、小红书和生产回滚演练均为 **NOT RUN**。历史大规模随机化和性能测试保留先前结果。以上是软件工程验收，科学有效性仍待验证。

[证据索引与里程碑归档](docs/PREVIEW_0736_ARCHIVE.md) · [测试报告](TEST_REPORT.md) · [海报与二维码验收](SHARE_POSTERS_v0.7.3-preview.6.md) · [部署与回滚](DEPLOYMENT.md)

## 产品开发历程

v0.6.0 规格与原型建立了未知时长双 Worker 模型与版本化分配。私有 v0.7.0/v0.7.1 候选扩展了策略、活动调度、独立随机分配和 Extra 实验。v0.7.2 预览验证了公网实验流程和独立计时诊断。v0.7.3 预览系列引入长篇人物报告及交互式等待示意，统一设计系统，完成交互状态审计，最终集成电影级成品海报。

附注标签 `v0.7.3-preview.6` 保留交付提交 `3ab6dfe`。[Git 里程碑与日期](docs/PREVIEW_0736_ARCHIVE.md#development-history--开发历程) · [变更日志](CHANGELOG.md) · [开发状态](DEVELOPMENT_STATUS.md)

## 下一阶段 · 科研专项审核

1. 梳理理论基础及文献综述。
2. 明确研究问题与假设。
3. 审核实验设计及变量控制。
4. 给出进度反馈策略的数学定义。
5. 评估随机化、顺序效应与重复暴露。
6. 设计统计分析及样本量。
7. 审核角色判定与心理测量学有效性。
8. 考察阶段报告及海报暴露的启动效应。
9. 规划预测试、伦理审核及预注册。
10. 经批准后启动正式数据采集。

## 本地运行

在仓库根目录使用 Node.js 24+。构建脚本要求使用新的输出目录。

```sh
node scripts/build-preview.mjs --preview0736 --output=data/preview-073-6
node src/server.mjs --preview-073-6
```

打开[回环演示入口](http://127.0.0.1:8765/chronogestalt/)。源码测试使用 `npm test`。[原始工程规格](ChronoGestalt_MVP_Spec_v0.6.0.md) · [本地运行与历史版本](DEPLOYMENT.md)
