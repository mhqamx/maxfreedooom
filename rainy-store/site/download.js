(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const button = $('#download-apk');
  const status = $('#download-status');
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isWeChat = /MicroMessenger/i.test(navigator.userAgent);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || !/^https?:$/.test(location.protocol);
  const lan = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
  const pageURL = new URL('./', location.href);
  pageURL.hash = 'download';
  let shareURL = pageURL.href;
  if (isIOS) {
    $('#device-note').hidden = false;
    $('#device-note').textContent = '当前提供 Android 测试版。iPhone / iPad 无法安装 APK，可使用页面下方的 iOS 网页轻量版。';
  }
  if (isWeChat) {
    $('#wechat-note').hidden = false;
  }
  function renderQR(url, direct, legacy) {
    shareURL = url;
    $('#page-address').textContent = url;
    $('#copy-page-link').hidden = false;
    $('#copy-page-link').textContent = direct ? '复制 APK 下载链接' : '复制下载页链接';
    $('#qr-description').textContent = direct ? (legacy ? '直达旧版 Android APK' : '直接下载 Android 测试版') : '打开此页，再下载 Android 版';
    $('#network-note').textContent = direct ? '无需连接电脑 Wi-Fi。微信扫码后，请在系统浏览器中打开链接下载。' : (lan ? '手机与电脑连接同一 Wi-Fi，保持电脑预览窗口开启。' : '扫码打开此下载页，再点击下载 Android APK。');
    if (!direct && loopback) {
      $('#qr-code').textContent = '手机无法访问此本机地址。请双击「启动手机预览.command」，使用打开的局域网页面。';
      $('#copy-page-link').hidden = true;
      $('#network-note').textContent = '从局域网地址打开页面后，会显示可扫码的二维码。';
    } else {
      try {
        const qr = qrcode(0, 'M');
        qr.addData(url);
        qr.make();
        $('#qr-code').innerHTML = qr.createSvgTag({cellSize:6, margin:24, scalable:true, alt:direct ? '扫码下载 Android APK' : '扫码打开 videoPick Android 下载页'});
      } catch (_) {
        $('#qr-code').textContent = '二维码暂不可用，请复制下方链接，在手机浏览器中打开。';
      }
    }
  }
  $('#copy-page-link').addEventListener('click', async () => {
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareURL);
        copied = true;
      } else {
        const input = document.createElement('textarea');
        input.value = shareURL;
        input.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(input);
        input.select();
        copied = document.execCommand('copy');
        input.remove();
        $('#copy-page-link').focus();
      }
    } catch (_) { /* Visible URL remains selectable if permission is denied. */ }
    $('#copy-status').textContent = copied ? '链接已复制。' : '未能自动复制，请长按或选中上方链接复制。';
  });
  button.addEventListener('click', event => {
    if (button.getAttribute('aria-disabled') === 'true') event.preventDefault();
    else if (isWeChat) {
      event.preventDefault();
      $('#wechat-note').scrollIntoView({block:'center'});
    } else status.textContent = '已发起下载，请查看浏览器下载列表；完成后打开 APK 安装。';
  });
  async function loadRelease() {
    const metadataURL = new URL('../downloads/android.json', location.href);
    try {
      const response = await fetch(metadataURL, {cache:'no-store'});
      if (!response.ok) throw new Error('metadata');
      const data = await response.json();
      const url = new URL(data.url, metadataURL);
      if (!(url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === location.origin))
          || url.username || url.password || !['debug', 'legacy-release'].includes(data.channel)
          || typeof data.versionName !== 'string' || !Number.isInteger(data.minSdk)
          || !Number.isSafeInteger(data.sizeBytes) || data.sizeBytes <= 0
          || !/^[a-f0-9]{64}$/.test(data.sha256) || !Number.isFinite(Date.parse(data.preparedAt))) throw new Error('invalid');
      // Local downloads must exist before enabling the button. External hosts may disallow HEAD/CORS.
      if (url.origin === location.origin) {
        const asset = await fetch(url, {method:'HEAD', cache:'no-store'});
        if (!asset.ok || Number(asset.headers.get('Content-Length')) !== data.sizeBytes
            || !/application\/(vnd\.android\.package-archive|octet-stream)/i.test(asset.headers.get('Content-Type') || '')) throw new Error('missing APK');
      }
      const legacy = data.channel === 'legacy-release';
      $('#apk-version').textContent = data.versionName + (legacy ? ' · 旧版' : ' · Debug');
      $('#apk-size').textContent = (data.sizeBytes / 1024 / 1024).toFixed(1) + ' MB';
      $('#apk-android').textContent = data.minSdk === 26 ? 'Android 8.0 及以上' : 'Android API ' + data.minSdk + ' 及以上';
      $('#apk-date').textContent = new Date(data.preparedAt).toLocaleDateString('zh-CN');
      $('#apk-date-label').textContent = legacy ? '发布包日期' : '打包日期';
      $('#apk-sha256').textContent = data.sha256;
      $('.download-label').textContent = legacy ? 'ANDROID · 旧版体验' : 'ANDROID · 测试版';
      if (legacy) {
        $('#release-note').hidden = false;
        $('#release-note').textContent = '当前暂用 GitHub 历史版本，仅用于测试扫码下载与安装流程；它不是本次接入新 ECS 的安装包，视频解析功能可能不可用。';
      }
      renderQR(data.qrTarget === 'apk' ? url.href : pageURL.href, data.qrTarget === 'apk', legacy);
      if (isIOS) {
        button.textContent = '仅支持 Android 安装';
        status.textContent = '可把此页面分享给 Android 手机。';
      } else {
        button.href = url.href;
        if (url.origin === location.origin) button.download = data.filename;
        button.setAttribute('aria-disabled', 'false');
        button.textContent = legacy ? '下载旧版 Android APK' : '下载 Android 测试版';
        status.textContent = legacy ? '通过 GitHub 下载 · 旧版仅供流程体验' : '测试版 APK · 功能仍在完善，安装步骤见下方。';
      }
    } catch (_) {
      button.removeAttribute('href');
      button.setAttribute('aria-disabled', 'true');
      button.textContent = '安装包暂不可用';
      $('#qr-code').textContent = '安装包信息暂不可用，请刷新重试。';
      $('#copy-page-link').hidden = true;
      status.textContent = '未能读取安装包，请刷新重试；本地预览请确认已准备 APK 并保持预览服务开启。';
    }
  }
  loadRelease();
})();
