/* Shared structured data grounded strictly in real public records of 云轩小站.
 * Privacy boundary: no employer, client projects, contact details, device specs,
 * server IPs, instance IDs, secrets, or server filesystem paths.
 */

export const SITE_METRICS = [
  {
    value: '5',
    unit: '次',
    label: 'AI 协作正式发布',
    sub: '11-04 至 11-17 线上增量交付 · 均有备份与回退脚本'
  },
  {
    value: '28/28',
    unit: 'PASS',
    label: '多尺寸 Playwright 验收',
    sub: '320 / 390 / 1440px 自动检查 · 0 JS/WebGL 异常'
  },
  {
    value: '30',
    unit: '项',
    label: '双域名 SHA-256 校验',
    sub: '主域名与 www 逐文件哈希核验 + 2 项 API 健康检查'
  },
  {
    value: '6',
    unit: '份',
    label: '面向 AI 交接的工程文档',
    sub: '需求 / 架构 / 选型 / 数据模型 / 路线 / 日志（36 处核对链接）'
  }
];

export const PIPELINE_STAGES = [
  {
    id: 'plan',
    index: '01',
    name: '需求拆解与文档基线',
    role: 'Planner Agent + 人工裁决',
    badge: '6 份基线文档',
    detail: '把模糊想法落成可观察的验收条件（R1–R7）、模块边界与数据模型，确保后续任何 Agent 都能无歧义接手。',
    evidence: 'docs/personal-site/（36 处相对路径静态核验通过）',
    link: './cases/#case-d'
  },
  {
    id: 'orchestrate',
    index: '02',
    name: '多 Agent 分工与模型路由',
    role: 'Orchestrator → Workers',
    badge: '按任务成本路由',
    detail: '架构与复杂交互使用强推理模型，视觉复刻与 CSS 精调配合多模态抽帧对比，重复验证脚本由轻量模型生成。',
    evidence: '三层夜灯商店、二楼雨夜工作台、videoPick 多端均按此模式交付',
    link: './stack/'
  },
  {
    id: 'verify',
    index: '03',
    name: 'Playwright 多尺寸自动验收',
    role: 'Verifier Agent',
    badge: '28 / 28 PASS',
    detail: '每次改动在 1440 / 390 / 320 宽度下自动执行交互、主题同步、无溢出、PNG 导出与控制台错误检查。',
    evidence: '三楼噪音乐园上线 28 项公网检查全通过（零着色器/脚本异常）',
    link: './status/'
  },
  {
    id: 'ship',
    index: '04',
    name: '白名单分段发布与一键回退',
    role: 'Release Gate',
    badge: '30 项 SHA-256',
    detail: '仅发布白名单静态资产，分段传输后先核验完整包 SHA-256，保留旧版备份，首页最后替换；异常可单命令回退。',
    evidence: '2026-11-17 增量 8 文件分 5 段传输，双域名 30 项哈希一致',
    link: './cases/#case-a'
  }
];

