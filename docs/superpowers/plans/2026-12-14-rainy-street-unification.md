# 云轩小站「雨夜微缩街角」全站收束与脱敏重构 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将云轩小站从四套割裂皮肤与臃肿五屏首页收束为统一的「雨夜微缩街角」两屏极速架构，把 Three.js 核心传输体积压缩 64%，扫清全部评审扣分项，并以零敏感信息的干净 Git 历史向 `https://github.com/mhqamx/maxfreedooom.git` 提交 Pull Request。

**Architecture:** 保持零外部 CDN 的纯静态多路由架构（`rainy-store/` 为站点根目录），用轻量化 `home.css` + `home.js` 取代 `1761` 行采石场样式与首页 WebGL，使首页零 Three.js 秒开并在空闲/悬停时预热官方 `three.module.min.js` / `three.core.min.js`。所有子站通过共享 `yoru-store-theme`（默认 `dark`）保持昼夜同步，统一区分「回到街区（`/street/`）」与「云轩首页（`/`）」，并在新建孤立脱敏 `main` 基线上切出功能分支构建 PR。

**Tech Stack:** Semantic HTML5, Modern CSS (Custom Properties, Grid, Container/Viewport fluid layout), Vanilla ES Modules, Three.js r180 (self-hosted official minified ES modules), Python 3 (`unittest` verification suite & local HTTP preview).

**Spec:** `docs/superpowers/specs/2026-12-14-rainy-street-unification-design.md`

## Global Constraints

- 公开作者身份仅使用昵称 **云轩**，严禁在任何入库文件、注释或 Git 提交元数据（`Author` / `Committer`）中出现真实姓名拼音、私人邮箱、服务器公网 IP、SSH 密钥或服务器/本机绝对路径（`<server-web-root>`、`<server-backup-dir>`、`<server-nginx-dir>`、`<local-home-dir>`）。
- 必须保持 `/`、`/street/`、`/site/`、`/studio/`、`/noise/` 及可选档案路由 `/ai/`、`/cases/`、`/ask/`、`/stack/`、`/lab/`、`/status/`、`/notes/` 全部可访问且无死链。
- 全站共用 `localStorage` 键 `yoru-store-theme`（`'dark'` | `'light'`），首次无缓存访问默认 `'dark'`（雨夜模式），跨页跳转与 `pageshow` 状态同步。
- 严禁出现 `待云轩...`、`TODO` 等未完成占位文字，严禁添加任何简历下载按钮或简历板块，严禁编造用户量、下载量或开发天数。
- 零外部运行时 CDN 依赖；全站页脚保留真实备案号 `辽ICP备2026025697号-1`（链接至 `https://beian.miit.gov.cn/`）。
- 遵循 `impeccable` 工艺底线：标题上方不放 eyebrow/kicker 小标签，字距不低于 `-0.04em`，卡片只用一种层级表达（边框或阴影二选一，圆角 `12px`–`16px`），移动端顶栏与交互控件触控热区 `>= 44px`，支持 `prefers-reduced-motion` 与 `<noscript>` 降级。

## Review Focus

1. **省流模式或弱网下的后台预热误触发**：当访客浏览器开启 `navigator.connection.saveData === true` 或 `effectiveType` 为 `'slow-2g' | '2g'` 时，首页空闲预热不得偷偷下载 `720 KB` 的 Three.js。
2. **本地已有 `yoru-store-theme="light"` 缓存时的首屏闪烁与图标状态反转**：访客在子站切到白昼模式后返回首页 `/`，首屏 `<head>` 同步脚本必须在首次绘制前应用 `data-theme="light"`，且昼夜开关 `aria-checked` 与 `meta[name="theme-color"]` 必须精确同步。
3. **Git 历史祖先提交残留隐私泄露**：不仅当前工作树无敏感词，`git log --branches -p --format=fuller` 遍历拟推送的 `main` 与 `feat/rainy-street-unification` 全部 commit 对象及作者元数据时也必须零命中真实姓名、私人邮箱、公网 IP 与服务端内部路径。
4. **`/ai/` 顶栏收束为 4 项后二级子页失去直达导航**：访客直接从外部链接打开 `/stack/`、`/lab/`、`/status/` 或 `/notes/` 时，页面内必须有清晰的二级胶囊导航条可在 1 次点击内切往其余档案子页，不能变成孤岛页。
5. **`three.module.js` 移除后遗漏引用导致 3D 场景白屏**：替换 `three.module.min.js` 与 `three.core.min.js` 后，全站所有 HTML `importmap`、JS 动态导入及预热脚本不得残留指向已删除的 `three.module.js` 或 `three.core.js`。

