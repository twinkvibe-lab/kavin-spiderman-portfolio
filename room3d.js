import * as THREE from 'three';

const canvas = document.getElementById('room-canvas');
const fallback = document.getElementById('webgl-fallback');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initRoom() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch (err) {
    if (fallback) fallback.hidden = false;
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090b12);
  scene.fog = new THREE.FogExp2(0x090b12, 0.045);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 50);
  camera.position.set(0, 2.2, 6.2);

  // Lighting: 90s tungsten desk lamp + neon cyan rim
  const ambient = new THREE.AmbientLight(0x404b69, 1.1);
  scene.add(ambient);

  const deskLamp = new THREE.PointLight(0xffaa44, 14, 12);
  deskLamp.position.set(-1.6, 2.6, 0.8);
  deskLamp.castShadow = true;
  scene.add(deskLamp);

  const neonRim = new THREE.PointLight(0x38bdf8, 12, 14);
  neonRim.position.set(2.8, 3.2, -1.5);
  scene.add(neonRim);

  // Room Shell (Floor & Back/Side Walls)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshStandardMaterial({ color: 0x161925, roughness: 0.85 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 8),
    new THREE.MeshStandardMaterial({ color: 0x1b2032, roughness: 0.9 })
  );
  backWall.position.set(0, 4, -3);
  scene.add(backWall);

  // 1. 90s Desk
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.14, 1.6),
    new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.7 })
  );
  desk.position.set(0, 1.1, -1.6);
  desk.castShadow = true;
  desk.receiveShadow = true;
  scene.add(desk);

  // 2. Realistic 90s CRT Monitor, Stand, Keyboard, Mouse & PC Tower
  const crtGroup = new THREE.Group();
  const beigeMat = new THREE.MeshStandardMaterial({ color: 0xd6d1c4, roughness: 0.55 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

  const crtBody = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.05, 0.95), beigeMat);
  const crtBack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.72, 0.45), beigeMat);
  crtBack.position.z = -0.55;
  const crtStand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.16, 20), beigeMat);
  crtStand.position.y = -0.58;
  const crtBezel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.85, 0.06), darkMat);
  crtBezel.position.z = 0.47;
  const crtScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.72),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  crtScreen.position.z = 0.505;
  const powerLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.02, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  powerLed.position.set(0.48, -0.44, 0.49);
  crtGroup.add(crtBody, crtBack, crtStand, crtBezel, crtScreen, powerLed);
  crtGroup.position.set(0, 1.82, -1.72);
  scene.add(crtGroup);

  // Realistic 90s Keyboard
  const kbGroup = new THREE.Group();
  const kbBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.42), beigeMat);
  kbGroup.add(kbBase);
  const keyMat = new THREE.MeshStandardMaterial({ color: 0xe5e0d5, roughness: 0.5 });
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) {
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.025, 0.068), keyMat);
      key.position.set(-0.46 + c * 0.084, 0.035, -0.13 + r * 0.085);
      kbGroup.add(key);
    }
  }
  kbGroup.rotation.x = 0.08;
  kbGroup.position.set(-0.08, 1.2, -1.18);
  scene.add(kbGroup);

  // Realistic 90s Mouse & Mousepad
  const mousepad = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.012, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
  );
  mousepad.position.set(0.84, 1.175, -1.18);
  scene.add(mousepad);

  const mouseGroup = new THREE.Group();
  const mouseBody = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), beigeMat);
  mouseBody.scale.set(0.85, 0.48, 1.35);
  const scrollWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.02, 10), darkMat);
  scrollWheel.rotation.z = Math.PI / 2;
  scrollWheel.position.set(0, 0.035, -0.05);
  mouseGroup.add(mouseBody, scrollWheel);
  mouseGroup.position.set(0.84, 1.2, -1.18);
  scene.add(mouseGroup);

  // 90s PC Tower
  const pcTower = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.95, 0.95), beigeMat);
  pcTower.position.set(-1.35, 1.64, -1.72);
  scene.add(pcTower);

  // 3. Framed Poster with Kavin's uploaded photo
  const textureLoader = new THREE.TextureLoader();
  const kavinTex = textureLoader.load('assets/kavin.jpg');
  const posterFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 2.0, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x111827 })
  );
  const posterArt = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 1.82),
    new THREE.MeshBasicMaterial({ map: kavinTex })
  );
  posterArt.position.z = 0.05;
  const posterGroup = new THREE.Group();
  posterGroup.add(posterFrame, posterArt);
  posterGroup.position.set(2.3, 2.7, -2.92);
  scene.add(posterGroup);

  // 4. VHS Shelf & Boombox
  const shelf = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.1, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  shelf.position.set(-2.3, 2.5, -2.7);
  scene.add(shelf);

  for (let i = 0; i < 6; i++) {
    const vhs = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.42, 0.28),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x1e293b : 0xec4899 })
    );
    vhs.position.set(-3.0 + i * 0.24, 2.76, -2.7);
    scene.add(vhs);
  }

  // 5. Lava Lamp
  const lavaLamp = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.65, 16),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.6
    })
  );
  lavaLamp.position.set(-1.3, 1.5, -1.4);
  scene.add(lavaLamp);

  // 6. Ultra-3D Neon Wall Tube & Retro Boombox
  const neonTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 4.5, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  neonTube.rotation.z = Math.PI / 2;
  neonTube.position.set(0, 4.3, -2.92);
  scene.add(neonTube);

  const boombox = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.45, 0.35),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 })
  );
  boombox.position.set(1.35, 1.4, -1.45);
  scene.add(boombox);

  // 7. Floating 3D Retro Wireframe Polyhedron + Neon Grid & Particles
  const floater = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.45, 0),
    new THREE.MeshBasicMaterial({ color: 0xec4899, wireframe: true })
  );
  floater.position.set(-2.4, 1.9, -0.5);
  scene.add(floater);

  const gridHelper = new THREE.GridHelper(14, 28, 0x38bdf8, 0x1e293b);
  gridHelper.position.y = 0.01;
  scene.add(gridHelper);

  const particleGeo = new THREE.BufferGeometry();
  const particleCount = 120;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 10;
    positions[i + 1] = Math.random() * 5;
    positions[i + 2] = (Math.random() - 0.5) * 8 - 1;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.05 })
  );
  scene.add(particles);

  // Scroll-linked camera targets
  let scrollProgress = 0;
  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 0.6;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 0.4;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate(time) {
    requestAnimationFrame(animate);

    const t = time * 0.001;
    // Smoothly interpolate camera along the 90s room tour
    const targetX = Math.sin(scrollProgress * Math.PI * 1.4) * 2.4 + (prefersReducedMotion ? 0 : pointerX);
    const targetY = 2.2 - scrollProgress * 0.5 - (prefersReducedMotion ? 0 : pointerY);
    const targetZ = 6.2 - scrollProgress * 2.8;

    camera.position.x += (targetX - camera.position.x) * 0.06;
    camera.position.y += (targetY - camera.position.y) * 0.06;
    camera.position.z += (targetZ - camera.position.z) * 0.06;
    camera.lookAt(0, 1.7, -1.8);

    if (!prefersReducedMotion) {
      lavaLamp.rotation.y = t * 0.4;
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

initRoom();