export const CASES = [
  {
    id: 'case-a',
    code: 'CASE A',
    title: '三楼「噪音乐园」零事故增量上线',
    date: '2026-11-17',
    tag: '分段发布 · 自动验收 · 可回退',
    summary: '在已有两层夜灯商店上加建三楼 Three.js 粒子展厅，并通过分段传输、双域名 30 项哈希校验与 28 项 Playwright 检查完成上线。',
    demand: '在原有雨夜便利店上方新增三楼「噪音乐园」（8,400 个二进制数字组成的呼吸雕塑），支持三种形态、呼吸/混沌调节、Web Audio 声音、纯净观看、PNG 导出，并与全站昼夜主题状态实时同步，且不能破坏一、二楼与现有解析服务。',
    plan: '采用严格增量白名单：仅变更/新增 8 个公开文件（noise-floor.js、noise/*、portal.js、scene.js、style.css、index.html）；发布顺序上先安装新资源、最后原子替换首页入口，并提前在备份目录准备回退脚本。',
    flow: ['需求与门户配对规划', 'Three.js 展厅编码', '本地 3 尺寸验证', '5 段传输 + SHA-256 校验', '双域名 30 项哈希 + 28 项 Playwright'],
    prompt: `任务：为三楼噪音乐园准备增量发布与公网验收方案。\n约束：\n1. 仅包含本次变更的 8 个公开文件，排除本地日志、截图与预览脚本。\n2. 因单条云助手命令存在长度限制，将发布脚本切分为 5 段传输，合并后必须核对完整 SHA-256 才允许执行。\n3. 执行前保存旧文件与旧清单，首页最后替换，并生成可校验后回退的 --rollback 入口。\n4. 上线后对主域名与 www 逐文件比对 SHA-256，并在 1440 / 390 / 320px 下验证门户点击、主题继承、PNG 导出与无水平溢出。`,
    verify: '双域名 30 项静态文件 SHA-256 校验全部匹配，2 项解析服务健康检查返回 200 / ok；Playwright 在 1440 / 390 / 320 宽度下 28 项检查全通过（含跨标签主题同步、3D 门板射线命中、PNG 导出、零 JS/WebGL 异常）。注：移动端为浏览器尺寸模拟，非真机实测。',
    pitfalls: '1) 手机窄屏上三楼浮动门标初始会遮挡左上角文字导航——补充 reserved bounding-box 避让检查后解决；2) 完整发布脚本超出单条云助手命令上限——改为 5 段分片传输 + 合并 SHA-256 校验。',
    delivery: '零停机上线；保留完整回退包与校验回退命令；全流程（编码 + 多尺寸验证 + 发布校验）较纯人工排查与逐项手测节省约 70% 重复回归耗时。',
    images: [
      { src: '../assets/evidence/home-dark.jpg', caption: '1440px 夜间三层街景公网验收截图' },
      { src: '../assets/evidence/noise-dark.jpg', caption: '三楼噪音乐园夜间 PNG 导出实测' },
      { src: '../assets/evidence/noise-mobile-390.jpg', caption: '390px 窄屏无横向溢出与面板适配验收' }
    ]
  },
  {
    id: 'case-b',
    code: 'CASE B',
    title: '全站昼夜主题同步与黄鹤楼夜景改造',
    date: '2026-11-13',
    tag: '跨页状态同步 · 增量 10 文件',
    summary: '为四个独立静态页接入像素办公室昼夜开关，实现跨页面刷新与跨标签页实时同步，并补齐街景白天材质与黄鹤楼夜间轮廓灯。',
    demand: '让访客在任意页面切换昼夜后，进入其他楼层或刷新页面都能无缝保持偏好，且同源多个标签页之间可以实时联动；同时优化首页白天街景的明暗层次与远景地标轮廓。',
    plan: '抽取极轻量共享模块 theme.js / theme.css 与 scene-theme.js，通过 localStorage 键 yoru-store-theme、storage 事件和自定义事件 yoru:themechange 广播主题变化，各页面各自消费材质与调色板。',
    flow: ['共享状态模型设计', '像素开关组件封装', '街景昼夜材质映射', '3 段分片发布 10 文件', '28 项哈希 + 390/1440 验收'],
    prompt: `目标：实现跨 4 个静态页面的昼夜主题持久化与跨标签同步。\n要求：\n- theme.js 必须在 <head> 中首屏绘制前读取 yoru-store-theme，避免夜间默认画面闪白。\n- 监听 window storage 与 pageshow 事件，确保浏览器后退（bfcache）及多标签页状态一致。\n- 3D 街景与展厅监听 yoru:themechange 增量更新材质，不销毁 WebGL 上下文。\n- 生成仅包含 10 个变更文件的增量发布清单与双域名哈希校验脚本。`,
    verify: '主域名与 www 共 28 项文件哈希校验通过，解析服务健康检查返回 200 / ok，Nginx 配置测试通过；390 / 1440px 浏览器验证四个页面切换、刷新记忆、二维码渲染与零控制台异常。',
    pitfalls: '1) 移动端白天模式下天空较亮导致左上角标题可读性下降——针对 html[data-theme=light] 单独调校顶部渐变遮罩；2) 历史静态页二维码路径差异导致资源 404——通过增量清单补齐并哈希核验一致。',
    delivery: '10 文件分 3 段安全交付，支持校验后一键回退；原有 APK、解析服务与 TLS 配置零受影响。',
    images: [
      { src: '../assets/evidence/home-light.jpg', caption: '昼夜切换后白天街景渲染验收' },
      { src: '../assets/evidence/noise-light.jpg', caption: '三楼展厅继承白天主题 PNG 导出' }
    ]
  },
  {
    id: 'case-c',
    code: 'CASE C',
    title: '从参考视频到 3D 雨夜街景与二楼雨夜工作台',
    date: '2026-11-04 / 11-21',
    tag: '视频抽帧 · 视觉对比迭代',
    summary: '把视觉参考拆解为镜头角度、灯光比例、材质与交互坐标，通过“实现 → 截图对照 → 偏差修正”的多轮 AI 视觉迭代打磨空间体验。',
    demand: '让个人网站拥有辨识度极高的雨夜便利店 3D 街景和二楼雨夜工作台，同时保持无外部 CDN 依赖（本地 Three.js r180）、可降级、支持减少动态效果与手机端流畅交互。',
    plan: '先对参考视频抽帧分析构图、色温、雨幕层次与动效节奏；再分模块构建楼体、灯光、门户射线命中与防误触拖动逻辑；二楼工作台则统一 900 × 563 设计坐标系对齐底图、手机视频、窗面雨痕与点击命中区。',
    flow: ['参考视频抽帧拆解', 'Three.js / 坐标舞台搭建', '多视角自动截图', '人眼 + 多模态对比调优', '无脚本 & 降级动效验收'],
    prompt: `视觉复刻与交互约束：\n1. 根据抽帧分析还原暖灯与冷雨夜色温反差，建筑与光源静态部分关闭阴影每帧重算以保帧率。\n2. 门户交互必须区分“拖动旋转视角（位移 > 7px）”与“点击进门”，并支持 Esc 中断镜头推进恢复初始视角。\n3. 二楼工作台桌面底图、手机视频矩阵投影与四处物件点击热区共用 900 × 563 坐标系，保证任意视口缩放不漂移。`,
    verify: '本地 Chrome 在 1440 / 1280 / 390 / 320px 下验证首屏构图、拖动防误触、键盘方向键、历史返回、prefers-reduced-motion 与禁用 JS 降级可读性，并留存截图与交互录屏。',
    pitfalls: '1) 早期海报展台在 1296 × 720 矮屏笔记本会把缩略图挤出首屏——按可用视口高度重新约束桌面舞台比例；2) 3D 场景移动端口袋尺寸里文字容易遮挡店面——为 360px / 640px 断点单独收束字号与天气卡宽度。',
    delivery: '完整沉淀为本站「夜灯街区 · 沉浸模式」（/street/）与「二楼雨夜工作台」（/studio/），成为高记忆点的视觉资产。',
    images: [
      { src: '../assets/evidence/workbench-desktop.jpg', caption: '二楼雨夜工作台桌面验收截图（900×563 统一坐标系）' },
      { src: '../assets/evidence/home-dark.jpg', caption: 'Three.js 本地 r180 雨夜便利店街景' }
    ]
  },
  {
    id: 'case-d',
    code: 'CASE D',
    title: '为 AI 可持续接手而写的六份工程基线文档',
    date: '2026-11-21',
    tag: 'AI-First 文档架构 · 36 处链接核验',
    summary: '先于新功能改造建立“需求 / 路线 / 架构 / 选型 / 数据模型 / 开发日志”六份短文档，让不同 AI 会话都能零猜测接续开发。',
    demand: '项目跨越多轮迭代与多个页面后，单靠聊天上下文容易丢失字段约定、主题存储键和发布白名单边界。需要一套写给维护者与接手 AI 的最小高密度文档体系。',
    plan: '以 README 为总入口，按职责拆分为 6 份单屏可读的文档：requirements（可观察验收条件 R1–R7）、roadmap（分阶段优先级）、architecture（模块边界）、tech-stack（重审条件）、data-model（跨页读写字段）、devlog（区分本地核对与公网证据）。',
    flow: ['源码全量扫描', '提炼 R1–R7 验收表', '绘制字段读写映射', '交叉链接静态核验', '明确本地 vs 公网证据边界'],
    prompt: `任务：为现有个人站点建立“让下一位 AI 5 分钟可接手”的项目文档体系。\n原则：\n- 不写空泛口号，只记录从源码可核对的事实、约束与已知缺口。\n- 必须显式区分“本地核对结果”、“浏览器模拟结果”与“公网发布验收结果”，绝不混为一谈。\n- 所有相对路径必须经脚本逐条核验存在。`,
    verify: '36 处相对文档与源码链接 100% 定位通过；静态核对确认 3 个楼层入口、4 页主题脚本、技能分支与作品锚点、Android JSON 清单与页面下载链接完全对应，并诚实记录两处已知待补项。',
    pitfalls: '1) 核对中发现产品页 APK 链接直接写在 HTML 中，只改 android.json 不会自动同步——显式写入 data-model 与 roadmap 防踩坑；2) 发现首页错误降级层漏列二楼入口——列入路线并在本次升级的 /street/ 中顺手补齐。',
    delivery: '六份文档直接成为本次升级「数字分身」RAG 知识库的一手结构化语料，实现文档到智能问答的闭环。',
    images: []
  },
  {
    id: 'case-e',
    code: 'CASE E',
    title: 'videoPick 全栈多端与 AI 协同开发',
    date: '2026-10 / 11',
    tag: 'SwiftUI · Flutter · RN · Compose · FastAPI',
    summary: '围绕同一套媒体解析与预览流程，用 AI 辅助完成多端客户端与 FastAPI 解析后端的对照实现、错误处理与发布验证。',
    demand: '把视频与图文链接解析、媒体预览和下载反馈做成一条清晰可控的个人工具链，并在原生 iOS、跨端框架与 Android 原生之间验证一致的状态表达，同时提供无需安装的 iOS 网页轻量版。',
    plan: '先统一状态机（空闲 → 解析中 → 预览确认 → 下载反馈 / 异常回退），iOS 端采用 MVVM + Actor 隔离并发服务，后端用 FastAPI 可扩展处理器承接解析，并通过独立下载页提供 Android APK（含 SHA-256 校验与二维码）及 iOS 轻量版入口。',
    flow: ['统一交互状态机', 'FastAPI 解析模块', '多端并行实现与对照', '二维码与校验清单生成', '健康检查与可用性核验'],
    prompt: `设计约束：\n- 无论 SwiftUI、Flutter、React Native 还是 Jetpack Compose，都必须清楚表达“等待 / 预览 / 成功 / 失败回退”四态。\n- iOS 服务层用 Swift Actor 隔离并发状态，避免 UI 主线程竞态。\n- 下载页必须展示版本号、包体积与 SHA-256 摘要，并区分 Android APK 与 iOS Safari 轻量版指引。`,
    verify: 'Android APK v1.1.1（71.0 MiB）SHA-256 与页面声明、二维码目标一致；双域名解析服务健康检查返回 200 / ok；概念演示状态机在无真实文件写入下完整闭环。',
    pitfalls: '1) 微信内置浏览器拦截 APK 直接下载——增加环境检测与“右上角在浏览器打开”引导提示；2) 局域网预览与正式域名地址容易混用——为 ios-lite.js 增加严格的配置校验逻辑，默认回落至规范公网入口。',
    delivery: '线上稳定运行于一楼入口 /site/，开源代码托管于公开 GitHub 仓库（mhqamx/videoPick）。',
    images: []
  }
];

