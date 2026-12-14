/* True 3D Architectural Cloud Quarry & 4 Miniature Illuminated Dioramas (WebGL2 + threejs-shaders)
 * Renders orthogonal stepped cumulus-stone quarry benches carved around a deep sapphire sky cavity,
 * volumetric sunlit cumulus cloud clusters, falling 3D rain shafts, and four switchable 3D product
 * dioramas suspended on a floating wet-basalt plinth — proportionally framed on both desktop and mobile.
 */
import * as THREE from 'three';

const SPECIMEN_META = [
  { id: 'street', code: '01 · 夜灯街区', href: './street/', accent: 0xf4b852 },
  { id: 'videopick', code: '02 · videoPick', href: './site/', accent: 0x5cc4f0 },
  { id: 'noise', code: '03 · 噪音乐园', href: './noise/', accent: 0x9ab8ff },
  { id: 'backup', code: '04 · LocalPhotoBackup', href: 'https://github.com/mhqamx/LocalPhotoBackup', accent: 0xeab967 }
];

const SKY_PIT_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  void main() {
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_PIT_FRAG = /* glsl */ `
  uniform float uNight;
  uniform float uTime;
  uniform vec3 uAccent;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  void main() {
    float h = clamp((vWorldPos.y + 4.4) / 4.4, 0.0, 1.0);
    vec3 abyssDay = vec3(0.008, 0.044, 0.135);
    vec3 rimDay   = vec3(0.115, 0.405, 0.785);
    vec3 abyssNight = vec3(0.002, 0.010, 0.036);
    vec3 rimNight   = vec3(0.028, 0.135, 0.320);

    vec3 col = mix(mix(abyssDay, abyssNight, uNight), mix(rimDay, rimNight, uNight), pow(h, 1.25));

    /* Subtle directional sun vs shade across orthogonal cut walls + horizontal quarry strata */
    float wallFace = dot(normalize(vNormal), normalize(vec3(0.65, 0.35, -0.55))) * 0.5 + 0.5;
    col *= mix(0.76, 1.18, wallFace);
    float strata = 0.94 + 0.06 * sin(vWorldPos.y * 10.5);
    col *= strata;

    /* Subtle warm/chromatic diorama bounce on pit floor */
    float floorDist = length(vWorldPos.xz);
    float bounce = exp(-floorDist * 0.75) * (1.0 - smoothstep(0.0, 0.45, h));
    col += uAccent * bounce * mix(0.18, 0.34, uNight);

    /* Subtle luminous saw-line shimmer near upper cut rim */
    float rimLine = smoothstep(0.92, 1.0, h) * 0.12;
    col += vec3(0.55, 0.80, 1.0) * rimLine;

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const NOISE_PARTICLE_VERT = /* glsl */ `
  attribute float aPhase;
  uniform float uTime;
  varying float vGlow;
  void main() {
    float breath = 1.0 + 0.11 * sin(uTime * 1.8 + aPhase);
    vec3 p = position * breath;
    p.y += sin(uTime * 1.4 + position.x * 3.0 + aPhase) * 0.04;
    vGlow = 0.55 + 0.45 * sin(uTime * 2.2 + aPhase * 2.0);
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(24.0 / max(1.0, -mvPos.z), 2.0, 6.0);
  }
`;

const NOISE_PARTICLE_FRAG = /* glsl */ `
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.08, d);
    vec3 col = mix(vec3(0.32, 0.65, 0.98), vec3(0.95, 0.98, 1.0), vGlow);
    gl_FragColor = vec4(col * 1.35, core * 0.92);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const SCREEN_GLSL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SCREEN_GLSL_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    /* Clean abstract videoPick media preview UI: deep slate viewport + luminous wave frame + play bar */
    vec3 bg = mix(vec3(0.015, 0.045, 0.095), vec3(0.04, 0.11, 0.21), vUv.y);
    float frame = step(0.10, vUv.x) * step(vUv.x, 0.90) * step(0.42, vUv.y) * step(vUv.y, 0.84);
    float wave = sin(vUv.x * 11.0 + uTime * 1.6) * 0.05 + 0.62;
    vec3 thumb = mix(vec3(0.06, 0.20, 0.36), vec3(0.28, 0.66, 0.88), smoothstep(wave - 0.14, wave + 0.14, vUv.y));
    /* Centered play triangle glow */
    vec2 p = (vUv - vec2(0.5, 0.63)) * vec2(1.0, 1.6);
    float playRing = smoothstep(0.14, 0.11, length(p)) - smoothstep(0.095, 0.075, length(p));
    thumb += vec3(0.95, 0.86, 0.65) * playRing * 0.9;
    vec3 col = mix(bg, thumb, frame);

    /* Action pill & progress bars below frame */
    float bar1 = step(0.12, vUv.x) * step(vUv.x, 0.88) * step(0.21, vUv.y) * step(vUv.y, 0.30);
    col = mix(col, vec3(0.44, 0.82, 0.72), bar1 * 0.95);
    float bar2 = step(0.12, vUv.x) * step(vUv.x, 0.64) * step(0.12, vUv.y) * step(vUv.y, 0.16);
    col = mix(col, vec3(0.25, 0.44, 0.66), bar2 * 0.85);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function makeRng(seed = 2026) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildNightStoreDiorama() {
  const g = new THREE.Group();
  const addBox = (w, h, d, x, y, z, mat, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  /* Wet asphalt sidewalk & crosswalks on the floating island */
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x111e33, roughness: 0.24, metalness: 0.38 });
  const walkMat = new THREE.MeshStandardMaterial({ color: 0x2a3b52, roughness: 0.62, metalness: 0.12 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x9cb4cf, roughness: 0.45, emissive: 0x274060, emissiveIntensity: 0.25 });
  addBox(2.54, 0.06, 2.54, 0, 0.17, 0, roadMat, false);
  addBox(1.88, 0.09, 1.82, -0.18, 0.21, -0.18, walkMat, false);

  for (let i = 0; i < 4; i++) {
    addBox(0.14, 0.015, 0.44, -0.82 + i * 0.38, 0.205, 0.96, stripeMat, false);
    addBox(0.44, 0.015, 0.14, 0.96, 0.205, -0.82 + i * 0.38, stripeMat, false);
  }

  /* Main 2.5-story corner store architecture */
  const wallWarm = new THREE.MeshStandardMaterial({ color: 0x3b485c, roughness: 0.72, metalness: 0.1 });
  const upperWall = new THREE.MeshStandardMaterial({ color: 0xcabca5, roughness: 0.74, metalness: 0.05 });
  const roofDark = new THREE.MeshStandardMaterial({ color: 0x1d2b40, roughness: 0.66, metalness: 0.25 });
  const amberGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf9e,
    emissive: 0xf4ae44,
    emissiveIntensity: 2.2,
    roughness: 0.2
  });
  const tealSign = new THREE.MeshStandardMaterial({
    color: 0x73d2ca,
    emissive: 0x2aa8a0,
    emissiveIntensity: 1.4,
    roughness: 0.3
  });
  const warmCanopy = new THREE.MeshStandardMaterial({
    color: 0xf9e5be,
    emissive: 0xf0b254,
    emissiveIntensity: 1.1,
    roughness: 0.35
  });
  const trimRed = new THREE.MeshStandardMaterial({
    color: 0xe3543b,
    emissive: 0xd93829,
    emissiveIntensity: 0.9,
    roughness: 0.4
  });

  /* Ground floor glowing glass interior + structural corner pillars */
  addBox(1.48, 0.68, 1.38, -0.18, 0.58, -0.18, wallWarm);
  addBox(1.32, 0.52, 0.06, -0.18, 0.56, 0.50, amberGlow, false);
  addBox(0.06, 0.52, 1.22, 0.55, 0.56, -0.18, amberGlow, false);
  /* Mullions over storefront glass */
  const mullionMat = new THREE.MeshStandardMaterial({ color: 0x1a283b, roughness: 0.5, metalness: 0.4 });
  addBox(0.05, 0.56, 0.08, -0.52, 0.56, 0.52, mullionMat);
  addBox(0.05, 0.56, 0.08, 0.16, 0.56, 0.52, mullionMat);
  addBox(0.08, 0.56, 0.05, 0.57, 0.56, -0.52, mullionMat);
  addBox(0.08, 0.56, 0.05, 0.57, 0.56, 0.16, mullionMat);

  /* Illuminated convenience store canopy fascia */
  addBox(1.66, 0.16, 1.56, -0.16, 0.98, -0.16, warmCanopy);
  addBox(1.68, 0.045, 1.58, -0.16, 1.07, -0.16, tealSign, false);
  addBox(1.68, 0.03, 1.58, -0.16, 0.91, -0.16, trimRed, false);

  /* Second floor studio level with glowing amber studio windows */
  addBox(1.46, 0.54, 1.36, -0.18, 1.34, -0.18, upperWall);
  addBox(0.32, 0.30, 0.05, -0.56, 1.35, 0.50, amberGlow, false);
  addBox(0.32, 0.30, 0.05, -0.10, 1.35, 0.50, amberGlow, false);
  addBox(0.32, 0.30, 0.05, 0.32, 1.35, 0.50, amberGlow, false);
  addBox(0.05, 0.30, 0.34, 0.55, 1.35, -0.44, amberGlow, false);
  addBox(0.05, 0.30, 0.34, 0.55, 1.35, 0.06, amberGlow, false);

  /* Rooftop slab + parapet + water tank + HVAC units */
  addBox(1.56, 0.10, 1.46, -0.18, 1.65, -0.18, roofDark);
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.32, 14),
    new THREE.MeshStandardMaterial({ color: 0x6f849c, roughness: 0.45, metalness: 0.45 })
  );
  tank.position.set(0.12, 1.86, -0.45);
  tank.castShadow = true;
  g.add(tank);
  addBox(0.28, 0.16, 0.22, -0.52, 1.78, -0.48, new THREE.MeshStandardMaterial({ color: 0x56697f, roughness: 0.5 }));

  /* Sidewalk vending machines & corner warm streetlamp */
  addBox(0.18, 0.34, 0.14, 0.42, 0.42, 0.64, tealSign);
  addBox(0.18, 0.34, 0.14, 0.64, 0.42, 0.64, trimRed);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.15, 8), mullionMat);
  pole.position.set(-0.98, 0.78, 0.72);
  g.add(pole);
  const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.12), amberGlow);
  lampHead.position.set(-0.88, 1.34, 0.72);
  g.add(lampHead);

  /* Local warm point light bathing the wet crosswalk in golden amber */
  const shopLight = new THREE.PointLight(0xffbe5c, 4.2, 5.2, 1.8);
  shopLight.position.set(0.45, 0.9, 0.95);
  g.add(shopLight);

  return g;
}

