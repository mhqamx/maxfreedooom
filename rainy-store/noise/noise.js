import * as THREE from "three";


const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const canvas = $("#world"),
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const state = {
  shape: 1,
  noise: 0.32,
  breath: 0.28,
  scattered: false,
  paused: reduced,
  immersive: false,
  sound: false,
  time: 0,
};
let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
} catch (error) {
  $("#loading p").textContent = "请使用支持 WebGL 的浏览器，并开启图形加速。";
  throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor("#080d17");
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 1.1, 13.5);
camera.lookAt(0, 0, 0);
const sculpture = new THREE.Group();
scene.add(sculpture);
const COUNT = 8400,
  positions = new Float32Array(COUNT * 3),
  seeds = new Float32Array(COUNT * 3),
  loops = new Float32Array(COUNT * 3),
  fields = new Float32Array(COUNT * 3),
  randoms = new Float32Array(COUNT),
  normals = new Float32Array(COUNT * 3);
let randomSeed = 7391;
function random() {
  randomSeed = (Math.imul(1664525, randomSeed) + 1013904223) >>> 0;
  return randomSeed / 4294967296;
}
for (let i = 0; i < COUNT; i++) {
  const u = (i + 0.5) / COUNT,
    v = (i * 0.618033988749895) % 1,
    angle = u * Math.PI * 2,
    phi = v * Math.PI * 2;
  const sy = 1 - 2 * u,
    r = Math.sqrt(1 - sy * sy),
    theta = Math.PI * (3 - Math.sqrt(5)) * i;
  const x = Math.cos(theta) * r,
    z = Math.sin(theta) * r;
  const lobes = 1 + 0.06 * Math.sin(theta * 5) * r;
  seeds.set([x * 2.15 * lobes, sy * 2.65, z * 2.15 * lobes], i * 3);
  const tube = 0.66 + 0.1 * Math.cos(angle * 3),
    radius = 2.08 + tube * Math.cos(phi);
  loops.set(
    [radius * Math.cos(angle), radius * Math.sin(angle), tube * Math.sin(phi)],
    i * 3,
  );
  const fx = (u - 0.5) * 7.2,
    fz = (v - 0.5) * 5.6;
  const hill =
    1.1 * Math.sin(fx * 1.05) * Math.cos(fz * 0.8) +
    0.55 * Math.sin(fz * 1.6 + fx * 0.6) +
    0.2 * Math.cos(fx * 2.8);
  fields.set([fx, hill - 0.15, fz], i * 3);
  randoms[i] = random();
  normals.set(
    [
      Math.cos(phi) * Math.cos(angle),
      Math.cos(phi) * Math.sin(angle),
      Math.sin(phi),
    ],
    i * 3,
  );
}
const glyphCanvas = document.createElement("canvas");
glyphCanvas.width = 256;
glyphCanvas.height = 128;
const ctx = glyphCanvas.getContext("2d");
ctx.clearRect(0, 0, 256, 128);
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.fillStyle = "#fff";
ctx.font = '500 104px "Menlo", "Courier New", monospace';
ctx.fillText("0", 64, 68);
ctx.fillText("1", 192, 68);
const glyph = new THREE.CanvasTexture(glyphCanvas);
glyph.minFilter = THREE.LinearFilter;
glyph.magFilter = THREE.LinearFilter;
glyph.generateMipmaps = false;
const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
geometry.setAttribute("aLoop", new THREE.BufferAttribute(loops, 3));
geometry.setAttribute("aField", new THREE.BufferAttribute(fields, 3));
geometry.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 1));
geometry.setAttribute("aNormal", new THREE.BufferAttribute(normals, 3));
const weights = new THREE.Vector3(0, 1, 0),
  targetWeights = weights.clone();