---

### Task 1: 仓库隐私脱敏、`.gitignore` 加固与干净 `main` 基线初始化

**Files:**
- Create: `tests/verify_site.py`
- Modify: `.gitignore`
- Modify: `README.md`
- Modify: `PRODUCT.md`
- Modify: `docs/personal-site/devlog.md`
- Modify: `docs/personal-site/architecture.md`
- Modify: `docs/personal-site/tech-stack.md`
- Modify: `docs/superpowers/specs/2026-11-13-room-theme-design.md`
- Modify: `rainy-store/ANDROID_DOWNLOAD.md`
- Modify: `rainy-store/README.md`

**Interfaces:**
- Consumes: 当前本地工作区文件与 Git 仓库配置
- Produces:
  - `python3 tests/verify_site.py --suite privacy`（校验工作树可入库文件与 `main` / 当前分支 Git 历史零敏感信息）
  - 局部 Git 配置 `user.name="云轩"`、`user.email="noreply@users.noreply.github.com"`
  - 本地非分支备份引用 `refs/local-backup/pre-public-codex`（不随分支推送）
  - 干净孤立根分支 `main` 与切出的开发分支 `feat/rainy-street-unification`

- [ ] **Step 1: 创建隐私与入库白名单自动化测试 `tests/verify_site.py`（RED）**

编写 `tests/verify_site.py`，支持 `--suite privacy`（默认运行所有已注册 suite），断言：
1. `git status --porcelain` 中拟追踪/已追踪集合不包含：`preview.command`、`progress.md`、`*.conf`、`*.conf.example`、`upload/`、`cursor-build-demo/`、`_bmad/`、`_bmad-output/`、`.agents/`、`skills-lock.json`、根 `index.html`、`rainy-store/tv/`、`rainy-store/studio/combine-demo.html`、`rainy-store/studio/media/*.webp.json`、`.superpowers/`。
2. 所有 `git ls-files` 文本文件零匹配敏感模式（动态读取本机用户与全局 Git 身份及本地预览脚本网段，结合服务端目录、私人邮箱域名与 SSH 预览账号规则，不在源码中硬编码任何个人隐私字面量）。
3. `PRODUCT.md` 不包含未上线电视台草稿路由引用。
4. 当前分支及 `main` 分支的 `git log --format="%an <%ae>"` 仅包含 `云轩 <noreply@users.noreply.github.com>`，且 `git log -p main HEAD` 补丁文本零匹配上述敏感模式。

- [ ] **Step 2: 运行隐私测试确认在脱敏前失败（Verify RED）**

Run: `python3 tests/verify_site.py --suite privacy`
Expected: FAIL（命中未脱敏作者身份、服务端内部备份与站点路径及未忽略草稿文件）

- [ ] **Step 3: 加固 `.gitignore` 并清洗所有入库文档中的服务器内部路径与草稿引用**

1. 更新 `.gitignore`，加入本地运维配置、SSH 预览脚本、BMAD 草稿、未上线原型（`rainy-store/tv/`、`rainy-store/studio/combine-demo.html`、`rainy-store/studio/media/*.webp.json`）、`.impeccable/mocks/`、`.impeccable/reference/`、`.impeccable/review/`、`.impeccable/build/`、`.impeccable/config.local.json`、`.superpowers/`、`tests/__pycache__/`。
2. 清洗 `README.md`、`PRODUCT.md`、`docs/personal-site/*.md`、`docs/superpowers/**`、`rainy-store/ANDROID_DOWNLOAD.md`、`rainy-store/README.md` 中的服务端站点/备份/配置绝对路径与未上线草稿路由引用，改为脱敏的通用静态站点根目录表述。

- [ ] **Step 4: 设置脱敏 Git 作者身份，保存本地非 heads 备份引用，重建干净孤立 `main` 基线并切出 `feat/rainy-street-unification`**