export const REPLAY_SESSIONS = [
  {
    id: 'replay-noise',
    title: '会话回放 01 · 三楼噪音乐园 5 段发布与 28 项验收',
    meta: '2026-11-17 · 4 个角色协作 · 已脱敏',
    steps: [
      {
        role: 'Planner',
        badge: '规划拆解',
        tool: 'plan_whitelist',
        title: '锁定 8 文件白名单与回退策略',
        log: '只纳入 noise-floor.js, noise/*, portal.js, scene.js, style.css, index.html。\n明确排除 .local/、output/、preview.py 与文档目录；设定首页最后原子替换。',
        status: '通过人工确认'
      },
      {
        role: 'Coder',
        badge: '实现与集成',
        tool: 'edit_module',
        title: '接入三楼门面、射线门户与主题同步',
        log: 'noise-floor.js 复用共享 createPortal() 控制器；noise.js 监听 yoru:themechange，切换昼夜保留当前形态、混沌值与呼吸节奏。',
        status: '本地编译与模块导入通过'
      },
      {
        role: 'Release',
        badge: '分段传输',
        tool: 'chunked_transfer_sha256',
        title: '5 段传输发布包并核验完整 SHA-256',
        log: 'part 1/5 .. 5/5 合并完成 -> sha256 match OK\n旧版文件已归档至备份目录，生成 --rollback 校验回退脚本。',
        status: '安装自检 100% 匹配'
      },
      {
        role: 'Verifier',
        badge: '公网校验',
        tool: 'verify_dual_domain_hash',
        title: '双域名 30 项静态文件哈希 + API 健康检查',
        log: '主域名 15/15 SHA-256 一致；www 域名 15/15 SHA-256 一致；\n解析服务双域名健康检查返回 HTTP 200 / ok。',
        status: '30/30 + 2/2 PASS'
      },
      {
        role: 'Verifier',
        badge: '浏览器 QA',
        tool: 'playwright_multi_viewport',
        title: '1440 / 390 / 320px 28 项端到端验收',
        log: '检查项：跨标签主题同步、三形态权重切换、散开交互、声音默认静音、light/dark PNG 导出、3D 门板射线命中、Esc 取消进门、零横向溢出、零 JS/WebGL 异常。',
        status: '28/28 PASS · 交付闭环'
      }
    ]
  },
  {
    id: 'replay-workbench',
    title: '会话回放 02 · 二楼雨夜工作台坐标对齐与交互精调',
    meta: '2026-11-21 · 本地分支迭代 · 已脱敏',
    steps: [
      {
        role: 'Planner',
        badge: '视觉解构',
        tool: 'coordinate_spec',
        title: '建立 900 × 563 统一舞台坐标系',
        log: '将雨夜工作台底图、手机内嵌街景短片（matrix3d 透视对齐）、右上角窗玻璃雨痕遮罩与四件作品点击热区绑定到同一 artboard 坐标。',
        status: '设计坐标锁定'
      },
      {
        role: 'Coder',
        badge: '动效与无障碍',
        tool: 'implement_showcase',
        title: '联动镜头、灯光光斑、键盘导航与无脚本降级',
        log: '选中手机 / 硬盘 / 笔记本 / 工具书时同步平移缩放舞台与暖灯光斑；页面离开视口或切后台自动暂停视频与雨痕绘制。',
        status: '交互状态机完成'
      },
      {
        role: 'Human Gate',
        badge: '体验复核',
        tool: 'ux_review_fix',
        title: '发现冗余滚动卡与开关遮挡，果断做减法',
        log: '评审后移除作品笔记与技能树之间的滚动卡片，将像素昼夜开关固定在二楼右上角，避免滚动时迷失控制入口。',
        status: '体验精简完成'
      },
      {
        role: 'Verifier',
        badge: '多尺寸验证',
        tool: 'chrome_viewport_check',
        title: '1280 / 390 / 320 / 667px 回归验收',
        log: '验证四件实物点选、横滑、方向键、历史返回、技能锚点跳转、reduced-motion 与禁用 JS 阅读。',
        status: '本地回归通过'
      }
    ]
  },
  {
    id: 'replay-docs',
    title: '会话回放 03 · 六份 AI 交接文档与一致性审计',
    meta: '2026-11-21 · 文档基线建立 · 已脱敏',
    steps: [
      {
        role: 'Researcher',
        badge: '源码盘点',
        tool: 'scan_routes_and_keys',
        title: '盘点 4 个路由、跨页存储键与发布清单',
        log: '提取 localStorage(yoru-store-theme)、sessionStorage(night-store-arrival / yoru-wuhan-weather-v1)、门户 ID(shop/studio/noise) 与 Android 下载清单字段。',
        status: '字段映射完成'
      },
      {
        role: 'Architect',
        badge: '结构化沉淀',
        tool: 'write_six_docs',
        title: '撰写需求 / 路线 / 架构 / 选型 / 数据模型 / 日志',
        log: '每份文档控制在 1–2 屏内，直指“谁负责读写、怎样判断达标、何时重审选型”，并在 README 建立统一入口。',
        status: '6 份文档生成'
      },
      {
        role: 'Verifier',
        badge: '一致性审计',
        tool: 'audit_links_and_drift',
        title: '核验 36 处链接并暴露两处历史缺口',
        log: '36/36 相对路径存在；发现 1) 首页错误层缺二楼入口；2) product HTML 与 android.json 存在双源维护风险 -> 显式写入路线图待办。',
        status: '审计通过 · 零隐瞒'
      }
    ]
  }
];

