# ChronoGestalt 0.7.3-preview.6 分享海报

## 海报映射与素材核验

映射由报告已经计算出的角色 ID 与当前语言确定。源文件在 `ChronoGestalt_Character_Report_Pack/ChronoGestalt_Cinematic_Posters_10/`，公网路径为 `/chronogestalt/preview-073-6/report/posters/` 加表中的相对路径。下载名称为 `ChronoGestalt-<ROLE>-<zh|en>.png`。每行的 SHA-256 同时适用于设计清单、源文件、隔离构建与正式 HTTPS 的对应 PNG。公网下载资产哈希记录在 `test-results/v0736-public-security/assets.json`。

| 角色 | 语言 | 相对路径 | 字节 | SHA-256 | 原图 QR | 540×960 QR | 360×640 QR |
|---|---|---|---:|---|---|---|---|
| ACTIVITY | zh | `chposters/ChronoGestalt_ACTIVITY.png` | 2920902 | `587b181dac852b71385355cf17533d67a9fab32eec7ed45d74cc1bab1d953783` | PASS | PASS | PASS |
| ACTIVITY | en | `enposters/ChronoGestalt_ACTIVITY.png` | 2921287 | `6bd57b4f697d75b6d349800433479b15aeb14c08a7137d26513ba5b6dadf0fb5` | PASS | PASS | PASS |
| CLARITY | zh | `chposters/ChronoGestalt_CLARITY.png` | 3014034 | `f01894da1cd6475173dfa71aa14385766fe0d994403c4d616b1cc163a9be88be` | PASS | PASS | PASS |
| CLARITY | en | `enposters/ChronoGestalt_CLARITY.png` | 3015520 | `3f0df6db79bb43905eeae9cefd9aef40059ba43002d57e3721001b764d5e78e4` | PASS | PASS | PASS |
| FLOW | zh | `chposters/ChronoGestalt_FLOW.png` | 3158276 | `3c4a71251d7d51a12a1a7c05baf677bc5466ff7bb17a4bfcd5837b8832fbb318` | PASS | PASS | PASS |
| FLOW | en | `enposters/ChronoGestalt_FLOW.png` | 3156212 | `c2a1cfff155ea0de8f16b56e7f903d0f4f1666259a8770f4b75b3f8d2b225d78` | PASS | PASS | PASS |
| HARMONY | zh | `chposters/ChronoGestalt_HARMONY.png` | 2947629 | `dadbbf43916255c11e3f5d5fbcf88c6d1fdb2fc1a757a8e56857ddd324af9946` | PASS | PASS | PASS |
| HARMONY | en | `enposters/ChronoGestalt_HARMONY.png` | 2949859 | `b3ca1b64e07f4ae33b1ced40c562abad6f27966db80cc20c6d9b57325b56859e` | PASS | PASS | PASS |
| INSUFFICIENT | zh | `chposters/ChronoGestalt_INSUFFICIENT.png` | 2774296 | `2092dea96a2a1e0681d4b60a520cd790e5b387a324aca5619e1b5d9cda074252` | PASS | PASS | PASS |
| INSUFFICIENT | en | `enposters/ChronoGestalt_INSUFFICIENT.png` | 2777541 | `ed34864736adef11a962409e335b25e5314e6e86df87ddf41e23ee416ceca683` | PASS | PASS | PASS |
| MINIMAL | zh | `chposters/ChronoGestalt_MINIMAL.png` | 2653897 | `1275a9d7bde127f2f96303aa999774cef938b60358f6e766600c4171bdac9210` | PASS | PASS | PASS |
| MINIMAL | en | `enposters/ChronoGestalt_MINIMAL.png` | 2656052 | `024d2df9a5e4f42ef55498e82650dcf1f8742e2aedc1cafdd84d5e07533c2942` | PASS | PASS | PASS |
| MIXED | zh | `chposters/ChronoGestalt_MIXED.png` | 3066443 | `b113626c752d562b9c4613d17a4016089a44fb2471809f0197d6096fb0618957` | PASS | PASS | PASS |
| MIXED | en | `enposters/ChronoGestalt_MIXED.png` | 3067205 | `7e37a6da6d0c62308240655af8356a41a96596bbb5ea4d5d3804360bbeda749d` | PASS | PASS | PASS |
| MOMENTUM | zh | `chposters/ChronoGestalt_MOMENTUM.png` | 2967357 | `cc4805cc2f53f89bd185a370252c263d01babf6742fd4f9feba83f7dfcb59f55` | PASS | PASS | PASS |
| MOMENTUM | en | `enposters/ChronoGestalt_MOMENTUM.png` | 2964507 | `2d8698b419a7db443ea90d037777ad1b9f296d4accfaae269ccb38bb8da55d5f` | PASS | PASS | PASS |
| RHYTHM | zh | `chposters/ChronoGestalt_RHYTHM.png` | 2872778 | `83564d5d84b999d8a8b82c293157a1cbed03c065ba02ffd0c7bc0563b47fc339` | PASS | PASS | PASS |
| RHYTHM | en | `enposters/ChronoGestalt_RHYTHM.png` | 2874434 | `4d71539f0a33133a5cd28318b2a58f085a662f18ea2acec044d5995018626aec` | PASS | PASS | PASS |
| SIGNAL | zh | `chposters/ChronoGestalt_SIGNAL.png` | 2688547 | `d1923bbb0d81b68a045929f7b51ec2b002e17a4ff06518f16c21c65f0a8a995f` | PASS | PASS | PASS |
| SIGNAL | en | `enposters/ChronoGestalt_SIGNAL.png` | 2688089 | `0aa222f3ca2d5d19721b484aa8b5e5c2cec205fd5df52fc46f0b0422e3046f36` | PASS | PASS | PASS |

