const THREE_CDN = 'https://unpkg.com/three@0.160.0/build/three.module.js';

function hideToggle(btn) {
  if (btn) btn.hidden = true;
}

function buildFibonacciNodes(count, radius) {
  const pts = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    pts.push([
      Math.cos(theta) * r * radius,
      y * radius,
      Math.sin(theta) * r * radius
    ]);
  }
  return pts;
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

  let THREE;
  try {
    THREE = await import(THREE_CDN);
  } catch (err) {
    hideToggle(toggleBtn);
    return;
  }

  const heroSection = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
  camera.position.z = 6.2;

  const group = new THREE.Group();
  scene.add(group);

  const outerMat = new THREE.LineBasicMaterial({ color: 0xD97757, transparent: true, opacity: 0.42 });
  const outerGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.55, 1));
  group.add(new THREE.LineSegments(outerGeo, outerMat));

  const innerMat = new THREE.MeshBasicMaterial({ color: 0x6E6A61, wireframe: true, transparent: true, opacity: 0.26 });
  const innerGeo = new THREE.IcosahedronGeometry(1.05, 0);
  group.add(new THREE.Mesh(innerGeo, innerMat));

  const isMobile = window.innerWidth < 768;
  const nodeCount = isMobile ? 24 : 48;
  const rawNodes = buildFibonacciNodes(nodeCount, 1.82);

  const pointPositions = new Float32Array(rawNodes.length * 3);
  rawNodes.forEach((p, idx) => {
    pointPositions[idx * 3] = p[0];
    pointPositions[idx * 3 + 1] = p[1];
    pointPositions[idx * 3 + 2] = p[2];
  });

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3));
  const pointsMat = new THREE.PointsMaterial({ color: 0xF3F1EC, size: 0.055, transparent: true, opacity: 0.7 });
  group.add(new THREE.Points(pointsGeo, pointsMat));

  const edgePositions = [];
  const maxDistSq = isMobile ? 1.45 : 1.05;
  for (let i = 0; i < rawNodes.length; i++) {
    for (let j = i + 1; j < rawNodes.length; j++) {
      const dx = rawNodes[i][0] - rawNodes[j][0];
      const dy = rawNodes[i][1] - rawNodes[j][1];
      const dz = rawNodes[i][2] - rawNodes[j][2];
      if (dx * dx + dy * dy + dz * dz < maxDistSq) {
        edgePositions.push(...rawNodes[i], ...rawNodes[j]);
      }
    }
  }
  const netGeo = new THREE.BufferGeometry();
  netGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
  const netMat = new THREE.LineBasicMaterial({ color: 0x6E6A61, transparent: true, opacity: 0.22 });
  group.add(new THREE.LineSegments(netGeo, netMat));

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xD97757, transparent: true, opacity: 0.3 });
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.008, 8, 96), ringMat);
  ringMesh.rotation.x = Math.PI * 0.36;
  ringMesh.rotation.y = Math.PI * 0.14;
  group.add(ringMesh);

  function syncTheme() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      outerMat.color.setHex(0xA84323);
      outerMat.opacity = 0.28;
      ringMat.color.setHex(0xA84323);
      ringMat.opacity = 0.22;
      innerMat.color.setHex(0x8A8478);
      innerMat.opacity = 0.20;
      netMat.color.setHex(0x8A8478);
      netMat.opacity = 0.18;
      pointsMat.color.setHex(0x181816);
      pointsMat.opacity = 0.55;
    } else {
      outerMat.color.setHex(0xD97757);
      outerMat.opacity = 0.42;
      ringMat.color.setHex(0xD97757);
      ringMat.opacity = 0.30;
      innerMat.color.setHex(0x6E6A61);
      innerMat.opacity = 0.26;
      netMat.color.setHex(0x6E6A61);
      netMat.opacity = 0.22;
      pointsMat.color.setHex(0xF3F1EC);
      pointsMat.opacity = 0.70;
    }
    renderer.render(scene, camera);
  }

  function resize() {
    if (!heroSection) return;
    const width = heroSection.clientWidth || window.innerWidth;
    const height = heroSection.clientHeight || 520;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    if (width > 960) {
      group.position.set(1.7, 0.1, 0);
      group.scale.setScalar(1.0);
    } else {
      group.position.set(0.4, 0.2, -0.5);
      group.scale.setScalar(0.78);
    }
    renderer.render(scene, camera);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isPaused = reducedMotion;
  let targetRx = 0.25;
  let targetRy = 0.4;
  let rafId = null;

  function syncToggleBtn() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', String(isPaused));
    const icon = toggleBtn.querySelector('i');
    const label = toggleBtn.querySelector('span');
    if (icon) icon.className = isPaused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
    if (label) label.textContent = isPaused ? 'Putar 3D' : 'Jeda 3D';
  }

  function tick() {
    if (isPaused || document.hidden) {
      rafId = null;
      return;
    }
    group.rotation.y += 0.0022 + (targetRy - group.rotation.y) * 0.025;
    group.rotation.x += (targetRx - group.rotation.x) * 0.025;
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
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
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    targetRy = nx * 0.45;
    targetRx = ny * 0.3;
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