1. `git config user.name "云轩"` && `git config user.email "noreply@users.noreply.github.com"`
2. `git update-ref refs/local-backup/pre-public-codex HEAD` && `git update-ref refs/local-backup/pre-public-main main`
3.暂存当前新增计划与规格文档至临时缓冲或先在孤立分支构建改版前干净快照 `main`（注：`main` 基线包含改版前站点源码与脱敏文档，不含本次新建的 12-14 spec/plan 与 `tests/verify_site.py`，使后续 PR diff 完整呈现本次设计与实现全貌！），提交 `chore: initial public snapshot of Yunxuan personal site`；随后删除旧污染分支 `codex/studio-showcase`，从新 `main` 切出 `git checkout -b feat/rainy-street-unification`，恢复 `docs/superpowers/specs/2026-12-14-rainy-street-unification-design.md`、`docs/superpowers/plans/2026-12-14-rainy-street-unification.md` 与 `tests/verify_site.py`。

- [ ] **Step 5: 运行隐私测试确认全绿并提交 Task 1（Verify GREEN & Commit）**

Run: `python3 tests/verify_site.py --suite privacy`
Expected: PASS（0 敏感命中，Git 作者与 `main` 历史完全干净）

Commit on `feat/rainy-street-unification`:
```bash
git add .gitignore docs/superpowers/specs/2026-12-14-rainy-street-unification-design.md docs/superpowers/plans/2026-12-14-rainy-street-unification.md tests/verify_site.py
git commit -m "chore(security): add privacy verification harness and unify redesign spec"
```

---

### Task 2: Three.js 官方生产压缩版替换与按需预热改造

**Files:**
- Create: `rainy-store/vendor/three/build/three.core.min.js`
- Create: `rainy-store/vendor/three/build/three.module.min.js`
- Delete: `rainy-store/vendor/three/build/three.core.js`
- Delete: `rainy-store/vendor/three/build/three.module.js`
- Modify: `rainy-store/street/index.html`
- Modify: `rainy-store/noise/index.html`
- Modify: `rainy-store/scene.js`
- Modify: `tests/verify_site.py`

**Interfaces:**
- Consumes: `.local/three-0.180.0.tgz` 官方构建产物
- Produces:
  - `rainy-store/vendor/three/build/three.module.min.js`（重导出 `./three.core.min.js`，总大小 `< 750 KB`）
  - `/street/` 与 `/noise/` 的 `importmap` 统一映射 `"three": "../vendor/three/build/three.module.min.js"`

- [ ] **Step 1: 在 `tests/verify_site.py` 新增 `--suite perf` 性能与依赖断言（RED）**

断言：
1. `rainy-store/vendor/three/build/three.core.min.js` 与 `three.module.min.js` 存在，总字节数 `< 760_000`，且头部保留 `SPDX-License-Identifier: MIT`。
2. 未压缩的 `three.core.js` 与 `three.module.js` 已移除，且 `rainy-store/` 下所有 HTML/JS 文件零残留 `three.module.js` 或 `three.core.js` 字符串引用。
3. `rainy-store/street/index.html` 的 `<head>` 中不包含 `<link rel="prefetch">`，避免与首屏 WebGL 争抢带宽；`rainy-store/scene.js` 在首帧就绪后包含空闲预热楼层逻辑（且跳过 `saveData` / `2g`）。

- [ ] **Step 2: 运行 `--suite perf` 确认失败（Verify RED）**

Run: `python3 tests/verify_site.py --suite perf`
Expected: FAIL（`three.core.min.js` 不存在且 `street/index.html` 仍含静态 `prefetch`）

- [ ] **Step 3: 提取官方压缩版 Three.js，更新 `importmap` 并改造 `/street/` 空闲预热**

1. 从 `.local/three-0.180.0.tgz` 解压 `package/build/three.core.min.js` 与 `package/build/three.module.min.js` 到 `rainy-store/vendor/three/build/`，并 `git rm rainy-store/vendor/three/build/three.core.js rainy-store/vendor/three/build/three.module.js`。
2. 更新 `rainy-store/street/index.html` 与 `rainy-store/noise/index.html` 的 `<script type="importmap">` 指向 `../vendor/three/build/three.module.min.js`。
3. 移除 `rainy-store/street/index.html` `<head>` 中的 3 条 `<link rel="prefetch">`，在 `rainy-store/scene.js` 首帧渲染隐藏 `#loading` 后通过 `requestIdleCallback`（检查 `!navigator.connection?.saveData` 且非 `2g`）低优先级预热 `../site/`、`../studio/`、`../noise/`。

- [ ] **Step 4: 运行全量测试确认通过并提交（Verify GREEN & Commit）**

