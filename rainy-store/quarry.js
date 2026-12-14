/* Cloud Quarry Homepage Controller:
 * - Syncs Day/Night weather mode with shared localStorage key `yoru-store-theme`
 * - Highlights focused work cards beneath the street cover
 * - Drives the accessible Optical Saw-Line before/after comparator
 * - Manages offscreen video pause, active nav section state, and honest resume notice
 */
// 首页采用静态模型封面，访客进入街区后再加载三维资源。

const THEME_KEY = 'yoru-store-theme';
const root = document.documentElement;
root.classList.remove('no-js');

/* 1. Shared Day/Night Theme Controller (defaults to sunlit Cloud Quarry `light` on homepage) */
const toggleBtn = document.querySelector('#weather-toggle');
const metaTheme = document.querySelector('meta[name="theme-color"]');

function readStoredTheme() {
  try {
    const val = localStorage.getItem(THEME_KEY);
    return val === 'dark' || val === 'light' ? val : 'light';
  } catch {
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }
}



function applyTheme(theme, persist = false) {
  const safe = theme === 'dark' ? 'dark' : 'light';
  root.dataset.theme = safe;
  root.style.colorScheme = safe;
  if (metaTheme) metaTheme.setAttribute('content', safe === 'dark' ? '#081221' : '#f3f6f9');
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-checked', String(safe === 'dark'));
    toggleBtn.setAttribute('aria-label', safe === 'dark' ? '切换为白昼云石模式' : '切换为雷雨夜色模式');
    toggleBtn.title = safe === 'dark' ? '切换到白昼模式' : '切换到夜晚模式';
  }
  if (persist) {
    try { localStorage.setItem(THEME_KEY, safe); } catch { /* ignore storage restrictions */ }
  }
  window.dispatchEvent(new CustomEvent('yoru:themechange', { detail: { theme: safe } }));
}

applyTheme(readStoredTheme(), false);

toggleBtn?.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
});

window.addEventListener('storage', event => {
  if (event.key === THEME_KEY || event.key === null) applyTheme(readStoredTheme(), false);
});

/* 3. Highlight the selected work card */
const slabs = Array.from(document.querySelectorAll('.cq-slab[data-specimen-index]'));
function highlightSlab(index) {
  slabs.forEach((el, idx) => {
    el.classList.toggle('is-active', idx === index);
  });
}

slabs.forEach((slab, index) => {
  slab.addEventListener('pointerenter', () => highlightSlab(index));
  slab.addEventListener('focusin', () => highlightSlab(index));
});

/* 4. Optical Saw-Line Before / After Comparator */
const compareStage = document.querySelector('#compare-stage');
const compareRange = document.querySelector('#compare-range');
const compareReadout = document.querySelector('#compare-readout');

function setCutPosition(percent) {
  const clamped = Math.max(8, Math.min(92, Number(percent) || 50));
  if (compareStage) compareStage.style.setProperty('--cut-pos', `${clamped}%`);
  if (compareRange) compareRange.value = String(Math.round(clamped));
  if (compareReadout) compareReadout.textContent = `CUT ${String(Math.round(clamped)).padStart(2, '0')}%`;
}

if (compareRange && compareStage) {
  setCutPosition(48);
  compareRange.addEventListener('input', () => setCutPosition(compareRange.value));

  let dragging = false;
  const updateFromClientX = clientX => {
    const rect = compareStage.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setCutPosition(pct);
  };

  compareStage.addEventListener('pointerdown', e => {
    dragging = true;
    compareStage.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  });
  compareStage.addEventListener('pointermove', e => {
    if (dragging) updateFromClientX(e.clientX);
  });
  const endDrag = () => { dragging = false; };
  compareStage.addEventListener('pointerup', endDrag);
  compareStage.addEventListener('pointercancel', endDrag);
}

/* 5. Auto-play looping showcase video ONLY when visible */
const featuredVideo = document.querySelector('#street-loop-video');
if (featuredVideo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const videoObserver = new IntersectionObserver(entries => {
    const visible = entries[0]?.isIntersecting;
    if (visible) {
      featuredVideo.play().catch(() => {});
    } else {
      featuredVideo.pause();
    }
  }, { threshold: 0.25 });
  videoObserver.observe(featuredVideo);
}

/* 6. Active Navigation Indicator */
const navLinks = Array.from(document.querySelectorAll('.cq-nav a[href^="#"]'));
const trackedSections = navLinks
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if (trackedSections.length) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navLinks.forEach(link => {
        link.setAttribute('aria-current', String(link.getAttribute('href') === id));
      });
    });
  }, { rootMargin: '-28% 0px -56% 0px', threshold: 0.01 });
  trackedSections.forEach(sec => navObserver.observe(sec));
}
