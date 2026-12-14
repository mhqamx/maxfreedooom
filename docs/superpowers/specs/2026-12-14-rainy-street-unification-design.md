# 云轩小站「雨夜微缩街角」全站收束、减法重构与隐私脱敏设计方案

- **日期**：2026-12-14
- **作者身份**：云轩（公开昵称）
- **目标仓库**：`https://github.com/mhqamx/maxfreedooom.git`（新建公开仓库）
- **关联背景**：线上站点多维评审（85 → 95+ 分冲刺）与 12 月 10 日微缩街角楼改版规划收口

---

## 1. 意图与背景（Intent & Why）

`maxfreedooom.cn`（云轩小站）是 iOS / macOS 独立开发者**云轩**的个人作品集与上线产品入口。核心访客是从简历、微信或分享卡片点进来的面试官、招聘负责人与技术合作者——他们往往只有 **30 秒到 3 分钟**（且高频发生在手机微信内置浏览器 `320px`–`390px` 或笔记本 `1280px`–`1440px+` 视口）来建立第一印象：云轩是谁、审美与工程品味如何、做出过哪 1–2 件可立即体验或验证的代表作。

当前代码库处在两次改版叠加的半成品状态，暴露出四类核心矛盾：
1. **视觉世界观割裂（四套皮肤并存）**：本地 `rainy-store/index.html` 首屏已换上 12 月 10 日选定的红砖「雨夜微缩三层街角楼」封面（`#252927` 暖炭底 + 宋体标题），但首屏下方仍挂着 11 月 28 日「云层采石场（Cloud Quarry）」的冷蓝直角切角外壳（`#f3f6f9` / `#0d2e5e` + `Oswald`），而 `/street/`、`/site/`、`/studio/`、`/noise/` 是圆角夜灯毛玻璃体系，`/ai/` 与 `/cases/` 又是带绿色方格纸的实验控制室皮肤。
2. **首页臃肿与内容重复**：首页共 5 大板块，同一批 4 件作品在首屏底部快捷架（`.cq-shelf`）、第二屏大图详情（`#works`）、第四屏切面画廊（`#gallery`）中被重复展示了 3 遍；第三屏光学锯切对比器左右两张街景图视觉差异过小，拉长了滚动动线却稀释了记忆点。
3. **Three.js 与首屏带宽竞争**：`rainy-store/vendor/three/build/three.core.js`（`1.3 MB`）与 `three.module.js`（`589 KB`）使用了共 `1.9 MB` 的未压缩开发版；首页与 `/street/` 的 `<head>` 挂有多条 `<link rel="prefetch">`，配合 `preload="metadata"` 视频分段请求，拖慢了首次完整加载与 3D 街区进场速度。
4. **交付细节扣分项与新建公开仓库脱敏要求**：
   - 首页底部公然暴露 `待云轩填入真实邮箱`、`待云轩上传微信二维码` 未完成占位文本；
   - `/site/` 左下角两个 `position: fixed` 悬浮胶囊在 `1280×800` 下直接遮挡正文第一段；
   - 子站“回到街景/雨夜/商店”与“返回云轩首页”空间层级混淆，且 `LocalPhotoBackup`（macOS 原生工具）与 `videoPick` 在首页缺少高辨识度的原生/多端界面呈现；
   - `/noise/` 在 `1280×800` 下右侧 `.specimen` 文字与高亮粒子环重叠；`/ai/` 及子页顶栏平铺 8 个入口导致认知过载；
   - 全站缺失 OpenGraph / Twitter Card 社交分享预览标签；
   - 本地工作区与历史 Git 提交中存在服务器公网 IP（`preview.command`）、服务器内部目录路径（`README.md`、`docs/`、`PRODUCT.md` 中的服务端目录）、以及本地 Git 全局用户名与私人邮箱（`Author` 元数据），推送到新建公开 GitHub 仓库前必须彻底规避。

---

## 2. 目标、非目标与反目标（Goals, Non-Goals & Anti-Goals）