Run: `python3 tests/verify_site.py`
Expected: PASS（`privacy` + `perf` 全部通过）

```bash
git add rainy-store/vendor/three/build/ rainy-store/street/index.html rainy-store/noise/index.html rainy-store/scene.js tests/verify_site.py
git commit -m "perf(three): replace unminified 2MB Three.js with official 720KB min build and defer street prefetches"
```

---

### Task 3: 重构两屏减法「雨夜微缩街角」首页与清理采石场遗留资源

**Files:**
- Modify: `.impeccable/surfaces/rainy-store-index-html.md`
- Create: `rainy-store/home.css`
- Create: `rainy-store/home.js`
- Create: `rainy-store/assets/og-cover.jpg`
- Modify: `rainy-store/index.html`
- Delete: `rainy-store/quarry-shader.js`, `rainy-store/quarry.css`, `rainy-store/quarry.js`, `rainy-store/assets/evidence/stone-grain.png`, `rainy-store/assets/fonts/noto-sans-sc-900-headings.woff2`, `rainy-store/assets/fonts/oswald-latin.woff2`, `rainy-store/assets/fonts/oswald-latin-ext.woff2`
- Modify: `tests/verify_site.py`

**Interfaces:**
- Consumes: `rainy-store/assets/street-model.webp`、`yoru-store-theme` 存储协议、Task 2 的 `vendor/three/build/three.module.min.js` & `three.core.min.js`
- Produces:
  - 统一「雨夜微缩街角」两屏首页 `rainy-store/index.html`（默认 `data-theme="dark"`，同步 `yoru-store-theme`）
  - 社交分享封面图 `rainy-store/assets/og-cover.jpg`（`1200×630`）供 Task 4 全站 OG 标签复用

- [ ] **Step 1: 在 `tests/verify_site.py` 新增 `--suite home` 首页结构与工艺断言（RED）**

断言：
1. `rainy-store/index.html` 引用 `./home.css` 与 `./home.js`，不再引用 `quarry.css`、`quarry.js`、`quarry-shader.js`，且采石场遗留文件已删除。
2. 首页 `<head>` 零 `<link rel="prefetch">`，无空 `<img src="">`，默认回退主题为 `'dark'`（当 `localStorage` 无 `yoru-store-theme` 时设 `dark`，有 `'light'` 时设 `light`），包含完整 `og:title`、`og:description`、`og:image`（指向 `https://www.maxfreedooom.cn/assets/og-cover.jpg`）与 `twitter:card`，且 `rainy-store/assets/og-cover.jpg` 真实存在且尺寸为 `1200×630`。
3. 减法验证：不包含 `.cq-shelf`、`#ai-craft`、`#compare-stage`、`#gallery`、`待云轩`、`简历`；主体仅包含微缩封面区（含 `street-model.webp` 及 `1F`/`2F`/`3F` 三层直达热点）、`#works`（4 件代表作各出现一次，其中 `night-street.mp4` 为 `preload="none"`，`LocalPhotoBackup` 包含原生 macOS SwiftUI 归档界面矢量示意与诚实标注 `macOS 界面示意`）以及 `#about` 紧凑结语（含 `/ai/` 与 `/cases/` 技术面试官可选入口、`github.com/mhqamx` 与 `辽ICP备2026025697号-1`）。
4. `home.js` 空闲预热逻辑显式检查 `navigator.connection?.saveData` 与 `'2g'` / `'slow-2g'`，并在悬停/聚焦 `./street/` 或 `./noise/` 链接时按需预热 `three.module.min.js` 与 `three.core.min.js`。
5. `impeccable` 工艺底线检查：`h1`、`h2` 前无 eyebrow/kicker 元素，`home.css` 中 `letter-spacing` 无低于 `-0.04em` 的值。

- [ ] **Step 2: 运行 `--suite home` 确认失败（Verify RED）**

Run: `python3 tests/verify_site.py --suite home`
Expected: FAIL（`index.html` 仍引用 `quarry.css`，存在 `.cq-shelf`、`#ai-craft`、`#gallery` 及 `待云轩` 占位符）

- [ ] **Step 3: 更新 Surface Brief、生成 `1200×630` `og-cover.jpg`、实现 `home.css` + `home.js` + `index.html` 并删除采石场遗留文件**

