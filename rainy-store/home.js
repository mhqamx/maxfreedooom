const THEME_KEY = 'yoru-store-theme';
const THEME_COLORS = {
  dark: '#0b131d',
  light: '#e9eff2',
};

const THREE_BUNDLE_URLS = [
  './vendor/three/build/three.module.min.js',
  './vendor/three/build/three.core.min.js',
];

const ROUTE_PREFETCH_MAP = {
  street: [...THREE_BUNDLE_URLS, './street/', './scene.js?v=20261230-antikythera'],
  noise: [...THREE_BUNDLE_URLS, './noise/', './noise/noise.js?v=20261117-noise1'],
  // 有进馆意图时只预取页面与共享脚本，雕像网格由对应展页按需加载。
  wonders: [...THREE_BUNDLE_URLS, './wonders/'],
};

function readStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  } catch {
    return 'dark';
  }
}

function applyTheme(theme, persist = false) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  const root = document.documentElement;
  root.dataset.theme = normalized;
  root.style.colorScheme = normalized;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', THEME_COLORS[normalized]);
  }

  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    const isLight = normalized === 'light';
    toggle.setAttribute('aria-checked', isLight ? 'true' : 'false');
    const labelNode = toggle.querySelector('[data-theme-label]');
    if (labelNode) {
      labelNode.textContent = isLight ? '白昼' : '雨夜';
    }
  }

  // 同步更新横幅候选图和默认图，由浏览器按当前布局选择需要加载的那一张。
  document.querySelectorAll('[data-img-dark][data-img-light]').forEach((image) => {
    const attr = image.tagName === 'SOURCE' ? 'srcset' : 'src';
    const nextSrc = normalized === 'light' ? image.dataset.imgLight : image.dataset.imgDark;
    if (image.getAttribute(attr) !== nextSrc) image.setAttribute(attr, nextSrc);
  });

  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, normalized);
    } catch {}
  }
}

function isConstrainedNetwork() {
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData === true) return true;
  const effective = String(conn.effectiveType || '').toLowerCase();
  return effective === 'slow-2g' || effective === '2g';
}

function injectPrefetch(href) {
  if (!href || isConstrainedNetwork()) return;
  if (document.head.querySelector(`link[rel="prefetch"][href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = href;
  document.head.appendChild(link);
}

function setupThemeControls() {
  applyTheme(readStoredTheme(), false);

  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      applyTheme(current === 'light' ? 'dark' : 'light', true);
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key === THEME_KEY) {
      applyTheme(readStoredTheme(), false);
    }
  });

  window.addEventListener('pageshow', () => {
    applyTheme(readStoredTheme(), false);
  });
}

function setupDioramaBeacons() {
  const stage = document.getElementById('diorama-stage');
  if (!stage) return;
  const plaques = stage.querySelectorAll('.floor-plaque[data-floor]');
  plaques.forEach((plaque) => {
    const floor = plaque.dataset.floor;
    const activate = () => {
      stage.dataset.activeFloor = floor;
    };
    const clear = () => {
      if (stage.dataset.activeFloor === floor) {
        delete stage.dataset.activeFloor;
      }
    };
    plaque.addEventListener('pointerenter', activate);
    plaque.addEventListener('focus', activate);
    plaque.addEventListener('pointerleave', clear);
    plaque.addEventListener('blur', clear);
  });
}

function setupTwoStagePrefetch() {
  const prefetchTargets = document.querySelectorAll('[data-prefetch-3d]');
  prefetchTargets.forEach((el) => {
    // 连字符后跟数字时 dataset 不会去掉连字符，直接读取属性以匹配路由。
    const key = el.getAttribute('data-prefetch-3d');
    const urls = ROUTE_PREFETCH_MAP[key] || THREE_BUNDLE_URLS;
    const warm = () => {
      urls.forEach(injectPrefetch);
    };
    el.addEventListener('pointerenter', warm, { once: true, passive: true });
    el.addEventListener('focus', warm, { once: true, passive: true });
  });

  const scheduleIdleWarmup = () => {
    if (isConstrainedNetwork()) return;
    setTimeout(() => {
      if (isConstrainedNetwork()) return;
      const run = () => THREE_BUNDLE_URLS.forEach(injectPrefetch);
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(run, { timeout: 3000 });
      } else {
        run();
      }
    }, 1200);
  };

  if (document.readyState === 'complete') {
    scheduleIdleWarmup();
  } else {
    window.addEventListener('load', scheduleIdleWarmup, { once: true });
  }
}

setupThemeControls();
setupDioramaBeacons();
setupTwoStagePrefetch();
