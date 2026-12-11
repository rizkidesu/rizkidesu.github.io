const THREE_CDNS = [
  'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
  'https://unpkg.com/three@0.160.0/build/three.module.js'
];

async function loadThreeModule() {
  for (const url of THREE_CDNS) {
    try {
      return await import(url);
    } catch (err) {
      // Try next CDN mirror
    }
  }
  return null;
}

function hideToggle(btn) {
  if (btn) btn.hidden = true;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function buildStudioEnvironment(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const panelGeo = new THREE.PlaneGeometry(10, 10);
  const topPanel = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
  topPanel.position.set(0, 6, 0);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  const leftPanel = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xBD4244 }));
  leftPanel.position.set(-7, 1, 2);
  leftPanel.rotation.y = Math.PI / 2;
  envScene.add(leftPanel);

  const rightPanel = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0x42BDBA }));
  rightPanel.position.set(7, 1, 2);
  rightPanel.rotation.y = -Math.PI / 2;
  envScene.add(rightPanel);

  const floorPanel = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0x2C303A }));
  floorPanel.position.set(0, -6, 0);
  floorPanel.rotation.x = -Math.PI / 2;
  envScene.add(floorPanel);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

async function initHero3D() {
  const canvas = document.getElementById('hero3dCanvas');
  const toggleBtn = document.getElementById('toggle3dBtn');
  if (!canvas) return;

  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  if (!gl) {
    hideToggle(toggleBtn);
    return;
  }

  const THREE = await loadThreeModule();
  if (!THREE) {
    hideToggle(toggleBtn);
    return;
  }

  const isMobile = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x111214, 0.085);
  scene.environment = buildStudioEnvironment(THREE, renderer);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 50);
  camera.position.set(0, 0, 6.4);

  const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.55);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xFFFFFF, 1.6);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xBD4244, 4.5, 16);
  rimLight.position.set(-4, 2, 3);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x42BDBA, 3.8, 16);
  fillLight.position.set(4, -2, 4);
  scene.add(fillLight);

  const root = new THREE.Group();
  scene.add(root);

  // Main PBR centerpiece (#BD4244 studio sculpture)
  const knotGeo = new THREE.TorusKnotGeometry(
    1.12,
    0.34,
    isMobile ? 64 : 96,
    isMobile ? 14 : 18,
    2,
    3
  );
  const knotMat = new THREE.MeshStandardMaterial({
    color: 0xBD4244,
    metalness: 0.42,
    roughness: 0.18,
    envMapIntensity: 1.25
  });
  const mainMesh = new THREE.Mesh(knotGeo, knotMat);
  root.add(mainMesh);

  // Tetradic satellite 1: Teal orbital ring (#42BDBA)
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x42BDBA,
    metalness: 0.72,
    roughness: 0.2,
    envMapIntensity: 1.25
  });
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.032, 12, 72), ringMat);
  ringMesh.rotation.x = Math.PI * 0.36;
  ringMesh.rotation.y = Math.PI * 0.18;
  root.add(ringMesh);

  // Tetradic satellite 2: Olive crystal (#7EBD42)
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x7EBD42,
    metalness: 0.48,
    roughness: 0.18,
    envMapIntensity: 1.25
  });
  const crystalMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), crystalMat);
  root.add(crystalMesh);

  // Tetradic satellite 3: Violet satin sphere (#8142BD)
  const sphereMat = new THREE.MeshStandardMaterial({
    color: 0x8142BD,
    metalness: 0.52,
    roughness: 0.22,
    envMapIntensity: 1.25
  });
  const sphereMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), sphereMat);
  root.add(sphereMesh);

  // Atmospheric depth particles
  const particleCount = isMobile ? 50 : 120;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const t = i * 1.6180339;
    pPos[i * 3] = Math.sin(t * 3.1) * 6.5;
    pPos[i * 3 + 1] = Math.cos(t * 2.3) * 4.2;
    pPos[i * 3 + 2] = -6 + (i / particleCount) * 8;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particleMat = new THREE.PointsMaterial({ color: 0xB4B7C0, size: 0.045, transparent: true, opacity: 0.38 });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  const desktopKeyframes = [
    { t: 0.00, x: 2.00, y: 0.05, z: 0.20, s: 1.05, rx: 0.2, ry: 0.3, rz: 0.0 },
    { t: 0.25, x: -2.05, y: -0.15, z: -0.70, s: 0.95, rx: 0.9, ry: 1.8, rz: 0.3 },
    { t: 0.50, x: 2.15, y: 0.15, z: -1.60, s: 0.82, rx: 1.6, ry: 3.2, rz: 0.1 },
    { t: 0.75, x: 0.00, y: -0.20, z: -2.30, s: 0.78, rx: 2.2, ry: 4.7, rz: -0.2 },
    { t: 1.00, x: 1.65, y: 0.05, z: -0.40, s: 0.96, rx: 2.8, ry: 6.0, rz: 0.0 }
  ];

  function sampleKeyframes(progress) {
    if (window.innerWidth <= 960) {
      return {
        x: 0.55,
        y: 0.15 - progress * 0.25,
        z: -1.8,
        s: 0.72,
        rx: 0.2 + progress * 2.2,
        ry: 0.3 + progress * 4.2,
        rz: progress * 0.25
      };
    }
    const p = Math.max(0, Math.min(1, progress));
    for (let i = 0; i < desktopKeyframes.length - 1; i++) {
      const a = desktopKeyframes[i];
      const b = desktopKeyframes[i + 1];
      if (p >= a.t && p <= b.t) {
        const localT = (p - a.t) / (b.t - a.t);
        const smooth = localT * localT * (3 - 2 * localT);
        return {
          x: lerp(a.x, b.x, smooth),
          y: lerp(a.y, b.y, smooth),
          z: lerp(a.z, b.z, smooth),
          s: lerp(a.s, b.s, smooth),
          rx: lerp(a.rx, b.rx, smooth),
          ry: lerp(a.ry, b.ry, smooth),
          rz: lerp(a.rz, b.rz, smooth)
        };
      }
    }
    return desktopKeyframes[desktopKeyframes.length - 1];
  }

  function syncTheme() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      scene.fog.color.setHex(0xF7F7F8);
      particleMat.color.setHex(0x4B505C);
      particleMat.opacity = 0.26;
      ambientLight.intensity = 0.85;
      ringMat.color.setHex(0x1B7573);
    } else {
      scene.fog.color.setHex(0x111214);
      particleMat.color.setHex(0xB4B7C0);
      particleMat.opacity = 0.38;
      ambientLight.intensity = 0.55;
      ringMat.color.setHex(0x42BDBA);
    }
    renderer.render(scene, camera);
  }

  function getScrollProgress() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return Math.max(0, Math.min(1, window.scrollY / maxScroll));
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isPaused = reducedMotion;
  let scrollCurrent = getScrollProgress();
  let pointerX = 0;
  let pointerY = 0;
  let idleTime = 0;
  let lastFrameTime = 0;
  let rafId = null;

  function applyPose() {
    const pose = sampleKeyframes(scrollCurrent);
    root.position.set(pose.x, pose.y + Math.sin(idleTime * 0.8) * 0.08, pose.z);
    root.scale.setScalar(pose.s);
    root.rotation.set(
      pose.rx + pointerY * 0.18,
      pose.ry + idleTime * 0.18 + pointerX * 0.25,
      pose.rz
    );

    ringMesh.rotation.z = idleTime * 0.22;
    crystalMesh.position.set(
      Math.cos(idleTime * 0.7) * 2.15,
      Math.sin(idleTime * 0.9) * 0.65,
      Math.sin(idleTime * 0.7) * 2.15
    );
    crystalMesh.rotation.y = idleTime * 0.9;

    sphereMesh.position.set(
      Math.cos(idleTime * 0.55 + Math.PI) * 1.9,
      Math.cos(idleTime * 0.75) * 0.8,
      Math.sin(idleTime * 0.55 + Math.PI) * 1.9
    );

    particles.rotation.y = idleTime * 0.03 + scrollCurrent * 0.4;
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    applyPose();
    renderer.render(scene, camera);
  }

  function syncToggleBtn() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', String(isPaused));
    const icon = toggleBtn.querySelector('i');
    const label = toggleBtn.querySelector('span');
    if (icon) icon.className = isPaused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
    if (label) label.textContent = isPaused ? 'Putar 3D' : 'Jeda 3D';
  }

  function tick(now) {
    if (isPaused || document.hidden) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(tick);
    if (now - lastFrameTime < 28) {
      return;
    }
    lastFrameTime = now;
    const targetScroll = getScrollProgress();
    scrollCurrent = lerp(scrollCurrent, targetScroll, 0.08);
    idleTime += 0.016;
    applyPose();
    renderer.render(scene, camera);
  }

  function startLoop() {
    if (!isPaused && !document.hidden && rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }

  if (toggleBtn) {
    syncToggleBtn();
    toggleBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      syncToggleBtn();
      if (isPaused && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        startLoop();
      }
    });
  }

  window.addEventListener('pointermove', (e) => {
    if (window.innerWidth <= 960 || isPaused) return;
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  });

  window.addEventListener('scroll', () => {
    if (isPaused) {
      scrollCurrent = getScrollProgress();
      applyPose();
      renderer.render(scene, camera);
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) startLoop();
  });

  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  window.addEventListener('resize', resize);
  syncTheme();
  resize();
  startLoop();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHero3D);
} else {
  initHero3D();
}