function buildVideoPickDiorama() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x16243a, roughness: 0.24, metalness: 0.78 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x7bc2f5, roughness: 0.22, metalness: 0.85, emissive: 0x1e5ea8, emissiveIntensity: 0.35 });

  const phone = new THREE.Group();
  phone.rotation.set(-0.18, 0.36, -0.06);
  phone.position.set(0, 1.15, 0);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.02, 0.12), bodyMat);
  chassis.castShadow = true;
  phone.add(chassis);

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.06), rimMat);
  phone.add(bezel);

  const screenMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: SCREEN_GLSL_VERT,
    fragmentShader: SCREEN_GLSL_FRAG
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.00, 1.86), screenMat);
  screen.position.z = 0.065;
  phone.add(screen);

  /* Floating satellite media cards orbiting cleanly beside the phone */
  const cardMat = new THREE.MeshStandardMaterial({ color: 0x2266aa, emissive: 0x1b528c, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.3 });
  const card1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.04), cardMat);
  card1.position.set(0.95, 0.48, 0.28);
  card1.rotation.y = -0.3;
  phone.add(card1);

  const card2 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.04), new THREE.MeshStandardMaterial({ color: 0x62c5b8, emissive: 0x2d8a80, emissiveIntensity: 0.5, roughness: 0.3 }));
  card2.position.set(-0.92, -0.32, 0.34);
  card2.rotation.y = 0.28;
  phone.add(card2);

  g.add(phone);
  g.userData.update = t => {
    screenMat.uniforms.uTime.value = t;
    card1.position.y = 0.48 + Math.sin(t * 1.6) * 0.07;
    card2.position.y = -0.32 + Math.cos(t * 1.4) * 0.07;
  };
  return g;
}