const uniforms = {
  uDay: { value: 0 },
  uTime: { value: 0 },
  uNoise: { value: 0.32 },
  uBreath: { value: 0.28 },
  uScatter: { value: 0 },
  uWeights: { value: weights },
  uGlyph: { value: glyph },
  uPixelRatio: { value: renderer.getPixelRatio() },
  uPointer: { value: new THREE.Vector3(20, 20, 0) },
  uTouch: { value: -100 },
  uPulseCenter: { value: new THREE.Vector3() },
  uBreathing: { value: 0 },
  uGlyphScale: { value: 1 },
};
const material = new THREE.ShaderMaterial({
  uniforms,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute vec3 aSeed;attribute vec3 aLoop;attribute vec3 aField;attribute vec3 aNormal;attribute float aRandom;
    uniform float uTime,uNoise,uBreath,uScatter,uPixelRatio,uTouch,uBreathing,uGlyphScale;uniform vec3 uWeights,uPointer,uPulseCenter;
    varying float vRandom,vLight,vWave,vDepth;
    void main(){
      vec3 p=aSeed*uWeights.x+aLoop*uWeights.y+aField*uWeights.z;
      vec3 n=normalize(aSeed*uWeights.x+aNormal*uWeights.y+vec3(0.,1.,0.)*uWeights.z);
      float t=uTime;
      float w=sin(p.y*3.1+p.x*1.8-t*1.4)*.52+sin(p.z*3.5-p.y*2.+t*.8)*.28+sin(p.x*5.2+p.z*1.4-t*.7)*.2;
      p*=1.+uBreathing*.10;
      p+=n*w*(.035+uNoise*.42);
      p.x+=sin(p.y*2.2+t*.7)*uNoise*.16;p.z+=cos(p.x*2.3+t*.8)*uNoise*.18;
      float rippleAge=max(0.,t-uTouch);float d=distance(p,uPulseCenter);
      float pulse=sin(d*7.-rippleAge*7.)*exp(-pow(d-rippleAge*2.4,2.)*2.)*exp(-rippleAge*.55);
      p+=n*pulse*.55;
      float pointerDistance=distance(p,uPointer);p+=n*exp(-pointerDistance*pointerDistance*1.6)*.22;
      vec3 spread=vec3(sin(aRandom*236.+aSeed.x*13.),cos(aRandom*87.+aSeed.y*8.),sin(aRandom*147.+aSeed.z*9.));
      p=mix(p,p*.65+spread*(3.5+sin(t*.3+aRandom*6.)*.6),uScatter);
      p.y+=sin(t*.55)*.09;
      vec4 mvPosition=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mvPosition;
      gl_PointSize=clamp((99.+aRandom*22.)*uPixelRatio*uGlyphScale/(-mvPosition.z),2.,28.);
      vec3 viewNormal=normalize(normalMatrix*n);
      vLight=.24+max(viewNormal.z,0.)*.7+abs(w)*uNoise*.25+abs(pulse)*.5;
      vRandom=aRandom;vWave=w;vDepth=clamp((p.y+3.)/6.,0.,1.);
    }
  `,
  fragmentShader: `
    uniform sampler2D uGlyph;uniform float uTime,uNoise,uDay;varying float vRandom,vLight,vWave,vDepth;
    void main(){
      float flip=step(.89,fract(vRandom*137.+floor(uTime*(.45+uNoise*1.5))*.618));
      float digit=mod(floor(vRandom*100.)+flip,2.);
      vec2 uv=vec2((gl_PointCoord.x+digit)*.5,1.-gl_PointCoord.y);
      float alpha=texture2D(uGlyph,uv).a;if(alpha<.08)discard;
      vec3 low=vec3(.42,.67,.67),high=vec3(.72,.60,.94);
      vec3 color=mix(low,high,vDepth);color=mix(color,vec3(.86,.89,.91),step(.58,vRandom)*.64);
      color+=max(vWave,0.)*.06;
      vec3 ink=mix(vec3(.10,.32,.34),vec3(.31,.20,.46),vDepth);
      ink=mix(ink,vec3(.20,.29,.40),step(.58,vRandom)*.45);
      gl_FragColor=vec4(mix(color*vLight,ink,uDay),alpha*(.62+vRandom*.32)*mix(1.,.42+vLight*.58,uDay));
    }
  `,
});
const points = new THREE.Points(geometry, material);
points.frustumCulled = false;
sculpture.add(points);

// A bed of binary ripples: the same alphabet, travelling across a quiet plane.
const floorCount = 2300,
  floorPos = new Float32Array(floorCount * 3),
  floorRandom = new Float32Array(floorCount);
for (let i = 0; i < floorCount; i++) {
  const a = random() * Math.PI * 2,
    r = 1.2 + Math.sqrt(random()) * 7.5;
  floorPos.set([Math.cos(a) * r, -3.12, Math.sin(a) * r], i * 3);
  floorRandom[i] = random();
}
const floorGeometry = new THREE.BufferGeometry();
floorGeometry.setAttribute("position", new THREE.BufferAttribute(floorPos, 3));
floorGeometry.setAttribute(
  "aRandom",
  new THREE.BufferAttribute(floorRandom, 1),
);
const floorMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: {
    uTime: uniforms.uTime,
    uDay: uniforms.uDay,
    uGlyph: uniforms.uGlyph,
    uPixelRatio: uniforms.uPixelRatio,
    uNoise: uniforms.uNoise,
  },
  vertexShader: `
attribute float aRandom;uniform float uTime,uPixelRatio,uNoise;varying float vRandom,vAlpha;
void main(){vec3 p=position;float d=length(p.xz);float wave=sin(d*3.4-uTime*1.5);p.y+=wave*(.04+uNoise*.12);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(72.*uPixelRatio/-mv.z,2.,15.);vRandom=aRandom;vAlpha=(.08+pow(max(0.,wave),12.)*.3)*(1.-smoothstep(3.,9.,d));}`,
  fragmentShader: `
uniform sampler2D uGlyph;uniform float uDay;varying float vRandom,vAlpha;void main(){float digit=step(.5,vRandom);float a=texture2D(uGlyph,vec2((gl_PointCoord.x+digit)*.5,1.-gl_PointCoord.y)).a;if(a<.1)discard;gl_FragColor=vec4(mix(vec3(.43,.62,.68),vec3(.16,.35,.38),uDay),a*vAlpha*mix(1.,1.5,uDay));}`,
});
const floor = new THREE.Points(floorGeometry, floorMat);
floor.frustumCulled = false;
scene.add(floor);
// Fine concentric wavefronts make the breathing rhythm visible even at a distance.
const ringGeo = new THREE.PlaneGeometry(24, 24);
const ringMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  uniforms: { uDay: uniforms.uDay, uTime: uniforms.uTime, uBreathing: uniforms.uBreathing },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vUv;uniform float uTime,uBreathing,uDay;void main(){float d=length((vUv-.5)*24.);float phase=d*2.5-uTime*.85;float line=pow(max(0.,cos(phase)),95.);float alpha=line*.18*smoothstep(.4,2.,d)*(1.-smoothstep(4.,10.,d));gl_FragColor=vec4(mix(vec3(.4,.58,.67),vec3(.22,.37,.45),uDay),alpha*(.85+uBreathing*.15));}`,
});
const rings = new THREE.Mesh(ringGeo, ringMat);
rings.rotation.x = -Math.PI / 2;
rings.position.y = -3.22;
scene.add(rings);
// Sparse, slow drifting bits in the surrounding space.
const dustCount = 320,
  dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++)
  dustPos.set(
    [(random() - 0.5) * 24, (random() - 0.5) * 15, (random() - 0.5) * 16 - 4],
    i * 3,
  );
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(
  dustGeo,
  new THREE.PointsMaterial({
    color: "#a2b7cc",
    size: 0.012,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  }),
);
scene.add(dust);

