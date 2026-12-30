import * as THREE from 'three';
import { finishExhibitionFloor } from './wonders-floor.js?v=20261230-antikythera';

// 街景只展示建筑和日月浮雕，真实齿轮、传动与数据都留在独立展厅内。
export function createAntikytheraFloor({ box, material, mesh, cylinder, texture, sign, scene }) {
  const hall = new THREE.Group();
  hall.name = '五楼 · 安提基特拉';
  scene.add(hall);
  const bronze = material('#815131', 0.07, { roughness: 0.51, metalness: 0.3 });
  const copper = material('#3a726b', 0.1, { roughness: 0.58, metalness: 0.22 });
  const gilt = material('#e5ae68', 0.36, { metalness: 0.3 });
  const ivory = material('#f5dfb2', 0.65);
  const stone = material('#c4a887');
  const ink = material('#183338');
  const glow = material('#7ed4c2', 0.56);
  const trim = (w, h, d, x, y, z, m) => box(w, h, d, x, y, z, m, 0, hall);
  const drum = (r, h, x, y, z, m) => cylinder(r, r, h, x, y, z, m, hall, 16);

  // 承接四楼 y=14.02 的平台。第五层再退半步，把立柱、侧窗和后墙做成连续的柱廊。
  trim(10.42, 2.83, 5.58, 0, 15.43, -0.36, ink);
  trim(10.94, 0.16, 6.9, 0, 14.08, 0, stone);
  trim(10.77, 0.07, 6.65, 0, 14.19, 0, bronze);
  for (const side of [-1, 1]) {
    for (const z of [-2.86, -1.08, 0.7, 2.48]) {
      trim(0.23, 2.59, 0.19, side * 5.2, 15.47, z, bronze);
    }
    for (const z of [-1.97, -0.19, 1.59]) {
      trim(0.12, 1.97, 1.36, side * 5.2, 15.48, z, copper);
      for (const dz of [-0.39, 0, 0.39])
        trim(0.06, 1.76, 0.23, side * 5.27, 15.48, z + dz, glow);
      trim(0.12, 0.07, 1.42, side * 5.29, 15.85, z, bronze);
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.96;
    trim(1.69, 2.28, 0.16, x, 15.47, -3.17, bronze);
    trim(1.43, 2.04, 0.12, x, 15.47, -3.26, copper);
    for (const dx of [-0.33, 0.33]) trim(0.55, 1.81, 0.07, x + dx, 15.47, -3.35, glow);
    trim(1.55, 0.07, 0.14, x, 15.87, -3.37, bronze);
  }
  for (const x of [-4.93, -1.02, 1.72, 4.93]) {
    drum(0.19, 2.33, x, 15.42, 3.05, stone);
    for (const y of [14.29, 16.55]) {
      trim(0.58, 0.18, 0.67, x, y, 3.05, bronze);
      drum(0.26, 0.11, x, y < 15 ? y + 0.14 : y - 0.14, 3.05, gilt);
    }
  }

  // 浮雕和背板分层，斜看仍有厚度。图案取自日月意象，没有表盘或齿形。
  const sky = texture(512, 320, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#112134');
    bg.addColorStop(1, '#206667');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffe09a';
    for (let i = 1; i <= 55; i++) {
      const x = (i * 119.31) % w, y = (i * i * 41.7) % h;
      c.fillRect(x, y, 2.6, 2.6);
      if (i % 6 === 0) {
        c.fillRect(x - 5, y, 12, 2);
        c.fillRect(x, y - 5, 2, 12);
      }
    }
    c.strokeStyle = '#e5ac68';
    c.lineWidth = 4;
    c.strokeRect(9, 9, w - 18, h - 18);
  });
  for (const [x, width] of [[-2.98, 3.56], [3.325, 2.86]]) {
    sign(width, 2.36, x, 15.41, 2.48, sky, 0.58, hall);
    trim(width, 0.15, 0.9, x, 14.31, 2.92, bronze);
    trim(width, 0.055, 0.96, x, 14.41, 2.92, gilt);
    trim(width, 0.1, 0.9, x, 16.5, 2.92, copper);
    trim(width * 0.65, 0.04, 0.12, x, 16.42, 3.21, ivory);
  }
  const sun = drum(0.51, 0.16, -2.98, 15.41, 3.06, ivory);
  sun.rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    trim(0.055, i % 2 ? 0.21 : 0.39, 0.09, -2.98 - 0.8 * Math.sin(a), 15.41 + 0.8 * Math.cos(a), 3.02, gilt).rotation.z = a;
  }
  const moon = new THREE.Shape();
  moon.absarc(0, 0, 0.85, Math.PI / 3, 5 * Math.PI / 3, false);
  moon.absarc(0.85, 0, 0.85, 4 * Math.PI / 3, 2 * Math.PI / 3, true);
  mesh(new THREE.ExtrudeGeometry(moon, { depth: 0.14, bevelEnabled: false, curveSegments: 22 }),
       material('#b4eee1', 0.62), 3.48, 15.41, 3, hall);
  for (const a of [-Math.PI / 4, Math.PI / 4])
    trim(0.075, 0.48, 0.07, 3.95, 15.48, 3.05, ivory).rotation.z = a;

  // 叠檐与玻璃天窗跟随新屋顶升高，保留原本从楼上俯看的铜肋。
  trim(10.92, 0.26, 6.95, 0, 16.7, 0, bronze);
  trim(11.13, 0.09, 7.15, 0, 16.88, 0, gilt);
  trim(11.38, 0.19, 7.34, 0, 17.02, 0, copper);
  trim(11.1, 0.12, 7.12, 0, 17.17, 0, ink);
  for (let i = -8; i <= 8; i++) trim(0.05, 0.06, 7, i * 0.64, 17.25, 0, copper);
  trim(7.22, 0.17, 3.55, 0, 17.33, -0.25, copper);
  trim(7, 0.08, 3.32, 0, 17.44, -0.25, material('#5c9597', 0.26));
  for (let i = -5; i <= 5; i++) trim(0.066, 0.11, 3.42, i * 0.69, 17.5, -0.25, copper);
  trim(7.03, 0.12, 0.08, 0, 17.5, -0.25, copper);

  const plaque = texture(1024, 192, (c, w, h) => {
    c.fillStyle = '#1b3436';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c49755';
    c.lineWidth = 6;
    c.strokeRect(9, 9, w - 18, h - 18);
    c.fillStyle = '#ffde9e';
    c.font = 'bold 122px "Songti SC","STSong",serif';
    c.textAlign = 'center';
    for (const [i, ch] of [...'安提基特拉'].entries()) c.fillText(ch, w / 2 + (i - 2) * 153, 138);
  });
  trim(4, 0.78, 0.38, 0.35, 16.59, 3.45, bronze);
  sign(3.94, 0.73, 0.35, 16.59, 3.65, plaque, 0.74, hall);
  trim(2.58, 0.15, 1.32, 0.35, 14.03, 3.18, stone);
  trim(2.16, 2.16, 0.08, 0.35, 15.16, 2.53, ivory);
  for (const x of [-0.76, 1.46]) trim(0.12, 2.22, 0.88, x, 15.16, 2.91, copper);
  return finishExhibitionFloor({ hall, material, scene, mesh, box, gilt, ivory, doorY: 15.16, doorZ: 3.41 });
}