function buildNoiseDiorama() {
  const g = new THREE.Group();
  const rng = makeRng(8400);
  const count = 840;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const u = rng();
    const v = rng();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = 0.78 + (rng() - 0.5) * 0.24;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    phases[i] = rng() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const pMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: NOISE_PARTICLE_VERT,
    fragmentShader: NOISE_PARTICLE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const cloud = new THREE.Points(geo, pMat);
  cloud.position.y = 1.25;
  g.add(cloud);

  /* Concentric glowing wave rings beneath the breathing particle sculpture */
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x6cb8ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  [0.58, 0.96, 1.24].forEach(rad => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(rad - 0.018, rad, 48), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.22;
    g.add(ring);
  });

  g.userData.update = t => {
    pMat.uniforms.uTime.value = t;
    cloud.rotation.y = t * 0.28;
  };
  return g;
}

function buildBackupDiorama() {
  const g = new THREE.Group();
  const aluMat = new THREE.MeshStandardMaterial({ color: 0xbcc7d4, roughness: 0.28, metalness: 0.85 });
  const grooveMat = new THREE.MeshStandardMaterial({ color: 0x5c6b7e, roughness: 0.45, metalness: 0.7 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xf0a63a, emissiveIntensity: 2.2 });

  /* Stacked finned brushed-aluminum external SSD */
  const ssd = new THREE.Group();
  ssd.position.set(0.32, 0.44, 0.16);
  ssd.rotation.y = -0.28;
  for (let i = 0; i < 4; i++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 1.56), i % 2 === 0 ? aluMat : grooveMat);
    slab.position.y = i * 0.10;
    slab.castShadow = true;
    ssd.add(slab);
  }
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.04), ledMat);
  led.position.set(0, 0.16, 0.79);
  ssd.add(led);
  g.add(ssd);

  /* Paired dark titanium phone dock + braided transfer arc */
  const phone = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.10, 1.48),
    new THREE.MeshStandardMaterial({ color: 0x162438, roughness: 0.25, metalness: 0.7 })
  );
  phone.position.set(-0.68, 0.26, -0.05);
  phone.rotation.y = 0.18;
  phone.castShadow = true;
  g.add(phone);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 0.28, 0.68),
    new THREE.Vector3(-0.18, 0.30, 1.04),
    new THREE.Vector3(0.46, 0.36, 0.92)
  ]);
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 20, 0.036, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x2b3648, roughness: 0.7 })
  );
  g.add(cable);

  g.userData.update = t => {
    ledMat.emissiveIntensity = 1.6 + 0.8 * Math.sin(t * 3.0);
  };
  return g;
}

