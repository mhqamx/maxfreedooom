# 云轩小站 · 夜灯商店、videoPick、工作室与噪音乐园

## 项目说明书

维护者和接手项目的 AI 从这里开始。先在需求中找到访客要完成的事，再按架构和数据模型定位源码。下表基于 2026-11-21 的本地源码，后文按日期保留历次发布记录。

| 文档 | 要回答的问题 |
| --- | --- |
| [需求文档](docs/personal-site/requirements.md) | 谁会来访问，怎样判断一项体验达标？ |
| [实施路线](docs/personal-site/roadmap.md) | 这轮完成到哪一步，接下来可以按什么顺序做？ |
| [架构文档](docs/personal-site/architecture.md) | 一个入口如何通往三层楼，修改点由哪个模块负责？ |
| [技术选型](docs/personal-site/tech-stack.md) | 哪些依赖支撑现有体验，什么时候值得重新选型？ |
| [数据模型](docs/personal-site/data-model.md) | 哪些字段跨页面或跨文件使用，谁负责读写？ |
| [开发日志](docs/personal-site/devlog.md) | 做过哪些决定，依据在哪里，还有什么待核验？ |

接手新任务时从实施路线找到当前阶段。交付时把实际变更与验证结果写入开发日志，并同步修改受影响的需求、架构或字段说明。

## 当前版本 · 雨夜微缩街角全站收束（2026-12-14）

- **单一视觉世界观收束**：淘汰过渡期「云层采石场」冷蓝切角外壳与冗余字体请求，将全站统一为「雨夜微缩街角（Nightlamp Corner Diorama）」设计体系（见 [DESIGN.md](DESIGN.md)），首页精简至两屏以内（微缩三层街角楼互动封面 + 四件已上线作品单次高质感展示 + 紧凑关于与工程档案入口），默认雨夜暗色并与全站共用 `yoru-store-theme` 实时同步。
- **Three.js 官方生产版瘦身与按需预热**：自托管 `rainy-store/vendor/three/build/` 替换为同版本 r180 官方生产压缩构建 `three.core.min.js` + `three.module.min.js`（核心体积从 `2.01 MB` 降至 `720 KB`，降幅 `64%`）；移除首页与 `/street/` 抢占首屏带宽的 `<head>` 静态 `prefetch`，改为首帧/空闲及悬停意向时按需静默预热（自动跳过省流模式与 `2g` 弱网）。
- **子站空间导航与细节闭环**：统一区分「回到街区（`/street/`）」与「云轩首页（`/`）」双层路径；移除 `/site/` 左下角遮挡正文的常驻悬浮胶囊；为 `/noise/` 右侧形态标签增加毛玻璃衬底与视口避让；将 `/ai/` 家族 7 页顶栏从 8 项收束为 4 项核心入口加二级胶囊切换条；补齐全站 `1200×630` OpenGraph / Twitter 分享卡片与 `tests/verify_site.py` 自动化回归与隐私门禁。

## 历史版本 · 个人作品集（2026-11-28）

