# Preview.6 milestone archive / 产品阶段归档

| Baseline / 基线 | Value / 值 |
|---|---|
| Accepted product commit / 产品验收提交 | `3ab6dfe91442c2053a5e342557e49dd918b566a6` |
| Annotated tag / 附注标签 | `v0.7.3-preview.6` |
| Experimental Presentation Protocol / 实验呈现协议 | `0.7.3-preview.3` |
| UI / 界面 | Hyatin Design System v1.0.0 |
| Public operation / 公网运行 | `demoOnly: true`, `researchEnabled: false` |

The tag preserves the accepted product tree. The showcase is a separate documentation commit on private `origin/develop`.
标签保留已经验收的产品树。展示文档另行提交至私有 `origin/develop`。

## Evidence index / 工程证据索引

| Gate / 项目 | Result / 结果 | Repository summary / 仓库内摘要 |
|---|---|---|
| Source tests / 源码测试 | PASS · 59/59 | [Test report](../TEST_REPORT.md#073-preview6-分享海报验收) |
| Standard, full and interim reports / 标准、完整与阶段报告 | PASS · 12/36, 20/60, rounds 12–19 | [Test report](../TEST_REPORT.md#073-preview6-分享海报验收) |
| Representative Progress and Long runs, ten ideal-interface lifecycles / 两个 Extra 代表轮次及十种理想界面生命周期 | PASS | [Test report](../TEST_REPORT.md#073-preview6-分享海报验收) |
| Poster downloads and QR / 海报下载与二维码 | PASS · 20 exact PNGs, 60 decodes | [Poster verification](../SHARE_POSTERS_v0.7.3-preview.6.md) |
| Public bytes and access controls / 公网资源与访问限制 | PASS · 96 hashes, 225 denial assertions | [Deployment and rollback](../DEPLOYMENT.md#073-preview6) |
| Main, Progress and Long protocol integrity / 三项实验协议完整性 | PASS · unchanged hashes / 哈希一致 | [Protocol review and hashes](../SHARE_POSTERS_v0.7.3-preview.6.md#科研专项审核) |
| First concurrent real-duration run / 首次并发真实时长运行 | FAIL · existing timing limits triggered; serial reruns passed with the same limits / 触发现有计时阈值，串行复验沿用原阈值并通过 | [Failure and rerun record](../TEST_REPORT.md#073-preview6-分享海报验收) |
| Physical phone share sheet and QR scans, WeChat, Xiaohongshu, live rollback / 真机分享和扫码、微信、小红书及生产回滚 | NOT RUN | [Test report](../TEST_REPORT.md#073-preview6-分享海报验收) |
| Million-scale randomization and historical performance campaigns / 百万级随机审计及历史大规模性能测试 | NOT RUN for this release / 本次沿用历史证据 | [Randomization audit](../RANDOMIZATION_AUDIT.md) · [Long-session performance](../PERFORMANCE_LONG_SESSION.md) |

These are engineering checks. Scientific validity, role psychometrics and the effects of report exposure remain open. The linked summaries preserve the local evidence identifiers, including failure and rerun records. Raw logs, timing traces and private review files stay in the restricted local evidence store.
这些是工程检查。科学有效性、角色心理测量学和报告暴露效应仍待研究。摘要保留本地证据索引及失败、复验记录。原始日志、时序轨迹及私有审核文件保留在受限的本地证据目录。

## Screenshot provenance / 截图来源

The six WebP images reuse preview.6 acceptance captures. Report images show developer-run or synthetic choices. The branding image is a crop of the official header logo in the released homepage capture. All images here are documentation derivatives.
六张 WebP 源自 preview.6 验收截图。报告展示开发演示或合成选择。品牌图截取自正式首页的官方页眉 Logo。这里的图片均为文档展示副本。

| Asset / 图片 | Capture / 来源 |
|---|---|
| `chronogestalt-logo.png` | Official header from public desktop home / 公网桌面首页官方页眉 |
| `home.webp` | Public desktop home, Chinese, light / 公网桌面首页，中文浅色 |
| `experiment.webp` | Public standard challenge, second stimulus running / 公网标准挑战，第二个刺激运行中 |
| `report.webp` | Public standard challenge, developer-run MIXED report / 公网标准挑战，开发演示的 MIXED 报告 |
| `ideal-wait.webp` | Browser acceptance, synthetic ACTIVITY profile, completed simulation / 浏览器验收，合成 ACTIVITY 画像，模拟已完成 |
| `poster-preview.webp` | Browser acceptance, synthetic ACTIVITY profile, English poster preview / 浏览器验收，合成 ACTIVITY 画像，英文海报预览 |
| `mobile-home.webp` | Public browser smoke, emulated mobile viewport, English, dark / 公网浏览器 smoke，模拟移动视口，英文深色 |

## Development history / 开发历程

Dates and commits come from Git history. Earlier documents remain part of that history.
日期与提交取自 Git 历史，早期文档仍可从历史中查阅。

| Date / 日期 | Milestone / 里程碑 | Git |
|---|---|---|
| 2026-12-20 | Research brief, mode-B prototype, isolated feedback engine and versioned allocation / 研究构想、模式 B 原型、隔离反馈引擎与版本化分配 | `0fe0335`, `e9bc4ce`, `3daf52e`, `92a5ee4` |
| 2026-12-20 | Public preview and Inspector isolation / 公网预览与 Inspector 隔离 | `3cacdde`, `92f39f3`, `9574a1c` |
| 2026-12-20–21 | Private strategy and activity work, Extra labs, domain-separated randomization / 私有策略与活动调度、Extra 实验及域隔离随机化 | `38a87b6`, `99d375c`, `87edb6b`, `0cd2c8c` |
| 2026-12-21 | Public v0.7.2 preview and Timing Health Check / v0.7.2 公网预览与独立计时环境检查 | `c8bfcac`, `50fb08a`, `409fa61` |
| 2026-12-21 | Bilingual long-form character reports and isolated ideal replay / 双语长篇人物报告与独立理想界面回放 | `2766f3f`, `8d3ce5f` |
| 2026-12-22 | Hyatin Design System v1.0.0 integration and deployment / 设计系统统一与发布 | `9194610`, `bc022cd` |
| 2026-12-23 | Preview.5 interaction audit and fixes / Preview.5 交互审计与修复 | `8c9f77b`, `adb8598` |
| 2026-12-26 | Final original posters, browser file sharing and preview.6 public acceptance / 最终成品海报、浏览器文件分享与 preview.6 公网验收 | `0e4e90b`, `86f1931`, `3ab6dfe` |

[Changelog / 变更日志](../CHANGELOG.md) · [Development status / 开发状态](../DEVELOPMENT_STATUS.md) · [Experimental presentation protocol / 实验呈现协议](../EXPERIMENT_PROTOCOL_v0.7.3-preview.3.md)