### 目标（Goals）
1. **统一为单一视觉世界观（「雨夜微缩街角 / Nightlamp Diorama」）**：彻底淘汰「云层采石场」冷蓝切角样式（移除 `quarry-shader.js` 与采石场切角视觉系统），用一套夜灯深石板蓝 + 红砖暖琥珀灯光 + 雨雾青（及共用 `yoru-store-theme` 驱动的雨后天光白昼主题）统领首页 `/` 并与 `/street/`、`/site/`、`/studio/`、`/noise/`、`/ai/` 家族顺滑衔接。
2. **首页大幅做减法（两屏以内走完核心叙事）**：砍掉首屏底部重复小卡架、砍掉光学锯切对比器板块、砍掉“几个切面”画廊板块，将首页收敛为 **「微缩街角楼互动封面 + 四件代表作精炼直达 + 克制的关于/AI 协作一句话结语与页脚」**，桌面端总长控制在约 **2 屏（`1800px`–`2200px`）** 以内。
3. **首页零 Three.js 秒开 + Three.js 依赖体积压缩与空闲预热**：首页完全不加载 Three.js；对自托管 `vendor/three/` 进行本地压缩瘦身（保持零外部 CDN 与 MIT 许可证完整）；移除 `<head>` 抢带宽的静态 `prefetch`，改为页面空闲或悬停意向时静默预热 Three.js 与目标页，让点击「走进街区」或「噪音乐园」接近瞬开。
4. **一次性扫清全部评审扣分项**：隐藏未填写的邮箱/微信占位行、修复 `/site/` 悬浮遮挡、理顺全站「三层街角楼」空间返回路径（区分“回街区 `/street/`”与“回封面首页 `/`”）、修复 `/noise/` `1280×800` 文字叠压、将 `/ai/` 家族顶栏从 8 项收束为 4 项主导航、补齐 `LocalPhotoBackup` macOS 原生窗口界面示意与 `videoPick` 清晰界面展示、保障移动端 `>= 44px` 触控热区、补齐核心路由 OpenGraph / Twitter 分享卡。
5. **零敏感信息上云与干净 PR 交付**：清理追踪文档中的服务器内部路径，完善 `.gitignore` 拦截所有含 IP/SSH/运维脚本的本地文件，使用脱敏 Git 作者身份构建干净的 `main` 基线分支与功能分支，推送至 `https://github.com/mhqamx/maxfreedooom.git` 并创建结构清晰的 Pull Request。

### 非目标（Non-Goals）
- 不重写 `/street/` 的 3D 场景几何逻辑、`/studio/` 的桌面物件镜头推拉机制、`/noise/` 的 8,400 粒子 WebGL 着色器核心算法，或 `/site/` 的 APK/iOS 轻量版下载后端逻辑。
- 不添加任何简历下载按钮、PDF 简历入口或在线简历板块（遵循既有明确排除约束）。
- 不新增外部 CDN 依赖、前端构建框架（React/Vue/Vite runtime）或服务端动态渲染；保持纯静态目录可直接部署到 Nginx 的架构。
- 本次任务仅在本地仓库与新建 GitHub 远端完成代码、验证与 PR，**不直接执行线上生产服务器发布脚本**。

### 反目标（Anti-Goals — 即使功能跑通也算失败的情况）
- 页面上出现任何 `待填入`、`TODO`、`example@example.com` 或虚构的用户量/下载量/开发天数。
- 提交到 GitHub 的任意分支或历史 commit（含祖先 commit、commit author/email、注释、文档）泄露真实姓名拼音、私人邮箱、服务器公网 IP、SSH 用户名/密钥路径、云实例 ID 或服务器绝对路径（如 `<server-web-root>`、`<server-backup-dir>`）。
- 做完减法后首页变成毫无记忆点的通用深色 SaaS Bento 卡片模板，丢失了「雨夜微缩街角小楼」的手作温度与建筑空间感。

---

## 3. 约束条件（Constraints）