1. 按 `impeccable` 规范更新 `.impeccable/surfaces/rainy-store-index-html.md`（写入 `THESIS`、`OWN-WORLD`、`STORY`、`FIRST VIEWPORT`、`FORM` 标注 `seed: none (pinned)` 引用改版规划与用户选定的方案 A、以及标准 `FINISH` 行）。
2. 基于 `rainy-store/assets/street-model.webp` 使用本机 `sips` / `ffmpeg` 制作 `1200×630` 高质感深石板夜灯社交分享图 `rainy-store/assets/og-cover.jpg`，并为其嵌入来源元数据（`impeccable embed-prompt`）。
3. 编写 `rainy-store/home.css` 与 `rainy-store/home.js`，完整重构 `rainy-store/index.html`：
   - 顶栏（`min-height: 64px`，所有链接/按钮 `min-height: 44px`）：左侧绘制精致微缩屋檐线框 SVG 标志 + `云轩小站`，右侧 `作品`、`关于`、暖灯昼夜拨片开关（`#theme-toggle`）与 `GitHub` 按钮。
   - 第一屏微缩街角楼展台：左列直接以宋体大标题 `<h1>街角的三层小楼</h1>` 领衔（无 eyebrow），配精炼定位语与双行动按钮（暖琥珀主按钮 `走进 3D 街区` 链往 `./street/`、次按钮 `浏览四件作品` 链往 `#works`）；右列呈现 `street-model.webp` 微缩红砖角楼，并围绕三扇发光窗设置可键盘聚焦/悬停联动的 `3F · 噪音乐园`、`2F · 云轩工作室`、`1F · videoPick` 楼层灯签直达入口。
   - 第二屏上半 `#works`（`<h2>四件已上线作品</h2>`）：采用非对称画册版式（`01 夜灯街区` 宽幅领衔卡配 `preload="none"` 按需循环视频 + `02 videoPick` 放大双机位解析预览特写与 `03 噪音乐园` 呼吸雕塑并列 + `04 LocalPhotoBackup` 横幅配真实还原 README 目录 `pic/2026-06-02/IMG_0001.HEIC`、USB `ImageCaptureCore` 状态、进度条与跳过日志的 macOS SwiftUI 窗口几何矢量图，角标注明 `macOS 界面示意`）。
   - 第二屏下半 `#about`（`<h2>关于云轩</h2>`）：一段克制的原生底子 + AI 独立交付自述，嵌入 `iOS 学习实验室` 与 `Combine 图书馆` 二楼锚点，右侧/下方设技术面试官可选入口（`二楼 AI 工程档案` `./ai/`、`5 个实战案例` `./cases/`）与 `GitHub`，无任何未填邮箱/微信占位符，底部收于备案页脚。
4. `git rm` 清理废弃的 `quarry-shader.js`、`quarry.css`、`quarry.js`、`stone-grain.png` 及采石场专用字体文件。

- [ ] **Step 4: 运行全量测试确认通过并提交（Verify GREEN & Commit）**

Run: `python3 tests/verify_site.py`
Expected: PASS（`privacy` + `perf` + `home` 全部通过）

```bash
git add .impeccable/surfaces/rainy-store-index-html.md rainy-store/index.html rainy-store/home.css rainy-store/home.js rainy-store/assets/ tests/verify_site.py
git commit -m "feat(home): rebuild compact two-screen nightlamp diorama homepage and remove cloud quarry"
```

---

### Task 4: 全站双层空间导航收束、子站布局碰撞修复、2F 档案顶栏减法与 OG 标签补齐

**Files:**
- Modify: `rainy-store/street/index.html`
- Modify: `rainy-store/site/index.html`
- Modify: `rainy-store/studio/index.html`
- Modify: `rainy-store/studio/showcase.css`
- Modify: `rainy-store/noise/index.html`
- Modify: `rainy-store/noise/noise.css`
- Modify: `rainy-store/ai/ai.css`
- Modify: `rainy-store/ai/ai-shell.js`
- Modify: `rainy-store/ai/index.html`
- Modify: `rainy-store/cases/index.html`
- Modify: `rainy-store/ask/index.html`
- Modify: `rainy-store/stack/index.html`
- Modify: `rainy-store/lab/index.html`
- Modify: `rainy-store/status/index.html`
- Modify: `rainy-store/notes/index.html`
- Modify: `tests/verify_site.py`