// Share the store's persisted theme; update GPU materials as well as the UI.
function syncTheme() {
  const light = document.documentElement.dataset.theme === "light";
  state.theme = light ? "light" : "dark";
  uniforms.uDay.value = light ? 1 : 0;
  renderer.setClearColor(light ? "#e7eff2" : "#080d17");
  for (const m of [material, floorMat, ringMat]) {
    m.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    m.needsUpdate = true;
  }
  dust.material.color.set(light ? "#526c7b" : "#a2b7cc");
  document.querySelector('meta[name="theme-color"]').content = light ? "#e7eff2" : "#080d17";
}
window.addEventListener("yoru:themechange", syncTheme);
syncTheme();
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  notify("图形暂时中断，请刷新后继续。可通过左上角返回商店。");
});

let mobile = false,
  width = 0,
  height = 0,
  baseX = 1.4,
  scale = 1,
  last = 0,
  dragging = false,
  dragMoved = 0,
  previousX = 0,
  previousY = 0,
  rotX = 0.18,
  rotY = -0.35,
  targetRotX = 0.18,
  targetRotY = -0.35,
  noticeTimer,
  cameraDistance = 13.5;
function resize() {
  width = innerWidth;
  height = innerHeight;
  mobile = width <= 800;
  uniforms.uGlyphScale.value = mobile ? 0.72 : 1;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  if (state.immersive) {
    baseX = 0;
    scale = mobile ? 0.72 : 1.05;
    sculpture.position.y = 0;
  } else {
    baseX = mobile ? 0.12 : 1.55;
    scale = mobile ? (height < 740 ? 0.46 : 0.57) : width < 1100 ? 0.86 : 1;
    sculpture.position.y = mobile ? (height < 740 ? -0.6 : -0.5) : 0.25;
  }
  sculpture.position.x = baseX;
  sculpture.scale.setScalar(scale);
  floor.position.x = baseX;
  rings.position.x = baseX;
  floor.position.y = mobile ? 1.05 : 0;
  rings.position.y = mobile ? -2.17 : -3.22;
}
window.addEventListener("resize", resize);
resize();
const raycaster = new THREE.Raycaster(),
  pointer = new THREE.Vector2(),
  plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
  hit = new THREE.Vector3();
