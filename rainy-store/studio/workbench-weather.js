// Rain is drawn only in the window. Each drop leaves a short specular trail.
export function windowRain(canvas) {
  const width = 365, height = 149;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  ctx.scale(ratio, ratio);
  const drops = Array.from({length: 65}, () => ({
    x: Math.random() * width, y: Math.random() * height,
    speed: 14 + Math.random() ** 2 * 92, phase: Math.random() * 6
  }));
  let request = 0, previous = 0, running = false;
  function paint(time) {
    if (!running) return;
    request = requestAnimationFrame(paint);
    if (time - previous < 38) return;
    const dt = Math.min(.08, (time - previous) / 1000);
    previous = time;
    ctx.clearRect(0, 0, width, height);
    for (const drop of drops) {
      drop.y += dt * drop.speed;
      if (drop.y > height + 10) {
        drop.y = -8;
        drop.x = Math.random() * width;
      }
      const x = drop.x + Math.sin(drop.y * .08 + drop.phase) * .55;
      const trail = 2 + drop.speed * .09;
      ctx.beginPath();
      ctx.moveTo(x, drop.y);
      ctx.lineTo(x + .4, drop.y - trail);
      ctx.strokeStyle = 'rgba(175,214,255,.38)';
      ctx.lineWidth = .65;
      ctx.stroke();
      ctx.fillStyle = 'rgba(204,226,255,.64)';
      ctx.fillRect(x-.5, drop.y, 1, 1.4);
    }
  }
  return active => {
    if (running === active) return;
    running = active;
    if (active) { previous = performance.now(); request = requestAnimationFrame(paint); }
    else cancelAnimationFrame(request);
  };
}