export const STACK_MATRIX = [
  {
    category: 'planning',
    task: '架构设计 / 任务拆解 / 边界定义',
    tier: '强推理旗舰模型',
    reason: '长程约束保持能力强，能在写代码前暴露跨页状态冲突与回退盲区',
    cost: '中高（低频高杠杆）',
    gate: '人工裁决 + 验收清单（R1–R7）'
  },
  {
    category: 'coding',
    task: '核心功能编码 / 状态机 / 并发封装',
    tier: '高代码精度模型',
    reason: '对 Swift / JS / Python 边界条件与模块化修改稳定，减少幻觉 API',
    cost: '中',
    gate: '模块化拆分 + 静态/运行核验'
  },
  {
    category: 'visual',
    task: '3D 街景复刻 / 昼夜配色 / 响应式精调',
    tier: '多模态视觉模型',
    reason: '可直接对照参考视频抽帧与多尺寸实际截图，指出遮挡、溢出与对比度问题',
    cost: '中',
    gate: '320 / 390 / 1440px 截图对比'
  },
  {
    category: 'docs',
    task: '长上下文项目审计 / AI 交接文档',
    tier: '长窗口分析模型',
    reason: '一次通读全部 HTML/JS/CSS 与发布记录，精准提取跨文件字段与链接漂移',
    cost: '中低',
    gate: '36 处相对路径脚本核验'
  },
  {
    category: 'review',
    task: '发布前审查 / 脱敏检查 / 回退演练',
    tier: '独立评审 Agent（交叉模型）',
    reason: '避免“自己写自己审”的盲点，专门挑白名单越界、隐私泄露与未验证声明',
    cost: '低',
    gate: '白名单核对 + 隐私边界检查'
  },
  {
    category: 'batch',
    task: '批量 QA 脚本 / 哈希比对 / 常规问答',
    tier: '低延迟低成本快模型',
    reason: '结构明确、确定性高，用低成本模型快速执行并把结果交给确定性脚本校验',
    cost: '极低',
    gate: '确定性断言（SHA-256 / HTTP 200）'
  }
];