function pointerWorld(e) {
  pointer.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2);
  raycaster.setFromCamera(pointer, camera);
  raycaster.ray.intersectPlane(plane, hit);
  sculpture.updateMatrixWorld();
  return sculpture.worldToLocal(hit.clone());
}
canvas.addEventListener("pointerdown", (e) => {
  dragging = true;
  dragMoved = 0;
  previousX = e.clientX;
  previousY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (dragging) {
    const dx = e.clientX - previousX,
      dy = e.clientY - previousY;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    targetRotY += dx * 0.006;
    targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.004, -1.2, 1.2);
    previousX = e.clientX;
    previousY = e.clientY;
  }
  uniforms.uPointer.value.copy(pointerWorld(e));
});
canvas.addEventListener("pointerup", (e) => {
  if (dragging && dragMoved < 8) {
    uniforms.uPulseCenter.value.copy(pointerWorld(e));
    uniforms.uTouch.value = state.time;
    if (state.paused) notify("动画已暂停，点击下方播放后观看涟漪。");
  }
  dragging = false;
});
canvas.addEventListener("pointercancel", () => (dragging = false));
canvas.addEventListener("lostpointercapture", () => (dragging = false));
canvas.addEventListener("pointerleave", () =>
  uniforms.uPointer.value.set(20, 20, 0),
);
canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    cameraDistance = THREE.MathUtils.clamp(
      cameraDistance + e.deltaY * 0.006,
      8.5,
      19,
    );
  },
  { passive: false },
);
function notify(message) {
  clearTimeout(noticeTimer);
  $("#notice").textContent = message;
  $("#notice").classList.add("show");
  noticeTimer = setTimeout(() => $("#notice").classList.remove("show"), 3200);
}
const shapeNames = [
  ["初生", "A MOMENT OF BECOMING"],
  ["回环", "AN ENDLESS RETURN"],
  ["山海", "A LANDSCAPE OF FREQUENCIES"],
];
$$("[data-shape]").forEach(
  (button) =>
    (button.onclick = () => {
      state.shape = Number(button.dataset.shape);
      targetWeights.set(
        state.shape === 0 ? 1 : 0,
        state.shape === 1 ? 1 : 0,
        state.shape === 2 ? 1 : 0,
      );
      $$("[data-shape]").forEach((b) => {
        const active = b === button;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      $("#shapeTitle").textContent = shapeNames[state.shape][0];
      $("#shapeEnglish").textContent = shapeNames[state.shape][1];
      $("#shapeIndex").textContent = `形态 0${state.shape + 1} / 03`;
      targetRotX = state.shape === 2 ? 0.58 : 0.18;
      targetRotY = -0.35;
    }),
);
$("#noise").oninput = (e) => {
  state.noise = Number(e.target.value) / 100;
  $("#noiseValue").textContent = e.target.value + "%";
};
$("#breath").oninput = (e) => {
  state.breath = Number(e.target.value) / 100;
  $("#breathSpeed").textContent =
    state.breath < 0.36 ? "缓慢" : state.breath < 0.7 ? "舒展" : "急促";
};
(() => {
  const params = new URLSearchParams(location.search);
  let applied = false;
  const s = params.get("shape");
  if (s !== null && ["0", "1", "2"].includes(s)) {
    const btn = $(`[data-shape="${s}"]`);
    if (btn) { btn.click(); applied = true; }
  }
  const n = Number(params.get("noise"));
  if (params.has("noise") && Number.isFinite(n)) {
    const clamped = Math.max(0, Math.min(100, Math.round(n)));
    $("#noise").value = String(clamped);
    $("#noise").dispatchEvent(new Event("input"));
    applied = true;
  }
  const b = Number(params.get("breath"));
  if (params.has("breath") && Number.isFinite(b)) {
    const clamped = Math.max(0, Math.min(100, Math.round(b)));
    $("#breath").value = String(clamped);
    $("#breath").dispatchEvent(new Event("input"));
    applied = true;
  }
  if (applied) setTimeout(() => notify("已应用来自 AI 实验室的粒子参数"), 600);
})();
$("#scatter").onclick = () => {
  state.scattered = !state.scattered;
  $("#scatter").innerHTML = state.scattered
    ? "重新聚合 <span>↙</span>"
    : "让它散开 <span>↗</span>";
  $("#scatter").setAttribute("aria-pressed", String(state.scattered));
};
function updatePause() {
  $("#pause").textContent = state.paused ? "▶" : "Ⅱ";
  $("#pause").setAttribute(
    "aria-label",
    state.paused ? "继续动画" : "暂停动画",
  );
  $("#pause").title = state.paused ? "继续动画" : "暂停动画";
  if (audio?.master)
    audio.master.gain.setTargetAtTime(
      state.sound && !state.paused ? 0.075 : 0,
      audio.ctx.currentTime,
      0.15,
    );
}
$("#pause").onclick = () => {
  state.paused = !state.paused;
  updatePause();
};
function setImmersive(value) {
  state.immersive = value;
  document.body.classList.toggle("immersive", value);
  $("#exitImmersive").hidden = !value;
  resize();
}
$("#immersive").onclick = () => setImmersive(true);
$("#exitImmersive").onclick = () => setImmersive(false);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setImmersive(false);
  if (
    e.code === "Space" &&
    !["INPUT", "BUTTON"].includes(document.activeElement?.tagName)
  ) {
    e.preventDefault();
    state.paused = !state.paused;
    updatePause();
  }
});
function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$("#capture").onclick = () => {
  renderer.render(scene, camera);
  canvas.toBlob((blob) => {
    if (blob) {
      download(blob, `噪音乐园-${shapeNames[state.shape][0]}.png`);
      notify("已保存纯画面，不含操作界面。");
    } else notify("画面保存失败，请重试。");
  }, "image/png");
};
let audio = null;
async function makeAudio() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) throw new Error("浏览器不支持合成声音");
  const ac = new AudioContext(),
    master = ac.createGain();
  master.gain.value = 0;
  master.connect(ac.destination);
  const buffer = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate),
    data = buffer.getChannelData(0);
  let smooth = 0;
  for (let i = 0; i < data.length; i++) {
    smooth = (smooth + (Math.random() * 2 - 1) * 0.035) / 1.018;
    data[i] = smooth * 3.5;
  }
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 400;
  filter.Q.value = 0.6;
  source.connect(filter);
  const noiseGain = ac.createGain();
  noiseGain.gain.value = 0.5;
  filter.connect(noiseGain);
  noiseGain.connect(master);
  source.start();
  const tones = [];
  for (const [freq, gain] of [
    [110, 0.12],
    [164.81, 0.065],
    [220, 0.025],
  ]) {
    const osc = ac.createOscillator(),
      volume = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    volume.gain.value = gain;
    osc.connect(volume);
    volume.connect(master);
    osc.start();
    tones.push(osc);
  }
  audio = { ctx: ac, master, filter, noiseGain, tones };
  await ac.resume();
  return audio;
}
$("#sound").onclick = async () => {
  const b = $("#sound");
  b.disabled = true;
  try {
    if (!audio) await makeAudio();
    await audio.ctx.resume();
    state.sound = !state.sound;
    audio.master.gain.setTargetAtTime(
      state.sound && !state.paused ? 0.075 : 0,
      audio.ctx.currentTime,
      0.45,
    );
    b.setAttribute("aria-pressed", String(state.sound));
    $("#soundText").textContent = state.sound ? "关闭声音" : "开启声音";
  } catch (e) {
    notify("声音暂时无法开启：" + e.message);
  } finally {
    b.disabled = false;
  }
};
document.addEventListener("visibilitychange", () => {
  last = 0;
  if (audio) {
    if (document.hidden) audio.ctx.suspend();
    else if (state.sound) audio.ctx.resume();
  }
});
updatePause();
let breathPhase = 0,
  frame = 0;