export function mountCloudQuarryShader({ wrap, canvas, tagEl }) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!wrap || !canvas || reducedMotion) {
    wrap?.classList.add('is-fallback');
    return { setSpecimen: () => {}, setTheme: () => {} };
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    if (!renderer.capabilities.isWebGL2) {
      renderer.dispose();
      wrap.classList.add('is-fallback');
      return { setSpecimen: () => {}, setTheme: () => {} };
    }
  } catch {
    wrap.classList.add('is-fallback');
    return { setSpecimen: () => {}, setTheme: () => {} };
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const dayBg = new THREE.Color(0xf3f6f9);
  const nightBg = new THREE.Color(0x081221);
  let targetNight = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
  let currentNight = targetNight;
  scene.background = dayBg.clone().lerp(nightBg, currentNight);

  /* Crisp Architectural Isometric Orthographic Camera — zero aspect squash on any viewport! */
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 80);
  camera.position.set(14.5, 13.8, 14.5);
  camera.lookAt(0, 0.25, 0);

  /* Studio Daylight + Sky-Bounce + Cavity Uplight */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x3b6fa8, 1.25);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff9ee, 2.35);
  sun.position.set(-11, 18, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 2, far: 45 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const cavityBounce = new THREE.PointLight(0x4da7e6, 5.5, 13, 1.5);
  cavityBounce.position.set(0, -1.8, 0);
  scene.add(cavityBounce);

  /* Root architectural quarry world group (positioned right on desktop, centered on mobile) */
  const quarryWorld = new THREE.Group();
  scene.add(quarryWorld);

  /* 1. Recessed Sky-Pit Chamber with Custom Vertical Sky-Depth GLSL Shader */
  const pitMat = new THREE.ShaderMaterial({
    uniforms: {
      uNight: { value: currentNight },
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color(SPECIMEN_META[0].accent) }
    },
    vertexShader: SKY_PIT_VERT,
    fragmentShader: SKY_PIT_FRAG,
    side: THREE.BackSide
  });
  const pitBox = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.8, 6.2), pitMat);
  pitBox.position.y = -1.92;
  quarryWorld.add(pitBox);

  /* 2. Stepped Orthogonal Architectural Quarry Benches + Continuous Outer Stone Skirt
   * Outer skirt extends well past camera bounds so the recessed pit box underside NEVER peeks out.
   */
  const benchMat = new THREE.MeshStandardMaterial({
    color: 0xeaf0f6,
    roughness: 0.88,
    metalness: 0.04
  });
  const outerGroundMat = new THREE.MeshStandardMaterial({
    color: 0xf3f6f9,
    roughness: 0.96,
    metalness: 0.0
  });
  const ledgeRimMat = new THREE.MeshStandardMaterial({
    color: 0xb9cee3,
    roughness: 0.42,
    metalness: 0.25
  });

  function addRingBenches(innerHalf, thickness, height, yCenter, mat, cast = true) {
    const span = innerHalf * 2 + thickness * 2;
    const parts = [
      [span, height, thickness, 0, yCenter, -(innerHalf + thickness / 2)],
      [span, height, thickness, 0, yCenter, innerHalf + thickness / 2],
      [thickness, height, innerHalf * 2, -(innerHalf + thickness / 2), yCenter, 0],
      [thickness, height, innerHalf * 2, innerHalf + thickness / 2, yCenter, 0]
    ];
    for (const [w, h, d, x, y, z] of parts) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      quarryWorld.add(m);
    }
  }

  /* Lower chiseled sapphire-edge step + upper terrace + wide opaque cumulus skirt hiding pit exterior */
  addRingBenches(2.55, 0.56, 0.68, -1.16, benchMat);
  addRingBenches(3.08, 1.55, 0.90, -0.36, benchMat);
  addRingBenches(4.55, 11.0, 4.40, -2.05, outerGroundMat, false);
  addRingBenches(3.06, 0.06, 0.06, 0.12, ledgeRimMat);
  addRingBenches(2.53, 0.05, 0.05, -0.80, ledgeRimMat);

  /* Sculpted architectural cut cloud-stone blocks resting on upper back & side ledges */
  const blockCoords = [
    [-3.75, 0.42, -3.25, 1.35, 0.64, 1.25],
    [3.85, 0.56, -2.85, 1.50, 0.86, 1.40],
    [-3.45, 0.34, 3.65, 1.15, 0.46, 1.05]
  ];
  for (const [x, y, z, w, h, d] of blockCoords) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), benchMat);
    b.position.set(x, y, z);
    b.castShadow = true;
    b.receiveShadow = true;
    quarryWorld.add(b);
  }

  /* 3. Volumetric 3D Sculpted Cumulus Cloud Banks framing the perimeter rim (InstancedMesh)
   * Opens cleanly along the camera-facing front-lower quadrant (x + z > 2.2) so the entire deep
   * sapphire sky cavity and illuminated miniature 3D corner store read unobstructed.
   */
  const rng = makeRng(20261128);
  const puffGeo = new THREE.IcosahedronGeometry(1, 2);
  const posAttr = puffGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i), vy = posAttr.getY(i), vz = posAttr.getZ(i);
    const n = 1.0 + 0.14 * Math.sin(vx * 3.1 + vy * 2.4) * Math.cos(vz * 2.8);
    posAttr.setXYZ(i, vx * n, vy * n * 0.74, vz * n);
  }
  puffGeo.computeVertexNormals();

  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf8fbff,
    roughness: 0.94,
    metalness: 0.0
  });

  const puffSpecs = [];
  for (let i = 0; i < 126; i++) {
    const angle = (i / 126) * Math.PI * 2 + (rng() - 0.5) * 0.16;
    const isFrontView = Math.cos(angle) > 0.05 && Math.sin(angle) > 0.05;
    const baseRadius = isFrontView ? 4.85 : 3.95;
    const radius = baseRadius + rng() * 3.0;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (Math.abs(x) < 3.45 && Math.abs(z) < 3.45) continue;
    const scale = (isFrontView ? 0.52 : 0.64) + rng() * (isFrontView ? 0.72 : 1.08);
    const y = (isFrontView ? -0.18 : 0.24) + (radius - 3.7) * 0.14 + rng() * 0.62;
    puffSpecs.push({ x, y, z, scale, phase: rng() * Math.PI * 2 });
  }

  const cloudsInst = new THREE.InstancedMesh(puffGeo, cloudMat, puffSpecs.length);
  cloudsInst.castShadow = true;
  cloudsInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  puffSpecs.forEach((p, idx) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.scale.set(p.scale * 1.15, p.scale * 0.74, p.scale * 1.05);
    dummy.rotation.set(0, p.phase, 0);
    dummy.updateMatrix();
    cloudsInst.setMatrixAt(idx, dummy.matrix);
  });
  cloudsInst.instanceMatrix.needsUpdate = true;
  quarryWorld.add(cloudsInst);

  /* 4. Floating Wet-Basalt Island Plinth + 4 Switchable Live Miniature 3D Dioramas */
  const island = new THREE.Group();
  island.position.set(0, -0.34, 0);
  quarryWorld.add(island);

  const plinthTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.68, 0.16, 2.68),
    new THREE.MeshStandardMaterial({ color: 0x0e1d35, roughness: 0.34, metalness: 0.58 })
  );
  plinthTop.position.y = 0.08;
  plinthTop.castShadow = true;
  plinthTop.receiveShadow = true;
  island.add(plinthTop);

  const plinthUnder = new THREE.Mesh(
    new THREE.BoxGeometry(2.34, 0.14, 2.34),
    new THREE.MeshStandardMaterial({ color: 0x163663, roughness: 0.4, metalness: 0.5 })
  );
  plinthUnder.position.y = -0.07;
  island.add(plinthUnder);

  const plinthTrimMat = new THREE.MeshBasicMaterial({ color: SPECIMEN_META[0].accent });
  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.025, 2.72), plinthTrimMat);
  plinthTrim.position.y = 0.01;
  island.add(plinthTrim);

  const dioramas = [
    buildNightStoreDiorama(),
    buildVideoPickDiorama(),
    buildNoiseDiorama(),
    buildBackupDiorama()
  ];
  dioramas.forEach((d, idx) => {
    d.visible = idx === 0;
    island.add(d);
  });

  /* 5. Delicate Falling 3D Rain Streaks Inside the Excavated Sky Pit */
  const rainCount = 86;
  const rainPos = new Float32Array(rainCount * 6);
  const rainSpeed = new Float32Array(rainCount);
  for (let i = 0; i < rainCount; i++) {
    const rx = (rng() - 0.5) * 4.8;
    const ry = rng() * 5.2 - 2.6;
    const rz = (rng() - 0.5) * 4.8;
    rainPos[i * 6] = rx;
    rainPos[i * 6 + 1] = ry;
    rainPos[i * 6 + 2] = rz;
    rainPos[i * 6 + 3] = rx;
    rainPos[i * 6 + 4] = ry - 0.36;
    rainPos[i * 6 + 5] = rz;
    rainSpeed[i] = 2.4 + rng() * 2.1;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0x9ad0ff, transparent: true, opacity: 0.36 });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  quarryWorld.add(rainLines);

  /* Responsive Camera Framing — Guarantees Orthogonal Geometry Without Mobile Squash */
  let isMobile = innerWidth <= 780;
  function updateLayout() {
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(2, Math.floor(rect.width));
    const h = Math.max(2, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, w <= 780 ? 1.5 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);

    isMobile = innerWidth <= 780;
    const aspect = w / h;
    const frustumH = isMobile ? 7.4 : 8.4;
    const frustumW = frustumH * aspect;

    camera.left = -frustumW / 2;
    camera.right = frustumW / 2;
    camera.top = frustumH / 2;
    camera.bottom = -frustumH / 2;
    camera.updateProjectionMatrix();

    /* Shift the quarry cleanly onto the right half on desktop; perfectly centered on mobile */
    if (isMobile) {
      quarryWorld.position.set(0, -0.15, 0);
    } else {
      const rightShift = Math.min(3.5, frustumW * 0.175);
      /* In isometric camera looking from (+1, +1, +1), screen +X maps to (+0.707, 0, -0.707) */
      quarryWorld.position.set(rightShift * 0.707, -0.18, -rightShift * 0.707);
    }
  }

  updateLayout();
  const ro = new ResizeObserver(updateLayout);
  ro.observe(wrap);

  /* Pointer Parallax & Specimen Switching */
  const pointerTarget = new THREE.Vector2(0, 0);
  const pointerSmooth = new THREE.Vector2(0, 0);
  wrap.addEventListener('pointermove', event => {
    const r = wrap.getBoundingClientRect();
    pointerTarget.set(
      ((event.clientX - r.left) / r.width) * 2 - 1,
      -((event.clientY - r.top) / r.height) * 2 + 1
    );
  }, { passive: true });
  wrap.addEventListener('pointerleave', () => pointerTarget.set(0, 0), { passive: true });

  let activeIndex = 0;
  let liftAnim = 1;
  const targetAccent = new THREE.Color(SPECIMEN_META[0].accent);
  const currentAccent = new THREE.Color(SPECIMEN_META[0].accent);

  function setSpecimen(idx) {
    const safeIdx = Math.max(0, Math.min(SPECIMEN_META.length - 1, idx));
    const meta = SPECIMEN_META[safeIdx];
    if (tagEl) {
      tagEl.textContent = meta.code;
      tagEl.href = meta.href;
    }
    if (safeIdx === activeIndex) return;
    dioramas.forEach((d, i) => { d.visible = i === safeIdx; });
    activeIndex = safeIdx;
    liftAnim = 0;
    targetAccent.setHex(meta.accent);
  }

  function setTheme(theme) {
    targetNight = theme === 'dark' ? 1 : 0;
  }

  /* Pause GPU work whenever offscreen or tab inactive */
  let inView = true;
  let tabActive = !document.hidden;
  const io = new IntersectionObserver(entries => {
    inView = entries[0]?.isIntersecting ?? true;
  }, { threshold: 0.02 });
  io.observe(wrap);
  document.addEventListener('visibilitychange', () => { tabActive = !document.hidden; });

  const timer = new THREE.Timer();
  timer.connect(document);

  const cloudDayColor = new THREE.Color(0xf8fbff);
  const cloudNightColor = new THREE.Color(0x182b47);
  const benchDayColor = new THREE.Color(0xeaf0f6);
  const benchNightColor = new THREE.Color(0x10213b);

  renderer.setAnimationLoop(() => {
    if (!inView || !tabActive) return;
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const elapsed = timer.getElapsed();

    pointerSmooth.lerp(pointerTarget, Math.min(1, dt * 4.2));
    currentNight += (targetNight - currentNight) * Math.min(1, dt * 4.5);
    currentAccent.lerp(targetAccent, Math.min(1, dt * 5.0));

    if (liftAnim < 1) liftAnim = Math.min(1, liftAnim + dt * 3.2);
    const liftEase = 1 - Math.pow(1 - liftAnim, 3);

    /* Theme atmosphere transition */
    scene.background.copy(dayBg).lerp(nightBg, currentNight);
    outerGroundMat.color.copy(dayBg).lerp(nightBg, currentNight);
    cloudMat.color.copy(cloudDayColor).lerp(cloudNightColor, currentNight);
    benchMat.color.copy(benchDayColor).lerp(benchNightColor, currentNight);
    sun.intensity = THREE.MathUtils.lerp(2.35, 0.95, currentNight);
    hemi.intensity = THREE.MathUtils.lerp(1.25, 0.65, currentNight);
    pitMat.uniforms.uNight.value = currentNight;
    pitMat.uniforms.uTime.value = elapsed;
    pitMat.uniforms.uAccent.value.copy(currentAccent);
    plinthTrimMat.color.copy(currentAccent);

    /* Gentle architectural hover float + pointer inspection parallax */
    const baseHover = -0.34 + Math.sin(elapsed * 1.15) * 0.065 - (1 - liftEase) * 0.42;
    island.position.y = baseHover;
    island.rotation.y = pointerSmooth.x * 0.14 + Math.sin(elapsed * 0.45) * 0.03;
    quarryWorld.rotation.y = pointerSmooth.x * 0.045;
    quarryWorld.rotation.x = -pointerSmooth.y * 0.025;

    dioramas[activeIndex]?.userData?.update?.(elapsed);

    /* Animate 3D falling rain shafts inside the sky cavity */
    const rArr = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      let y = rArr[i * 6 + 1] - rainSpeed[i] * dt;
      if (y < -2.7) y = 2.5;
      rArr[i * 6 + 1] = y;
      rArr[i * 6 + 4] = y - 0.36;
    }
    rainGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  });

  return { setSpecimen, setTheme };
}