- **URL 永久性**：必须保持 `/`、`/street/`、`/site/`、`/studio/`、`/noise/` 以及可选深度档案 `/ai/`、`/cases/`、`/ask/`、`/stack/`、`/lab/`、`/status/`、`/notes/` 全部可正常访问且无死链。
- **跨页主题协议**：所有页面共用 `localStorage` 键 `yoru-store-theme`（`'dark'` | `'light'`），全站默认首次进入为 **`dark`（雨夜模式）**——与「雨夜微缩街角」主视觉一致，且切换白昼/夜晚后跨页面跳转与浏览器返回（`pageshow`）均保持一致状态。
- **无障碍与降级**：完整支持 `prefers-reduced-motion`、键盘 Tab 焦点可见、语义化地标、`<noscript>` 可读降级，以及 `320px`、`390px`、`1280×800`、`1440×900` 零横向溢出。
- **合规页脚**：全站页脚保留真实备案号 `辽ICP备2026025697号-1`（链接至 `https://beian.miit.gov.cn/`）。

---

## 4. 备选方案与决策记录（Approaches）

在讨论阶段重点权衡了两条整站收束路径：

| 方案 | 核心思路 | 取舍与代价 | 结论 |
| :--- | :--- | :--- | :---: |
| **方案 A：彻底收束为「雨夜微缩街角」单一世界观（已选定）** | 延续 12 月 10 日微缩街角楼规划，淘汰「云层采石场」冷蓝切角外壳；首页精简至两屏以内（静态高清微缩模型封面 + 4 件代表作单次呈现 + 极简关于/AI 结语），首页零 Three.js 秒开、空闲预热压缩版 Three.js，并向各子站与 `/ai/` 统一夜灯设计 Token 与空间导航。 | 放弃旧版线上首页的采石场 3D 剖面特效，换取首屏瞬时加载、微信内置浏览器极高稳定性，以及从封面 → 3D 街角 → 三层室内的完整空间叙事闭环。 | **用户已选定 A** |
| **方案 B：以「云层采石场」工业制图风向下统一** | 回退 12 月 10 日红砖封面，保留首页轻量化 3D 采石场剖面，砍掉中段重复板块，并将子站导航与 `/ai/` 档案改造成冷蓝切角线框语言。 | 保留首页实时 WebGL 炫技感，但首页首屏仍有 WebGL 初始化开销，且冷硬工业采石场与二楼暖光雨夜书桌的气质跨度过大。 | 未采用 |

---

## 5. 具体设计规格（Architecture & Detailed Design）

### 5.1 全站统一视觉语言与设计 Token（「雨夜微缩街角」）

淘汰 `quarry.css` 中的冷蓝采石场变量与 `45°` 切角 `clip-path`，建立首页专属的精简样式表 `rainy-store/home.css`（及控制脚本 `rainy-store/home.js`），与子站 `theme.css` / `ai.css` 对齐同一套昼夜色板与字体层级：

- **色彩系统（Nightlamp Diorama Palette）**：
  - **雨夜模式（默认 `data-theme="dark"`）**：
    - 街夜底色 `--bg-night: #0b131d`、建筑展台面 `--bg-stage: #151f2b`、卡片表面 `--surface: #131e2a` / `--surface-raised: #1a2838`；
    - 边框与分界线 `--border-subtle: rgba(214, 198, 172, 0.14)`、高亮暖框 `--border-amber: rgba(235, 196, 129, 0.42)`；
    - 文本主色（暖象牙）`--ink: #f2e7d3`、正文次色 `--ink-body: #c9d4de`、辅助说明 `--ink-muted: #8fa2b3`；
    - 核心强调色：**暖钨丝琥珀 `--amber: #ebc481`**（主按钮、楼层窗光、焦点呼应）与 **雨雾青 `--mint: #9cd9ce`**（技术标签、次级交互提示）。
  - **雨后白昼模式（`data-theme="light"`）**：
    - 天光微缩底色 `--bg-night: #e9eff2`、展台面 `--bg-stage: #dde6ea`、卡片表面 `--surface: #f5f8f9` / `--surface-raised: #ffffff`；
    - 文本主色 `--ink: #1b2f3c`、正文 `--ink-body: #324a59`、辅助 `--ink-muted: #587180`；
    - 强调色：深青石 `--mint: #2b6761` 与暖木铜 `--amber: #8c6229`。
