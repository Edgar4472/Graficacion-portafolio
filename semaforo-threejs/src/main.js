import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js';

const app = document.querySelector('#app');

app.innerHTML = `
  <main class="layout">
    <section class="panel">
      <p class="eyebrow">PRÁCTICA 3D · THREE.JS</p>
      <h1>Semáforo <span>flotante</span></h1>
      <p class="description">Un escenario tridimensional construido con geometrías básicas, materiales e iluminación.</p>
      <div class="status">
        <span class="status-dot" id="statusDot"></span>
        <div><small>LUZ ACTIVA</small><strong id="statusText">Rojo · Detenerse</strong></div>
      </div>
      <button id="nextLight" type="button">Cambiar luz <span>↗</span></button>
      <p class="hint">También puedes arrastrar para girar la vista y usar la rueda para acercar o alejar.</p>
      <div class="legend">
        <span><i class="red"></i>Rojo</span>
        <span><i class="yellow"></i>Amarillo</span>
        <span><i class="green"></i>Verde</span>
      </div>
    </section>
    <section class="scene" aria-label="Escena interactiva del semáforo 3D">
      <div class="scene-label">VISTA 3D <span>● EN VIVO</span></div>
      <div id="three-container"></div>
      <div class="scene-footer">X <b>ANCHO</b>　 Y <b>ALTURA</b>　 Z <b>PROFUNDIDAD</b></div>
    </section>
  </main>
`;

const container = document.querySelector('#three-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1324);
scene.fog = new THREE.Fog(0x0b1324, 9, 22);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(5.4, 3.1, 7.4);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xa9c8ff, 0x172033, 2.0));
const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
keyLight.position.set(4, 7, 5);
keyLight.castShadow = true;
scene.add(keyLight);

const fillLight = new THREE.PointLight(0x4c83ff, 18, 12);
fillLight.position.set(-4, 1, 3);
scene.add(fillLight);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(5.5, 80),
  new THREE.MeshStandardMaterial({ color: 0x111d32, roughness: 0.88, metalness: 0.1 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -2.35;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(12, 24, 0x29415f, 0x1a2a42);
grid.position.y = -2.34;
scene.add(grid);

const platform = new THREE.Mesh(
  new THREE.CylinderGeometry(1.35, 1.5, 0.18, 64),
  new THREE.MeshStandardMaterial({ color: 0x24344e, metalness: 0.65, roughness: 0.35 })
);
platform.position.y = -2.22;
platform.receiveShadow = true;
platform.castShadow = true;
scene.add(platform);

const semaforo = new THREE.Group();
scene.add(semaforo);

const caja = new THREE.Mesh(
  new THREE.BoxGeometry(1.35, 4.25, 0.72),
  new THREE.MeshStandardMaterial({ color: 0x202b3d, metalness: 0.62, roughness: 0.3 })
);
caja.castShadow = true;
caja.receiveShadow = true;
semaforo.add(caja);

const marco = new THREE.Mesh(
  new THREE.BoxGeometry(1.12, 4.02, 0.08),
  new THREE.MeshStandardMaterial({ color: 0x34445d, metalness: 0.45, roughness: 0.38 })
);
marco.position.z = 0.39;
semaforo.add(marco);

function crearEsfera(color, y) {
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.18,
    metalness: 0.12,
    roughness: 0.22
  });
  const esfera = new THREE.Mesh(new THREE.SphereGeometry(0.43, 48, 32), material);
  esfera.position.set(0, y, 0.53);
  esfera.castShadow = true;
  semaforo.add(esfera);
  return esfera;
}

const esferaRoja = crearEsfera(0xff263d, 1.2);
const esferaAmarilla = crearEsfera(0xffc928, 0);
const esferaVerde = crearEsfera(0x20e58a, -1.2);

const luces = [esferaRoja, esferaAmarilla, esferaVerde];
const nombres = [
  ['Rojo · Detenerse', '#ff344d'],
  ['Amarillo · Precaución', '#ffc928'],
  ['Verde · Avanzar', '#20e58a']
];
let luzActiva = 0;

function actualizarSemaforo() {
  luces.forEach((luz, index) => {
    const activa = index === luzActiva;
    luz.material.emissiveIntensity = activa ? 1.25 : 0.08;
    luz.scale.setScalar(activa ? 1.08 : 0.94);
  });
  document.querySelector('#statusText').textContent = nombres[luzActiva][0];
  document.querySelector('#statusDot').style.background = nombres[luzActiva][1];
  document.querySelector('#statusDot').style.boxShadow = `0 0 18px ${nombres[luzActiva][1]}`;
}

document.querySelector('#nextLight').addEventListener('click', () => {
  luzActiva = (luzActiva + 1) % luces.length;
  actualizarSemaforo();
});
actualizarSemaforo();

let dragging = false;
let previousX = 0;
let previousY = 0;
let rotationY = 0.55;
let rotationX = 0.08;
let zoom = 1;

renderer.domElement.addEventListener('pointerdown', (event) => {
  dragging = true;
  previousX = event.clientX;
  previousY = event.clientY;
  renderer.domElement.setPointerCapture(event.pointerId);
});
renderer.domElement.addEventListener('pointermove', (event) => {
  if (!dragging) return;
  rotationY += (event.clientX - previousX) * 0.008;
  rotationX += (event.clientY - previousY) * 0.005;
  rotationX = THREE.MathUtils.clamp(rotationX, -0.55, 0.65);
  previousX = event.clientX;
  previousY = event.clientY;
});
renderer.domElement.addEventListener('pointerup', () => dragging = false);
renderer.domElement.addEventListener('pointercancel', () => dragging = false);
renderer.domElement.addEventListener('wheel', (event) => {
  zoom = THREE.MathUtils.clamp(zoom + event.deltaY * 0.001, 0.72, 1.5);
}, { passive: true });

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();
  semaforo.position.y = Math.sin(time * 1.25) * 0.10;
  semaforo.rotation.y += (rotationY - semaforo.rotation.y) * 0.06;
  semaforo.rotation.x += (rotationX - semaforo.rotation.x) * 0.06;
  camera.position.set(5.4 * zoom, 3.1 * zoom, 7.4 * zoom);
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
}
animate();

function resize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
new ResizeObserver(resize).observe(container);
resize();
