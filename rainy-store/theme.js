/* Shared theme: load in <head> so the saved palette is applied before paint. */
(() => {
  const key = 'yoru-store-theme';
  const root = document.documentElement;
  const switches = [];
  const scriptBase = document.currentScript.src;
  const valid = value => value === 'light' || value === 'dark';
  function readTheme() {
    try { const value = localStorage.getItem(key); return valid(value) ? value : 'dark'; }
    catch { return root.dataset.theme || 'dark'; }
  }
  function apply(theme, persist = false) {
    if (!valid(theme)) return;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    switches.forEach(control => control.setTheme(theme));
    document.querySelectorAll('[data-night-only]').forEach(link => { link.media = theme === 'dark' ? 'all' : 'not all'; });
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#081424' : '#e7eff2');
    document.querySelectorAll('.room-toggle').forEach(button => {
      button.setAttribute('aria-checked', String(theme === 'dark'));
      button.title = theme === 'dark' ? '切换到白天' : '切换到夜晚';
    });
    document.querySelectorAll('[data-theme-label]').forEach(label => { label.textContent = theme === 'dark' ? '夜晚' : '白天'; });
    document.querySelectorAll('[data-theme-day][data-theme-night]').forEach(element => { element.textContent = theme === 'light' ? element.dataset.themeDay : element.dataset.themeNight; });
    if (persist) { try { localStorage.setItem(key, theme); } catch { /* In-memory switching remains available. */ } }
    window.dispatchEvent(new CustomEvent('yoru:themechange', { detail: { theme } }));
  }
  apply(readTheme());
  async function mount() {
    const { createOfficeSwitch } = await import(new URL('./vendor/office-switch/office-switch.js?v=20261113-yellow-crane1', scriptBase));
    document.querySelectorAll('[data-theme-switch]').forEach(slot => {
      const control = createOfficeSwitch(slot, {
        theme: root.dataset.theme,
        onChange: theme => {
          if (!document.body.classList.contains('entering')) apply(theme, true);
        }
      });
      switches.push(control);
      const caption = document.createElement('span');
      caption.className = 'room-toggle-caption';
      caption.setAttribute('aria-hidden', 'true');
      caption.innerHTML = '<span>昼</span><span data-theme-label></span><span>夜</span>';
      slot.append(caption);
    });
    apply(root.dataset.theme);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(readTheme());
  });
  window.addEventListener('pageshow', () => apply(readTheme()));
})();