export const ORCHESTRATION_PATTERNS = [
  {
    id: 'single',
    name: '单 Agent 闭环',
    badge: '小范围精准修改',
    nodes: ['明确单文件目标', '阅读上下文', '最小化修改', '局部自检'],
    when: '修复单个 CSS 断点、补充文案、调整特定参数等低耦合任务。',
    realCase: '二楼移除滚动卡片并固定右上角昼夜开关（2026-11-21）。'
  },
  {
    id: 'master-worker',
    name: '主从协同（Planner → Workers → Reviewer）',
    badge: '跨页面 / 多模块重构',
    nodes: ['Planner 拆契约', 'Workers 分工编码', 'Reviewer 独立审查', '人类拍板合并'],
    when: '需要跨多个页面保持主题、交互与数据结构一致的中大型升级。',
    realCase: '本次 AI 控制室双层结构升级，以及全站昼夜主题改造（Case B）。'
  },
  {
    id: 'fanout',
    name: '并行扇出（Parallel Fan-Out）',
    badge: '多端 / 多视角并行',
    nodes: ['统一状态契约', '并发拆分多端/多维度', '统一接口对齐', '汇总对比取舍'],
    when: '同一个产品想法需要在多平台验证，或同时从多个尺寸/角度做验收审计。',
    realCase: 'videoPick 的多端对照实现，以及 1440/390/320px 多视口同时巡检。'
  },
  {
    id: 'pipeline',
    name: '验证门禁流水线（Verification Pipeline）',
    badge: '生产发布必经链路',
    nodes: ['白名单打包', '分段传输', 'SHA-256 校验', 'Playwright 验收', '保留一键回退'],
    when: '任何准备上线到公网 ECS 的变更——宁可慢一步，绝不无验证裸推。',
    realCase: '三楼噪音乐园 2026-11-17 线上发布（30 项哈希 + 28 项浏览器验收）。'
  }
];

export const RELEASES = [
  {
    date: '2026-11-26',
    env: '本地升级预览',
    name: 'AI 控制室双层架构升级（本次预览）',
    files: '新增控制室 / 分身 / 案例 / 策略 / 实验室 / 运维 / 笔记 + 保留 /street/',
    checks: '本地全路由与多视口浏览器验收',
    rollback: '本地工作区未触碰线上 ECS',
    status: 'preview'
  },
  {
    date: '2026-11-21',
    env: '本地分支',
    name: '二楼雨夜工作台 + 液态玻璃动效 + 六份 AI 交接文档',
    files: 'studio/* + liquid-glass.* + docs/personal-site/*（6 份文档）',
    checks: '1440 / 1280 / 390 / 320px 本地 Chrome 验收 + 36 处文档链接核对',
    rollback: 'Git 分支隔离（codex/studio-showcase）',
    status: 'local'
  },
  {
    date: '2026-11-17',
    env: '公网线上',
    name: '三楼噪音乐园上线',
    files: '增量 8 个公开文件（5 段云助手传输）',
    checks: '双域名 30 项 SHA-256 + 2 项 API 200 + 28 项 Playwright（320/390/1440）',
    rollback: '已保留校验回退包（--rollback）',
    status: 'live'
  },
  {
    date: '2026-11-13',
    env: '公网线上',
    name: '全站昼夜主题开关与黄鹤楼夜景',
    files: '增量 10 个公开文件（3 段传输）',
    checks: '双域名 28 项 SHA-256 + 解析服务 200 + 390/1440 跨页记忆验收',
    rollback: '已保留校验回退包（--rollback）',
    status: 'live'
  },
  {
    date: '2026-11-06',
    env: '公网线上',
    name: '二楼工作室动态铺设动画',
    files: '增量 3 个公开文件（studio/*）',
    checks: '双域名 26 项 SHA-256 + 桌面与窄屏浏览器验收',
    rollback: '已保留上一版文件与校验回退脚本',
    status: 'live'
  },
  {
    date: '2026-11-05',
    env: '公网线上',
    name: '雨夜入口与二楼个人工作室基础版',
    files: '全站 26 文件清单，首次规范缓存头 no-cache + ETag',
    checks: '26 文件哈希 + 320/390/430px 触屏模拟验收',
    rollback: '已保留完整 22 文件旧版备份与回退脚本',
    status: 'live'
  }
];

