import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 街区只造两座橱窗模型。完整七件展品及雕塑网格由展馆页面独立加载。
export function createWondersFloor({ box, material, mesh, cylinder, texture, sign, scene }) {
  const hall = new THREE.Group();
  hall.name = '四楼 · 七迹复原馆';
  scene.add(hall);
  const stone = material('#d4bd93'),
    limestone = material('#e7d6b4');
  const bronze = material('#275454', 0.04, { roughness: 0.55, metalness: 0.25 });
  const slate = material('#19383c'),
    gilt = material('#dca253', 0.24, { metalness: 0.32 });
  const lamp = material('#ffd595', 1.7),
    ivory = material('#ffdea0', 0.56);
  const trim = (w, h, d, x, y, z, m) => box(w, h, d, x, y, z, m, 0, hall);
  const round = (rt, rb, h, x, y, z, m, n = 12) => cylinder(rt, rb, h, x, y, z, m, hall, n);

  // 以三楼顶板 y=10.43 为基准，缩进两侧外墙，前沿留下橱窗和门前石阶。
  trim(11.28, 3.04, 5.83, 0, 11.95, -0.42, bronze);
  trim(11.56, 0.2, 6.9, 0, 10.53, 0, stone);
  trim(11.62, 0.07, 7.02, 0, 10.66, 0, gilt);
  for (const x of [-5.49, -0.94, 1.64, 5.49]) {
    trim(0.31, 2.82, 1.04, x, 11.94, 2.98, stone);
    trim(0.14, 2.19, 0.11, x, 11.96, 3.51, limestone);
    for (const y of [10.82, 13.1]) trim(0.46, 0.19, 1.15, x, y, 2.99, limestone);
  }

  // 侧面与背面按同一开间排窗，转到楼后仍能分辨加盖的这一层。
  const glazing = material('#5c9597', 0.26);
  function windowBay(x, z, angle) {
    const bay = new THREE.Group();
    bay.position.set(x, 11.9, z);
    bay.rotation.y = angle;
    hall.add(bay);
    box(1.68, 2.14, 0.1, 0, 0, 0, slate, 0, bay);
    box(1.44, 1.87, 0.08, 0, 0, 0.07, glazing, 0, bay);
    for (const u of [-0.68, 0, 0.68]) box(0.045, 1.9, 0.07, u, 0, 0.14, bronze, 0, bay);
    for (const v of [-0.91, 0.48, 0.91]) box(1.45, 0.045, 0.07, 0, v, 0.14, gilt, 0, bay);
    box(1.87, 0.12, 0.34, 0, -1.03, 0.1, stone, 0, bay);
  }
  for (const side of [-1, 1]) {
    trim(0.17, 2.74, 6.6, 5.55 * side, 11.95, 0, bronze);
    for (const z of [-2, 0, 2]) windowBay(5.65 * side, z, (side * Math.PI) / 2);
    for (const z of [-3.17, 3.17]) trim(0.32, 2.78, 0.38, 5.51 * side, 11.96, z, stone);
  }
  for (const x of [-4.3, -2.15, 0, 2.15, 4.3]) windowBay(x, -3.37, Math.PI);

  // 深色展柜内做渐变天幕和星轨，微缩实物置于天幕与外层玻璃之间。
  const sky = texture(768, 448, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#091933');
    grad.addColorStop(0.65, '#124357');
    grad.addColorStop(1, '#ae7550');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e9cb7466';
    c.lineWidth = 2;
    for (const r of [217, 230, 315]) {
      c.beginPath();
      c.arc(0.5 * w, 0.86 * h, r, Math.PI, 2 * Math.PI);
      c.stroke();
    }
    c.fillStyle = '#ffe9ad';
    for (let i = 1; i <= 51; i++) {
      const x = (i * 389.31) % w,
        y = (i * i * 47.48) % (h * 0.71),
        r = i % 7 ? 1.4 : 3.7;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
  const glass = material('#98d8d9', 0.02, {
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    roughness: 0.24,
  });
  for (const [x, w] of [
    [-3.215, 4.17],
    [3.565, 3.47],
  ]) {
    sign(w, 2.39, x, 11.92, 2.53, sky, 0.42, hall);
    trim(w, 0.17, 1.02, x, 10.77, 3, slate);
    trim(w, 0.065, 0.93, x, 10.89, 3.02, gilt);
    trim(w, 0.11, 0.9, x, 13.04, 3, bronze);
    trim(w - 0.22, 0.035, 0.07, x, 12.97, 3.32, lamp);
    trim(w, 2.25, 0.018, x, 11.93, 3.435, glass);
    for (const side of [-1, 1]) trim(0.07, 2.3, 0.12, x + side * (w / 2 - 0.055), 11.92, 3.4, gilt);
  }

  // 以四棱台逐层叠砌。展柜很浅，给背光侧保留独立的赭色石材以表现转角。
  const sand = material('#eeb967', 0.38),
    ochre = material('#a75e28', 0.32);
  function pyramid(x, z, width, h, depth, steps) {
    for (let face = 0; face < 4; face++) {
      const vertices = [],
        indices = [];
      for (let i = 0; i < steps; i++) {
        const lo = 1 - i / steps,
          hi = 1 - (i + 0.84) / steps;
        const n = vertices.length / 3;
        for (const [k, y] of [
          [lo, i],
          [hi, i + 1],
        ]) {
          for (const corner of [face, face + 1]) {
            const a = (corner * Math.PI) / 2;
            vertices.push(
              (Math.sin(a) * 0.5 + 0.08 * Math.cos(a)) * width * k,
              (y * h) / steps,
              Math.cos(a) * depth * 0.5 * k,
            );
          }
        }
        indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
        if (i) indices.push(n - 2, n - 1, n, n, n - 1, n + 1);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      mesh(geo, face === 3 ? sand : ochre, x, 10.93, z, hall);
    }
    round(0, 0.056, 0.085, x, 10.93 + h, z, lamp, 4);
  }
  pyramid(-3.37, 2.96, 2.7, 1.68, 0.72, 17);
  pyramid(-2.02, 3.21, 1.28, 0.81, 0.34, 9);
  pyramid(-4.67, 3.22, 0.87, 0.55, 0.3, 7);
  // 灯塔从方台过渡到八角楼身、圆形灯室，旁边以帆船标出尺度。
  const tx = 3.65,
    tz = 3.01;
  trim(1.28, 0.13, 0.75, tx, 10.99, tz, stone);
  round(0.34, 0.5, 0.87, tx, 11.47, tz, ivory, 4).rotation.y = Math.PI / 4;
  round(0.44, 0.44, 0.09, tx, 11.92, tz, gilt, 4).rotation.y = Math.PI / 4;
  round(0.17, 0.24, 0.45, tx, 12.18, tz, ivory, 8);
  round(0.27, 0.27, 0.08, tx, 12.43, tz, gilt);
  round(0.126, 0.126, 0.25, tx, 12.59, tz, lamp);
  round(0.01, 0.24, 0.18, tx, 12.8, tz, bronze);
  for (const y of [11.31, 11.54, 11.77]) trim(0.09, 0.12, 0.08, tx, y, 3.29, slate);
  for (const x of [2.62, 4.6]) {
    trim(0.61, 0.11, 0.19, x, 11.03, 3.21, gilt);
    trim(0.026, 0.63, 0.026, x, 11.37, 3.21, stone);
    round(0, 0.24, 0.5, x + 0.07, 11.37, 3.21, ivory, 3).scale.z = 0.3;
  }

  // 四楼保留青铜挑檐和木椽，楼板上方的玻璃天窗随屋面升到五楼。
  trim(11.52, 0.24, 7.15, 0, 13.28, 0, slate);
  trim(11.92, 0.09, 7.42, 0, 13.43, 0, stone);
  for (let i = -7; i <= 7; i++) trim(0.16, 0.22, 7.47, i * 0.77, 13.54, 0, stone);
  trim(12.15, 0.22, 7.63, 0, 13.71, 0, bronze);
  trim(12.36, 0.08, 7.78, 0, 13.86, 0, gilt);
  trim(12.22, 0.12, 7.64, 0, 13.96, 0, slate);
  const plaque = texture(1024, 192, (c, w, h) => {
    c.fillStyle = '#0e3538';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d6a767';
    c.lineWidth = 6;
    c.strokeRect(9, 9, w - 18, h - 18);
    c.fillStyle = '#ffdf9d';
    c.font = 'bold 125px "Songti SC","STSong",serif';
    c.textAlign = 'center';
    for (const [i, ch] of [...'七迹复原馆'].entries()) c.fillText(ch, w / 2 + (i - 2) * 153, 138);
    for (const x of [71, w - 71]) {
      c.save();
      c.translate(x, h / 2);
      c.rotate(Math.PI / 4);
      c.fillRect(-14, -14, 28, 28);
      c.restore();
    }
  });
  trim(3.98, 0.76, 0.23, 0.35, 13.16, 3.61, bronze);
  sign(3.96, 0.74, 0.35, 13.16, 3.735, plaque, 0.8, hall);
  trim(2.66, 0.13, 1.38, 0.35, 10.54, 3.32, limestone);
  trim(2.12, 2.2, 0.08, 0.35, 11.7, 2.7, ivory);
  for (const x of [-0.76, 1.46]) trim(0.16, 2.25, 1.05, x, 11.7, 3.11, bronze);

  return finishExhibitionFloor({ hall, material, scene, mesh, box, gilt, ivory, doorY: 11.7, doorZ: 3.58 });
}

// 两个展馆共用门扇尺寸和合批规则，各层只需给出门洞位置与装饰材质。
export function finishExhibitionFloor({ hall, material, scene, mesh, box, gilt, ivory, doorY, doorZ }) {
  // 合并静态窗框与檐口，独立保留标牌、玻璃和参与开门动画的两扇门。
  hall.updateMatrixWorld(true);
  const batches = new Map();
  hall.traverse((o) => {
    if (!o.isMesh || o.material.transparent || o.material.map) return;
    if (!batches.has(o.material)) batches.set(o.material, []);
    batches.get(o.material).push(o);
  });
  for (const [mat, items] of batches) {
    const parts = items.map((o) => o.geometry.clone().applyMatrix4(o.matrixWorld));
    mesh(mergeGeometries(parts), mat, 0, 0, 0, hall);
    parts.forEach((part) => part.dispose());
    items.forEach((o) => o.removeFromParent());
  }
  const doors = [];
  const pane = material('#206467', 0.12, { transparent: true, opacity: 0.79, roughness: 0.26 });
  for (const side of [-1, 1]) {
    const door = new THREE.Group();
    door.position.set(0.35 + side * 0.53, doorY, doorZ);
    door.userData.restX = door.position.x;
    door.userData.slideDirection = side;
    box(1.03, 2.12, 0.045, 0, 0, 0, pane, 0, door);
    for (const x of [-0.5, 0.5]) box(0.055, 2.17, 0.08, x, 0, 0.04, gilt, 0, door);
    for (const y of [-1.05, 0.72, 1.05]) box(1.04, 0.06, 0.08, 0, y, 0.04, gilt, 0, door);
    box(0.05, 0.5, 0.1, -side * 0.37, -0.03, 0.09, ivory, 0, door);
    door.traverse((o) => {
      o.userData.dynamic = true;
    });
    scene.add(door);
    doors.push(door);
  }
  return doors;
}
