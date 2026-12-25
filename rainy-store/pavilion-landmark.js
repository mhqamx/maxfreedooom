import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const PAVILION_URL = new URL('./assets/models/vermilion-pavilion.glb?v=20261225-roofs3', import.meta.url).href;

export function createPavilionLandmark({ scene, reducedMotion = false, onRevealed, url = PAVILION_URL }) {
  const group = new THREE.Group();
  group.name = 'vermilion-pavilion-landmark';
  // 与左侧店铺共用街面，正门稍朝斑马线，台阶落在右侧铺装内。
  group.position.set(18.9, .42, -3.9);
  group.rotation.y = -.22;
  group.visible = false;
  scene.add(group);

  const trackedMaterials = [];
  let currentDaylight = document.documentElement.dataset.theme === 'light' ? 1 : 0;
  let reveal = reducedMotion ? 1 : 0;
  let opacity = -1;
  let loaded = false;
  let loadingPromise = null;

  function registerMaterial(mat, options = {}) {
    const entry = {
      material: mat,
      baseTransparent: Boolean(mat.transparent),
      baseOpacity: typeof mat.opacity === 'number' ? mat.opacity : 1,
      nightColor: options.nightColor ? new THREE.Color(options.nightColor) : mat.color?.clone() || null,
      dayColor: options.dayColor ? new THREE.Color(options.dayColor) : null,
      nightEmissive: options.nightEmissive ?? 0,
      dayEmissive: options.dayEmissive ?? 0,
    };
    trackedMaterials.push(entry);
    return mat;
  }

  function applyState() {
    for (const entry of trackedMaterials) {
      const { material } = entry;
      if (entry.nightColor && entry.dayColor && material.color) {
        material.color.copy(entry.nightColor).lerp(entry.dayColor, currentDaylight);
      }
      if (entry.nightEmissive || entry.dayEmissive) {
        material.emissiveIntensity = THREE.MathUtils.lerp(entry.nightEmissive, entry.dayEmissive, currentDaylight);
      }
    }
  }

  function update(dt) {
    if (!loaded || opacity === 1) return;
    reveal = Math.min(1, reveal + dt / .85);
    // 只在加载完成时淡入，环绕两栋建筑时保持实体遮挡。
    const next = THREE.MathUtils.smoothstep(reveal, 0, 1);
    if (next === opacity) return;
    opacity = next;
    group.visible = opacity > 0;
    for (const {material, baseOpacity, baseTransparent} of trackedMaterials) {
      const transparent = baseTransparent || opacity < 1;
      if (material.transparent !== transparent) {
        material.transparent = transparent;
        material.needsUpdate = true;
      }
      material.opacity = baseOpacity * opacity;
    }
    if (opacity === 1) {
      group.traverse(node => { if (node.isMesh) node.castShadow = true; });
      onRevealed?.();
    }
  }

  async function load() {
    if (loaded) return true;
    if (loadingPromise) return loadingPromise;

    loadingPromise = (async () => {
      try {
        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync(url);
        const model = gltf.scene;
        model.scale.setScalar(.49);

        const seenMaterials = new Set();
        model.traverse(node => {
          if (!node.isMesh) return;
          node.castShadow = false;
          node.receiveShadow = true;
          const mats = Array.isArray(node.material) ? node.material : [node.material];
          for (const mat of mats) {
            if (!mat || seenMaterials.has(mat)) continue;
            seenMaterials.add(mat);
            const isWindow =
              (mat.name && mat.name.includes('窗纱')) ||
              (mat.emissive && (mat.emissive.r + mat.emissive.g + mat.emissive.b) > 0.08);
            if (isWindow) {
              mat.emissive = new THREE.Color('#ffbe71');
              registerMaterial(mat, {
                nightColor: '#4b2f16',
                dayColor: '#364552',
                nightEmissive: 1.25,
                dayEmissive: 0.02,
              });
            } else if (/丹漆|明朱|赭红|鎏金/.test(mat.name)) {
              // 以木作自身的微光勾勒檐边，避免点光源穿过薄墙形成局部白斑。
              mat.emissive.copy(mat.color);
              registerMaterial(mat, { nightEmissive: .24 });
            } else if (mat.name.includes('仰瓦')) {
              registerMaterial(mat, { nightColor: '#40556a', dayColor: '#354655' });
            } else {
              registerMaterial(mat);
            }
          }
        });

        group.add(model);
        loaded = true;

        applyState();
        update(0);
        return true;
      } catch (err) {
        console.warn('Vermilion Pavilion landmark skipped:', err);
        group.visible = false;
        return false;
      }
    })();

    return loadingPromise;
  }

  function setDaylight(value) {
    currentDaylight = Math.max(0, Math.min(1, value));
    if (loaded) applyState();
  }

  return { group, load, setDaylight, update };
}