- **字体与圆角**：
  - 叙事大标题采用与 `/street/`、`/site/`、`/noise/` 一脉相承的衬线声音 `"Songti SC", "STSong", "Noto Serif CJK SC", serif`；界面正文采用系统原生无衬线栈（`PingFang SC` / `-apple-system`）；技术元数据与尺寸标记采用等宽栈（`SFMono-Regular` / `ui-monospace`），不再在首页加载采石场遗留的 `Oswald` 与 `QuarryCJK` 900 字重字体文件（直接省去 5 个首屏字体请求！）。
  - 容器采用克制的微缩木底座圆角（卡片 `14px`–`18px`，胶囊/按钮 `10px` 或 `999px`），呼应微缩模型的卡纸层边与玻璃窗框质感。

### 5.2 首页（`rainy-store/index.html`）两屏减法结构

删除原 `.cq-shelf-band`（4 张重复小卡）、`#ai-craft`（光学锯切对比器整屏）、`#gallery`（“几个切面”整屏）及原时间轴长列表，重构为以下 **3 个紧凑区块（总高度约 2 屏）**：

```text
+-----------------------------------------------------------------------+
| [✳ 云轩小站]                 作品    关于            [昼/夜] [GitHub↗] |  <- 64px 顶栏（移动端触控 >=44px）
+-----------------------------------------------------------------------+
|                                   |                                   |
|  武汉 · 夜灯街区                   |     [微缩红砖三层街角楼实景模型]   |
|                                   |      street-model.webp            |
|  街角的三层小楼                    |      + 三扇发光窗楼层热点导引：     |
|                                   |        [3F 噪音乐园 · 0/1 雕塑]    |  <- 第一屏（约 78-84svh）
|  我是云轩，做 iOS 与 macOS 应用。  |        [2F 工作室 · 书桌与 AI 档案]|     零 Three.js，首屏瞬开
|  楼里的每盏灯，都藏着一件作品。    |        [1F videoPick · 多端工具]  |
|                                   |                                   |
|  [走进 3D 街区 ↗]  [直接看作品 ↓]  |                                   |
+-----------------------------------------------------------------------+
|  精选上线作品（4 件，单次高信息密度呈现，2×2 不对称呼吸网格）           |
|  +-------------------------------+ +-------------------------------+  |
|  | 01 夜灯街区 (3D 街景 · 按需视频)| | 02 videoPick (双端特写画面)   |  |  <- 第二屏上半
|  | 三层雨夜街角 + 武汉实时天气     | | 粘贴链接即预览保存 · APK+iOS  |  |
|  | [进入 3D 街区 ↗] [逛二楼工作台] | | [产品与下载页 ↗] [GitHub 源码]|  |
|  +-------------------------------+ +-------------------------------+  |
|  +-------------------------------+ +-------------------------------+  |
|  | 03 噪音乐园 (0/1 粒子呼吸雕塑) | | 04 LocalPhotoBackup (macOS UI)|  |
|  | 三形态 + 声音合成 + 壁纸导出    | | 原生分栏归档窗口示意 · 纯本地  |  |
|  | [进入互动展厅 ↗]               | | [GitHub 源码 ↗] [工作台笔记]  |  |
|  +-------------------------------+ +-------------------------------+  |
+-----------------------------------------------------------------------+
|  关于云轩 & AI 协作结语（单栏紧凑收尾 Strip）                           |  <- 第二屏下半 + 页脚
|  原生 iOS/macOS 底子 + AI 独立全链路交付 · 附：iOS 实验室 / Combine    |
|  [面向技术面试官：翻开二楼 AI 工程档案 →] [5 个实战案例 →] [GitHub ↗]  |
|  -------------------------------------------------------------------  |
|  云轩小站 · 由云轩与 AI 共同设计和制作                辽ICP备2026025697号-1 |
+-----------------------------------------------------------------------+
```

