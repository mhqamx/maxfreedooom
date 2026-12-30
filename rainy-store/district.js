import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from 'three';
const pi = Math.PI,
  tau = 2 * pi,
  cos = Math.cos,
  sin = Math.sin;
const ink = 0x283849,
  stone = 0xb6ab99,
  tile = 0x304456,
  wood = 0x743f2a,
  gold = 0xd49c57,
  white = 0xefe8d6,
  iron = 0x445666;
const amber = '#ffb354',
  ice = '#36dbff',
  rose = '#ff6643',
  cream = '#ffe5a8';
export function createDistrict(scene, texture) {
  let root,
    seed = 7;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const hands = [];
  const paints = new Map(),
    unit = new T.BoxGeometry(1, 1, 1),
    orb = new T.SphereGeometry(1, 10, 7);
  function mat(c) {
    if (!paints.has(c)) {
      const neon = typeof c === 'string';
      paints.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          emissive: neon ? c : 0,
          emissiveIntensity: neon ? (c === cream ? 0.58 : 1.1) : 0,
          roughness: 0.76,
          side: T.DoubleSide,
        }),
      );
    }
    return paints.get(c);
  }
  function mesh(g, x, y, z, c) {
    const o = new T.Mesh(g, mat(c));
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    root.add(o);
    return o;
  }
  function box(x, y, z, w, h, d, c, ry = 0, rz = 0, rx = 0) {
    const o = mesh(unit, x, y, z, c);
    o.scale.set(w, h, d);
    o.rotation.set(rx, ry, rz, 'YXZ');
    return o;
  }
  function cyl(x, y, z, r, h, c, top = r, n = 32) {
    return mesh(new T.CylinderGeometry(top, r, h, n), x, y, z, c);
  }
  function ball(x, y, z, a, b, d, c) {
    let o = mesh(orb, x, y, z, c);
    o.scale.set(a, b, d);
    return o;
  }
  function rod(x, y, z, X, Y, Z, r, c) {
    const v = new T.Vector3(X - x, Y - y, Z - z),
      o = cyl((x + X) / 2, (y + Y) / 2, (z + Z) / 2, r, v.length(), c, r, 8);
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    return o;
  }
  function ring(x, y, z, r, t, c, rx = pi / 2, ry = 0, rz = 0) {
    const o = mesh(new T.TorusGeometry(r, t, 6, 48), x, y, z, c);
    o.rotation.set(rx, ry, rz);
    return o;
  }
  function tree(x, y, z, s = 1, fall = false) {
    const leaves = fall ? [0xc75c2c, 0xf19930, 0xd3a22e] : [0x357362, 0x559753, 0x96b759];
    cyl(x, y + 0.55 * s, z, 0.095 * s, 1.1 * s, wood, 0.058 * s, 7);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4,
        k = i == 5 ? 0 : 0.3 * s;
      ball(
        x + k * cos(a),
        y + s * (1.03 + i * 0.082),
        z + k * sin(a),
        0.43 * s,
        (0.45 + rnd() * 0.28) * s,
        0.42 * s,
        leaves[i % 3],
      );
    }
  }
  function lamp(x, y, z, h = 1.6) {
    cyl(x, y + h / 2, z, 0.05, h, ink);
    box(x, y + h, z, 0.25, 0.39, 0.25, cream);
    box(x, y + h + 0.22, z, 0.37, 0.06, 0.37, gold);
  }
  function plinth(c = 0x546476) {
    box(0, -0.34, 0, 10, 0.46, 7.6, ink);
    box(0, -0.15, 0, 10.02, 0.04, 7.62, 0xb68751);
    box(0, -0.06, 0, 10, 0.12, 7.6, c);
  }
  function roof(x, y, z, w, d) {
    const h = d * 0.29,
      len = Math.hypot(h, d / 2);
    for (let s of [-1, 1]) {
      box(x, y + h / 2, z + (s * d) / 4, w, 0.14, len, tile, 0, 0, s * Math.atan(0.58));
      for (let a = -w / 2; a < w / 2; a += 0.19)
        rod(x + a, y + h + 0.075, z, x + a, y + 0.07, z + (s * d) / 2, 0.028, 0x586676);
      box(x, y - 0.04, z + (s * d) / 2, w, 0.12, 0.15, ink);
    }
    box(x, y + h + 0.1, z, w + 0.2, 0.16, 0.2, ink);
  }
  // 白墙茶院以高低两进屋脊、阶梯山墙和格栅窗围出茶席。
  function tea() {
    plinth(0x827d73);
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 8; j++)
        box(i - 4.5, 0.02, j * 0.95 - 3.32, 0.97, 0.045, 0.92, i % 2 ? 0x9d998d : stone);
    function hall(x, z, w, d, h) {
      box(x, h / 2, z, w, h, d, white);
      roof(x, h, z, w + 0.65, d + 0.85);
      for (let s of [-1, 1]) {
        let a = x + (s * w) / 2;
        for (let i = -2; i <= 2; i++) {
          let top = h + (3 - Math.abs(i)) * 0.43;
          box(a, top / 2, z + (i * d) / 5, 0.18, top, d / 5 + 0.02, white);
          box(a, top + 0.06, z + (i * d) / 5, 0.33, 0.14, d / 5 + 0.15, tile);
        }
      }
      for (let i = 0; i < Math.round(w / 0.87); i++) {
        let a = x - w / 2 + 0.44 + i * 0.87,
          b = z + d / 2;
        box(a, 1.17, b, 0.8, 2.31, 0.09, wood);
        box(a, 1.34, b + 0.06, 0.63, 1.42, 0.05, amber);
        for (let j = -1; j <= 1; j++) box(a + j * 0.165, 1.34, b + 0.1, 0.035, 1.42, 0.035, wood);
        for (let j = -1; j <= 1; j++) box(a, 1.34 + j * 0.48, b + 0.1, 0.67, 0.05, 0.035, wood);
      }
    }
    hall(0, -1.88, 7.78, 2.76, 3.35);
    hall(-2.8, 1.36, 2.68, 3.1, 2.52);
    for (let s of [-1, 1]) {
      box(3.74 * s, 1.43, -0.35, 0.16, 2.78, 0.17, wood);
      box(3.74 * s, 0.18, -0.35, 0.31, 0.36, 0.31, stone);
      for (let k = 0; k < 6; k++)
        box(3.96 * s, 1.65, -2.61 + k * 0.29, 0.1, 1.31, 0.17, k % 2 ? wood : amber);
    }
    for (let z of [1.59, 2.35])
      for (let i = 0; i < 5; i++)
        box(-1.45, 1.39, z + i * 0.13, 0.12, 1.08, 0.095, i % 2 ? wood : amber);
    box(0, 3.18, -0.07, 7.58, 0.14, 0.14, wood);
    box(0, 2.52, -0.36, 1.85, 0.53, 0.13, wood);
    label('云 轩 茶 舍', 0, 2.52, -0.28, 1.72, 0.44, '#ffdf9a', '#532b1c');
    box(1.2, 0.16, 0.1, 5.25, 0.32, 1, wood);
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      ball(i * 1.02, 2.6, -0.04, 0.18, 0.24, 0.18, rose);
      cyl(i * 1.02, 3.04, -0.04, 0.02, 0.52, wood);
      cyl(i * 1.02, 2.37, -0.04, 0.077, 0.055, gold);
      cyl(i * 1.02, 2.26, -0.04, 0.019, 0.19, rose);
    }
    tree(3.63, 0.06, 1.67, 1.36, true);
    cyl(1, 0.43, 1.86, 0.63, 0.08, wood);
    cyl(1, 0.22, 1.86, 0.16, 0.4, wood);
    for (let i = 0; i < 4; i++) {
      let a = (i * pi) / 2;
      cyl(1 + 0.92 * cos(a), 0.21, 1.86 + 0.92 * sin(a), 0.23, 0.38, wood);
    }
    for (let a of [0.75, 1.08, 1.36]) cyl(a, 0.55, 1.88, 0.084, 0.13, white);
    for (let x of [-4.45, 4.45]) lamp(x, 0.05, 3.06);
  }
  // 砖砌钟楼的四个钟面共用武汉时间。
  function clock() {
    plinth();
    const brick = 0xa4523a,
      copper = 0x448783;
    for (let i = 0; i < 3; i++)
      box(0, 0.09 + 0.16 * i, 0.15, 8.8 - i * 0.46, 0.18, 5.75 - i * 0.42, stone);
    box(0, 2.04, -0.5, 7.8, 3.15, 3.8, brick);
    roof(0, 3.73, -0.48, 8, 4);
    for (let y of [0.56, 2.05, 3.59, 3.8]) box(0, y, -0.5, 8.09, 0.125, 4.04, white);
    for (let s of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        for (let y of [1.35, 2.79]) {
          let x = s * (1.58 + i * 0.86);
          for (let z of [-2.43, 1.43]) {
            box(x, y, z, 0.59, 1.15, 0.1, stone);
            box(x, y, z, 0.45, 1.01, 0.12, cream);
            box(x, y, z, 0.05, 1.03, 0.16, iron);
            box(x, y + 0.16, z, 0.52, 0.05, 0.16, iron);
          }
        }
      for (let z of [-1.8, -0.95, -0.1, 0.75])
        for (let y of [1.34, 2.83]) {
          box(s * 3.92, y, z, 0.08, 1.12, 0.55, white);
          box(s * 3.94, y, z, 0.1, 0.95, 0.38, amber);
        }
    }
    box(0, 3.6, 0.6, 2.38, 6.4, 2.9, brick);
    for (let y of [2.18, 4.52, 4.75, 6.64, 6.84]) box(0, y, 0.6, 2.7, 0.15, 3.2, white);
    for (let x of [-1.07, 1.07]) {
      box(x, 3.38, 2.07, 0.21, 6, 0.17, stone);
      lamp(x * 1.53, 0.16, 2.89);
    }
    for (let i = -1; i <= 1; i++) box(i * 0.46, 3.33, 2.06, 0.3, 1.68, 0.09, amber);
    box(0, 1.26, 2.07, 1.3, 1.67, 0.18, wood);
    box(0, 1.37, 2.18, 1.04, 1.18, 0.12, amber);
    box(0, 1.3, 2.27, 0.07, 1.56, 0.09, wood);
    for (let s of [-1, 1]) {
      for (let j = 0; j < 12; j++) box(s * 3.82, 0.73 + j * 0.24, 1.42, 0.31, 0.145, 0.18, stone);
      for (let j = 0; j < 10; j++) box(s * 1.08, 4.9 + j * 0.18, 2.05, 0.2, 0.091, 0.16, stone);
    }
    for (let i = 0; i < 4; i++) {
      const a = (pi * i) / 2,
        r = i % 2 ? 1.21 : 1.47;
      const pt = (xx, yy, d) => [d * sin(a) + xx * cos(a), 5.69 + yy, 0.6 + d * cos(a) - xx * sin(a)];
      const dial = cyl(...pt(0, 0, r), 0.83, 0.11, cream, 0.83, 48);
      dial.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(sin(a), 0, cos(a)));
      ring(...pt(0, 0, r + 0.07), 0.8, 0.078, gold, 0, a);
      for (let j = 0; j < 12; j++) {
        const b = (j * pi) / 6;
        box(...pt(0.645 * sin(b), 0.645 * cos(b), r + 0.07), 0.05, 0.14, 0.05, ink, a, -b);
      }
      const pivot = new T.Group();
      pivot.position.set(...pt(0, 0, r + 0.107));
      pivot.rotation.y = a;
      root.add(pivot);
      const pair = [0.41, 0.58].map((len, j) => {
        const hand = new T.Mesh(
          new T.BoxGeometry(j ? 0.052 : 0.079, len, 0.028).translate(0, len / 2, 0),
          mat(0x101a25),
        );
        pivot.add(hand);
        return hand;
      });
      hands.push(pair);
      ball(...pt(0, 0, r + 0.15), 0.073, 0.073, 0.073, ink);
    }
    cyl(0, 7.45, 0.6, 1.82, 1.13, copper, 0.97, 4).rotation.y = pi / 4;
    cyl(0, 8.24, 0.6, 0.65, 0.55, wood, 0.65, 8);
    cyl(0, 8.88, 0.6, 0.99, 0.8, copper, 0.08, 8);
    cyl(0, 9.54, 0.6, 0.05, 0.74, gold);
    ball(0, 9.85, 0.6, 0.12, 0.12, 0.12, amber);
    tree(-4.34, 0, 1.33, 0.91);
    tree(4.34, 0, 1.33, 0.91);
  }
  function label(text, x, y, z, w, h, fg, bg) {
    const map = texture(512, 128, (c, W, H) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);
      c.fillStyle = fg;
      c.font = 'bold 62px "PingFang SC",sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, W / 2, H / 2, 490);
    });
    const sign = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.62 }),
    );
    sign.position.set(x, y, z);
    root.add(sign);
  }
  const plasmaTime = { value: 0 },
    sunlight = { value: 0 };
  // 核心是虚构的展陈剖面。用环面自身的 UV 绘制流动光丝，暂停时保留当前帧。
  function plasma() {
    const shell = new T.ShaderMaterial({
      uniforms: { seconds: plasmaTime, day: sunlight },
      vertexShader: `varying vec2 vUv; varying vec3 n; varying vec3 eye;
 void main(){
 vUv=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);
 eye=-p.xyz; gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `varying vec2 vUv; varying vec3 n; varying vec3 eye;
 uniform float seconds,day;
 void main(){
 float u=vUv.x*6.2831853,v=vUv.y*6.2831853;
 // 让几束细丝以不同速度沿圆周穿行，亮度主要集中在纤维中心。
 float twist= v+u*2.+.2*sin(7.*u-seconds*.81);
 float stream=twist+.15*sin(8.*twist+u*3.+seconds)+.07*sin(v*9.+u*21.-2.6*seconds);
 float bands=pow(.5+.5*cos(stream*7.-seconds*1.55),9.);
 float fine=pow(.5+.5*cos(27.*v+4.*sin(u*9.+v*4.+seconds)+21.*u-seconds*4.),6.);
 float pulse=pow(.5+.5*cos(3.*u-seconds*1.5+.63*sin(5.*v+u)),3.);
 float face=abs(dot(normalize(n),normalize(eye)));
 vec3 col=mix(vec3(.12,.015,.64),vec3(.002,.175,.57),smoothstep(.0,.85,face));
 col+=vec3(.025,.34,.64)*(bands+.5*fine+pulse*.4);
 col+=vec3(.23,.6,.94)*(bands+fine)*pulse;
 col+=vec3(.02,.57,.9)*pow(1.-face,3.);
 gl_FragColor=vec4(col*mix(1.,.84,day),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    });
    const torus = new T.Mesh(new T.TorusGeometry(2.75, 0.59, 20, 96), shell);
    torus.rotation.x = pi / 2;
    torus.position.y = 4.39;
    root.add(torus);
    const haze = new T.Mesh(
      new T.TorusGeometry(2.75, 0.78, 12, 64),
      new T.MeshBasicMaterial({
        color: 0x1a9cff,
        transparent: true,
        opacity: 0.155,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    haze.rotation.x = pi / 2;
    haze.position.y = 4.39;
    root.add(haze);
  }
  function fusion() {
    const gun = 0x192c42,
      silver = 0x91a6ba,
      ceramic = 0xd6e1e2,
      copper = 0xc76c35,
      signal = '#ff8441';
    const radial = (a, r, y, w, h, d, c) => box(sin(a) * r, y, cos(a) * r, w, h, d, c, a);
    box(0, -0.18, 0, 10, 0.36, 10, iron);
    box(0, -0.042, 0, 9.93, 0.1, 9.93, 0x748598);
    for (let i = 0; i < 5; i++)
      box(0, 0.08 + i * 0.12, 4.69 - i * 0.21, 2.95 - i * 0.15, 0.16, 0.36, silver);
    // 环形机房与外挑的检修走廊，入口朝向两条斑马线。
    cyl(0, 0.42, 0, 4.48, 0.78, gun, 4.14, 48);
    cyl(0, 1.37, 0, 3.93, 1.61, ink, 3.93, 48);
    for (let i = 0; i < 48; i++) {
      const a = (i * tau) / 48;
      radial(a, 3.96, 1.32, 0.41, 0.84, 0.11, i % 4 ? 0x27516a : ice);
      radial(a, 4, 1.3, 0.063, 1.24, 0.17, silver);
      radial(a, 4.18, 0.48, 0.48, 0.42, 0.27, silver);
    }
    for (const y of [0.74, 1.91, 2.39]) {
      cyl(0, y, 0, 4.21, 0.18, silver, 4.21, 48);
      ring(0, y + 0.105, 0, 4.18, 0.033, ice);
    }
    box(0, 1.22, 4.05, 2.31, 1.61, 0.45, gun);
    box(0, 1.17, 4.31, 1.72, 1.13, 0.1, 0x396681);
    for (let x of [-0.9, 0, 0.9]) box(x, 1.13, 4.38, 0.05, 1.22, 0.07, ceramic);
    label('逐日  /  F-01', 0, 1.96, 4.35, 2.25, 0.49, '#adfaff', '#0a2035');
    cyl(0, 2.51, 0, 4.54, 0.18, gun, 4.52, 64);
    for (let i = 0; i < 48; i++) {
      const a = (i * tau) / 48;
      radial(a, 4.45, 2.87, 0.035, 0.54, 0.035, signal);
      radial(a, 4.38, 2.63, 0.38, 0.035, 0.123, i % 2 ? gold : ink);
    }
    for (let y of [2.92, 3.13]) ring(0, y, 0, 4.45, 0.023, gold);
    // 前方敞开，后半圈由分段的白色装甲和肋架围合。
    for (let i = 0; i < 24; i++) {
      const a = (tau * i) / 24;
      if (cos(a) < -0.14) {
        radial(a, 4, 4.37, 0.96, 3.57, 0.31, gun);
        radial(a, 4.18, 4.37, 0.81, 3.13, 0.18, i % 3 ? ceramic : silver);
        radial(a, 4.29, 4.9, 0.055, 1.85, 0.08, ice);
        radial(a, 3.69, 6.18, 0.89, 0.29, 1.1, ceramic);
        radial(a, 3.66, 6.36, 0.64, 0.09, 0.65, iron);
        radial(a, 3.23, 6.2, 0.59, 0.095, 0.09, ice);
        for (let n = 0; n < 4; n++)
          radial(a, 3.66, 6.405, 0.46, 0.025 + n * 0.0002, 0.038, silver).position.add(
            new T.Vector3(sin(a), 0, cos(a)).multiplyScalar(n * 0.13 - 0.195),
          );
      }
      if (i % 2 === 0) radial(a, 2.75, 2.96, 0.49, 0.86, 1.22, iron);
    }
    cyl(0, 3.09, 0, 1.58, 0.98, silver, 1.16);
    cyl(0, 4.41, 0, 1.09, 2.47, gun);
    for (let j = 0; j < 12; j++) cyl(0, 3.54 + j * 0.166, 0, 1.16, 0.088, j % 3 === 0 ? ice : copper);
    cyl(0, 5.53, 0, 1.28, 0.33, ceramic, 1.04);
    cyl(0, 5.87, 0, 0.89, 0.39, gun, 0.79);
    ring(0, 6.05, 0, 0.67, 0.063, ice);
    cyl(0, 6.06, 0, 0.47, 0.065, ice);
    for (let n = 0; n < 4; n++) ring(0, 5.725 + n * 0.085, 0, 0.88 - 0.016 * n, 0.018, gold);
    for (let n = 0; n < 2; n++) {
      const r = 3.902 + n * 0.11;
      ring(0, 2.197, 0, r, 0.043, 0x2b5065);
    }
    // 线圈下方加一圈带刻度的内衬和回光带，前方开口也有受力支承。
    cyl(0, 3.02, 0, 3.41, 0.26, gun, 3.29, 64);
    ring(0, 3.17, 0, 3.14, 0.052, ice);
    ring(0, 3.25, 0, 2.49, 0.047, gold);
    for (let i = 0; i < 64; i++) {
      const a = (i * tau) / 64;
      radial(a, 3.21, 3.15, 0.09, 0.036, 0.21, i % 4 === 0 ? signal : silver);
      radial(a, 1.16, 5.5, 0.036, 0.16, 0.29, gun);
    }
    for (let i = -2; i <= 2; i++) {
      const a = (i * tau) / 16;
      radial(a, 2.75, 3.36, 0.7, 0.38, 1.8, iron);
      radial(a, 2.75, 3.56, 0.54, 0.055, 1.71, copper);
      radial(a, 3.65, 3.3, 0.47, 0.11, 0.055, ice);
    }
    plasma();
    // 铜色线圈跨过蓝紫光环，靠近镜头的一侧留出观察口。
    for (let i = 0; i < 16; i++) {
      const a = (tau * i) / 16;
      if (cos(a) > 0.81) continue;
      const x = 2.75 * sin(a),
        z = 2.75 * cos(a);
      const band = ring(x, 4.39, z, 1.07, 0.225, copper, 0, a);
      band.scale.y = 1.13;
      for (let side of [-1, 1]) {
        const dx = 0.19 * side * cos(a),
          dz = -0.19 * side * sin(a);
        ring(x + dx, 4.39, z + dz, 1.07, 0.065, gold, 0, a).scale.y = 1.13;
      }
      radial(a, 2.75, 5.69, 0.62, 0.27, 0.9, gun);
      radial(a, 2.75, 5.86, 0.54, 0.12, 0.78, silver);
      radial(a, 2.75, 5.94, 0.34, 0.03, 0.085, ice);
      radial(a, 3.85, 4.42, 0.51, 1.11, 0.32, iron);
      radial(a, 2.75, 3.06, 0.58, 0.31, 1.27, silver);
      radial(a, 3.96, 4.03, 0.28, 0.08, 0.21, ice);
      radial(a, 4.02, 4.42, 0.37, 0.74, 0.08, ceramic);
    }
    for (let s of [-1, 1]) {
      for (let z of [1.3, 2.12]) {
        let x = s * (z > 2 ? 3.34 : 3.82);
        rod(x, 0.56, z, x, 2.23, z, 0.125, ceramic);
        rod(x, 2.23, z, x * 0.81, 3.16, z * 0.85, 0.13, iron);
      }
      const x = s * 3.86;
      box(x, 3.68, -1.78, 1.14, 7.32, 1.62, gun);
      box(x, 4.38, -1.82, 1.27, 5.23, 1.72, silver);
      box(x, 4.7, -0.93, 0.88, 4.2, 0.16, gun);
      for (let k = -1; k < 2; k++) box(x + k * 0.225, 4.74, -0.831, 0.063, 3.5, 0.07, ice);
      for (let k = 0; k < 9; k++) {
        box(x, 2.89 + k * 0.46, -0.805, 0.78, 0.065, 0.09, iron);
        box(x + s * 0.66, 2.89 + k * 0.46, -1.73, 0.07, 0.11, 1.29, gun);
      }
      box(x, 6.88, -1.73, 1.39, 0.54, 1.98, ceramic);
      box(x, 7.29, -1.71, 1.07, 0.19, 1.44, signal);
      cyl(x, 7.96, -1.7, 0.057, 1.48, silver);
      ball(x, 8.73, -1.7, 0.104, 0.105, 0.104, rose);
      for (let i = 0; i < 3; i++) {
        const z = -0.78 + i * 0.42;
        rod(4.61 * s, 0.15, z, 4.61 * s, 2.07, z, 0.108, i == 1 ? copper : silver);
        rod(4.61 * s, 2.07, z, 4.11 * s, 2.39, z, 0.108, i == 1 ? copper : silver);
      }
      for (let z of [-4.53, 4.53]) lamp(s * 4.52, 0.02, z, 1.05);
    }
  }
  // 静态构件按是否发光分批合并，颜色写入顶点，钟针和光环保持独立。
  function pack(group) {
    const batches = new Map();
    for (const o of [...group.children]) {
      if (!o.isMesh || o.material.map || !o.material.isMeshStandardMaterial) continue;
      const color = o.material.color,
        lit = o.material.emissiveIntensity > 0;
      const key = lit ? color.getHex() : -1;
      if (!batches.has(key))
        batches.set(key, {
          material: lit
            ? o.material
            : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.79 }),
          geos: [],
        });
      o.updateMatrix();
      const g = o.geometry.clone().applyMatrix4(o.matrix);
      if (!lit) {
        const rgb = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i);
        g.setAttribute('color', new T.BufferAttribute(rgb, 3));
      }
      batches.get(key).geos.push(g);
      group.remove(o);
    }
    for (const { material, geos } of batches.values()) {
      const part = new T.Mesh(mergeGeometries(geos), material);
      part.castShadow = part.receiveShadow = true;
      group.add(part);
    }
  }
  function place(name, build, x, z, scale, angle) {
    root = new T.Group();
    root.name = name;
    build();
    pack(root);
    root.position.set(x, 0.43, z);
    root.scale.setScalar(scale);
    root.rotation.y = angle;
    scene.add(root);
  }
  place('江汉钟楼', clock, -13.3, -14.4, 1.73, 0.16);
  place('逐日聚变站', fusion, 7.6, -20.4, 1.64, 0);
  place('白墙茶院', tea, 21, 6.15, 1.38, -0.1);
  // 左侧街角布置口袋公园和灯道，衔接老钟楼与门店。
  place(
    '梧桐街心园',
    () => {
      box(0, -0.18, 0, 8.4, 0.38, 13.1, iron);
      box(0, 0.02, 0, 8.15, 0.09, 12.86, 0x747d80);
      for (const s of [-1, 1]) {
        box(0, 0.18, 4.35 * s, 7.1, 0.29, 3.2, stone);
        box(0, 0.34, 4.35 * s, 6.9, 0.07, 3, 0x436253);
        for (let i = -1; i <= 1; i++)
          tree(i * 2.24, 0.38, 4.38 * s + (i % 2) * 0.64, 1.8 + rnd() * 0.91, i * s === 1);
        for (let i = -1; i <= 1; i++) {
          box(i * 2.13, 0.41, s * 2.12, 1.96, 0.15, 0.68, wood);
          box(i * 2.13, 0.8, s * 2.41, 1.96, 0.59, 0.095, wood);
          for (const j of [-1, 1]) box(i * 2.13 + j * 0.76, 0.22, s * 2.12, 0.12, 0.34, 0.55, ink);
        }
        lamp(s * 3.72, 0.07, 0, 2.22);
        lamp(s * 3.72, 0.07, 5.96, 2.22);
      }
    },
    -15.7,
    1.88,
    1.1,
    0,
  );
  let minute = -1;
  function update(elapsed) {
    plasmaTime.value = elapsed;
    const now = Math.floor(Date.now() / 60000) + 480;
    if (minute === now) return;
    minute = now;
    for (let [hour, minuteHand] of hands) {
      hour.rotation.z = (-tau * (minute % 720)) / 720;
      minuteHand.rotation.z = (-tau * (minute % 60)) / 60;
    }
  }
  update(0);
  return {
    update,
    setDaylight(value) {
      sunlight.value = value;
    },
  };
}
