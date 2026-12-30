import {createDistrict} from './district.js?v=20261225-sun1';
import {createWondersFloor} from './wonders-floor.js?v=20261230-antikythera';
import {createAntikytheraFloor} from './antikythera-floor.js?v=20261230-antikythera';
import {createNoiseFloor} from './noise-floor.js?v=20261210-model';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { createPortal } from './portal.js?v=20261230-antikythera';
import { createSceneTheme } from './scene-theme.js?v=20261225-sun1';
import { createPavilionLandmark } from './pavilion-landmark.js?v=20261225-sun1';

const host = document.querySelector('#scene');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmall = () => innerWidth < 640;
let seed = 127;
function random() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const scene = new THREE.Scene();
scene.background = new THREE.Color('#08182e');
scene.fog = new THREE.FogExp2('#0b2142', .0125);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isSmall() ? 2 : 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Buildings and the sun are fixed; refresh shadows only when doors animate.
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
host.appendChild(renderer.domElement);
renderer.domElement.setAttribute('aria-label', '雨夜便利店。拖动旋转，滚轮或双指缩放。');
const camera = new THREE.PerspectiveCamera(39, innerWidth / innerHeight, .1, 160);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = .065;
controls.enablePan = false;
// 总览沿中心街道取景；近景的中心和距离按各栋建筑的地块设置。
controls.minPolarAngle = .33;
controls.maxPolarAngle = Math.PI / 2 - 0.13;
controls.autoRotateSpeed = 0.55;
// 与 CSS 的 orientation: portrait 一致，正方形视口也把楼层入口放在屋顶以上。
const portrait = () => innerWidth <= innerHeight;
const views = {
  all: { target: [5, 4.66, -6.7], offset: [5, 35, 58], width: 56, height: 43 },
  tea: { target: [21, 2.47, 6.15], offset: [7, 10, 17], width: 17.5, height: 17 },
  clock: { target: [-13.3, 7.75, -14.4], offset: [-9, 8, 25], width: 21, height: 26.7 },
  fusion: { target: [7.6, 5.63, -20.4], offset: [2.4, 10, 19], width: 21, height: 25.7 },
  // 从左前方看向小楼，朱楼在右后方露出飞檐。手机单独取景，给五个门牌留出可点的距离。
  get shop() {
    return portrait()
      ? { target: [1.2, 8.65, 0], offset: [-10.6, 4.2, 21], width: 21, height: 24.5 }
      : { target: [3.38, 8.62, 0], offset: [-10.25, 5.25, 24], width: 24, height: 28.7 };
  },
  tower: { target: [23, 8, -10], offset: [-10.8, 10, 19], width: 18, height: 26.5 },
};
let view = 'shop',
  flight = null;
const pickers = [...document.querySelectorAll('.views [data-view]')];
// 用镜头同一条缓动曲线控制远景，来回切换也不会突然跳亮。
const quiet = { value: 0 };
const homeOffset = new THREE.Vector3();
const orbitOffset = new THREE.Vector3();
// 拖动、缩放和自动环绕都会改变相机相对小楼的位置。离开首屏构图后，逐步恢复街区原色。
controls.addEventListener('change', () => {
  if (view !== 'shop' || flight) return;
  orbitOffset.subVectors(camera.position, controls.target);
  const displacement = orbitOffset.distanceTo(homeOffset) / homeOffset.length();
  quiet.value = 1 - THREE.MathUtils.smoothstep(displacement, .015, .30);
});
const captions = {
  all: ['街角的', '五座建筑', '选一座建筑，去近处看看。'],
  shop: ['街角的', '五层小楼', '选一层，推门进去看看。'],
  tea: ['白墙', '茶院', '瓦檐下一盏茶，听雨落在青石上。'],
  tower: ['四檐', '朱楼', '绕过朱栏，看四重飞檐。'],
  clock: ['江汉', '钟楼', '四面钟盘，同走武汉时间。'],
  fusion: ['逐日', '聚变站', '沿检修廊，近看环形聚变核心。'],
};
function framing() {
  const { width, height, offset } = views[view];
  const usable = portrait() ? 0.935 : Math.max(0.54, 1 - 432 / innerWidth);
  let extent = Math.max(height, width / (camera.aspect * usable)),
    shift = 0;
  // 竖屏按楼层导航与镜头栏之间的可见空间取景，避免小屏遮住塔尖。
  if (portrait()) {
    const top = Math.max(
      ...['.caption', '.weather'].map((s) => document.querySelector(s).getBoundingClientRect().bottom),
    );
    const bottom = document.querySelector('.views').getBoundingClientRect().top;
    const room = Math.max(0.33, (bottom - top) / innerHeight);
    extent = Math.max(extent, (height * (view === 'shop' ? .96 : .82)) / room);
    // 矮屏使用紧凑门牌，收回底部余量，避免五楼牌匾藏到楼层入口后面。
    const centerY = (top + bottom) / 2;
    const labelMargin = innerHeight <= 550 ? 0 : 10;
    shift = view === 'shop'
      ? extent * ((centerY - labelMargin) / innerHeight - .5) * .82
      : extent * (centerY / innerHeight - .5) * 1.12;
  } else {
    extent *= innerHeight < 520 ? 1.21 : innerHeight < 750 ? 1.08 : 1;
    if (innerHeight < 520) shift = height * (view === 'shop' ? -.047 : .067);
  }
  const target = new THREE.Vector3(...views[view].target);
  target.y += shift;
  return { target, fov: THREE.MathUtils.radToDeg(2 * Math.atan(extent / (2 * Math.hypot(...offset)))) };
}
function chooseView(name, instant = false) {
  view = name;
  document.body.dataset.view = name;
  if (document.activeElement?.matches('.views button') && name==='shop')
    document.querySelector('.views [data-view=all]').focus({preventScroll:true});
  const url = new URL(location.href);
  if (name === 'shop') url.searchParams.delete('view');
  else url.searchParams.set('view', name);
  if (location.href !== url.href) history.replaceState(history.state, '', url);
  const [first, second, caption] = captions[view];
  document.querySelector('.caption h1').replaceChildren(first, document.createElement('br'), second);
  document.querySelector('.caption .subline').textContent = caption;
  const spec = views[view],
    { target, fov } = framing();
  const end = target.clone().add(new THREE.Vector3(...spec.offset));
  if (name === 'shop') homeOffset.fromArray(spec.offset);
  const duration = instant || reducedMotion ? 0 : 850;
  controls.autoRotate = false;
  document.querySelector('#orbit').setAttribute('aria-pressed', 'false');
  pickers.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.view === name)));

  // 过渡期间放开镜头距离，避免从全景飞向单栋时第一帧突然跳近。
  controls.maxPolarAngle = Math.PI / 2 - 0.13;
  controls.minDistance = 10;
  controls.maxDistance = 99;
  flight = {
    target,
    end,
    duration,
    start: performance.now(),
    from: camera.position.clone(),
    center: controls.target.clone(),
    fromQuiet: quiet.value,
    toQuiet: view==='shop' ? 1 : view==='all' ? .25 : 0,
    fov: camera.fov,
    toFov: fov,
  };
  updateView(flight.start);
}
function updateView(now) {
  if (!flight) return;
  const f = flight;
  const t = f.duration ? THREE.MathUtils.smoothstep((now - f.start) / f.duration, 0, 1) : 1;
  quiet.value = THREE.MathUtils.lerp(f.fromQuiet, f.toQuiet, t);
  controls.target.lerpVectors(f.center, f.target, t);
  camera.position.lerpVectors(f.from, f.end, t);
  camera.position.y += Math.sin(t * Math.PI) * 6;
  camera.fov = THREE.MathUtils.lerp(f.fov, f.toFov, t);
  camera.updateProjectionMatrix();
  controls.update();
  if (t === 1) {
    controls.minDistance = view === 'all' ? 32 : 12;
    controls.maxDistance = view === 'all' ? 99 : 57;
    flight = null;
  }
}
function resetView() {
  chooseView('shop', true);
}
// 分享局部视角时只接受预设镜头名称。
const requestedView = new URLSearchParams(location.search).get('view');
chooseView(Object.hasOwn(views, requestedView) ? requestedView : 'shop', true);
const hemisphere = new THREE.HemisphereLight('#a5c6ff', '#15243d', 2.1);
scene.add(hemisphere);
const moon = new THREE.DirectionalLight('#f1dac0', 2.5);
// 阴影贴图覆盖前后两排街区。
moon.target.position.set(6, 0, -7);
moon.position.set(22, 44, 25);
scene.add(moon, moon.target);
moon.castShadow = true;
moon.shadow.mapSize.set(isSmall() ? 1024 : 2048, isSmall() ? 1024 : 2048);
Object.assign(moon.shadow.camera, { left: -39, right: 39, top: 36, bottom: -36, near: 0.5, far: 110 });
moon.shadow.normalBias = .035;
moon.shadow.bias = -.00015;
moon.shadow.intensity = 0;
const fill = new THREE.DirectionalLight('#63a6e9', 1.3);
fill.position.set(15, 9, -8); scene.add(fill);