20 张图片逐张人工检查了标题、人物、文字与二维码所在区域。中文版本保留中英双语，英文版本只含英文。两种主题共用同一组字节。每张为 1080×1920 PNG，合计 58,134,865 字节，单张 2,653,897–3,158,276 字节。

使用 OpenCV QRCodeDetector 解码 20 张原图，以 Lanczos 缩放后另存为 540×960 JPEG（质量 72）、360×640 JPEG（质量 70）并解码。必要时在压缩样本的页脚区域放大定位。60 项均返回 `https://hyatin.com/chronogestalt/`。逐项输出见 `test-results/v0736/posters.json`。真实手机扫描、微信和小红书传播均为 NOT RUN。

## 加载和分享

- 主报告内点击查看海报后才加载当前 PNG。报告语言切换时已打开的面板随新语言更新。主题切换保留现有图片。继续实验、退出或重玩清除当前面板并中止待完成的文件请求。
- 预览展示完整 9:16 图片并保留浏览器长按菜单。下载链接获取同源 PNG。支持文件分享时，同一 URL 的响应构成原始 PNG File，准备完成后用户可直接触发系统分享。浏览器不支持文件分享时，保留原始 PNG 下载及完整图预览。取消系统分享静默返回。
- 页面根据浏览器能力在当前海报显示后准备分享文件。使用原始同源地址，避免创建 Blob URL。请求路径只含角色和语言，海报本身没有会话编号或统计数值。
- 构建时按清单逐字节复制并校验哈希。后端和 Mainweb 均使用精确名单，发布目录仅含运行文件及成品，来源目录、内部清单和验收材料留在本地。

## 科研专项审核

应用版本为 `0.7.3-preview.6`，科研呈现协议为 `0.7.3-preview.3`。构建脚本依旧以统一协议对象运行 `unifiedHash`。与 preview.5 的生成后 `candidate/preview-registry.mjs` 逐字节相同。对两份构建的文件比较显示 Worker、随机化、评分、报告内容、日志、模板和刺激组件保持字节一致。71 个共享资源逐字节相同。使用固定种子比对四种入口的分配对象，也全部一致。应用入口差异限于识别新发布路径，应用 UI 差异限于报告内海报的打开状态和组件挂载。证据见 `test-results/v0736/protocol-equality.json`。

- Main `0f4e0584bff8d35a376c1ebe868ed2563c5e646edf13514fbd7ac6bb82cf08ee`
- Progress `5ceb45cfffdad8677fe49e209c2e4fdff5fcc4ad238011bc32aec799a049e233`
- Long `2e3fc7ede957dc1ed9c8ad0177bef0e4872baf32d93f2b56a4fb825c357d4728`

第 12–19 轮的阶段报告仅在该轮选择已记录后提供海报入口。海报需主动打开。参与者看到角色称呼、图像和文案后，可能对后续反馈形成预期；这属于潜在的实验次序和启动效应，工程验收无法估算影响。继续挑战会在下一轮前移除海报，呈现协议与判分也不读取海报状态。已有阶段报告同样会揭示角色；科研专项审核应把阶段报告暴露及额外的海报暴露纳入分析。当前公开版本仅用于体验演示，采集继续关闭。

## 文件清单

- 版本化资源为上表 20 张 PNG，以及经修正路径的私有 `poster-manifest.json`。
- 报告与入口 `src/ui/share-poster.mjs`、`src/ui/character-report.mjs`、`src/ui/character-report.css`、`src/ui/app.mjs`、`src/candidate/game-v4.mjs`。
- 构建及路由 `package.json`、`package-lock.json`、`src/preview-assets.mjs`、`src/server.mjs`、`scripts/build-preview.mjs`、`deploy/mainweb-chronogestalt-route.ts`、`deploy/preview-073-6.sh`。
- 验收 `scripts/check-share-posters.py`、`scripts/check-preview-public.mjs`、`scripts/browser-experience.mjs`、`scripts/interaction-acceptance.mjs`。
- 交付记录 `CHANGELOG.md`、`DEVELOPMENT_STATUS.md`、`TEST_REPORT.md`、`DEPLOYMENT.md` 和本文件。
