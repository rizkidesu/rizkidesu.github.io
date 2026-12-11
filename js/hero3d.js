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
  const hudLinks = Array.from(document.querySelectorAll('.depth-hud-link'));
  let hasEntered = !document.body.classList.contains('portal-locked');
  let entryProgress = hasEntered ? 1 : 0;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    hasEntered = true;
    entryProgress = 1;
  }

  window.addEventListener('rizki:enter3d', (e) => {
    hasEntered = true;
    if (e.detail && e.detail.instant) {
      entryProgress = 1;
    }
  });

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
  scene.fog = new THREE.FogExp2(0x111214, 0.048);
  scene.environment = buildStudioEnvironment(THREE, renderer);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 85);
  camera.position.set(0, 0.1, reducedMotion ? 5.4 : 11.5);

  const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.6);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xFFFFFF, 1.5);
  keyLight.position.set(5, 8, 6);
  scene.add(keyLight);

  const camLight = new THREE.PointLight(0xBD4244, 3.5, 22);
  scene.add(camLight);

  const fillLight = new THREE.PointLight(0x42BDBA, 3.0, 24);
  fillLight.position.set(4, 2, -12);
  scene.add(fillLight);

  // Materials (#BD4244 Tetradic)
  const matCrimson = new THREE.MeshStandardMaterial({ color: 0xBD4244, metalness: 0.45, roughness: 0.2, envMapIntensity: 1.25 });
  const matTeal = new THREE.MeshStandardMaterial({ color: 0x42BDBA, metalness: 0.68, roughness: 0.22, envMapIntensity: 1.25 });
  const matOlive = new THREE.MeshStandardMaterial({ color: 0x7EBD42, metalness: 0.5, roughness: 0.2, envMapIntensity: 1.25 });
  const matViolet = new THREE.MeshStandardMaterial({ color: 0x8142BD, metalness: 0.52, roughness: 0.24, envMapIntensity: 1.25 });
  const railMat = new THREE.LineBasicMaterial({ color: 0x525866, transparent: true, opacity: 0.35 });

  // Longitudinal guiding corridor rails (z = 8 to z = -56)
  const railGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-2.6, -2.0, 8), new THREE.Vector3(-2.6, -2.0, -56),
    new THREE.Vector3(2.6, -2.0, 8), new THREE.Vector3(2.6, -2.0, -56)
  ]);
  scene.add(new THREE.LineSegments(railGeo, railMat));

  // Station 1 (z = 0): Portal Gateway & Hero Sculpture
  const st1 = new THREE.Group();
  st1.position.set(0, 0, 0);
  const portalOuter = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.045, 12, 72), matCrimson);
  const portalInner = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.03, 12, 72), matTeal);
  const heroCore = new THREE.Mesh(new THREE.TorusKnotGeometry(0.75, 0.22, isMobile ? 56 : 84, 14, 2, 3), matCrimson);
  heroCore.position.set(window.innerWidth > 960 ? 2.45 : 1.35, 0.1, -0.5);
  st1.add(portalOuter, portalInner, heroCore);
  scene.add(st1);

  // Station 2 (z = -12): Orbiting Modular Cluster (About & Skills)
  const st2 = new THREE.Group();
  st2.position.set(0, 0, -12);
  const moduleMats = [matCrimson, matTeal, matOlive, matViolet];
  const moduleGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const box = new THREE.Mesh(moduleGeo, moduleMats[i % 4]);
    box.position.set(Math.cos(angle) * 4.3, Math.sin(angle) * 2.9, (i % 2 === 0 ? 1.2 : -1.2));
    st2.add(box);
  }
  scene.add(st2);

  // Station 3 (z = -24): Architectural Data Corridor Frames (Experience & SIMRS)
  const st3 = new THREE.Group();
  st3.position.set(0, 0, -24);
  const frameEdgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(6.8, 4.2, 0.14));
  const frameLineCrimson = new THREE.LineBasicMaterial({ color: 0xBD4244, transparent: true, opacity: 0.7 });
  const frameLineTeal = new THREE.LineBasicMaterial({ color: 0x42BDBA, transparent: true, opacity: 0.65 });
  for (let i = 0; i < 5; i++) {
    const frame = new THREE.LineSegments(frameEdgeGeo, i % 2 === 0 ? frameLineTeal : frameLineCrimson);
    frame.position.z = 4 - i * 2;
    frame.rotation.z = (i - 2) * 0.06;
    st3.add(frame);
  }
  scene.add(st3);

  // Station 4 (z = -36): Floating Monolith Gallery (Portfolio)
  const st4 = new THREE.Group();
  st4.position.set(0, 0, -36);
  const crystalGeo = new THREE.OctahedronGeometry(0.65, 0);
  const monolithGeo = new THREE.BoxGeometry(0.7, 2.4, 0.35);
  const leftCrystal = new THREE.Mesh(crystalGeo, matOlive);
  leftCrystal.position.set(-4.0, 0.5, 1.5);
  const rightCrystal = new THREE.Mesh(crystalGeo, matViolet);
  rightCrystal.position.set(4.0, -0.3, -1.2);
  const leftMono = new THREE.Mesh(monolithGeo, matTeal);
  leftMono.position.set(-4.0, -0.4, -2.0);
  const rightMono = new THREE.Mesh(monolithGeo, matCrimson);
  rightMono.position.set(4.0, 0.4, 1.8);
  st4.add(leftCrystal, rightCrystal, leftMono, rightMono);
  scene.add(st4);

  // Station 5 (z = -48): Open Geodesic Horizon Dome (Contact)
  const st5 = new THREE.Group();
  st5.position.set(0, 0, -48);
  const domeGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.4, 1));
  const dome = new THREE.LineSegments(domeGeo, frameLineCrimson);
  const horizonRing = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.035, 12, 72), matTeal);
  horizonRing.rotation.x = Math.PI * 0.42;
  st5.add(dome, horizonRing);
  scene.add(st5);

  // Starfield / depth particles along the full corridor
  const particleCount = isMobile ? 70 : 160;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const t = i * 1.6180339;
    pPos[i * 3] = Math.sin(t * 3.7) * 7.5;
    pPos[i * 3 + 1] = Math.cos(t * 2.9) * 5.0;
    pPos[i * 3 + 2] = 8 - (i / particleCount) * 68;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particleMat = new THREE.PointsMaterial({ color: 0xB4B7C0, size: 0.06, transparent: true, opacity: 0.45 });
  scene.add(new THREE.Points(particleGeo, particleMat));

  function syncTheme() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      scene.fog.color.setHex(0xF7F7F8);
      particleMat.color.setHex(0x4B505C);
      particleMat.opacity = 0.28;
      ambientLight.intensity = 0.9;
      matTeal.color.setHex(0x1B7573);
      railMat.color.setHex(0x8E95A4);
      frameLineTeal.color.setHex(0x1B7573);
    } else {
      scene.fog.color.setHex(0x111214);
      particleMat.color.setHex(0xB4B7C0);
      particleMat.opacity = 0.45;
      ambientLight.intensity = 0.6;
      matTeal.color.setHex(0x42BDBA);
      railMat.color.setHex(0x525866);
      frameLineTeal.color.setHex(0x42BDBA);
    }
    renderer.render(scene, camera);
  }

  let isPaused = reducedMotion;
  let targetStationProgress = 0;
  let flightProgress = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let idleTime = 0;
  let lastFrameTime = performance.now();
  let rafId = null;

  function applyCameraAndWorld(dt = 0.016) {
    if (hasEntered && entryProgress < 1) {
      entryProgress = Math.min(1, entryProgress + dt * 0.62);
    }
    const easedEntry = 1 - Math.pow(1 - entryProgress, 3);
    const baseZ = lerp(11.5, 5.4, easedEntry);
    const flightZ = baseZ - flightProgress * 48;
    const flightX = Math.sin(flightProgress * Math.PI * 2) * 0.55 * easedEntry;

    const speed = Math.abs(targetStationProgress - flightProgress);
    const targetFov = 48 + Math.min(9, speed * 24);
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = lerp(camera.fov, targetFov, 0.06);
      camera.updateProjectionMatrix();
    }

    camera.position.set(flightX, 0.1 + Math.sin(idleTime * 0.6) * 0.06, flightZ);
    camera.lookAt(
      flightX * 0.3 + pointerX * 1.1,
      -pointerY * 0.65,
      flightZ - 7.5
    );
    camLight.position.set(camera.position.x, camera.position.y + 1, camera.position.z - 2);

    portalOuter.rotation.z = idleTime * 0.15;
    portalInner.rotation.z = -idleTime * 0.22;
    heroCore.rotation.x = idleTime * 0.25;
    heroCore.rotation.y = idleTime * 0.35;

    st2.rotation.z = idleTime * 0.12;
    st2.children.forEach((b, idx) => {
      b.rotation.x = idleTime * 0.4 + idx;
      b.rotation.y = idleTime * 0.3 + idx;
    });

    leftCrystal.rotation.y = idleTime * 0.5;
    rightCrystal.rotation.y = -idleTime * 0.5;
    dome.rotation.y = idleTime * 0.1;
    horizonRing.rotation.z = idleTime * 0.2;
  }

  function tick(now) {
    if (isPaused || document.hidden) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    const smoothFactor = 1 - Math.exp(-2.1 * dt);
    const lookFactor = 1 - Math.exp(-4.0 * dt);
    flightProgress = lerp(flightProgress, targetStationProgress, smoothFactor);
    pointerX = lerp(pointerX, targetPointerX, lookFactor);
    pointerY = lerp(pointerY, targetPointerY, lookFactor);
    idleTime += dt;
    applyCameraAndWorld(dt);
    renderer.render(scene, camera);
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    heroCore.position.x = width > 960 ? 2.45 : 1.35;
    applyCameraAndWorld();
    renderer.render(scene, camera);
  }

  function syncToggleBtn() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', String(isPaused));
    toggleBtn.setAttribute('title', isPaused ? 'Putar 3D' : 'Jeda 3D');
    toggleBtn.setAttribute('aria-label', isPaused ? 'Putar animasi 3D' : 'Jeda animasi 3D');
    const icon = toggleBtn.querySelector('i');
    if (icon) icon.className = isPaused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
  }

  function startLoop() {
    if (!isPaused && !document.hidden && rafId === null) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener('rizki:station', (e) => {
    const idx = e.detail && typeof e.detail.index === 'number' ? e.detail.index : 0;
    targetStationProgress = Math.max(0, Math.min(1, idx / 4));
    if (isPaused) {
      flightProgress = targetStationProgress;
      applyCameraAndWorld();
      renderer.render(scene, camera);
    }
  });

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
    targetPointerX = (e.clientX / window.innerWidth) * 2 - 1;
    targetPointerY = (e.clientY / window.innerHeight) * 2 - 1;
  });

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