const materials = new Map(), geometries = new Map();
function material(color, glow = 0, extra = {}) {
  const key = JSON.stringify([color, glow, extra]);
  if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: .88, metalness: .035, emissive: color, emissiveIntensity: glow, ...extra }));
  return materials.get(key);
}
function geometry(key, create) { if (!geometries.has(key)) geometries.set(key, create()); return geometries.get(key); }
function mesh(geo, mat, x, y, z, parent = scene) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); parent.add(m); return m;
}
function box(w,h,d,x,y,z,color,glow=0,parent=scene) {
  return mesh(geometry(`b${w},${h},${d}`,()=>new THREE.BoxGeometry(w,h,d)), typeof color === 'object' ? color : material(color,glow), x,y,z,parent);
}
function cylinder(rt,rb,h,x,y,z,color,parent=scene,segments=12) {
  return mesh(geometry(`c${rt},${rb},${h},${segments}`,()=>new THREE.CylinderGeometry(rt,rb,h,segments)),typeof color === 'object'?color:material(color),x,y,z,parent);
}
function rod(a,b,r,color,parent=scene) {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), delta = q.clone().sub(p);
  const m = cylinder(r,r,delta.length(),...p.clone().add(q).multiplyScalar(.5).toArray(),color,parent,8);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()); return m;
}
function torus(r,t,x,y,z,color,parent=scene) { return mesh(geometry(`t${r},${t}`,()=>new THREE.TorusGeometry(r,t,6,24)),material(color),x,y,z,parent); }
function texture(w,h,draw) {
  const c=document.createElement('canvas'); c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
}
function sign(w,h,x,y,z,tex,glow=.5,parent=scene) {
  return mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({ map:tex,emissiveMap:tex,emissive:'#ffffff',emissiveIntensity:glow,roughness:.5 }),x,y,z,parent);
}
const glowTexture=texture(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.12,'#ffffffb0');g.addColorStop(.35,'#ffffff25');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h);});
function halo(x,y,z,color,size) {
  const m=new THREE.SpriteMaterial({map:glowTexture,color,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false});
  const s=new THREE.Sprite(m);s.position.set(x,y,z);s.scale.set(size,size,1);scene.add(s);return s;
}
function point(color,power,dist,x,y,z){const l=new THREE.PointLight(color,power,dist,2);l.position.set(x,y,z);scene.add(l);return l;}