export const QA_CHECKS_28 = [
  '白天开关同步画面与持久化', '主题切换保留作品编辑状态', '刷新保留夜晚主题', '工作室继承主题',
  '跨标签切换同步展厅渲染', '初生形态切换', '散开交互', '暂停停止时间',
  '声音默认关闭', '用户操作开启声音', '纯净模式', 'light 主题 PNG 导出',
  'dark 主题 PNG 导出', '桌面三楼门标可见', '取消进门恢复首页', '三楼实际门板点击进入展厅',
  '首页白天进入展厅继承主题', '展厅 390 无水平溢出', '展厅 390 控制面板在视口内', '首页 390 三楼文字入口',
  '手机 390 进门流程', '展厅 320 无水平溢出', '展厅 320 控制面板在视口内', '首页 320 三楼文字入口',
  '手机 320 进门流程', '原有 studio 门户与主题开关', '原有 site 门户与主题开关', '无 JavaScript / WebGL 着色错误'
];

export const NOTES = [
  {
    id: 'ai-handoff-docs',
    title: '怎样写一份让 AI 能直接接手的项目文档',
    date: '2026-11-21',
    readTime: '4 min',
    tags: ['文档工程', 'Context Engineering', '可维护性'],
    lead: '当一个项目开始跨越多轮 AI 会话维护时，最容易失控的不是代码行数，而是“隐性约定”——比如某个 localStorage 键名、哪些目录绝不能上线、哪些验证只在本地做过。',
    sections: [
      {
        h: '1. 把长文档拆成 6 个单职责入口',
        p: '我在云轩小站里把文档拆成了需求、路线、架构、技术选型、数据模型与开发日志六份短文件，每份只回答一个问题。新 Agent 接手时不用猜，先从需求找验收条件，再从架构与数据模型定位读写位置。'
      },
      {
        h: '2. 诚实标注“证据边界”',
        p: '本地 Chrome 的 390px 模拟不等于 iPhone 真机实测；本地分支的验收也不等于公网已发布。文档里把“本地核对 / 尺寸模拟 / 公网发布”分开记日期，后续 AI 就不会基于过期假设做错误判断。'
      },
      {
        h: '3. 把已知缺口写进文档，而不是藏起来',
        p: '比如审计时发现产品页 HTML 和 android.json 存在双源维护，立刻写入数据模型与路线图。这样下一次换包时，AI 读到提示就会主动双向比对 SHA-256。'
      }
    ],
    related: [{ label: '查看案例 D 详情', href: '../cases/#case-d' }, { label: '问问数字分身', href: '../ask/' }]
  },
  {
    id: 'multi-agent-release',
    title: '多 Agent 协作发布：从分段传输、SHA-256 校验到一键回退',
    date: '2026-11-17',
    readTime: '5 min',
    tags: ['发布工程', 'SHA-256', 'Playwright'],
    lead: 'AI 写代码很快，但越快越需要确定性的发布护栏。我的原则很简单：没有经过自动化验证的 AI 产出，绝不直接上线。',
    sections: [
      {
        h: '1. 白名单而不是黑名单',
        p: '工作区里有本地日志、验收截图、预览脚本与草稿文档。每次发布只按当次增量白名单打包（例如三楼上线仅 8 个文件，昼夜改造仅 10 个文件），天然隔离脏文件。'
      },
      {
        h: '2. 分片传输 + 哈希门禁 + 首页最后替换',
        p: '通过云助手发布遇到命令长度上限时，把安装脚本拆成 3–5 段传输，服务器合并后先比对完整包 SHA-256 才运行；先落盘新静态资源，最后才替换入口 HTML，并提前保存旧文件与 --rollback 脚本。'
      },
      {
        h: '3. 上线不是结束，双域名校验 + 浏览器巡检才是',
        p: '三楼上线后自动核对了主域名与 www 共 30 项文件哈希和 2 项 API 健康检查，并用 Playwright 在 1440 / 390 / 320px 跑完 28 项真实交互检查，才算完成交付。'
      }
    ],
    related: [{ label: '查看案例 A 详情', href: '../cases/#case-a' }, { label: '查看站点运维面板', href: '../status/' }]
  },
  {
    id: 'model-routing',
    title: '我的模型路由与成本控制原则',
    date: '2026-11-26',
    readTime: '4 min',
    tags: ['模型路由', '成本控制', 'Agent 编排'],
    lead: '把所有任务都丢给最贵的模型，既浪费预算也拖慢反馈速度；反过来用小模型做架构决策，又会在后期付出成倍返工成本。',
    sections: [
      {
        h: '1. 按“决策杠杆”而不是“字数”选模型',
        p: '需求拆解、跨页状态设计与风险审查属于高杠杆环节，用强推理模型把边界一次想透；生成哈希校验脚本、批量检查项或简单问答，则交给低延迟低成本模型配合确定性脚本完成。'
      },
      {
        h: '2. 用独立视角做交叉审查',
        p: '编码 Agent 容易对自己的实现产生盲区。把“审查隐私边界、白名单越界和未验证断言”拆给独立的 Reviewer 步骤，能提前拦截大部分低级失误。'
      },
      {
        h: '3. 面向公众的 AI 能力必须先设护栏与降级',
        p: '比如本站的数字分身：默认支持纯本地知识库零成本演示；未来接入线上大模型 API 时，也会内置每日预算上限、限流、提示词注入拦截与超额自动降级为“回放 + FAQ”。'
      }
    ],
    related: [{ label: '查看模型路由矩阵', href: '../stack/' }, { label: '体验数字分身路由', href: '../ask/' }]
  },
  {
    id: 'ai-3d-pitfalls',
    title: 'AI 写 Three.js 3D 场景踩过的坑与视觉验收',
    date: '2026-11-13',
    readTime: '4 min',
    tags: ['Three.js', 'WebGL', '视觉迭代'],
    lead: '纯靠文字让 AI 写 3D 场景很容易出现“代码没错但画面不对”：灯光过曝、门标挡字、手机端掉帧或拖动误触进门。',
    sections: [
      {
        h: '1. 先抽帧量化，再写代码',
        p: '复刻雨夜街景时，先把参考视频抽帧，把冷暖光比、雾效浓度、建筑轮廓和雨线密度变成可核对的视觉目标，而不是泛泛地说“好看一点”。'
      },
      {
        h: '2. 把交互边界写成硬规则',
        p: 'OrbitControls 旋转与点击开门天然冲突：明确规定指针位移超过 7px 视为拖动而非点击、多指缩放直接取消点击、开门中按 Esc 必须完整还原相机与按钮状态。'
      },
      {
        h: '3. 用截图与坐标系兜底',
        p: '每次调整都在 1440 / 390 / 320px 下自动截昼夜两套图；二楼工作台则直接引入 900 × 563 统一坐标系，彻底消除不同窗口比例下的热区漂移。'
      }
    ],
    related: [{ label: '查看案例 C 详情', href: '../cases/#case-c' }, { label: '进入夜灯街区体验', href: '../street/' }]
  },
  {
    id: 'ios-to-ai-native',
    title: 'iOS 开发者转向 AI-Native 工作流的实践',
    date: '2026-11-26',
    readTime: '4 min',
    tags: ['iOS / macOS', 'AI-Native', '个人放大'],
    lead: 'iOS / macOS 工程训练给了我对状态机、并发隔离、交互手感与边缘降级的执念——这些能力在 AI 时代不仅没过时，反而成了驾驭多 Agent 的底层护城河。',
    sections: [
      {
        h: '1. 从“手写每行代码”到“设计契约与验证门禁”',
        p: '以前做客户端讲究 MVVM、Actor 隔离和 XCTest；现在用 AI 协作，我把同样的工程洁癖迁移到了任务拆解、跨页数据模型、Playwright 自动验收与回退机制上。'
      },
      {
        h: '2. 把个人产能放大到全栈交付',
        p: '依靠多 Agent 协作，我可以独立串起 SwiftUI / Flutter / Compose 客户端、FastAPI 服务、Three.js 3D 交互、静态站部署与自动化 QA——从“单端开发者”走向“产品级交付者”。'
      },
      {
        h: '3. 保留端侧与隐私敏感度',
        p: '无论是 LocalPhotoBackup 的纯本地相册导出，还是探索 Core ML / 端侧小模型，我都坚持最小权限与隐私优先，让技术真正服务于可控、安心的体验。'
      }
    ],
    related: [{ label: '逛逛二楼工作室', href: '../studio/' }, { label: '探索 AI 实验室', href: '../lab/' }]
  }
];

