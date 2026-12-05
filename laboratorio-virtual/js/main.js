(() => {
  const $ = (s) => document.querySelector(s);
  const canvas = $('#c');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
  catch (e) { $('#carga').textContent = 'Tu navegador no pudo iniciar WebGL.'; throw e; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const E = crearEscena(renderer);
  const camara = new THREE.PerspectiveCamera(70, 1, 0.1, 100);
  camara.rotation.order = 'YXZ';
  camara.position.set(0, 1.7, 9.8);
  camara.lookAt(-2.7, 1.8, 4);

  function redimensionar() {
    renderer.setSize(innerWidth, innerHeight, false);
    camara.aspect = innerWidth / innerHeight;
    camara.fov = camara.aspect < 1 ? 85 : 70;
    camara.updateProjectionMatrix();
  }
  addEventListener('resize', redimensionar); redimensionar();

  const api = {
    ficha(titulo, html) { $('#ficha h2').textContent = titulo; $('#ficha div').innerHTML = html; $('#ficha').hidden = false; },
    cerrar() { $('#ficha').hidden = true; },
  };
  $('#cerrar').onclick = api.cerrar;

  let viaje = null, tour = null;
  const suave = (k) => k * k * (3 - 2 * k);
  function viajarA(i, duracion = 3.5) {
    const est = E.estaciones[i];
    const destino = new THREE.Vector3(...est.pos);
    const m = new THREE.Matrix4().lookAt(destino, new THREE.Vector3(...est.mira), camara.up);
    const p0 = camara.position.clone();
    const medio = p0.clone().lerp(destino, 0.5); medio.y = 4.4;
    viaje = { i, k: 0, duracion, curva: new THREE.QuadraticBezierCurve3(p0, medio, destino), q0: camara.quaternion.clone(), q1: new THREE.Quaternion().setFromRotationMatrix(m) };
    api.cerrar();
  }
  function llegar(i) {
    api.ficha(...E.estaciones[i].ficha);
    E.pantallasDe[i].forEach((n) => { if (!E.pantallas[n].encendida) E.pantallas[n].alternar(); });
  }
  const btnGuiado = $('#guiado');
  function detener() {
    tour = null; viaje = null; btnGuiado.textContent = '▶ Recorrido guiado'; btnGuiado.classList.remove('activo');
    camara.rotation.z = 0;
  }
  btnGuiado.onclick = () => {
    if (tour) return detener();
    tour = { i: 0, espera: 0 }; btnGuiado.textContent = '■ Detener recorrido'; btnGuiado.classList.add('activo');
    viajarA(0);
  };
  document.querySelectorAll('[data-ir]').forEach((b) => { b.onclick = () => { detener(); viajarA(+b.dataset.ir, 2.5); b.blur(); }; });

  const teclas = new Set();
  const MOV = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape') { detener(); api.cerrar(); return; }
    teclas.add(e.code);
    if (MOV.includes(e.code)) { e.preventDefault(); if (viaje || tour) detener(); }
  });
  addEventListener('keyup', (e) => teclas.delete(e.code));
  addEventListener('blur', () => teclas.clear());
  document.querySelectorAll('#pad button').forEach((b) => {
    b.onpointerdown = (e) => { e.preventDefault(); detener(); teclas.add(b.dataset.k); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => teclas.delete(b.dataset.k);
  });

  const rayo = new THREE.Raycaster(), puntero = new THREE.Vector2();
  let arrastre = null, cursor = null;
  function objetivo(x, y) {
    puntero.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    rayo.setFromCamera(puntero, camara);
    for (const h of rayo.intersectObjects(E.scene.children, true)) {
      let o = h.object;
      while (o && !o.userData.inter) o = o.parent;
      if (o) return h.distance < 18 ? o : null;
      if (!h.object.material.transparent) return null;
    }
    return null;
  }
  canvas.addEventListener('pointerdown', (e) => {
    arrastre = { x: e.clientX, y: e.clientY, total: 0 }; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    cursor = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null;
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
    arrastre.total += Math.abs(dx) + Math.abs(dy); arrastre.x = e.clientX; arrastre.y = e.clientY;
    if (arrastre.total > 6) {
      if (viaje || tour) detener();
      camara.rotation.y += dx * 0.004;
      camara.rotation.x = THREE.MathUtils.clamp(camara.rotation.x + dy * 0.004, -1.2, 1.2);
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (arrastre && arrastre.total <= 6) { const o = objetivo(e.clientX, e.clientY); if (o) o.userData.inter.accion(api); }
    arrastre = null;
  });
  canvas.addEventListener('pointercancel', () => { arrastre = null; });
  canvas.addEventListener('pointerleave', () => { cursor = null; });

  const contorno = new THREE.BoxHelper(new THREE.Object3D(), '#5fd0ff'); contorno.visible = false; contorno.raycast = () => {}; E.scene.add(contorno);
  function apuntar() {
    const o = cursor && !arrastre ? objetivo(cursor.x, cursor.y) : null;
    contorno.visible = !!o; canvas.classList.toggle('sobre', !!o); $('#tip').hidden = !o;
    if (!o) return;
    contorno.setFromObject(o);
    const tip = $('#tip'); tip.textContent = o.userData.inter.etiqueta;
    tip.style.left = Math.min(cursor.x + 14, innerWidth - tip.offsetWidth - 4) + 'px'; tip.style.top = cursor.y + 16 + 'px';
  }

  const libre = (x, z) => Math.abs(x) < 14.6 && Math.abs(z) < 10.6 &&
    !E.colisiones.some((c) => !c.off && x > c.x0 - 0.3 && x < c.x1 + 0.3 && z > c.z0 - 0.3 && z < c.z1 + 0.3);
  function caminar(dt) {
    const tecla = (...k) => k.some((c) => teclas.has(c)) ? 1 : 0;
    const adelante = tecla('KeyW', 'ArrowUp') - tecla('KeyS', 'ArrowDown');
    const lado = tecla('KeyD', 'ArrowRight') - tecla('KeyA', 'ArrowLeft');
    const p = camara.position;
    p.y += (1.7 - p.y) * Math.min(1, dt * 5);
    if (!adelante && !lado) return;
    const v = (tecla('ShiftLeft', 'ShiftRight') ? 7 : 3.8) * dt / Math.hypot(adelante, lado);
    const s = Math.sin(camara.rotation.y), c = Math.cos(camara.rotation.y);
    const nx = p.x + (-s * adelante + c * lado) * v, nz = p.z + (-c * adelante - s * lado) * v;
    const atrapado = !libre(p.x, p.z);
    if (atrapado || libre(nx, p.z)) p.x = THREE.MathUtils.clamp(nx, -14.6, 14.6);
    if (atrapado || libre(p.x, nz)) p.z = THREE.MathUtils.clamp(nz, -10.6, 10.6);
  }

  let desplaza = 0;
  function encuadrar(dt) {
    const meta = !$('#ficha').hidden && innerWidth > 900 ? 180 : 0;
    desplaza += (meta - desplaza) * Math.min(1, dt * 5);
    camara.setViewOffset(innerWidth, innerHeight, desplaza, 0, innerWidth, innerHeight);
  }

  let antes = performance.now(), t = 0, cuadro = 0;
  renderer.setAnimationLoop((ahora) => {
    const dt = Math.min((ahora - antes) / 1000, 0.1); antes = ahora; t += dt; cuadro++;
    if (viaje) {
      viaje.k = Math.min(1, viaje.k + dt / viaje.duracion);
      const k = suave(viaje.k);
      viaje.curva.getPoint(k, camara.position);
      camara.quaternion.slerpQuaternions(viaje.q0, viaje.q1, k);
      if (viaje.k === 1) { llegar(viaje.i); viaje = null; if (tour) tour.espera = 7; }
    } else if (tour) {
      tour.espera -= dt;
      if (tour.espera <= 0) { tour.i = (tour.i + 1) % E.estaciones.length; viajarA(tour.i); }
    } else caminar(dt);
    E.animaciones.forEach((f) => f(t, dt));
    if (cuadro % 3 === 0) E.pantallas.forEach((p) => { if (p.encendida) p.pintar(dt * 3); });
    encuadrar(dt);
    apuntar();
    renderer.render(E.scene, camara);
  });
  E.listo.then(() => { $('#carga').hidden = true; });
  window.LAB = { camara, E, viajarA };
})();