// A self-contained miniature city. All geometry and sign textures are generated here.
const navy='#142840', metal='#354454', teal='#168b91', cream='#d9c3a1';
const entryBlockers=[];
function blockEntry(x,y,z,w,h,d){entryBlockers.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x,y,z),new THREE.Vector3(w,h,d)));}
blockEntry(0,6.9,0,12.7,6.85,7.5);
// 四楼和五楼依次向内退台，遮挡盒只到展柜内侧，避免覆盖可点击的门扇。
blockEntry(0,11.99,0,11.32,3.12,6.65);
blockEntry(0,13.8,0,12.36,.42,7.74);
blockEntry(0,15.41,0,10.48,2.78,6.32);
blockEntry(0,17.02,0,11.38,.42,7.34);
blockEntry(-6,2,0,.25,3,7);blockEntry(6,2,0,.25,3,7);blockEntry(0,2,-3.4,12.2,3,.25);
// 底板、反射面和雨区共用边界，避免后街建筑悬空。
const streetX=6, streetZ=-7, streetWidth=58, streetDepth=46;
box(streetWidth + .8,.35,streetDepth+.8,streetX,-1.14,streetZ,'#9d7954');
box(streetWidth + .5,.12,streetDepth+.5,streetX,-.92,streetZ,'#dbc39a');
const streetBase=box(streetWidth,.9,streetDepth,streetX,-.5,streetZ,'#101e32');
box(streetWidth,.08,streetDepth,streetX,-.01,streetZ,material('#132a47',0,{roughness:.23,metalness:.45}));
const wetShader = {
  uniforms: { ...THREE.UniformsUtils.clone(Reflector.ReflectorShader.uniforms), rainTime: {value:0}, daylight: {value:0} },
  vertexShader: Reflector.ReflectorShader.vertexShader
    .replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec3 vSurface;')
    .replace('void main() {', 'void main() { vSurface = (modelMatrix * vec4(position, 1.0)).xyz;'),
  fragmentShader: Reflector.ReflectorShader.fragmentShader
    .replace('varying vec4 vUv;', `varying vec4 vUv; varying vec3 vSurface; uniform float rainTime; uniform float daylight;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p) { vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }`)
    .replace('vec4 base = texture2DProj( tDiffuse, vUv );', `
      vec2 uv = vUv.xy/vUv.w;
      float n = noise(vSurface.xz * 2.3);
      uv += vec2(sin(vSurface.z * 24.0 + rainTime * 1.7), cos(vSurface.x * 19.0 - rainTime)) * mix(.00065,.00025,daylight);
      uv.x += (n-.5)*.0014;
      vec4 base = texture2D(tDiffuse,uv)*.36;
      base += texture2D(tDiffuse,uv+vec2(.0018,.001))*.16;
      base += texture2D(tDiffuse,uv-vec2(.0018,.001))*.16;
      base += texture2D(tDiffuse,uv+vec2(.0035,-.001))*.16;
      base += texture2D(tDiffuse,uv-vec2(.0035,-.001))*.16;
      float wetness=.36+.30*smoothstep(.2,.8,noise(vSurface.xz*.43));
      vec3 nightRoad=mix(vec3(.025,.055,.10),base.rgb,wetness);
      float reflectedLuma=dot(base.rgb,vec3(.2126,.7152,.0722));
      vec3 reflection=mix(vec3(reflectedLuma),base.rgb,.42);
      vec3 asphalt=vec3(.105,.127,.14)*( .94 + .12*n );
      vec3 dayRoad=mix(asphalt,reflection,.12+.16*wetness);
      base.rgb=mix(nightRoad,dayRoad,daylight);
    `)
    .replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',
      'gl_FragColor = vec4( mix(blendOverlay(base.rgb,color),base.rgb,daylight), 1.0 );')
};
const wetRoad = new Reflector(new THREE.PlaneGeometry(streetWidth,streetDepth), {color:0x526b87,shader:wetShader,textureWidth:isSmall()?512:1024,textureHeight:isSmall()?512:1024,multisample:0});
wetRoad.rotation.x=-Math.PI/2;wetRoad.position.set(streetX,.04,streetZ);scene.add(wetRoad);
// Raised pavements, tile grid and curb stones.
box(15,.3,11,0,.19,-.4,'#364354');
for(let x=-7;x<=7;x++)for(let z=-5;z<=5;z++){
  if(Math.abs(x)<6.2&&z<3.6)continue;
  box(.94,.075,.94,x,.38,z,random()>.5?'#34465b':'#435367');
}
for(let x=-7.2;x<7.5;x+=.6)box(.56,.22,.22,x,.24,5.25,'#71808a');
for(let z=-5;z<5.4;z+=.6){box(.22,.22,.56,7.5,.24,z,'#71808a');box(.22,.22,.56,-7.5,.24,z,'#71808a');}
for(let x=-7;x<7.3;x+=.37)box(.16,.022,.16,x,.431,4.9,'#dbc36e');
// 朱楼前的青石铺地接到斑马线，踏步两侧留出通行空间。
box(13,.3,14,23,.19,-9,'#364354');
for(let x=17;x<=29;x++)for(let z=-15.5;z<-2;z++){
  box(.97,.08,.97,x,.38,z,(x+Math.floor(z))%2 ? '#526071' : '#485767');
}
for(let x=17;x<=29;x++)box(.96,.24,.2,x,.24,-2,'#89939c');
for(let z=-15.5;z<-2;z++)for(const x of [16.5,29.5])box(.2,.24,.96,x,.24,z,'#89939c');
// 石灯沿街角排布，给正门的石阶留出视线。
for(const x of [17.35,20.25,23.3,28.65]){
  box(.52,.18,.52,x,.51,-2.74,'#536072');
  cylinder(.12,.18,.7,x,.94,-2.74,'#818c97',scene,8);
  box(.49,.1,.49,x,1.31,-2.74,'#455064');
  box(.35,.4,.35,x,1.56,-2.74,'#ffc37c',2);
  cylinder(.11,.45,.26,x,1.89,-2.74,'#32475a',scene,8);
  halo(x,1.55,-2.74,'#ffc37c',1.45);
}
// Road paint: crosswalks, stop lines, dashed lanes and drain covers.
for(let i=0;i<13;i++)box(.43,.016,4.4,-6.8+i*.93,.075,9.3,'#65798a');
for(let i=0;i<9;i++)box(6.1,.016,.45,10.87,.075,-3.9+i*.94,'#65798a');
box(13,.016,.13,0,.075,6.5,'#788698');
box(.13,.016,13,8.05,.075,-.3,'#788698');
for(let x=-21;x<34;x+=3.4)box(1.6,.016,.11,x,.075,13.1,'#bac4bd');
for(let z=-28;z<15;z+=3.4)box(.11,.016,1.7,32,.075,z,'#bac4bd');
for(const x of [-6.4,6.4])for(const z of [6.1,11.8]){
  cylinder(.28,.28,.018,x,.08,z,'#182b3c');
  for(let j=-2;j<=2;j++)box(.36,.012,.024,x,.094,z+j*.075,'#5f6e7a');
}
// Store shell: open front, visible interior and a warm upper floor.
box(12.2,.22,7,0,.48,0,'#c9c6b5');
box(12.2,3,.22,0,2,-3.4,'#cfbca0');
box(.22,3,7,-6,2,0,cream);box(.22,3,7,6,2,0,cream);
box(12.5,.2,7.3,0,3.52,0,'#d8cab0');
box(12.1,3.1,7,0,5.2,0,cream);
box(12.35,.14,7.2,0,6.78,0,'#37455a');
box(12.65,.2,7.5,0,7.02,0,'#d6c9b5');
box(12.1,.12,7.0,0,7.17,0,'#69757c');
for(const x of [-5.9,5.9])box(.14,3.0,7.02,x,5.2,0,'#655949');
for(const y of [3.82,6.45])box(12.25,.09,7.1,0,y,0,'#6f6556');
// 上两层只创建街景外壳和独立门扇，避免载入展厅的模型与应用。
const wondersDoors=createWondersFloor({box,material,mesh,cylinder,texture,sign,scene});
const antikytheraDoors=createAntikytheraFloor({box,material,mesh,cylinder,texture,sign,scene});
const noiseDoors=createNoiseFloor({box,material,texture,sign,point,scene});