- **第一屏亮点（微缩模型楼层窗热点）**：保留 `assets/street-model.webp` 的高质感微缩建筑构图，并在模型图右侧/窗位旁提供轻巧不遮挡建筑主体的 **1F / 2F / 3F 楼层灯牌直达锚点**（悬停或聚焦时温和点亮对应楼层说明，点击可直接进 `1F /site/`、`2F /studio/`、`3F /noise/`，或点主按钮 `走进 3D 街区 ↗` 进 `/street/` 自由环绕）。手机端（`<= 720px`）模型图置顶完整展示，下方紧接标题与主按钮，一屏内即可看清建筑与入口。
- **作品 02（`videoPick`）与作品 04（`LocalPhotoBackup`）视觉证据升级**：
  - `02 videoPick`：不再把窄竖屏缩略图孤立丢在大片深色留白中央，改为聚焦展示手机端核心界面局部（解析预览卡片 + Android APK / iOS Safari 双端就绪标识），一眼看清界面内容。
  - `04 LocalPhotoBackup`：基于公开仓库真实功能（工具栏「选择导出位置」「开始导出相册」、USB `ImageCaptureCore` 已信任设备识别、`pic/yyyy-MM-dd` 与 `video/yyyy-MM-dd` 目录结构、增量跳过已有文件日志与进度条），绘制高还原度 macOS SwiftUI 原生窗口矢量界面图（并在角标诚实注明 `macOS 界面示意`），弥补客户端开发者主页缺少桌面原生软件画面的短板。
- **联系方式占位符处理（我方默认决策）**：彻底移除公开 DOM 中的 `待云轩填入真实邮箱` 与 `待云轩上传微信二维码` 两行，联系入口保持真实可用的 `GitHub (github.com/mhqamx)` 与全站直达路由，杜绝任何未完成感。

### 5.3 Three.js 加载提速与资源调度策略

1. **首页零 WebGL / 零字体阻塞 / 零抢占式 Prefetch**：
   - 移除 `rainy-store/index.html` `<head>` 中的 4 条 `<link rel="prefetch">` 与 5 个采石场字体 `@font-face`；
   - `01 夜灯街区` 卡片若保留动态预览视频 `night-street.mp4`，强制设 `preload="none"` 且仅在 `IntersectionObserver` 进入视口（且非 `prefers-reduced-motion` / 非省流模式）时才注入加载，消除首屏分段视频 `ERR_ABORTED` 带宽争抢。
2. **本地 Three.js 官方生产构建替换（零自定义压缩风险）**：
   - 直接从本地归档 `.local/three-0.180.0.tgz` 提取同版本（r180）官方生产压缩构建 `three.core.min.js`（`381 KB`）与 `three.module.min.js`（`339 KB`）至 `rainy-store/vendor/three/build/`（同步更新 `/street/` 与 `/noise/` 的 `importmap` 指向 `three.module.min.js`，完整保留 MIT `LICENSE` 与零外部 CDN 架构），将 Three.js 核心传输体积从 `2.01 MB` 直接降至 **`720 KB`（原始体积直降 `64%`，Gzip 后 `< 190 KB`）**。
3. **两阶段按需预热（Idle + Hover Intent）**：
   - 在首页 `home.js` 中，待 `window.load` 完成并延迟 `1200ms` 空闲（`requestIdleCallback`，且排除 `saveData` 或 `2g/slow-2g` 网络）后，静默插入 `three.module.min.js` 与 `three.core.min.js` 的低优先级 `<link rel="prefetch">`；当用户指针悬停或触摸聚焦「走进 3D 街区」或「噪音乐园」时立即触发目标页与 `scene.js` / `noise.js` 预取。
   - 在 `/street/index.html` 中，移除 `<head>` 阻塞首屏 3D 初始化的 3 条子站 `prefetch`，改到首帧 WebGL 渲染完成（`#loading` 隐藏）之后再空闲预热楼层页。

### 5.4 全站空间导航统一与子站扣分项修复