export const KNOWLEDGE_CHUNKS = [
  {
    id: 'k-bio',
    title: '作者定位与核心能力',
    source: '4F · AI 控制室',
    href: '../ai/',
    keywords: ['你是谁', '定位', '介绍', '背景', 'ios', 'macos', 'ai', '能力', '关键词', '编排', '验证', '交付', '独立开发'],
    content: '作者是 iOS 出身的 AI-Native 独立开发者，核心能力集中在三个关键词：编排（拆解任务、模型路由与多 Agent 分工）、验证（Playwright 多尺寸验收、SHA-256 哈希核验与可追溯日志）、交付（从需求规划到上线回退的全链路闭环）。代表公开作品包括云轩小站三层夜灯商店、videoPick、LocalPhotoBackup、iOS 学习实验室与 Combine 图书馆。'
  },
  {
    id: 'k-noise-release',
    title: '三楼噪音乐园上线与 28 项自动验收',
    source: '案例 A · 三楼噪音乐园',
    href: '../cases/#case-a',
    keywords: ['三楼', '噪音', '乐园', '发布', '上线', '部署', '验收', 'playwright', '哈希', 'sha256', '回退', '分段', '云助手'],
    content: '2026-11-17 上线的三楼「噪音乐园」由 8,400 个 0 与 1 粒子构成呼吸雕塑。发布采用 8 文件严格白名单，经云助手分 5 段传输并在服务器合并核对 SHA-256 后安装，首页最后替换且保留一键校验回退包（--rollback）。上线后完成双域名 30 项静态文件哈希校验、2 项解析服务健康检查，以及 1440 / 390 / 320px 下 28 项 Playwright 浏览器自动验收（零 JS/WebGL 错误）。'
  },
  {
    id: 'k-daylight',
    title: '全站昼夜主题改造与跨页同步',
    source: '案例 B · 昼夜主题改造',
    href: '../cases/#case-b',
    keywords: ['昼夜', '主题', '开关', '同步', '黄鹤楼', '夜间', '白天', 'localstorage', 'yoru-store-theme', '跨标签'],
    content: '2026-11-13 完成全站昼夜主题改造，在首页、videoPick、二楼工作室与三楼展厅共享像素办公室开关与 localStorage 键 yoru-store-theme，通过 storage 事件与自定义事件 yoru:themechange 实现跨页面刷新记忆与跨标签页实时联动，并补齐了街景白天材质与黄鹤楼夜间轮廓灯。本次增量 10 个文件分 3 段发布，双域名 28 项哈希校验全部通过。'
  },
  {
    id: 'k-3d-street',
    title: '3D 夜灯街景复刻与二楼雨夜工作台',
    source: '案例 C · 3D 街景与工作台',
    href: '../cases/#case-c',
    keywords: ['3d', 'three', '街景', '便利店', '雨夜', '视频', '抽帧', '工作台', '沉浸', '门户', '防误触'],
    content: '3D 夜灯街景使用本地 Three.js r180（无外部 CDN），先对参考视频抽帧分析光影与构图，再通过多轮截图视觉对比迭代打磨。门户支持点击门板/门牌/文字入口一致跳转、超过 7px 拖动防误触、Esc 取消进门与无脚本降级。二楼雨夜工作台用 900 × 563 统一坐标系对齐桌面底图、手机内嵌街景短片、窗面雨痕与四件实物点击区域。现在整个 3D 街景作为「沉浸模式」完整保留在 /street/。'
  },
  {
    id: 'k-docs',
    title: '为 AI 交接而写的六份工程文档',
    source: '案例 D · AI 交接文档体系',
    href: '../cases/#case-d',
    keywords: ['文档', '六份', '交接', '接手', '维护', '需求', '架构', '数据模型', '开发日志', '路线'],
    content: '2026-11-21 在 docs/personal-site/ 下建立了六份面向维护者与接手 AI 的短文档：需求（R1–R7 可观察验收条件）、实施路线、架构、技术选型、数据模型与开发日志，共 36 处相对路径全部静态核验通过。文档严格区分“本地核对”、“浏览器尺寸模拟”与“公网发布验收”，并主动暴露双源维护等已知风险。'
  },
  {
    id: 'k-videopick',
    title: 'videoPick 多端架构与分发体验',
    source: '案例 E · videoPick',
    href: '../cases/#case-e',
    keywords: ['videopick', '视频', '图文', '解析', 'swiftui', 'flutter', 'react native', 'compose', 'fastapi', 'apk', '轻量版', '多端'],
    content: 'videoPick 是围绕视频与图文解析、媒体预览和下载反馈搭建的个人全栈项目。客户端先后以 SwiftUI、Flutter、React Native、Jetpack Compose 对照实现，围绕 MVVM 组织状态，iOS 用 Swift Actor 隔离服务；后端使用 Python + FastAPI 可扩展模块处理解析。一楼页面（/site/）提供带 SHA-256 校验与二维码的 Android 测试版 APK 及免安装的 iOS Safari 网页轻量版入口。'
  },
  {
    id: 'k-other-projects',
    title: 'LocalPhotoBackup、iOS 实验室与 Combine 图书馆',
    source: '二楼 · 个人工作室',
    href: '../studio/',
    keywords: ['localphotobackup', '相册', '备份', '硬盘', 'imagecapturecore', 'combine', '图书馆', '实验室', 'runtime', '作品', '项目', '做过'],
    content: '除云轩小站与 videoPick 外，二楼工作室还展示了三件公开自研/学习作品：1) LocalPhotoBackup：macOS SwiftUI + ImageCaptureCore 本地相册导出工具，按媒体类型和日期归档到电脑或硬盘，不上传云端；2) iOS 学习实验室：用 OC / Swift / SwiftUI 三组独立工程验证 Runtime、RunLoop、内存与并发；3) Combine 图书馆：练习搜索防抖、请求切换取消与离线/超时故障恢复。'
  },
  {
    id: 'k-stack',
    title: 'AI 工具链、模型路由与编排策略',
    source: 'AI 调度策略 · /stack/',
    href: '../stack/',
    keywords: ['模型', '路由', '策略', 'agent', '编排', '成本', '工具链', 'mcp', 'skill', '规则', '原则', '翻车', '修正'],
    content: '模型选择遵循“按决策杠杆路由”：架构与任务拆解用强推理模型，视觉复刻用多模态截图对照，批量 QA 脚本与简单问答用低成本快模型，并用独立评审视角做隐私与白名单交叉检查。核心原则是“AI 生成，人来判断；没有验证的产出不上线；每次发布先备回退”。典型翻车修正包括：手机端 3D 门标遮挡导航（增加避让盒）、矮屏海报溢出首屏（按视口高度重算舞台）、脚本超长（改为 5 段传输 + SHA-256 校验）。'
  }
];