// Window frames and small balconies.
function upperWindow(x,z,side=false){
  const g=new THREE.Group();g.position.set(x,5.1,z);if(side)g.rotation.y=Math.PI/2;scene.add(g);
  box(1.32,1.8,.13,0,0,0,'#5c5e5c',0,g);
  box(1.15,1.63,.03,0,0,.08,material(random()>.45?'#e4a359':'#ae8050',.42),0,g);
  box(.055,1.64,.06,0,0,.12,'#aeb9b4',0,g);box(1.16,.045,.06,0,.25,.12,'#aeb9b4',0,g);
  box(1.55,.12,.35,0,-.95,.1,'#6e7475',0,g);
  box(.13,1.6,.035,-.48,0,.11,'#c7b68f',0,g);
}
for(const x of [-4.6,-2.25,3.05,4.9])upperWindow(x,3.56);
for(const z of [-2.2,.1,2.2])upperWindow(6.12,z,true);
// A warm second-floor studio doorway, with its own moving panels and landing.
box(2.06,2.25,.22,.35,5.25,3.69,'#223d47');
box(1.76,2,.035,.35,5.25,3.82,material('#e6c98e',.7));
box(2.3,.13,.82,.35,4.14,3.84,'#86938b');
for(const x of [-.7,1.4])box(.09,2.3,.12,x,5.25,3.89,'#c3b38b');
const studioDoors=[];
for(const offset of [-.44,.44]){
  const door=new THREE.Group();door.position.x=.35+offset;door.userData.restX=door.position.x;
  door.userData.slideDirection=Math.sign(offset);scene.add(door);studioDoors.push(door);
  box(.84,1.97,.06,0,5.25,3.88,material('#47706f',.12,{transparent:true,opacity:.86}),0,door);
  for(const dx of [-.42,.42])box(.045,2.02,.08,dx,5.25,3.92,'#d1c6a3',0,door);
  for(const y of [4.25,6.25])box(.86,.045,.08,0,y,3.92,'#d1c6a3',0,door);
  box(.035,.36,.07,offset<0?.31:-.31,5.12,3.97,'#f2d7a1',0,door);
  door.traverse(obj=>obj.userData.dynamic=true);
}
const studioSign=texture(768,128,(c,w,h)=>{
  c.fillStyle='#17353d';c.fillRect(0,0,w,h);c.strokeStyle='#bda776';c.lineWidth=4;c.strokeRect(5,5,w-10,h-10);
  c.fillStyle='#f0d9a6';c.font='500 52px "Songti SC",serif';c.fillText('个人工作室',50,81);
  c.font='24px monospace';c.fillText('2F / STUDIO',445,76);
});
sign(2.85,.48,.35,6.57,3.96,studioSign,.5);
point('#edcc95',5,4,.35,5.8,4.4);
// Tile floor is visible through the shop front.
for(let x=-5.5;x<6;x+=.75)for(let z=-2.8;z<3.4;z+=.75)box(.72,.025,.72,x,.61,z,'#b0ac96');
const shelfColors=['#e7be68','#cd6e54','#88afa6','#b5c3b2','#e7d9ae'];
function shelf(x,z,width=2.15){
  box(width,.12,.65,x,.74,z,'#d6c4a1');
  for(const side of [-1,1])box(.055,1.7,.65,x+side*width*.5,1.55,z,'#53646c');
  for(let level=0;level<4;level++){
    const y=.85+level*.43;box(width,.07,.65,x,y,z,'#d1c6a8');
    for(let j=0;j<8;j++)box(.16,.22+random()*.09,.23,x-width*.43+j*width*.12,y+.18,z+.13,shelfColors[Math.floor(random()*5)]);
  }
}
for(const x of [-4.6,-2,2.7,4.8])shelf(x,-2.55,1.9);
for(const x of [-4.3,-2,2.8])shelf(x,.0,1.6);
// Fridge light, cashier desk and ceiling fixtures.
box(1.6,2.25,.68,4.6,1.72,-2.7,'#e3dcc5');box(1.4,1.75,.035,4.6,1.8,-2.33,'#83a7ad',.45);
for(const x of [4.2,5])box(.03,1.7,.05,x,1.8,-2.29,'#c7d5c9');
box(2.4,.95,.75,-3.8,1.12,2.4,'#ceae76');box(2.6,.12,.9,-3.8,1.65,2.4,'#d9d4ba');
box(.5,.35,.35,-3.6,1.86,2.4,'#24394a');box(.44,.25,.03,-3.6,1.9,2.6,'#56b5b4',.5);
for(const x of [-4,-1,2,4.8]){box(1.55,.035,.24,x,3.36,.3,'#fff2cf',2.5);}
point('#ffd8a0',48,9,-3,2.9,1.8);point('#fff0c7',40,9,3,2.9,1.7);
// Front mullions and tinted, almost transparent glass.
const glass=material('#8ab8c2',.04,{transparent:true,opacity:.12,roughness:.15,metalness:.3,depthWrite:false});
for(const x of [-6,-4.6,-3,-1.4,1.4,3,4.6,6])box(.075,2.9,.12,x,1.98,3.59,'#344c59');
for(const y of [.66,1.63,3.28])for(const x of [-3.73,3.73])box(4.6,.075,.12,x,y,3.59,'#344c59');
for(const x of [-5.3,-3.8,-2.2,2.2,3.8,5.3])box(1.42,2.53,.025,x,1.96,3.58,glass);
// Sliding entrance doors, decals, handles and entrance steps.
box(2.7,.15,.18,0,3.26,3.66,'#253b49');box(.12,.07,.04,0,3.26,3.77,'#83ddd5',2);
const slidingDoors=[];
for(const x of [-.67,.67]){
  const door=new THREE.Group();door.position.x=x;door.userData.restX=x;scene.add(door);slidingDoors.push(door);
  box(1.25,2.54,.04,0,1.94,3.67,glass,0,door);
  for(const dx of [-.62,.62])box(.045,2.6,.06,dx,1.94,3.71,'#869da5',0,door);
  for(const y of [.66,3.22])box(1.28,.045,.06,0,y,3.71,'#869da5',0,door);
  box(1.2,.08,.035,0,1.38,3.74,'#65a7a6',0,door);box(.035,.5,.06,x<0?.46:-.46,1.6,3.78,'#cfdbd6',0,door);
  door.traverse(obj=>obj.userData.dynamic=true);
}
box(3,.12,1.15,0,.48,4,'#818c8d');box(3.3,.1,.45,0,.3,4.65,'#747e7f');
// 细砖纹印在纸面上，共用一张贴图，四个方向保持相同的砌砖比例。
const brickPrint = texture(256,128,(c,w,h)=>{
  c.fillStyle='#a58670'; c.fillRect(0,0,w,h);
  const shades=['#975e47','#aa7054','#9f664c','#ae7659'];
  for(let row=0;row<8;row++){
    for(let col=-1;col<8;col++){
      const x=col*36+(row%2)*18;
      c.fillStyle=shades[(row+col+4)%shades.length];
      c.fillRect(x,row*16,34,14);
    }
  }
});
brickPrint.wrapS=brickPrint.wrapT=THREE.RepeatWrapping;
const paperBrick=new THREE.MeshStandardMaterial({map:brickPrint,roughness:.96});
function brickFace(width,height,x,y,z,angle=0){
  const geo=new THREE.PlaneGeometry(width,height);
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/4,uv.getY(i)*height/2);
  mesh(geo,paperBrick,x,y,z).rotation.y=angle;
}
brickFace(12.1,6.65,0,6.86,3.515);
brickFace(12.1,9.68,0,5.4,-3.52,Math.PI);
for (const side of [-1,1]) {
  brickFace(7,9.68,side*6.115,5.4,0,side*Math.PI/2);
  for (const z of [-1.8,1.8]) {
    const window=new THREE.Group();
    window.position.set(side*6.16,8.62,z);
    window.rotation.y=side*Math.PI/2;
    scene.add(window);
    box(1.45,1.7,.09,0,0,0,'#5c4939',0,window);
    box(1.25,1.49,.05,0,0,.08,material('#c7a276',.24),0,window);
    box(.075,1.49,.07,0,0,.12,'#665541',0,window);
    box(1.56,.1,.27,0,-.88,.08,'#bb9974',0,window);
  }
}
for (const x of [-5.8,-3.1,3.1,5.8]){
  brickFace(.48,2.92,x,1.98,3.71);
}
const awning=box(11.8,.11,1.28,0,3.45,4.08,'#a99072');
awning.rotation.x=.18;
box(11.83,.15,.08,0,3.27,4.7,'#806851');
point('#ffc381',14,8,0,3.05,4.15);

