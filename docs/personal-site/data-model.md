# 云轩小站数据模型

站点的数据分布在 HTML、页面脚本、发布文件和浏览器存储中。下列字段按实际读写位置列出，方便修改一端时找到另一端。

| 对象 | 结构与约束 | 写入、读取与生命周期 |
| --- | --- | --- |
| 楼层入口 | 门户 ID 为 `shop`、`studio`、`noise`。每项包含 `link`、`label`、`doors`、`center` 和命中范围。目标地址取自 `link.href`。 | 首页提供锚点和门牌，街景提供门板，门户在页面初始化时组装。三个入口均依赖 DOM 与模型配对。 |
| 入场标记 | `night-store-arrival` 存毫秒时间戳字符串。目标页用 15 秒窗口判断是否播放入场。 | 门户在跳转前写入 sessionStorage，三个目标页读取后移除。直接访问无需该标记。 |
| 主题偏好 | `yoru-store-theme` 取 `light` 或 `dark`，首次默认 `dark`。事件 `yoru:themechange` 携带 `detail.theme`。 | 主题模块写 localStorage 及根元素的 `data-theme`。跨标签页监听 storage 事件。首页和三楼各自消费主题变化。 |
| 天气读数 | `temperature` 摄氏度、`code` 天气码、`isDay` 为 0 或 1、`time` 和 `fetchedAt` 为毫秒时间戳、`offset` 为时区偏移秒数。 | 天气模块校验接口数据。武汉读数可存 sessionStorage 的 `yoru-wuhan-weather-v1`，约 15 分钟刷新，观测时间满 2 小时失效。主动定位的近似坐标与对应读数仅在页面内存中。 |
| 技能与作品 | 技能键匹配按钮的 `data-skill`。值包含 `kicker`、`title`、`description`、`points[]`、`projects[]`。每项作品引用为 `[锚点 ID, 显示名]`。 | 工作室脚本持有六个分支，多个分支可引用同一作品。作品详情由 HTML 的 `article.id` 定义。改作品 ID 时需同步该作品的所有引用。 |
| 展厅状态 | `shape` 为 0、1、2，`noise`、`breath` 为滑块归一化值，`paused`、`sound`、`scattered`、`immersive` 为开关。 | 展厅脚本管理页面内存；初始暂停随减少动态效果偏好，声音默认关闭。PNG 导出取当前渲染帧。 |

### 下载数据的两个来源

[Android 清单](../../rainy-store/downloads/android.json) 包含版本名、versionCode、包名、最低 SDK、渠道、文件名、URL、字节数、SHA-256、准备时间与二维码目标。当前[产品页](../../rainy-store/site/index.html)直接声明版本、摘要和两个 APK 链接，[二维码脚本](../../rainy-store/site/ios-lite.js)读取主按钮的实际地址生成二维码。当前 HTML 没有加载旧的 `site/download.js`。只改清单不会改变当前页面的下载目标。

发布验收时比对清单的 `url`、页面的两个链接和二维码目标，再核对版本、字节数和摘要与实际包一致。iOS 轻量版默认指向同域站点的规范地址 `https://maxfreedooom.cn/app/`。非正式域名预览可从 `site/ios-lite-local.json` 读取 `mode`、`appURL`；只有符合脚本校验的局域网配置才会覆盖默认入口。
