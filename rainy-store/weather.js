// Independent of the decorative rain and WebGL scene. No API key is required.
const DEFAULT_PLACE = { name: '武汉', latitude: 30.5928, longitude: 114.3055 };
const REFRESH_MS = 15 * 60 * 1000;
const MAX_AGE_MS = 2 * 60 * 60 * 1000;
const CACHE_KEY = 'yoru-wuhan-weather-v1';
const descriptions = {
  0: '晴', 1: '晴间多云', 2: '多云', 3: '阴', 45: '雾', 48: '雾凇',
  51: '小毛毛雨', 53: '毛毛雨', 55: '强毛毛雨', 56: '轻冻毛毛雨', 57: '强冻毛毛雨',
  61: '小雨', 63: '中雨', 65: '大雨', 66: '轻冻雨', 67: '强冻雨',
  71: '小雪', 73: '中雪', 75: '大雪', 77: '米雪',
  80: '小阵雨', 81: '阵雨', 82: '强阵雨', 85: '小阵雪', 86: '强阵雪',
  95: '雷雨', 96: '雷雨伴冰雹', 97: '强雷雨', 99: '强雷雨伴冰雹',
};
const ui = Object.fromEntries(['icon', 'place', 'condition', 'temperature', 'updated',
  'locate', 'default', 'refresh', 'message'].map(key => [key, document.getElementById(`weather-${key}`)]));
const panel = document.querySelector('.weather');
let place = DEFAULT_PLACE;
let reading = null;
let controller = null;
let requestVersion = 0;
let locationVersion = 0;
let lastAttempt = 0;

function usable(value) {
  return value && Number.isFinite(value.temperature) && value.temperature >= -100 && value.temperature <= 70
    && Number.isInteger(value.code) && (value.isDay === 0 || value.isDay === 1)
    && Number.isFinite(value.time) && Date.now() - value.time >= -REFRESH_MS
    && Date.now() - value.time < MAX_AGE_MS
    && Number.isFinite(value.offset) && Math.abs(value.offset) <= 50400
    && Number.isFinite(value.fetchedAt) && value.fetchedAt <= Date.now();
}

function message(text = '') {
  ui.message.textContent = text;
  ui.message.hidden = !text;
}

function render(stale = false) {
  ui.place.textContent = `${place.name} · 当前天气`;
  if (!usable(reading)) {
    reading = null;
    ui.condition.textContent = '暂不可用';
    ui.temperature.textContent = '--°C';
    ui.icon.textContent = '◌';
    ui.updated.textContent = '暂未获取天气数据';
    return;
  }
  const { code, isDay, temperature, time, offset } = reading;
  ui.condition.textContent = descriptions[code] || '天气未知';
  ui.temperature.textContent = `${Math.round(temperature)}°C`;
  ui.icon.textContent = code === 0 ? (isDay ? '☀' : '☾') : code <= 3 ? '☁'
    : code <= 48 ? '≋' : code >= 95 ? 'ϟ' : (code >= 71 && code <= 77) || code === 85 || code === 86 ? '❄' : '☂';
  // Unix timestamps are UTC; add the API offset solely to format the location's wall time.
  const localTime = new Date((time / 1000 + offset) * 1000).toISOString().slice(5, 16).replace('T', ' ');
  ui.updated.textContent = `${stale ? '上次数据' : '更新'} · ${localTime}`;
  ui.updated.title = '天气数据对应的当地时间';
}

async function refresh() {
  const version = ++requestVersion;
  controller?.abort();
  controller = new AbortController();
  const activeController = controller;
  const target = place;
  lastAttempt = Date.now();
  panel.setAttribute('aria-busy', 'true');
  ui.refresh.disabled = true;
  message();
  if (!usable(reading)) {
    reading = null;
    ui.place.textContent = `${target.name} · 当前天气`;
    ui.condition.textContent = '获取中';
    ui.temperature.textContent = '--°C';
    ui.icon.textContent = '◌';
    ui.updated.textContent = '正在连接天气服务';
  }
  const timer = setTimeout(() => activeController.abort(), 10000);
  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({ latitude: target.latitude, longitude: target.longitude,
      current: 'temperature_2m,weather_code,is_day', temperature_unit: 'celsius', timezone: 'auto', timeformat: 'unixtime' });
    const response = await fetch(url, { signal: activeController.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!response.ok) throw new Error('Weather request failed');
    const data = await response.json();
    const next = { temperature: data.current?.temperature_2m, code: data.current?.weather_code,
      isDay: data.current?.is_day, time: data.current?.time * 1000,
      offset: data.utc_offset_seconds, fetchedAt: Date.now() };
    if (data.current_units?.temperature_2m !== '°C' || !usable(next)) throw new Error('Invalid weather data');
    if (version !== requestVersion) return;
    reading = next;
    render();
    // Only Wuhan is persisted. Visitor coordinates and their weather remain in memory.
    if (target === DEFAULT_PLACE) {
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch { /* Storage can be unavailable. */ }
    }
  } catch {
    if (version !== requestVersion) return;
    render(true);
    message(reading ? '更新失败，显示上次数据' : '天气连接失败，请稍后重试');
  } finally {
    clearTimeout(timer);
    if (version === requestVersion) {
      controller = null;
      panel.setAttribute('aria-busy', 'false');
      ui.refresh.disabled = false;
    }
  }
}

function selectPlace(next) {
  place = next;
  reading = null;
  ui.default.hidden = next === DEFAULT_PLACE;
  return refresh();
}

ui.refresh.addEventListener('click', () => refresh());
ui.default.addEventListener('click', () => {
  ++locationVersion;
  ui.locate.disabled = false;
  ui.locate.textContent = '使用当前位置';
  selectPlace(DEFAULT_PLACE);
});
ui.locate.addEventListener('click', () => {
  if (!navigator.geolocation || !window.isSecureContext) {
    message('此浏览器无法定位，仍显示当前地点');
    return;
  }
  const version = ++locationVersion;
  ui.locate.disabled = true;
  ui.locate.textContent = '定位中…';
  ui.default.hidden = false;
  message('授权后查询当前位置天气');
  const finish = () => {
    ui.locate.disabled = false;
    ui.locate.textContent = '使用当前位置';
    ui.default.hidden = place === DEFAULT_PLACE;
  };
  navigator.geolocation.getCurrentPosition(position => {
    if (version !== locationVersion) return;
    finish();
    // Approximately kilometre precision is sufficient for weather queries.
    selectPlace({ name: '当前位置', latitude: Number(position.coords.latitude.toFixed(2)),
      longitude: Number(position.coords.longitude.toFixed(2)) });
  }, error => {
    if (version !== locationVersion) return;
    finish();
    message(error.code === 1 ? '未获定位授权，仍显示当前地点' : '定位暂不可用，仍显示当前地点');
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 });
});

try {
  const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY));
  if (usable(cached)) reading = cached;
} catch { /* Empty or unavailable storage should not block weather. */ }
if (reading) render(Date.now() - reading.fetchedAt >= REFRESH_MS);
if (!reading || Date.now() - reading.fetchedAt >= REFRESH_MS) refresh();
else {
  lastAttempt = reading.fetchedAt;
  panel.setAttribute('aria-busy', 'false');
  ui.refresh.disabled = false;
}
function refreshWhenDue() {
  if (!document.hidden && !controller && Date.now() - lastAttempt >= REFRESH_MS) refresh();
}
setInterval(refreshWhenDue, 60000);
document.addEventListener('visibilitychange', refreshWhenDue);
window.addEventListener('pageshow', refreshWhenDue);
window.addEventListener('online', () => { if (!controller) refresh(); });