// Vending machines with lit product rows and payment panels.
function vending(x,z,color){
  box(.9,1.85,.75,x,1.34,z,color);box(.71,1.25,.025,x,1.47,z+.39,'#b9d9d1',.6);
  box(.12,.7,.035,x+.29,1.36,z+.42,'#243e50');box(.08,.11,.04,x+.29,1.56,z+.45,'#b7f2d7',1);
  for(let r=0;r<3;r++)for(let j=0;j<4;j++){
    cylinder(.045,.045,.18,x-.25+j*.13,1.12+r*.3,z+.44,shelfColors[(r+j)%5]);box(.07,.018,.025,x-.25+j*.13,.99+r*.3,z+.46,'#71b7c6',1);
  }
  box(.53,.2,.03,x,.65,z+.4,'#142f41');box(.63,.07,.045,x,2.2,z+.41,'#e5faf1',1.7);
  point(color,9,3,x,1.2,z+.7);
}
vending(4.5,4.2,'#148d9c');vending(5.6,4.2,'#c5666e');
// Air conditioning on the side wall, including dark fan blades.
for(const z of [-2,0,2]){
  box(.45,.78,1.15,6.36,2.6,z,'#b4b9af');
  const fan=torus(.25,.025,6.61,2.62,z,'#384d5a');fan.rotation.y=Math.PI/2;
  const face=cylinder(.21,.21,.02,6.61,2.62,z,'#3d5363');face.rotation.z=Math.PI/2;
  for(let i=0;i<3;i++){const a=i*Math.PI/3;rod([6.63,2.62+Math.sin(a)*.21,z+Math.cos(a)*.21],[6.63,2.62-Math.sin(a)*.21,z-Math.cos(a)*.21],.018,'#9aacae');}
}
// Umbrella stand, parcels, bins and shop sandwich board.
box(.65,.65,.4,-1.95,.8,4.15,'#385566');
for(let i=0;i<6;i++)rod([-2.19+i*.09,.65,4.16],[-2.19+i*.09,1.62,4.16],.018,i%2?'#d1b8a3':'#78a7b4');
const umbrella=mesh(new THREE.ConeGeometry(.48,.23,8),material('#cf716d'),-2.17,1.65,4.2);umbrella.rotation.y=.3;
cylinder(.27,.3,.82,3.45,.85,4.3,'#df9c53');cylinder(.3,.3,.08,3.45,1.28,4.3,'#263e4b');
box(.55,.45,.5,6.9,.65,2.8,'#ac8f67');box(.035,.45,.51,6.9,.65,2.8,'#d3bf8d');
const boardTex=texture(256,384,(c,w,h)=>{c.fillStyle='#164a50';c.fillRect(0,0,w,h);c.strokeStyle='#a4c9b3';c.lineWidth=6;c.strokeRect(12,12,w-24,h-24);c.fillStyle='#f2dfb5';c.textAlign='center';c.font='24px serif';c.fillText('今夜も、おかえり。',128,65);c.font='bold 37px serif';c.fillText('COFFEE',128,145);c.font='56px serif';c.fillText('☕',128,225);c.font='21px monospace';c.fillText('HOT / ICE',128,285);c.fillText('24 HOURS',128,330);});
box(.76,1.07,.13,2.25,.95,4.8,'#486562');const board=sign(.7,1,2.25,.95,4.88,boardTex,.13);board.rotation.x=-.07;
for(const x of [1.95,2.55])rod([x,.4,4.6],[x,1.5,4.75],.035,'#8e957f');
// Bicycle with spokes and a triangular frame.
function bicycle(x,z){
  const g=new THREE.Group();g.position.set(x,.45,z);g.rotation.y=.1;scene.add(g);
  for(const px of [-.59,.59]){
    torus(.39,.045,px,.42,0,'#192a35',g);torus(.34,.018,px,.42,0,'#9dabb0',g);
    for(let j=0;j<8;j++){const a=j*Math.PI/4;rod([px,.42,0],[px+Math.cos(a)*.34,.42+Math.sin(a)*.34,0],.006,'#90a1ab',g);}
  }
  const p=[[-.59,.42,0],[-.25,.98,0],[0,.42,0],[.42,1.01,0],[.59,.42,0]];
  for(const [a,b]of [[0,1],[1,2],[2,0],[1,3],[2,3],[3,4]])rod(p[a],p[b],.025,'#70a5ad',g);
  rod([-.25,.98,0],[-.26,1.14,0],.026,'#b4bcb6',g);box(.32,.07,.14,-.26,1.17,0,'#293b47',0,g);
  rod([.42,1.01,0],[.39,1.27,0],.025,'#b4bcb6',g);rod([.39,1.27,-.18],[.39,1.27,.18],.025,'#b4bcb6',g);
  box(.34,.28,.31,.58,1.05,0,material('#617f8b',0,{wireframe:true}),0,g);
}
bicycle(-4.7,4.45);bicycle(-6.35,3.3);
// Warm street lamps, translucent cones, and their pools of light.
const beamMat=new THREE.MeshBasicMaterial({color:'#d3e5d7',transparent:true,opacity:.035,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
function lamp(x,z,dir=1){
  cylinder(.12,.18,.22,x,.2,z,'#536374');rod([x,.25,z],[x,5.7,z],.065,'#6b7e8b');
  rod([x,5.7,z],[x+dir*.7,5.85,z],.045,'#6b7e8b');
  box(.65,.13,.33,x+dir*.72,5.8,z,'#455f6d');box(.48,.035,.25,x+dir*.72,5.71,z,'#ffdfaa',4);
  point('#ffd4a0',65,10,x+dir*.72,5.4,z);halo(x+dir*.72,5.65,z,'#ffe4b9',1.65);
  mesh(new THREE.ConeGeometry(1.65,5.3,24,1,true),beamMat,x+dir*.72,3.02,z);
}
lamp(-8,5,1);lamp(8.5,6.4,-1);lamp(-10,-4,1);lamp(7.8,-6,-1);
// 分支路沿着老钟楼和中心街道延伸，避免宽路面只剩一片反光。
for(let i=0;i<8;i++){
 box(.43,.016,3.17,-16.8+i*.97,.075,-6.99,'#5c728a');
 box(3.41,.016,.38,-9.71,.075,-3.32+i*.88,'#5c728a');
}
for(let x=-20;x<4;x+=3.4)box(1.56,.016,.105,x,.075,-7.12,'#bac4bd');
for(let x=11;x<30;x+=3.42)box(1.6,.016,.12,x,.075,-1.19,'#bac4bd');
for(let z=-25;z<10;z+=3.35)box(.12,.016,1.55,-20.91,.075,z,'#bac4bd');
// Utility poles and sagging overhead cables.
for(const x of [-8.1,8.6]){
  cylinder(.105,.14,8.3,x,4.2,3.4,'#536070');
  box(1.8,.1,.14,x,7.8,3.4,'#374858');
  for(let i=-1;i<=1;i++){cylinder(.085,.085,.24,x+i*.65,7.96,3.4,'#71869a');}
  box(.4,.65,.4,x,6.55,3.4,'#77858b');
}
for(let j=0;j<4;j++){
  const pts=[];for(let i=0;i<=30;i++){const t=i/30;pts.push(new THREE.Vector3(-8.7+t*18,8.05-Math.sin(t*Math.PI)*.65+j*.19,3.4+j*.17));}
  const cable=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#172b42'}));scene.add(cable);
}
// Small bollards, traffic lights, cones and guard rails.
for(const x of [-6.8,-3.5,3.5,6.8]){cylinder(.07,.09,.73,x,.75,5,'#8195a0');cylinder(.08,.08,.05,x,1.04,5,'#d8bc72');}
for(const [x,z]of [[7.7,8],[-8.4,7],[-7,11.9]]){
  box(.37,.05,.37,x,.12,z,'#444b51');cylinder(.025,.16,.53,x,.4,z,'#d98c5e');cylinder(.072,.105,.11,x,.4,z,'#e0cfb0');
}
rod([7.9,.2,4.8],[7.9,3.6,4.8],.045,'#657987');box(.32,.9,.26,7.9,3.5,4.8,'#253d4a');
for(let i=0;i<3;i++){const s=mesh(new THREE.SphereGeometry(.085,10,8),material(i===2?'#56d9aa':'#7d5c4d',i===2?2:0),7.9,3.78-i*.27,4.95);}
// 留出环绕视线。背立面有楼梯间窗与落水管，侧立面露出卡纸楼板的切边。
for (const y of [3.55, 6.98, 10.22]) {
  box(12.65,.08,7.52,0,y,0,'#bc9268');
}
for (const y of [1.9, 5.2, 8.55]) {
  for (const x of [-3.9, .4, 4.25]) {
    box(1.65,1.53,.12,x,y,-3.58,'#705d4e');
    box(1.4,1.31,.08,x,y,-3.68,material(y===5.2?'#dda86e':'#738084',.18));
    box(.07,1.31,.1,x,y,-3.73,'#534c45');
    box(1.82,.12,.28,x,y-.78,-3.65,'#b39a77');
  }
  box(.12,1.65,1.45,-6.14,y,1,'#5f5550');
  box(.1,1.44,1.25,-6.23,y,1,material('#b99b78',.18));
}
rod([-5.4,.5,-3.74],[-5.4,10.18,-3.74],.095,'#6a716d');

// Merge repeated static geometry into instanced draw calls. Dynamic weather stays separate.
scene.updateMatrixWorld(true);
const batches=new Map();
scene.traverse(obj=>{
  if(!obj.isMesh||obj===wetRoad||obj.userData.dynamic||obj.material.transparent||obj.material.map||Array.isArray(obj.material))return;
  const key=obj.geometry.uuid+obj.material.uuid;
  if(!batches.has(key))batches.set(key,[]);batches.get(key).push(obj);
});
for(const list of batches.values())if(list.length>2){
  const inst=new THREE.InstancedMesh(list[0].geometry,list[0].material,list.length);
  list.forEach((obj,i)=>{inst.setMatrixAt(i,obj.matrixWorld);obj.removeFromParent();});
  inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();scene.add(inst);
}

// Soft daylight shadows provide contact and depth; night keeps its existing light balance.
scene.traverse(object=>{
  if(object.isMesh && object.material?.isMeshStandardMaterial && !object.material.transparent){
    object.castShadow=true;object.receiveShadow=true;
  }
});

// Rain is a single line buffer, updated without allocating thousands of objects per frame.
const maxRain=3200;
const rainPositions=new Float32Array(maxRain*6), rainData=new Float32Array(maxRain*4);
for(let i=0;i<maxRain;i++){rainData[i*4]=streetX+(random()-.5)*(streetWidth+6);rainData[i*4+1]=random()*21;rainData[i*4+2]=streetZ+(random()-.5)*(streetDepth+3);rainData[i*4+3]=.35+random()*.6;}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3).setUsage(THREE.DynamicDrawUsage));
const rainMaterial=new THREE.LineBasicMaterial({color:'#9ac9e5',transparent:true,opacity:.18,depthWrite:false});
const rain=new THREE.LineSegments(rainGeo,rainMaterial);rain.frustumCulled=false;scene.add(rain);
// Expanding rings are world-space ripples, not an overlay on the screen.
const rippleGeo=new THREE.RingGeometry(.82,1,28);rippleGeo.rotateX(-Math.PI/2);
const rippleMat=new THREE.MeshBasicMaterial({color:'#79a9bc',transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide});
const rippleCount=110,ripples=new THREE.InstancedMesh(rippleGeo,rippleMat,rippleCount),rippleData=[];
for(let i=0;i<rippleCount;i++){
  let x,z;do{x=streetX+(random()-.5)*(streetWidth-2);z=streetZ+(random()-.5)*(streetDepth-2);}while((Math.abs(x)<7.8&&z<5.6&&z>-6)||(Math.abs(x-22)<8&&z<12&&z>-16)||(z<-8&&x<16));
  rippleData.push({x,z,phase:random(),speed:.5+random()*.7});
}
ripples.frustumCulled=false;scene.add(ripples);
const dummy=new THREE.Object3D();
let rainAmount=.18,paused=reducedMotion,elapsed=0;
function updateWeather(dt){
  elapsed+=dt;
  wetRoad.material.uniforms.rainTime.value=elapsed;
  const count=Math.round(maxRain*rainAmount);rainGeo.setDrawRange(0,count*2);
  for(let i=0;i<count;i++){
    const k=i*4,p=i*6;rainData[k+1]-=dt*(10+rainData[k+3]*5);
    if(rainData[k+1]<0)rainData[k+1]=21;
    const x=rainData[k],y=rainData[k+1],z=rainData[k+2],len=rainData[k+3];
    rainPositions[p]=x;rainPositions[p+1]=y;rainPositions[p+2]=z;rainPositions[p+3]=x+.07;rainPositions[p+4]=y-len;rainPositions[p+5]=z+.025;
  }
  rainGeo.attributes.position.needsUpdate=true;
  ripples.count=Math.round(rippleCount*rainAmount);
  for(let i=0;i<ripples.count;i++){
    const d=rippleData[i],p=(elapsed*d.speed+d.phase)%1;
    dummy.position.set(d.x,.086,d.z);dummy.scale.setScalar(.05+p*.44);dummy.updateMatrix();ripples.setMatrixAt(i,dummy.matrix);
    ripples.setColorAt(i,new THREE.Color().setScalar((1-p)*.8));
  }
  ripples.instanceMatrix.needsUpdate=true;if(ripples.instanceColor)ripples.instanceColor.needsUpdate=true;
}
updateWeather(0);
const composer=new EffectComposer(renderer);
// Renderer antialiasing does not apply to the composer's offscreen render targets.
const samples=Math.min(4,renderer.getContext().getParameter(renderer.getContext().MAX_SAMPLES));
composer.renderTarget1.samples=samples;
composer.renderTarget2.samples=samples;
composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.38,.55,1.12);composer.addPass(bloom);composer.addPass(new OutputPass());
const pavilionLandmark=createPavilionLandmark({
  scene, reducedMotion,
  // 模型淡入完毕再刷新一次阴影缓存，避免加载时先出现一块阴影。
  onRevealed: () => { renderer.shadowMap.needsUpdate = true; },
});
const district=createDistrict(scene,texture);
// 仅给配景叠加与昼夜同步的雨雾，保留反射、阴影和完整模型。近景还原建筑自身材质。
for (const [name,amount] of [['逐日聚变站',.76],['江汉钟楼',.95],['白墙茶院',.914],['梧桐街心园',.69]]){
  const mats=new Map();
  scene.getObjectByName(name).traverse(o=>{
    if(!o.material)return;
    if(!mats.has(o.material)){
      const mat=o.material.clone();
      // 聚变环的时间和日照 uniform 仍由原有控制器驱动。
      if(mat.isShaderMaterial)mat.uniforms=o.material.uniforms;
      mat.onBeforeCompile=shader=>{
        shader.uniforms.quiet=quiet;
        shader.uniforms.hazeAmount={value:amount};
        shader.uniforms.skyTone={value:scene.background};
        shader.uniforms.sunLevel=wetRoad.material.uniforms.daylight;
        // 所有配景共用昼夜过渡，避免聚变站被直接染成天空色。
        shader.fragmentShader=`uniform float quiet, hazeAmount, sunLevel;
          uniform vec3 skyTone;
          `+shader.fragmentShader.replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
          vec3 hazeColor=mix(skyTone, vec3(.19,.242,.285),sunLevel);
          float hazeWeight=hazeAmount*quiet*mix(1.,.58,sunLevel);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeColor,hazeWeight);`);
      };
      mats.set(o.material,mat);
    }
    o.material=mats.get(o.material);
  });
}
const sceneTheme=createSceneTheme({scene,renderer,bloom,hemisphere,moon,fill,rainMaterial,wetRoad,streetBase,beamMat,rippleMat,onDaylight:value=>{pavilionLandmark.setDaylight(value);district.setDaylight(value)}});
const portal=createPortal({scene,camera,controls,renderer,bloom,doors:slidingDoors,studioDoors,noiseDoors,wondersDoors,antikytheraDoors,blockers:entryBlockers,reducedMotion,resetView});
pickers.forEach(btn=>btn.addEventListener('click',()=>{if(!portal.active)chooseView(btn.dataset.view)}));
// 中途接管镜头时补齐目标中心和视场，避免下一次环绕绕错地块。
function finishFlight(){if(flight)updateView(flight.start+flight.duration)}
controls.addEventListener('start',finishFlight);
// 绕单栋转到邻楼一侧时平缓抬高视线，避免镜头钻入背后的楼体。
const nearby=[
  ['shop',6.5,17.6],['tea',6.4,7.2],['clock',6.9,14.5],['fusion',7.3,12.7],['tower',5.6,15.9]
];
function avoidBuildings(){
 let minElevation=.13;
 if(view!=='all'){
  const angle=controls.getAzimuthalAngle();
  const dx=Math.sin(angle),dz=Math.cos(angle);
  for(const [key,radius,roof] of nearby){
   if(key===view)continue;
   const center=key==='shop'?[0,8.65,0]:views[key].target;
   const x=center[0]-controls.target.x,z=center[2]-controls.target.z;
   const along=dx*x+dz*z,side=Math.abs(dx*z-dz*x);
   if(along<=0||side>=radius+3)continue;
   const arch=1-THREE.MathUtils.smoothstep(side,radius*.65,radius+3);
   const elevation=Math.atan2(roof+1.1-controls.target.y,Math.max(1,along-radius));
   minElevation=Math.max(minElevation,.13+arch*(elevation-.13));
  }
 }
 controls.maxPolarAngle=Math.PI/2-minElevation;
}
// UI state is independent: pausing preserves the rain level and stops auto-orbit.
const orbitButton=document.querySelector('#orbit'),pauseButton=document.querySelector('#pause');
function syncPause(){pauseButton.setAttribute('aria-pressed',String(paused));document.querySelector('#pause-icon').textContent=paused?'▷':'Ⅱ';document.querySelector('#pause-label').textContent=paused?'继续':'暂停';}
syncPause();
orbitButton.addEventListener('click',()=>{finishFlight();controls.autoRotate=!controls.autoRotate;orbitButton.setAttribute('aria-pressed',String(controls.autoRotate));if(controls.autoRotate){paused=false;syncPause();}});
pauseButton.addEventListener('click',()=>{paused=!paused;if(paused){controls.autoRotate=false;orbitButton.setAttribute('aria-pressed','false');}syncPause();});
document.querySelector('#reset').addEventListener('click',()=>{controls.autoRotate=false;orbitButton.setAttribute('aria-pressed','false');resetView();});
document.querySelector('#rain').addEventListener('input',event=>{rainAmount=Number(event.target.value)/100;document.querySelector('#rain-value').value=`${event.target.value}%`;updateWeather(0);});
host.addEventListener('keydown',event=>{
  if(portal.active)return;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(event.key))return;
  event.preventDefault();finishFlight();const offset=camera.position.clone().sub(controls.target);
  if(event.key==='ArrowLeft'||event.key==='ArrowRight')offset.applyAxisAngle(new THREE.Vector3(0,1,0),event.key==='ArrowLeft'?.1:-.1);
  if(event.key==='ArrowUp'||event.key==='+')offset.multiplyScalar(.92);
  if(event.key==='ArrowDown'||event.key==='-')offset.multiplyScalar(1.08);
  camera.position.copy(controls.target).add(offset);if(event.key==='Home')resetView();controls.update();
});
let wasPortrait = portrait();
function resize() {
  camera.aspect = innerWidth / innerHeight;
  const vertical = portrait();
  if (portal.active) camera.updateProjectionMatrix();
  else if (wasPortrait !== vertical || flight) chooseView(view,true);
  else {
    const {target,fov}=framing();
    camera.position.add(target.clone().sub(controls.target));
    controls.target.copy(target);camera.fov=fov;camera.updateProjectionMatrix()
  }
  wasPortrait = vertical;
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  document.querySelector('#hint-text').textContent = isSmall() ? '单指环绕 · 双指缩放' : '拖动环绕 · 滚轮缩放';
}
addEventListener('resize',resize);resize();
renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();document.querySelector('#error').hidden=false;});
function scheduleFloorPrefetch(){
  const conn=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  if(conn&&(conn.saveData||conn.effectiveType==='slow-2g'||conn.effectiveType==='2g'))return;
  const run=()=>{
    // 五楼的 Vue 展厅等用户选择后再请求，首屏只预取原有静态页面。
    for(const href of ['../site/','../studio/','../noise/','../wonders/']){
      if(document.head.querySelector(`link[rel="prefetch"][href="${href}"]`))continue;
      const link=document.createElement('link');
      link.rel='prefetch';
      link.href=href;
      document.head.appendChild(link);
    }
  };
  if('requestIdleCallback' in window)window.requestIdleCallback(run,{timeout:2500});
  else setTimeout(run,1200);
}
let previous=performance.now(),firstFrame=true;
function animate(now){
  requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;
  if(document.hidden)return;
  if(!paused)updateWeather(dt);
  if(portal.active)flight=null;
  else if(flight)updateView(now);
  else {avoidBuildings();controls.update(dt);}
  district.update(elapsed);
  sceneTheme.update(now,portal.active);
  portal.update(now);
  pavilionLandmark.update(dt);
  composer.render();
  if(firstFrame){firstFrame=false;document.querySelector('#loading').style.opacity='0';setTimeout(()=>{document.querySelector('#loading').hidden=true;scheduleFloorPrefetch();pavilionLandmark.load();},650);document.body.dataset.ready='true';}
}
requestAnimationFrame(animate);