function animate(now) {
  const dt = last ? Math.min((now - last) / 1000, 0.04) : 0;
  last = now;
  if (!state.paused && !document.hidden) {
    state.time += dt;
    breathPhase += dt * (0.38 + state.breath * 1.6);
  }
  const breath = Math.sin(breathPhase);
  uniforms.uTime.value = state.time;
  uniforms.uBreathing.value = breath;
  const ease = 1 - Math.exp(-dt * 4.0);
  weights.lerp(targetWeights, ease);
  uniforms.uNoise.value = THREE.MathUtils.lerp(
    uniforms.uNoise.value,
    state.noise,
    ease,
  );
  uniforms.uBreath.value = state.breath;
  uniforms.uScatter.value = THREE.MathUtils.lerp(
    uniforms.uScatter.value,
    state.scattered ? 1 : 0,
    ease * 0.62,
  );
  rotX = THREE.MathUtils.lerp(rotX, targetRotX, ease);
  rotY = THREE.MathUtils.lerp(rotY, targetRotY, ease);
  sculpture.rotation.set(
    rotX + Math.sin(state.time * 0.21) * 0.07,
    rotY + Math.sin(state.time * 0.14) * 0.19,
    Math.sin(state.time * 0.18) * 0.04,
  );
  camera.position.z = THREE.MathUtils.lerp(
    camera.position.z,
    cameraDistance,
    ease,
  );
  dust.rotation.y = state.time * 0.007;
  if (frame++ % 4 === 0) {
    const value = (breath + 1) / 2;
    $("#breathValue").textContent = value.toFixed(2);
    $("#breathWord").textContent = Math.cos(breathPhase) >= 0 ? "吸" : "呼";
    $("#breathDot").style.transform =
      `translate(${Math.sin(breathPhase) * 20}px,${-Math.cos(breathPhase) * 20}px)`;
  }
  if (audio && state.sound && !state.paused && audio.ctx.state === "running") {
    audio.filter.frequency.setTargetAtTime(
      190 + state.noise * 1100 + (breath + 1) * 140,
      audio.ctx.currentTime,
      0.18,
    );
    audio.noiseGain.gain.setTargetAtTime(
      0.26 + state.noise * 0.5 + (breath + 1) * 0.07,
      audio.ctx.currentTime,
      0.18,
    );
  }
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
requestAnimationFrame(() => {
  $("#loading").style.opacity = 0;
  setTimeout(() => ($("#loading").hidden = true), 850);
});
window.noiseParadise = {
  get state() {
    return {
      ...state,
      weights: weights.toArray(),
      scatterAmount: uniforms.uScatter.value,
      cameraDistance,
      cameraZ: camera.position.z,
      points: COUNT,
      floorPoints: floorCount,
      drawCalls: renderer.info.render.calls,
      audioState: audio?.ctx.state || "uninitialized",
      pulseTime: uniforms.uTouch.value,
    };
  },
};