**Interfaces:**
- Consumes: Task 3 生成的 `https://www.maxfreedooom.cn/assets/og-cover.jpg` 与夜灯色板规范
- Produces:
  - 全站子页一致的双层返回路径（`../street/` 回到街区 + `../` 云轩首页）
  - `mountAIShell(pageId, rootPrefix)` 自动为 `/ask/`、`/stack/`、`/lab/`、`/status/`、`/notes/` 挂载二级子导航条

- [ ] **Step 1: 在 `tests/verify_site.py` 新增 `--suite subpages` 子站导航、布局与 OG 断言（RED）**

断言：
1. `/site/index.html` 不再包含左下角 `position: fixed` 的 `.return-to-rain` 悬浮元素，且其 `<header>` 或 `<footer>` 同时包含指向 `../street/`（回到街区）与 `../`（云轩首页）的导航链接。
2. `/studio/index.html` 与 `/noise/index.html` 均同时提供返回街区（`../street/`）与返回首页（`../`）的可见入口，`/noise/index.html` 的 `<noscript>` 指向 `../street/`。
3. `/noise/noise.css` 中 `.specimen` 具备半透明背景衬底与圆角内边距，避免在 `1280×800` 下裸字叠在白色粒子环上。
4. `/ai/`、`/cases/`、`/ask/`、`/stack/`、`/lab/`、`/status/`、`/notes/` 共 7 页的顶部 `.ai-nav` 链接数量精确收束为 **4 项**（`档案总览`、`实战案例`、`问答与实验`、`← 回到街区`），`ai-shell.js` 为二级档案子页注入包含全部 5 个子模块入口的页内切换条，`ai/index.html` 不再残留 `四层夜灯商店` 旧文案。
5. `/street/`、`/site/`、`/studio/`、`/noise/`、`/ai/`、`/cases/` 全部包含 `og:title`、`og:description`、`og:image` 与 `twitter:card`。

- [ ] **Step 2: 运行 `--suite subpages` 确认失败（Verify RED）**

Run: `python3 tests/verify_site.py --suite subpages`
Expected: FAIL（`/site/` 仍含 `.return-to-rain`，`/ai/` 顶栏仍有 8 项，子站缺 `og:image`）

- [ ] **Step 3: 实施各子站导航统一、遮挡修复、`/ai/` 顶栏减法与 OG 元标签补齐**

1. **`/site/index.html`**：移除底部两个 `<a class="return-to-rain">`，在 `.site-header .nav` 与 `footer` 加入 `← 回到街区`（`../street/`）与 `云轩首页`（`../`），并提升移动端 `.nav a` 触控热区高度。
2. **`/studio/index.html` & `showcase.css`**：在顶栏与页脚保留 `返回街区`（`../street/`）的同时补充 `云轩首页`（`../`），确保移动端顶栏链接 `min-height: 44px`。
3. **`/noise/index.html` & `noise.css`**：顶栏 `.floor-nav` 调整为 `← 回到街区`（`../street/`）、`2F 工作室`（`../studio/`）、`云轩首页`（`../`），修正 `<noscript>` 链接；为 `.specimen` 添加夜灯毛玻璃胶囊衬底（暗色 `rgba(8, 16, 28, 0.72)` + `backdrop-filter: blur(10px)`，亮色 `rgba(243, 247, 248, 0.84)`）并在 `1024px–1360px` 调整位置避让中心环。
4. **`/ai/` 家族 7 页 & `ai.css` & `ai-shell.js`**：
   - 将 7 页顶栏 `.ai-nav` 统一精简为 4 个主导航项：`档案总览`（`ai/`）、`实战案例`（`cases/`）、`问答与实验`（`ask/`，当处于 `ask/stack/lab/status/notes` 任一子页时高亮 `aria-current="true"`）、`← 回到街区`（`street/`），并在页脚保留 `云轩首页`（`../`）；
   - 在 `ai-shell.js` 的 `mountAIShell` 中，当 `pageId` 属于 `['ask', 'lab', 'stack', 'status', 'notes']` 时，在 `<main>` 顶部自动挂载轻巧的「问答与实验」二级胶囊切换条（`数字分身 /ask/` · `AI 实验室 /lab/` · `调度策略 /stack/` · `验收自检 /status/` · `方法论 /notes/`），保证所有深度页面一跳可达；
   - 调和 `ai.css` 色板（暗色底与首页 `#0b131d` / `#131e2a` 暖钨丝琥珀 `#ebc481` 对齐，大幅降低背景方格不透明度），并将 `ai/index.html` 中“原版四层夜灯商店”修正为“三层雨夜街角楼与二楼 AI 工程档案”。