统一全站空间心智：**首页 `/` 是微缩封面总览，`/street/` 是可环绕的三层街角外景，`1F /site/`、`2F /studio/`（内含 `/ai/` 工程档案室）、`3F /noise/` 是楼内空间**：

| 页面 | 当前问题 | 统一修复设计 |
| :--- | :--- | :--- |
| **1F `/site/` (videoPick)** | 左下角两个 `position: fixed` `.return-to-rain` 胶囊在 `1280×800` 下压住「产品理念」正文第一段；缺少直回首页入口。 | **删除左下角两个常驻 `position: fixed` 胶囊**；在顶部 `.site-header` 与页脚整合清晰的 `← 回到街区`（`../street/`）与 `云轩首页`（`../`），彻底消除任何分辨率下的正文遮挡。 |
| **2F `/studio/` (工作室)** | 顶栏与底栏只有回街角（`../street/`），缺少直回封面首页入口。 | 保持 `← 下楼，回到街区` 指向 `../street/`，同时在顶栏/底栏补充轻量 `云轩首页`（`../`）入口，与三层空间一致。 |
| **3F `/noise/` (噪音乐园)** | ① `1280×800` 下右侧 `.specimen`（`形态 02 / 03 · 回环`）叠在亮白色粒子环上难以辨识；② `<noscript>` 仍链回 `../` 而写“返回商店”；顶栏缺首页入口。 | ① 为 `.specimen` 增加半透明毛玻璃衬底（昼夜自适应 `backdrop-filter` + 柔和文字阴影与内边距），在 `1024px–1360px` 视口微调 `right` / `top` 避开中心粒子环高亮边；② 顶栏保留 `← 回到街区`（`../street/`）、`2F 工作室`（`../studio/`）与 `首页`（`../`），同步修正 `<noscript>` 链接。 |
| **2F 档案室 `/ai/`、`/cases/` 及 5 个子页** | 顶栏平铺 8 个胶囊选项过载；浅绿实验网格背景与夜灯主站脱节；`ai/index.html` 文案仍残留“原版四层夜灯商店”。 | ① **顶栏收束为 4 个主导航项**：`档案总览`（`/ai/`）、`实战案例`（`/cases/`）、`问答与实验`（聚合 `/ask/`、`/lab/`、`/stack/`、`/status/`、`/notes/` 页内二级切换条，所有原 URL 100% 保留且一跳可达）、`← 回到街区`（`/street/`，旁附轻量 `首页`）；② 调和 `ai.css` 背景网格与强调色，弱化刺眼浅绿网格，向夜灯深石板蓝与暖琥珀靠拢；③ 修正残留的“四层”旧文案为统一的“三层街角楼 + 二楼 AI 工程档案”。 |
| **全站分享卡与触控热区** | 缺 `og:*` / `twitter:*` 标签；移动端部分顶栏导航热区仅 `29px`。 | 生成 `1200×630` 社交分享封面图 `rainy-store/assets/og-cover.jpg`，在 `/`、`/street/`、`/site/`、`/studio/`、`/noise/`、`/ai/`、`/cases/` 补齐完整 OpenGraph 与 Twitter Card 元标签（使用 `https://www.maxfreedooom.cn/...` 规范地址），并确保移动端顶栏链接与开关热区高度 `>= 44px`。 |

### 5.5 隐私脱敏与新建 GitHub 仓库 PR 交付方案

针对新建空仓库 `https://github.com/mhqamx/maxfreedooom.git` 与“提交时规避敏感信息”的硬性要求，执行四重防线：

