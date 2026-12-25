import * as THREE from 'three';

// Capture original values once; day/night never compounds material intensities.
export function createSceneTheme({ scene, renderer, bloom, hemisphere, moon, fill, rainMaterial, wetRoad, streetBase, beamMat, rippleMat, onDaylight }) {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const night = {
    background: scene.background.clone(), fog: scene.fog.color.clone(), density: scene.fog.density,
    sky: hemisphere.color.clone(), ground: hemisphere.groundColor.clone(), hemisphere: hemisphere.intensity,
    moon: moon.color.clone(), moonIntensity: moon.intensity,
    fill: fill.color.clone(), fillIntensity: fill.intensity,
    exposure: renderer.toneMappingExposure, bloom: bloom.strength, rain: rainMaterial.color.clone(), rainOpacity:rainMaterial.opacity,
    street:streetBase.material.color.clone(), beamOpacity:beamMat.opacity,
    ripple:rippleMat.color.clone(), rippleOpacity:rippleMat.opacity
  };
  const day = {
    background: new THREE.Color('#dce5e8'), fog: new THREE.Color('#d4dfe2'),
    sky: new THREE.Color('#dce8ed'), ground: new THREE.Color('#6e7e7b'),
    moon: new THREE.Color('#fff3df'), fill: new THREE.Color('#c5d5dd'), rain: new THREE.Color('#6d8791'),
    street:new THREE.Color('#53616a'), ripple:new THREE.Color('#9baeb5')
  };
  const emissive = new Map(), points = new Map(), halos = new Map(), cityColors = new Map();
  scene.traverse(object => {
    if (object.isPointLight) points.set(object, { intensity:object.intensity, dayFactor:object.position.y<3.5&&object.position.z<3?.3:.035 });
    if (object.isSprite && object.material) halos.set(object.material, object.material.opacity);
    for (const material of [].concat(object.material || [])) {
      if (material.emissiveIntensity > 0) emissive.set(material, material.emissiveIntensity);
      if (material.userData.dayColor) cityColors.set(material, { night:material.color.clone(), day:new THREE.Color(material.userData.dayColor) });
    }
  });
  let value = root.dataset.theme === 'light' ? 1 : 0;
  let from = value, target = value, started = 0, dirty = false, wasPortalActive = false;
  const mix = (a, b) => THREE.MathUtils.lerp(a, b, value);
  function render() {
    scene.background.copy(night.background).lerp(day.background, value);
    scene.fog.color.copy(night.fog).lerp(day.fog, value);
    scene.fog.density = mix(night.density, .0035);
    hemisphere.color.copy(night.sky).lerp(day.sky, value);
    hemisphere.groundColor.copy(night.ground).lerp(day.ground, value);
    hemisphere.intensity = mix(night.hemisphere, 1.25);
    moon.color.copy(night.moon).lerp(day.moon, value);
    moon.intensity = mix(night.moonIntensity, 2.15);
    fill.color.copy(night.fill).lerp(day.fill, value);
    fill.intensity = mix(night.fillIntensity, .55);
    renderer.toneMappingExposure = mix(night.exposure, .98);
    bloom.strength = mix(night.bloom, .025);
    rainMaterial.color.copy(night.rain).lerp(day.rain, value);
    rainMaterial.opacity=mix(night.rainOpacity,.17);
    wetRoad.material.uniforms.daylight.value=value;
    streetBase.material.color.copy(night.street).lerp(day.street,value);
    beamMat.opacity=mix(night.beamOpacity,0);
    rippleMat.color.copy(night.ripple).lerp(day.ripple,value);
    rippleMat.opacity=mix(night.rippleOpacity,.14);
    moon.shadow.intensity=.55*value;
    for (const [light, base] of points) light.intensity = base.intensity * mix(1, base.dayFactor);
    for (const [material, base] of emissive) material.emissiveIntensity = base * mix(1, .055);
    for (const [material, base] of halos) material.opacity = base * mix(1, 0);
    for (const [material, colors] of cityColors) material.color.copy(colors.night).lerp(colors.day,value);
    if (onDaylight) onDaylight(value);
  }
  function sync() {
    dirty = true;
    from = value;
    target = root.dataset.theme === 'light' ? 1 : 0;
    started = performance.now();
    const isDay = target === 1;
    const host = document.querySelector('#scene');
    host.setAttribute('aria-label', isDay ? '可拖动旋转的白天便利店三维场景' : '可拖动旋转的雨夜便利店三维场景');
    renderer.domElement.setAttribute('aria-label', `${isDay ? '白天' : '雨夜'}便利店。拖动旋转，滚轮或双指缩放。`);
    document.querySelector('.caption h1').innerHTML = '街角的<br>三层小楼';
    document.querySelector('.caption .eyebrow').textContent = isDay ? '日光街区' : '夜灯街区';
    document.querySelector('.caption .subline').textContent = '拖动绕楼，或选择一层进去看看。';
    document.title = '三层街角楼 · 云轩小站';
  }
  window.addEventListener('yoru:themechange', sync);
  sync();
  render();
  return {
    update(now, portalActive) {
      renderer.shadowMap.autoUpdate = portalActive && value > 0;
      if (wasPortalActive && !portalActive) renderer.shadowMap.needsUpdate = true;
      wasPortalActive = portalActive;
      // Portal temporarily owns exposure and bloom until it returns control.
      if (portalActive) { dirty = true; return; }
      if (!dirty) return;
      const progress = motion.matches ? 1 : Math.min(1, Math.max(0, (now - started) / 750));
      value = THREE.MathUtils.lerp(from, target, progress * progress * (3 - 2 * progress));
      render();
      if (progress === 1) dirty = false;
    }
  };
}
