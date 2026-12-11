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

  const stageViewport = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
  camera.position.z = 5.4;

  const group = new THREE.Group();
  scene.add(group);

  // Tetradic harmony anchored at #BD4244: #BD4244 (red), #42BDBA (teal), #7EBD42 (olive), #8142BD (violet).
  const outerMat = new THREE.LineBasicMaterial({ color: 0xBD4244, transparent: true, opacity: 0.85 });
  const outerGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.5, 1));
  group.add(new THREE.LineSegments(outerGeo, outerMat));

  const innerMat = new THREE.MeshBasicMaterial({ color: 0x8142BD, wireframe: true, transparent: true, opacity: 0.38 });
  const innerGeo = new THREE.IcosahedronGeometry(0.98, 0);
  group.add(new THREE.Mesh(innerGeo, innerMat));

  const isMobile = window.innerWidth < 768;
  const nodeCount = isMobile ? 28 : 48;
  const rawNodes = buildFibonacciNodes(nodeCount, 1.78);

  const pointPositions = new Float32Array(rawNodes.length * 3);
  rawNodes.forEach((p, idx) => {
    pointPositions[idx * 3] = p[0];
    pointPositions[idx * 3 + 1] = p[1];
    pointPositions[idx * 3 + 2] = p[2];
  });

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3));
  const pointsMat = new THREE.PointsMaterial({ color: 0x7EBD42, size: 0.068, transparent: true, opacity: 0.9 });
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
  const netMat = new THREE.LineBasicMaterial({ color: 0x525866, transparent: true, opacity: 0.35 });
  group.add(new THREE.LineSegments(netGeo, netMat));

  const ringMat = new THREE.MeshBasicMaterial({ color: 0x42BDBA, transparent: true, opacity: 0.65 });
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.012, 8, 96), ringMat);
  ringMesh.rotation.x = Math.PI * 0.36;
  ringMesh.rotation.y = Math.PI * 0.14;
  group.add(ringMesh);

  function syncTheme() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      outerMat.color.setHex(0xBD4244);
      outerMat.opacity = 0.78;
      ringMat.color.setHex(0x1B7573);
      ringMat.opacity = 0.60;
      innerMat.color.setHex(0x8142BD);
      innerMat.opacity = 0.32;
      netMat.color.setHex(0x8E95A4);
      netMat.opacity = 0.40;
      pointsMat.color.setHex(0x558B22);
      pointsMat.opacity = 0.85;
    } else {
      outerMat.color.setHex(0xBD4244);
      outerMat.opacity = 0.85;
      ringMat.color.setHex(0x42BDBA);
      ringMat.opacity = 0.65;
      innerMat.color.setHex(0x8142BD);
      innerMat.opacity = 0.38;
      netMat.color.setHex(0x525866);
      netMat.opacity = 0.35;
      pointsMat.color.setHex(0x7EBD42);
      pointsMat.opacity = 0.90;
    }
    renderer.render(scene, camera);
  }

  function resize() {
    if (!stageViewport) return;
    const width = stageViewport.clientWidth || 340;
    const height = stageViewport.clientHeight || 300;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    group.position.set(0, 0, 0);
    group.scale.setScalar(width < 340 ? 0.86 : 1.0);
    renderer.render(scene, camera);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isPaused = reducedMotion;
  let targetRx = 0.25;
  let targetRy = 0.4;
  let isDragging = false;
  let lastPointer = { x: 0, y: 0 };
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
    if (!isDragging) {
      targetRy += 0.004;
    }
    group.rotation.y += (targetRy - group.rotation.y) * 0.06;
    group.rotation.x += (targetRx - group.rotation.x) * 0.06;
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

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastPointer = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (isPaused) return;
    if (isDragging) {
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      targetRy += dx * 0.01;
      targetRx += dy * 0.01;
      lastPointer = { x: e.clientX, y: e.clientY };
    } else if (window.innerWidth > 960) {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRx = ny * 0.35;
      targetRy += nx * 0.012;
    }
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