1. **`.gitignore` 白名单级加固**：
   - 将根目录下所有包含运维信息、本地实验、未公开草稿的文件/目录全部加入 `.gitignore`，严禁入库：
     - `preview.command`（含公网 IP 与 SSH 登录命令）、`progress.md`、`*.conf`、`*.conf.example`；
     - `upload/`、`cursor-build-demo/`、`_bmad/`、`_bmad-output/`、`.agents/`、`skills-lock.json`、根目录历史备份 `index.html`；
     - `.impeccable/mocks/`、`.impeccable/reference/`、`.impeccable/review/`、`.impeccable/build/`、`.impeccable/config.local.json`；
     - 未在公网发布清单（`20261128-quarry-r2/manifest.json`）上线且全站无入口的本地独立实验草稿（**我方默认决策**）：`rainy-store/tv/`（旧 4F 蓝屏实验原型）与 `rainy-store/studio/combine-demo.html`（`1 MB` 单页实验草稿）及 `rainy-store/studio/media/*.webp.json` 生成元数据；同步从 `PRODUCT.md` 移除对该草稿目录的引用；
     - 保留原有的 `.local/`、`artifacts/`、`output/`、`rainy-store/output/`、`*.apk`、`*.zip`、`*-local.json`。
   - 同时移除不再使用的采石场遗留文件（`rainy-store/quarry-shader.js`、`rainy-store/quarry.css`、`rainy-store/quarry.js` 及不再引用的采石场专用字体子集）。
2. **入库文档全面脱敏清洗**：
   - 逐行审查并清洗 `README.md`、`PRODUCT.md`、`DESIGN.md`、`docs/personal-site/*.md`、`docs/superpowers/**`、`rainy-store/README.md`、`rainy-store/ANDROID_DOWNLOAD.md`：剥离全部服务器文件系统路径（如 `<server-web-root>`、`<server-backup-dir>`、`<server-nginx-dir>`）、云助手分片执行命令及本机用户目录路径（`<local-home-dir>`），仅保留面向开源访客的架构说明、本地预览方式（`python3 rainy-store/preview.py`）与公开域名信息。
3. **Git 提交历史与作者身份脱敏（关键动作）**：
   - 当前本地已有 5 个历史 commit 的 `Author` / `Committer` 为本地全局账号（含真实姓名拼音与私人 Gmail），且旧 commit 快照内的 `README.md` 含有服务器备份绝对路径。若直接 `git push` 现有分支历史，这些信息会永久写入 GitHub 公开 commit 图谱。
   - **安全推库流程**：
     1. 在本地仓库设置局部 Git 身份：`user.name = "云轩"`、`user.email = "noreply@users.noreply.github.com"`（与公开仓库 `mhqamx/LocalPhotoBackup` 隐私惯例对齐），同时保留本地原分支备份引用（不推送到远端）。
     2. 基于改版前的干净脱敏基线创建无历史包袱的孤立根分支 `main`（单条干净初始提交 `chore: initial public snapshot of Yunxuan personal site`，已剔除服务器路径与敏感文件），推送至 `origin/main`。
     3. 从该干净 `main` 切出功能分支 `feat/rainy-street-unification`，按模块提交本次「雨夜微缩街角统一设计 + Three.js 瘦身 + 扣分项修复 + DESIGN.md 更新」。
     4. **推送前全历史自动扫描门禁**：对 `main..feat/rainy-street-unification` 的全部 blob 与 `git log -p --all --format=fuller` 执行正则扫描（匹配 IPv4、私人邮箱、真名拼音、服务端系统目录、本机用户目录、`ssh `、`key`、`token`），确认 **0 命中** 后再推送分支并通过 `gh pr create` 创建详尽的中文 Pull Request。

---

## 6. 留给实施阶段的细节（Left to the Builder）

- 首页 4 张作品卡在 `1440px`、`1280px`、`768px`、`390px`、`320px` 下的具体 CSS Grid 间距、排版字号微调与过渡动效曲线。
- `LocalPhotoBackup` macOS SwiftUI 矢量界面图的具体局部布局与 `og-cover.jpg` 的图文排版合成细节（须与真实 README 功能及微缩街角视觉严格一致）。
- `vendor/three/` 各 JS 模块的压缩脚本执行方式及压缩后 `/street/` 与 `/noise/` 的逐帧渲染一致性校验。
- 完成后按 `impeccable` 规范运行机械检测器（`impeccable detect`）、多视口截图核验与 `DESIGN.md` / `.impeccable/design.json` 归档刷新。