5. **OpenGraph / Twitter Card**：为 `/street/`、`/site/`、`/studio/`、`/noise/`、`/ai/`、`/cases/` 补齐规范的社交分享 meta 标签。

- [ ] **Step 4: 运行全量测试确认通过并提交（Verify GREEN & Commit）**

Run: `python3 tests/verify_site.py`
Expected: PASS（`privacy` + `perf` + `home` + `subpages` 全部通过）

```bash
git add rainy-store/ tests/verify_site.py
git commit -m "fix(subpages): unify 3-floor wayfinding, fix layout overlaps, distill AI nav, and add OG cards"
```

---

### Task 5: 多视口真机级渲染验收、`impeccable` 检测与 `DESIGN.md` 归档及 GitHub PR 交付

**Files:**
- Modify: `DESIGN.md`
- Modify: `.impeccable/design.json`
- Modify: `README.md`
- Modify: `docs/personal-site/devlog.md`

**Interfaces:**
- Consumes: Task 1–4 全部已提交代码与测试套件
- Produces:
  - 对应「雨夜微缩街角（Nightlamp Diorama）」系统的规范化 `DESIGN.md` 与 `schemaVersion: 2` `.impeccable/design.json`
  - 远端 `https://github.com/mhqamx/maxfreedooom.git` 上的干净 `main` 分支、`feat/rainy-street-unification` 分支与公开 Pull Request

- [ ] **Step 1: 启动本地预览并执行 `impeccable detect`、栅格溯源校验与多视口浏览器实测**

1. 运行 `impeccable detect --json rainy-store/index.html rainy-store/home.css rainy-store/ai/ai.css rainy-store/noise/noise.css` 与 `impeccable embed-prompt --scan rainy-store/assets`，修复任何机械告警。
2. 启动本地静态服务 `python3 rainy-store/preview.py`，在真实无头/内置浏览器中检查 `/`、`/street/`、`/site/`、`/studio/`、`/noise/`、`/ai/`、`/cases/` 在 `1440×900`、`1280×800`、`390×844`、`320×568` 及昼夜双主题下的渲染、首屏折叠（`impeccable first-viewport`）、Three.js WebGL 加载（零 404 / 零 Console Error）、零水平溢出与首页两屏总高度，并将桌面/移动端截图存入 `.impeccable/review/`。

- [ ] **Step 2: 刷新 `DESIGN.md` 与 `.impeccable/design.json` 并更新项目 README / 开发日志**

1. 按 `impeccable/reference/document.md` 规范，从建成代码提取真实 Token 与组件更新 `DESIGN.md`（移除旧采石场 `world:` 字段，记录「雨夜微缩街角 / The Nightlamp Corner Diorama」系统）与 `.impeccable/design.json`（`schemaVersion: 2`，无旧 `seededFrom`）。
2. 在 `README.md` 与 `docs/personal-site/devlog.md` 简要记录 2026-12-14 全站视觉收束、Three.js 官方压缩替换与扣分项修复说明（严守零内部路径脱敏规则）。

- [ ] **Step 3: 运行全量验证套件并提交文档归档（Verify & Commit）**

Run: `python3 tests/verify_site.py`
Expected: PASS（全量套件 + 隐私门禁 100% 通过）

```bash
git add DESIGN.md .impeccable/design.json README.md docs/personal-site/devlog.md
git commit -m "docs(design): document Nightlamp Diorama design system and update release devlog"
```

- [ ] **Step 4: 执行独立整分支代码评审与完成度评审，通过后推送远端并创建 GitHub PR**

1. 生成整分支评审包并派发独立子代理进行代码与视觉终审（修复任何 Critical / Important 问题并重跑 `python3 tests/verify_site.py`）。
2. 清理临时 `.superpowers/` 执行工作目录，再次运行 `git log --all -p --format=fuller` 最终隐私扫描确认 0 命中。
3. 绑定远端 `git remote add origin https://github.com/mhqamx/maxfreedooom.git`，依次执行 `git push -u origin main` 与 `git push -u origin feat/rainy-street-unification`，并用 `gh pr create --base main --head feat/rainy-street-unification` 创建结构清晰的中文 Pull Request。