[作品集首页](https://www.maxfreedooom.cn/) 展示云轩的作品、AI 开发实践与项目入口。原 3D 街景可从[夜灯街区](https://www.maxfreedooom.cn/street/)进入。发布来源、包清单位置、备份和回退步骤见[开发日志](docs/personal-site/devlog.md)。

## 历史版本：三楼噪音乐园（2026-11-17）

三楼噪音乐园已部署到原 ECS 网站。[打开首页](https://maxfreedooom.cn/?v=20261117-noise1) · [进入三楼](https://maxfreedooom.cn/noise/)。主域名和 www 均提供同一版本。

- 第三层可从门板、浮动门标和文字导航进入；手机上的门标自动避让导航。
- 展厅共用原像素昼夜开关和 `yoru-store-theme`；白天为浅底深色数字，夜晚为发光数字，切换保留作品当前状态。
- 三种形态、呼吸与混沌调整、波纹、散开、声音、纯净观看和 PNG 导出均保留。
- 本次更新 8 个文件：`noise-floor.js`、`noise/noise.js`、`noise/noise.css`、`noise/index.html`、`portal.js`、`scene.js`、`style.css`、`index.html`。既有主题、下载页、工作室和后端未变。
- 通过云助手分 5 段传输，完整脚本 SHA-256 校验后运行；服务器保存旧文件和回退包，首页最后替换。服务器安装结果 `.local/noise-release/server-install-verification.json`。
- 双域名 30 项静态文件哈希校验与 2 项解析服务健康检查通过，记录在 `.local/noise-release/public-verification.json`。公网 320 / 390 / 1440 宽度下的 28 项浏览器检查通过（尺寸模拟，非真机验收），记录 `.local/noise-release/live-qa-result.log`，截图 `output/noise-site/live-*.png`。
- 线上发布包保存旧文件快照、清单和 SHA-256 校验回退脚本，首页在校验通过后最后原子替换。

本地源码在 `rainy-store/`，预览为 http://127.0.0.1:18761/ 。`.local/`、`output/`、文档和发布辅助文件均不在公共部署白名单内。

## 历史版本：昼夜主题（2026-11-13）

全站办公室昼夜开关、黄鹤楼夜间轮廓灯，以及首页白天街景渲染优化已部署。[打开新版首页](https://maxfreedooom.cn/?v=20261113-daylight2)。主题选择在首页、videoPick 和二楼工作室之间保留。

- 本次增量 10 个文件：`index.html`、`scene.js`、`portal.js`、`theme.js`、`theme.css`、`scene-theme.js`、`site/index.html`、`studio/index.html`、`vendor/office-switch/office-switch.js`、`site/vendor/qrcode-1.4.4.js`。
- 二维码库与线上已有 `site/ios-lite-qrcode.js` 内容完全相同，仅补齐当前页面使用的路径。原 APK、下载脚本、解析服务和 Nginx 配置保留。
- 发布记录、文件哈希及验收材料保存在本地发布归档目录，服务端同步保存历史快照、校验信息与原子回退脚本。
- 发布包经完整 SHA-256 验证后安装；新静态目录设为 755、文件 644。
- 主域名和 www 共 28 项文件哈希校验通过，两个域名的解析服务健康检查均返回 200 / ok，Nginx 配置检查通过。
- 公网 390 / 1440 宽度浏览器验收通过：首页、下载页、工作室主题切换与刷新记忆正常，二维码成功渲染，无站内资源加载错误或 JavaScript 异常。

以下为历史发布记录，旧归档不包含当前新增主题资源，不能用作当前完整发布包。

## 工作室动态铺设版本（2026-11-06）

二楼个人工作室已上线动态光标铺设。[打开工作室](https://maxfreedooom.cn/studio/?v=20261106-frame-flow)。本次仅更新 `studio/index.html`、`studio/studio.css`、`studio/studio.js`。主域名、www 域名的 26 个文件均已核对 SHA-256，公网桌面和手机尺寸的浏览器验收通过。

当前完整文件哈希与增量归档保存在本地 `.local/frame-flow-release/`，服务端保留上一版备份快照供校验回退。下文的整站归档说明对应历史版本。

## 雨夜入口与工作室基础版本（2026-11-05）

- 首页：https://maxfreedooom.cn/ （www 同样可访问）。
- 本次新版入口：https://maxfreedooom.cn/?v=20261105-studio ，可绕过浏览器此前缓存的首页。
- 一楼门户：https://maxfreedooom.cn/site/ ，暗色 videoPick 介绍与演示。
- 二楼门户：https://maxfreedooom.cn/studio/ ，个人工作室、六分支技能树、自研作品与技术成长记录。
- 二楼作品：videoPick、iOS 学习实验室、Combine 图书馆、LocalPhotoBackup。GitHub 只链接 mhqamx 个人主页及已核对的两个公开自研仓库。页面不展示任职公司、对公项目、联系方式或个人设备信息。
- 天气：Open-Meteo 当前天气模型数据，默认武汉，主动授权后可使用近似当前位置；含刷新、会话缓存与失败提示。天气和装饰场景的雨量相互独立。
- 两个实体门户均有开门、镜头推进与深蓝淡入，支持拖动防误触、Esc 取消、键盘直达和浏览器返回恢复。减少动态效果时采用短淡入。

## 源码与预览

当前源码位于 `rainy-store/`，根目录旧 `index.html` 仍是历史浅色介绍页，不用于发布。

```sh
python3 rainy-store/preview.py
```

本地预览默认 http://127.0.0.1:18761/ 。详细实现及操作见 `rainy-store/README.md`。

## 发布清单

发布仅包含 26 个文件，对应静态站点根目录下的相同相对路径：

- 根目录：`index.html`、`style.css`、`scene.js`、`portal.js`、`weather.js`、`site-arrival.css`。
- `site/index.html`、`site/night.css`。
- `studio/index.html`、`studio/studio.css`、`studio/studio.js`。
- `vendor/three/` 下原有 15 个固定依赖及 LICENSE 文件。

不要上传 `.local/`、README、预览脚本、截图、日志、本地配置或源项目目录。完整归档与 SHA-256 清单位于 `.local/studio-release/public-site.tar.gz`、`manifest.json`；增量归档为 `update.tar.gz`。旧 `.local/rainy-release/` 是 2026-11-04 版本，不要用于后续发布。

## 发布与回退

使用既有阿里云客户端云助手发布到已核对的 ECS 实例。发布前对旧站 22 个文件逐个验哈希；只安装 8 个变更/新增文件，首页最后替换。未改 DNS、安全组、证书或 `.well-known/`。

- 服务端独立备份目录保存上一版完整的 22 个文件、原 Nginx 配置备份以及前后版本哈希清单（`old-manifest.json` 与 `manifest.json`）。
- 回退流程会先验证当前线上版本、配置和备份哈希，保留撤下的版本，再恢复文件及原缓存规则。

## 手机端与缓存

发布前手机 User-Agent 和桌面请求返回同一份雨夜首页；未发现服务端单独返回旧版移动页。原配置没有明确的 Cache-Control 响应头，不能据此确定用户手机的具体缓存状态。

本次在 HTTPS 站点添加 `Cache-Control: no-cache, max-age=0, must-revalidate`，保留 ETag 与原安全响应头；场景、门户、根样式和工作室资源带版本参数。已缓存的旧 HTML 与新门户脚本混用也可继续进入一楼。

手机已有旧标签页可能仍需重新载入；可使用上方带版本号的新入口。已做 320 / 390 / 430px 触屏浏览器模拟验证；这不是 iPhone/Android 真机验收。

## 验证记录

- 本地手机与旧缓存兼容检查：`.local/studio-release/mobile-preflight.log`。
- 服务器核验：26 文件与上一版备份均验哈希通过；两域名 HTTPS 内容与缓存/安全响应头检查通过。
- 公网文件校验：`.local/studio-release/public-verification.json`。
- 公网浏览器验收：`.local/studio-release/live-qa.log`。
- 公网截图：`rainy-store/output/playwright/live-studio-*.png`。
- 当前首页 SHA-256：`48c8f6f296b6bc2f880f0622c2d6846e624e922e9f2b2da060ebdb54afa09f05`。

## 历史与 HTTPS 维护

之前的记录保留在 `.local/backups/2026-11-05-studio-release/root-README.md`；2026-11-04 及更早归档也保留。本次未修改证书及续签配置，既有记录的证书到期日为北京时间 2027-01-28，尚未配置自动续签。
