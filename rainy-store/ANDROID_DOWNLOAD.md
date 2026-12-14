# Android 下载与扫码安装

下载模块位于本地 `/site/` 介绍内容底部。当前采用 **ECS 静态 APK + 本地页面预览**：APK 已上传，页面改动尚未发布到线上，也没有推送 GitHub。

## 当前入口

- APK：<https://maxfreedooom.cn/downloads/android/videopick-1.1-debug-917a9911c5f0.apk>
- 版本：1.1 Debug，versionCode 2，Android 8.0+。
- 文件：74,534,792 字节（页面约 71.1 MB）。
- SHA-256：`917a9911c5f0f24850917f4c21991291aca90d819b3834ddf816f9618ed244c7`。
- 包内解析地址已确认是 `https://maxfreedooom.cn/videopick-api/resolve`。

电脑打开本地页面，手机扫描页面底部二维码后直接下载 ECS APK，不需要与电脑同一 Wi-Fi，也不依赖 GitHub。微信内请点「··· → 在浏览器打开」。下载完成后在浏览器下载列表打开 APK，按系统提示安装。当前仍为 Debug 测试签名；与旧版签名不同或版本更低时可能不能覆盖安装，请先保留旧版和数据，不要直接卸载。

## 本地预览与配置

双击 `启动手机预览.command`，电脑会打开当前局域网地址。当前二维码直达公网 APK，因此手机无需能访问这个局域网页面。电脑换网络后请重启预览。

原 `启动预览.command` 仍可用于只在电脑上查看页面。预览需通过 HTTP 启动，不要直接双击 HTML。

`downloads/android.json` 为当前配置；相对 URL 以该 JSON 所在目录为基准，外部地址必须是 HTTPS。

- `android-ecs.json`：当前新包的 ECS 配置备份。
- `android-local.json`：同一新包的本地下载配置。复制为 `android.json` 后，二维码指局域网页面，手机需要同一 Wi-Fi。
- `android-github.json`：此前试用的旧版 GitHub 包配置，仅保留作记录，不是当前入口。
- `qrTarget: "apk"`：二维码直达 APK；删除该字段后二维码指当前下载页。以后发布网站并希望固定二维码入口时，应删除该字段，不能只替换 `url`。

## 重新构建与准备包

在 videoPick 的 `android/` 中用 JDK 17 构建：

```bash
./gradlew :app:assembleDebug --console=plain
```

然后在本站点目录执行（替换本机路径）：

```bash
python3 prepare_android.py \
  --apk /path/to/videoPick/android/app/build/outputs/apk/debug/app-debug.apk \
  --build-tools /path/to/Android/sdk/build-tools/35.0.0
```

`apksigner` 也需要可用 Java，可先设置 `JAVA_HOME`。脚本检查签名、包名、Debug 标记、ECS 接口，读取实际版本和最低 SDK，生成带哈希的 APK 文件名、大小、SHA-256 与下载配置。日期是准备下载包的时间。**此脚本会将当前配置切回本地 APK，不会上传或发布 ECS。** 更新公网包时，应先上传并校验新文件，再原子替换配置；不要覆盖已有哈希文件名的内容。

## ECS 部署与回退

服务器文件位于静态站点根目录下的 `downloads/android/videopick-1.1-debug-917a9911c5f0.apk`。

Nginx 独立静态路由直接发送 APK，不经过 FastAPI。已设置正确 APK MIME、附件下载头、Range/断点续传、内容哈希文件的长期缓存。为限制带宽，当前 APK 最多同时 1 路 GET，每路 256 KiB/s，忙时返回 429，可稍后重试；HEAD 不占下载名额。71.1 MiB 完整下载在该上限下约需 5 分钟，实际时间取决于网络。

只新增 APK 文件及独立 Nginx 配置片段，没有发布本地页面、改变 DNS、安全组、证书或现有 API 配置。服务端独立备份目录保存原配置、原站哈希清单和回退脚本；回退流程会核对现有配置哈希，遇到后续修改则停止，并保留撤下的 APK 与配置。

本地审计：`../.local/android-download-preview-20261112/`。临时 APK 传输通道已关闭；服务器临时 APK 副本已清理，只保留正式下载目录中的一份。

## 验收边界与依赖

APK 构建、签名、服务端哈希、网页响应式与下载链路的验证记录见审计目录。尚未连接 Android 真机完成安装与功能验收，不把网页模拟验证当成真机验收。

二维码使用本地 `qrcode-generator` 1.4.4，不请求第三方二维码 API。来源：<https://github.com/kazuhikoarase/qrcode-generator>；MIT 许可保留于 `site/vendor/qrcode-LICENSE.txt`。
