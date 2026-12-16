// 14. Importación del módulo: todo el espacio de nombres de Three.js bajo el alias THREE
import * as THREE from 'three';

// 15. Creación de la escena: contenedor 3D de objetos, cámaras y luces
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);

// 16. Configuración de la cámara de perspectiva
const camera = new THREE.PerspectiveCamera(
  75,                                     // a. Ángulo de visión (grados)
  window.innerWidth / window.innerHeight, // b. Relación de aspecto
  0.1,                                    // c. Distancia mínima de renderizado (near)
  1000                                    // d. Distancia máxima de renderizado (far)
);

// 17. Alejar la cámara del origen en el eje Z
camera.position.z = 5;

// 18. Configuración del renderizador vinculado al <canvas> del HTML
const canvasElement = document.querySelector('#mi-canvas');
const renderer = new THREE.WebGLRenderer({ canvas: canvasElement, antialias: true });

// b. Tamaño de renderizado: toda la ventana del navegador
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Evento resize (buena práctica): mantiene proporciones al cambiar el tamaño de la ventana
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 19. Geometría: caja de ancho, alto y profundidad
const geometry = new THREE.BoxGeometry(2, 2, 2);

// 20. Material con propiedad de color
const material = new THREE.MeshBasicMaterial({ color: 0x00ff88, wireframe: false });

// 21. Malla = geometría + material
const cube = new THREE.Mesh(geometry, material);

// 22. Agregar la malla a la escena
scene.add(cube);

// 23. Bucle de animación
function animate() {
  // a. Sincroniza con la tasa de refresco del monitor
  requestAnimationFrame(animate);

  // b. Modifica propiedades de la malla en cada fotograma
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;

  // c. Dibuja la escena vista desde la cámara
  renderer.render(scene, camera);
}

// 24. Primera invocación para iniciar el ciclo
animate();
