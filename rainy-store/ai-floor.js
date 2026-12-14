import * as THREE from 'three';

// Fourth-floor rooftop glass AI Control Room above Noise Paradise.
// Shares the building footprint (x: -6..6, z: -3.5..3.5, y: 10.37..13.55)
// and connects to the shared portal controller via its front sliding glass doors.
export function createAIFloor({ box, material, texture, sign, point, halo, scene }) {
  const frame = material('#42596b', 0, { roughness: .35, metalness: .55 });
  frame.userData.dayColor = '#506c7a';
  const deck = material('#172938', 0, { roughness: .45, metalness: .25 });
  deck.userData.dayColor = '#9eb3bc';
  const backWall = material('#0d1d2e', 0, { roughness: .6, metalness: .15 });
  backWall.userData.dayColor = '#c2d3da';
  const glass = material('#78cfc5', .07, { transparent: true, opacity: .24, roughness: .12, metalness: .35, depthWrite: false });
  glass.userData.dayColor = '#a7ced4';
  const skylight = material('#8fd6d0', .05, { transparent: true, opacity: .20, roughness: .14, metalness: .3, depthWrite: false });
  skylight.userData.dayColor = '#cbe0e4';

  // Floor slab & dark glowing studio interior floor
  box(12.2, .14, 7.1, 0, 10.42, 0, deck);
  box(11.6, .04, 6.4, 0, 10.52, 0, material('#12283a', .08));

  // Architectural steel frame (corner columns, front mullions, side mullions, roof perimeter)
  for (const x of [-5.92, -1.04, 1.74, 5.92]) {
    box(.13, 3.05, .15, x, 12.0, 3.55, frame);
  }
  for (const x of [-5.92, 5.92]) {
    for (const z of [-3.42, -1.1, 1.2]) box(.13, 3.05, .14, x, 12.0, z, frame);
  }
  // Horizontal top and bottom steel beams + rooftop rim light strip
  for (const y of [10.56, 13.48]) {
    box(12.15, .11, .18, 0, y, 3.56, frame);
    box(12.15, .11, .18, 0, y, -3.44, frame);
    box(.18, .11, 7.15, -5.92, y, .06, frame);
    box(.18, .11, 7.15, 5.92, y, .06, frame);
  }
  // Subtle mint architectural LED edge along the 4F roofline
  box(11.9, .045, .05, 0, 13.56, 3.63, '#7de0cf', 2.2);
  box(.05, .045, 6.9, 5.99, 13.56, .06, '#7de0cf', 1.8);
  box(.05, .045, 6.9, -5.99, 13.56, .06, '#7de0cf', 1.4);

  // Interior rear wall (slightly inset) + glass side & front panoramic windows + glass skylight roof
  box(11.7, 2.86, .16, 0, 11.98, -3.32, backWall);
  // Front panoramic glass bays (left and right of portal)
  box(4.74, 2.74, .04, -3.48, 12.0, 3.52, glass);
  box(4.06, 2.74, .04, 3.83, 12.0, 3.52, glass);
  // Side panoramic glass bays
  box(.04, 2.74, 6.82, 5.9, 12.0, .06, glass);
  box(.04, 2.74, 6.82, -5.9, 12.0, .06, glass);
  // Translucent glass roof with skylight crossbeams
  box(11.8, .05, 6.9, 0, 13.52, .06, skylight);
  for (const x of [-3, 0, 3]) box(.09, .08, 6.95, x, 13.5, .06, frame);
  for (const z of [-1.2, 1.2]) box(11.85, .08, .09, 0, 13.5, z, frame);

  // Holographic Multi-Agent Orchestration Wall Screen (left-center rear wall, clearly visible through glass!)
  const orchTex = texture(1024, 512, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#091b2b');
    bg.addColorStop(1, '#0e2839');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    // Subtle telemetry grid
    c.strokeStyle = 'rgba(130, 224, 208, 0.14)';
    c.lineWidth = 1;
    for (let x = 32; x < w; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 32; y < h; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }

    // Header bar
    c.fillStyle = '#9cd9ce';
    c.font = '600 22px monospace';
    c.fillText('4F // MULTI-AGENT ORCHESTRATION LIVE', 36, 52);
    c.fillStyle = '#88d8b0';
    c.fillText('● 28/28 QA  ·  30 SHA-256', 640, 52);

    // Glowing Bezier workflow connections
    const drawCurve = (x1, y1, x2, y2, color) => {
      c.strokeStyle = color;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(x1, y1);
      c.bezierCurveTo((x1 + x2) / 2, y1, (x1 + x2) / 2, y2, x2, y2);
      c.stroke();
    };
    drawCurve(230, 245, 375, 168, '#f1cd86');
    drawCurve(230, 245, 375, 322, '#7ce0cf');
    drawCurve(575, 168, 705, 245, '#7ce0cf');
    drawCurve(575, 322, 705, 245, '#7ce0cf');

    // Nodes
    const drawNode = (x, y, nw, nh, title, sub, stroke, fill) => {
      c.fillStyle = fill;
      c.strokeStyle = stroke;
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(x, y, nw, nh, 14);
      c.fill();
      c.stroke();
      c.fillStyle = '#f8ecd0';
      c.font = 'bold 24px sans-serif';
      c.fillText(title, x + 20, y + 40);
      c.fillStyle = stroke;
      c.font = '18px monospace';
      c.fillText(sub, x + 20, y + 68);
    };
    drawNode(48, 200, 186, 90, 'Planner', 'ROUTE · PLAN', '#f2cf84', '#1d2d34');
    drawNode(375, 122, 200, 90, 'Coder Agent', 'iOS / Web / 3D', '#7ce0cf', '#112f38');
    drawNode(375, 278, 200, 90, 'Visual QA', '320/390/1440', '#b8ace8', '#1f2541');
    drawNode(705, 200, 265, 90, 'Verify Gate ✓', 'Playwright + SHA256', '#88d8b0', '#123331');

    // Bottom sine wave telemetry trace
    c.strokeStyle = '#f2cf84';
    c.lineWidth = 3;
    c.beginPath();
    for (let x = 40; x <= w - 40; x += 8) {
      const y = 445 + Math.sin(x * 0.018) * 18 + Math.cos(x * 0.043) * 8;
      if (x === 40) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
  });

  // Main rear holographic screen
  box(5.6, 2.22, .08, -2.3, 12.12, -3.12, '#0c1f30');
  sign(5.4, 2.08, -2.3, 12.12, -3.06, orchTex, .95);

  // Secondary telemetry waveform display on the right rear wall
  const waveTex = texture(512, 512, (c, w, h) => {
    c.fillStyle = '#0a1c2d';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(242,207,132,0.22)';
    c.lineWidth = 2;
    c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#f2cf84';
    c.font = 'bold 26px monospace';
    c.fillText('DIGITAL TWIN', 40, 68);
    c.fillStyle = '#8ad8cc';
    c.font = '20px monospace';
    c.fillText('RAG CHUNKS : 08', 40, 120);
    c.fillText('GUARDRAIL  : ON', 40, 156);
    c.fillText('RELEASES   : 05', 40, 192);
    c.fillText('ROLLBACK   : READY', 40, 228);
    // Amber & mint dual waveforms
    for (const [col, freq, amp, baseY] of [['#f2cf84', .03, 36, 330], ['#7ee0d0', .045, 24, 410]]) {
      c.strokeStyle = col;
      c.lineWidth = 4;
      c.beginPath();
      for (let x = 36; x <= w - 36; x += 6) {
        const y = baseY + Math.sin(x * freq) * amp;
        if (x === 36) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
    }
  });
  box(3.15, 2.15, .08, 3.55, 12.1, -3.12, '#0c1f30');
  sign(2.98, 2.0, 3.55, 12.1, -3.06, waveTex, .9);

  // Floating translucent front-left HUD glass projection panel inside the room
  const frontHudTex = texture(512, 256, (c, w, h) => {
    c.fillStyle = '#091b2c';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7ce0cf';
    c.lineWidth = 4;
    c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#f5e6c5';
    c.font = '500 32px "Songti SC", serif';
    c.fillText('编排 · 验证 · 交付', 44, 72);
    c.strokeStyle = '#f2cf84';
    c.lineWidth = 4;
    c.beginPath();
    for (let x = 36; x <= w - 36; x += 8) {
      const y = 165 + Math.sin(x * 0.025) * 28 + Math.cos(x * 0.05) * 12;
      if (x === 36) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
    c.fillStyle = '#8ce0cf';
    c.font = '20px monospace';
    c.fillText('STATUS: 28/28 PASS · ZERO REGRESSION', 44, 224);
  });
  const frontHud = sign(3.4, 1.55, -3.35, 11.75, 1.65, frontHudTex, .75);
  frontHud.rotation.y = .18;

  // Interior control console desk & glowing monitor bar
  box(3.4, .09, 1.0, -3.2, 11.22, -.2, '#1f3749');
  for (const dx of [-1.5, 1.5]) box(.08, .7, .85, -3.2 + dx, 10.86, -.2, '#3a5464');
  box(1.9, .05, .06, -3.2, 11.3, -.45, '#f2cf84', 1.8);
  // Warm amber workbench console on the right side
  box(2.3, .09, .95, 3.65, 11.22, .35, '#243a47');
  for (const dx of [-1.0, 1.0]) box(.08, .7, .8, 3.65 + dx, 10.86, .35, '#3a5464');
  box(1.3, .72, .05, 3.65, 11.65, .05, material('#88dfd0', .75));

  // Front fascia sign plaque: "AI 控制室 / 4F / AI CONTROL ROOM"
  const plaque = texture(1024, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#0f2d38');
    g.addColorStop(1, '#263842');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e5c589';
    c.lineWidth = 4;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#8de0cf';
    c.beginPath();
    c.arc(46, 64, 10, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#faecd0';
    c.font = '500 48px "Songti SC", serif';
    c.fillText('AI 控制室', 76, 82);
    c.font = '25px monospace';
    c.fillStyle = '#e8ca8e';
    c.fillText('4F / AI CONTROL ROOM', 450, 77);
  });
  sign(4.8, .58, .35, 13.28, 3.74, plaque, .85);

  // Portal doorway frame, warm-mint luminous interior backdrop, landing & sliding doors
  box(2.5, 2.34, .16, .35, 11.82, 3.58, '#132838');
  box(2.24, 2.18, .04, .35, 11.82, 3.69, material('#85dfd0', .68));
  box(2.72, .12, .9, .35, 10.65, 3.82, frame);
  // Threshold glow bar
  box(2.3, .035, .05, .35, 10.72, 4.24, '#f0cc86', 2.0);

  const doors = [];
  for (const offset of [-.55, .55]) {
    const door = new THREE.Group();
    door.position.x = .35 + offset;
    door.userData.restX = door.position.x;
    door.userData.slideDirection = Math.sign(offset);
    scene.add(door);
    doors.push(door);
    box(1.06, 2.18, .06, 0, 11.82, 3.8, material('#2c5863', .18, { transparent: true, opacity: .76 }), 0, door);
    for (const dx of [-.53, .53]) box(.045, 2.22, .08, dx, 11.82, 3.84, frame, 0, door);
    for (const y of [10.73, 12.91]) box(1.1, .045, .08, 0, y, 3.84, frame, 0, door);
    box(.035, .38, .07, offset < 0 ? .4 : -.4, 11.78, 3.89, '#f3d392', 0, door);
    door.traverse(obj => { obj.userData.dynamic = true; });
  }

  // Interior illumination & subtle rooftop halos
  point('#74e0ce', 12, 11, -2.5, 12.6, 0.2);
  point('#f5cb84', 9, 10, 3.2, 12.5, 0.6);
  point('#86e5d5', 6, 6, .35, 12.2, 4.35);
  halo(-5.8, 13.55, 3.6, '#84f3e0', 1.5);
  halo(5.8, 13.55, 3.6, '#ffe2a6', 1.5);

  return doors;
}
