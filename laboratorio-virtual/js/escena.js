window.crearEscena = function (renderer) {
  const T = THREE, C = window.CONFIG;
  const scene = new T.Scene();
  scene.background = new T.Color('#9fc4e8');
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  const interactivos = [], animaciones = [], colisiones = [], pantallas = [];

  const mat = (o) => new T.MeshStandardMaterial(o);
  const rug = Tex.rugoso(6, 3);
  const M = {
    piso: mat({ map: Tex.concreto(7, 5), bumpMap: Tex.rugoso(20, 15), bumpScale: 0.6, roughness: 0.75 }),
    muro: mat({ map: Tex.concreto(4, 1), color: '#e8e4da', bumpMap: rug, bumpScale: 1.2, roughness: 0.95 }),
    madera: mat({ map: Tex.madera(1, 1), roughness: 0.55 }),
    metal: mat({ map: Tex.metal(1, 1), metalness: 0.9, roughness: 0.3 }),
    oscuro: mat({ map: Tex.metal(1, 1), color: '#4a525c', metalness: 0.75, roughness: 0.45 }),
    tapete: (c) => mat({ color: c, map: Tex.concreto(2, 2), bumpMap: Tex.rugoso(8, 8), bumpScale: 2, roughness: 1 }),
    vidrio: new T.MeshPhysicalMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, clearcoat: 1, side: T.DoubleSide, depthWrite: false }),
    neon: (c) => mat({ color: c, emissive: c, emissiveIntensity: 1.4 }),
  };

  function malla(geo, material, x, y, z, padre = scene) {
    const m = new T.Mesh(geo, material); m.position.set(x, y, z);
    m.castShadow = !material.transparent; m.receiveShadow = true; padre.add(m); return m;
  }
  const bloque = (w, h, d, m, x, y, z, padre) => malla(new T.BoxGeometry(w, h, d), m, x, y, z, padre);
  const cilindro = (r, h, m, x, y, z, padre, r2 = r) => malla(new T.CylinderGeometry(r, r2, h, 40), m, x, y, z, padre);
  const solido = (x, z, w, d) => colisiones.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });

  function interactivo(obj, etiqueta, accion) {
    obj.userData.inter = { etiqueta, accion };
    interactivos.push(obj);
  }

  function rotulo(lineas, ancho, alto, x, y, z, ry = 0, fondo = '#10233a', padre = scene) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * alto / ancho);
    const g = c.getContext('2d'); g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const total = lineas.reduce((s, l) => s + l[1] * 1.35, 0);
    let yy = (c.height - total) / 2;
    for (const [s, tam, color] of lineas) {
      g.fillStyle = color || '#fff'; g.font = `700 ${tam}px system-ui,sans-serif`;
      g.fillText(s, 512, yy + tam * 0.68, 980); yy += tam * 1.35;
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const m = malla(new T.PlaneGeometry(ancho, alto), new T.MeshBasicMaterial({ map: t, toneMapped: false }), x, y, z, padre);
    m.rotation.y = ry; m.castShadow = false; return m;
  }

  const piso = malla(new T.PlaneGeometry(30, 22), M.piso, 0, 0, 0); piso.rotation.x = -Math.PI / 2; piso.castShadow = false;
  bloque(30.6, 5, 0.3, M.muro, 0, 2.5, -11.15); bloque(30.6, 5, 0.3, M.muro, 0, 2.5, 11.15);
  bloque(0.3, 5, 22, M.muro, -15.15, 2.5, 0); bloque(0.3, 5, 22, M.muro, 15.15, 2.5, 0);
  for (const x of [-10, -3.5, 3.5, 10]) bloque(0.25, 0.35, 22, M.madera, x, 5.15, 0);
  for (const [x, z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { cilindro(0.22, 5, M.metal, x, 2.5, z); solido(x, z, 0.5, 0.5); }

  bloque(8, 0.02, 11, M.tapete('#3f78c4'), -10.5, 0.011, -1);
  bloque(12, 0.02, 6, M.tapete('#8a5cc9'), 0, 0.012, -7.8);
  bloque(8, 0.02, 11, M.tapete('#2e9e78'), 10.5, 0.013, -1);

  const FICHAS = {
    bienvenida: ['Datos del proyecto', `<p><b>${C.proyecto}</b></p><p>${C.institucion}<br>${C.carrera}</p><p><b>Integrantes</b><br>${C.integrantes.join('<br>')}</p><p>Asignatura: ${C.asignatura}<br>Semestre: ${C.semestre} · Grupo: ${C.grupo}<br>Docente: ${C.docente}</p>`],
    web: ['Estación 1 · Desarrollo Web', '<p>Sitios y sistemas web que se usan desde el navegador.</p><h3>Frontend</h3><p>HTML5, CSS3, JavaScript, React, diseño adaptable y accesibilidad.</p><h3>Backend</h3><p>Node.js, PHP o Python; API REST y autenticación.</p><h3>Bases de datos</h3><p>MySQL y PostgreSQL: modelo relacional y SQL.</p>'],
    movil: ['Estación 2 · Desarrollo Móvil', '<p>Aplicaciones para teléfonos y tabletas.</p><h3>Frontend</h3><p>Flutter (Dart), Kotlin, Swift, React Native.</p><h3>Backend</h3><p>Servicios REST, notificaciones push y Firebase.</p><h3>Bases de datos</h3><p>SQLite en el dispositivo y sincronización en la nube.</p>'],
    juegos: ['Estación 3 · Videojuegos, Backend y Datos', '<p>Juegos interactivos y los servidores que los sostienen.</p><h3>Frontend</h3><p>Unity (C#), Godot, Three.js y WebGL.</p><h3>Backend</h3><p>Servidores de juego, API, contenedores y Git.</p><h3>Bases de datos</h3><p>SQL para cuentas y puntajes; NoSQL (MongoDB, Redis) para datos flexibles y rápidos.</p>'],
  };
  const fichaDe = (k) => (api) => api.ficha(...FICHAS[k]);

  function monitor(tipo, titulo, ficha, x, y, z, ry, ancho = 3.2) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
    const alto = ancho * 0.625;
    bloque(ancho + 0.16, alto + 0.16, 0.1, M.oscuro, 0, 0, 0, g);
    const p = Pantallas.crear(tipo, titulo); pantallas.push(p);
    const s = malla(new T.PlaneGeometry(ancho, alto), new T.MeshBasicMaterial({ map: p.textura, toneMapped: false }), 0, 0, 0.056, g);
    interactivo(s, titulo + ' (clic)', (api) => { p.alternar(); if (p.encendida) api.ficha(...FICHAS[ficha]); else api.cerrar(); });
  }
  monitor('web', 'Aplicación web', 'web', -14.93, 2.65, -3.1, Math.PI / 2);
  monitor('sistema', 'Sistema escolar', 'web', -14.93, 2.65, 1.1, Math.PI / 2);
  monitor('movil', 'Apps móviles', 'movil', 0, 2.2, -10.93, 0, 4.2);
  monitor('juego', 'Videojuego', 'juegos', 14.93, 2.65, -3.1, -Math.PI / 2);
  monitor('datos', 'Backend y datos', 'juegos', 14.93, 2.65, 1.1, -Math.PI / 2);

  rotulo([['ESTACIÓN 1', 60, '#8fdcff'], ['Desarrollo Web', 100]], 4.6, 1, -14.98, 4.3, -1, Math.PI / 2);
  rotulo([['ESTACIÓN 2', 60, '#d6b8ff'], ['Desarrollo Móvil', 100]], 4.6, 1, 0, 4.3, -10.98);
  rotulo([['ESTACIÓN 3', 60, '#8dffc9'], ['Videojuegos y Datos', 90]], 4.6, 1, 14.98, 4.3, -1, -Math.PI / 2);

  function atril(ficha, x, z, ry) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    cilindro(0.06, 1, M.metal, 0, 0.5, 0, g); cilindro(0.3, 0.05, M.oscuro, 0, 0.03, 0, g);
    const tabla = new T.Group(); tabla.position.set(0, 1.12, 0); tabla.rotation.x = -0.6; g.add(tabla);
    const base = bloque(0.9, 0.55, 0.05, M.madera, 0, 0, 0, tabla);
    rotulo([['ℹ FICHA', 150, '#8fdcff'], ['Tecnologías', 120]], 0.8, 0.46, 0, 0, 0.028, 0, '#10233a', tabla);
    interactivo(tabla, 'Ver ficha de tecnologías', fichaDe(ficha)); solido(x, z, 0.7, 0.7);
  }
  atril('web', -9, 2.8, Math.PI / 2); atril('movil', 3.6, -7.4, 0); atril('juegos', 9, 2.8, -Math.PI / 2);

  function escritorio(x, z, ry) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    bloque(2.4, 0.08, 1, M.madera, 0, 0.8, 0, g);
    for (const sx of [-1.1, 1.1]) for (const sz of [-0.4, 0.4]) bloque(0.07, 0.76, 0.07, M.metal, sx, 0.38, sz, g);
    bloque(0.8, 0.5, 0.05, M.oscuro, 0, 1.25, -0.25, g);
    bloque(0.74, 0.44, 0.01, M.neon('#1d5f8a'), 0, 1.25, -0.22, g);
    bloque(0.08, 0.2, 0.08, M.metal, 0, 0.92, -0.27, g);
    bloque(0.65, 0.03, 0.22, M.oscuro, 0, 0.855, 0.2, g);
    const gira = Math.abs(Math.sin(ry)) > 0.5;
    solido(x, z, gira ? 1 : 2.4, gira ? 2.4 : 1);
  }
  escritorio(-12.6, -2.6, Math.PI / 2); escritorio(-12.6, 0.8, Math.PI / 2);
  escritorio(12.6, -2.6, -Math.PI / 2); escritorio(12.6, 0.8, -Math.PI / 2);

  [-3.6, 3.6].forEach((x, i) => {
    cilindro(0.55, 0.5, M.metal, x, 0.25, -9); solido(x, -9, 1.1, 1.1);
    const tel = new T.Group(); tel.position.set(x, 1.7, -9); scene.add(tel);
    bloque(0.75, 1.45, 0.09, M.oscuro, 0, 0, 0, tel);
    bloque(0.67, 1.3, 0.1, M.neon(i ? '#2bbf95' : '#7b4dff'), 0, 0, 0, tel);
    for (let k = 0; k < 12; k++) bloque(0.13, 0.13, 0.008, M.neon(['#ffffff', '#ffd23f', '#ef476f', '#1f4e8c'][(k + i) % 4]), -0.19 + (k % 3) * 0.19, 0.42 - Math.floor(k / 3) * 0.25, 0.053, tel).material.emissiveIntensity = 0.7;
    bloque(0.67, 1.3, 0.004, M.vidrio, 0, 0, 0.062, tel);
    interactivo(tel, 'Teléfono: girar', () => { tel.userData.impulso = 9; });
    animaciones.push((t, dt) => {
      tel.position.y = 1.7 + 0.15 * Math.sin(t * 1.6 + i * Math.PI);
      const v = tel.userData.impulso || 0;
      tel.rotation.y += (0.5 + v) * dt; tel.userData.impulso = v * Math.exp(-1.5 * dt);
    });
  });

  bloque(5, 3, 0.06, M.vidrio, 12.5, 1.5, 5); solido(12.5, 5, 5, 0.2);
  bloque(0.06, 3, 1.9, M.vidrio, 10, 1.5, 5.95); solido(10, 5.95, 0.2, 1.9);
  bloque(0.06, 3, 1.9, M.vidrio, 10, 1.5, 10.05); solido(10, 10.05, 0.2, 1.9);
  for (const z of [5, 6.9, 9.1, 11]) bloque(0.12, 3.05, 0.12, M.metal, 10, 1.52, z);
  bloque(0.14, 0.14, 6, M.metal, 10, 3.05, 8);
  const puerta = new T.Group(); puerta.position.set(10.08, 0, 8); scene.add(puerta);
  bloque(0.05, 2.9, 2.2, M.vidrio, 0, 1.48, 0, puerta); bloque(0.1, 0.7, 0.07, M.metal, -0.05, 1.3, -0.85, puerta);
  const cierre = { x0: 9.9, x1: 10.2, z0: 6.9, z1: 9.1 }; colisiones.push(cierre);
  let abierta = false;
  interactivo(puerta, 'Puerta de servidores: abrir / cerrar', () => { abierta = !abierta; });
  animaciones.push((t, dt) => {
    puerta.position.z += ((abierta ? 9.95 : 8) - puerta.position.z) * Math.min(1, dt * 4);
    cierre.off = puerta.position.z > 9.4;
  });
  rotulo([['SERVIDORES · clic en la puerta', 70]], 2.6, 0.32, 9.9, 3.32, 8, -Math.PI / 2);
  const leds = [];
  for (const z of [6.3, 8, 9.7]) {
    bloque(0.9, 2.4, 1.1, M.oscuro, 14.4, 1.2, z); solido(14.4, z, 0.9, 1.1);
    for (let f = 0; f < 9; f++) {
      bloque(0.02, 0.17, 0.95, M.metal, 13.94, 0.3 + f * 0.24, z);
      for (let k = 0; k < 3; k++) leds.push(bloque(0.02, 0.04, 0.04, M.neon(k ? '#3dff8b' : '#ffb23d').clone(), 13.92, 0.3 + f * 0.24, z - 0.3 + k * 0.1));
    }
  }
  animaciones.push((t) => leds.forEach((l, i) => { l.material.emissiveIntensity = Math.sin(t * 5 + i * 2.3) > 0 ? 2 : 0.15; }));
  const bd = new T.Group(); bd.position.set(11.7, 0, 8); scene.add(bd);
  const discos = [0, 1, 2].map((i) => {
    const d = new T.Group(); bd.add(d); cilindro(0.45, 0.28, M.metal, 0, 0, 0, d);
    bloque(0.12, 0.08, 0.04, M.neon('#3dff8b'), 0, 0, 0.45, d); return d;
  });
  animaciones.push((t) => discos.forEach((d, i) => { d.position.y = 0.7 + i * 0.42 + 0.06 * Math.sin(2 * t + i); d.rotation.y = t * (i % 2 ? -0.8 : 0.8); }));
  interactivo(bd, 'Base de datos', fichaDe('juegos')); solido(11.7, 8, 0.9, 0.9);

  cilindro(1.1, 0.5, M.madera, 0, 0.25, 0); cilindro(1.15, 0.06, M.metal, 0, 0.53, 0); solido(0, 0, 2.2, 2.2);
  const holo = malla(new T.IcosahedronGeometry(0.6, 0), mat({ map: Tex.metal(), color: '#5fd0ff', metalness: 0.8, roughness: 0.2, emissive: '#0b4a70' }), 0, 1.7, 0);
  const anillos = [0.95, 1.15].map((r) => malla(new T.TorusGeometry(r, 0.025, 10, 80), M.neon('#5fd0ff'), 0, 1.7, 0));
  animaciones.push((t) => {
    holo.position.y = 1.7 + 0.18 * Math.sin(t * 1.4); holo.rotation.set(t * 0.3, t * 0.6, 0);
    anillos[0].rotation.set(t * 0.7, t * 0.2, 0); anillos[1].rotation.set(Math.PI / 2 + 0.4 * Math.sin(t), t * 0.5, 0);
  });
  interactivo(holo, 'Núcleo del laboratorio', (api) => api.ficha('El ciclo del software', '<p>Análisis → Diseño → Desarrollo → Pruebas → Despliegue → Mantenimiento.</p><p>Las tres estaciones muestran dónde se aplica: web, móvil, y videojuegos con sus datos.</p>'));

  const dron = new T.Group(); scene.add(dron);
  malla(new T.SphereGeometry(0.22, 24, 16), M.metal, 0, 0, 0, dron);
  malla(new T.SphereGeometry(0.08, 16, 12), M.neon('#ff4d6d'), 0, 0, 0.2, dron);
  const helices = [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].map(([x, z]) => {
    bloque(0.03, 0.12, 0.03, M.oscuro, x, 0.08, z, dron); return bloque(0.34, 0.01, 0.04, M.oscuro, x, 0.15, z, dron);
  });
  const ruta = (t) => new T.Vector3(8 * Math.cos(t * 0.25), 3.6 + 0.25 * Math.sin(t * 2), 5 * Math.sin(t * 0.5));
  animaciones.push((t) => { dron.position.copy(ruta(t)); dron.lookAt(ruta(t + 0.1)); helices.forEach((h) => { h.rotation.y = t * 30; }); });

  const totem = new T.Group(); totem.position.set(-4.2, 0, 6.2); totem.rotation.y = 0.35; scene.add(totem);
  bloque(3.4, 3.5, 0.18, M.madera, 0, 1.95, 0, totem); bloque(3.6, 0.2, 0.7, M.metal, 0, 0.1, 0, totem);
  const lienzo = document.createElement('canvas'); lienzo.width = 1024; lienzo.height = 1060;
  const g = lienzo.getContext('2d');
  const tTotem = new T.CanvasTexture(lienzo); tTotem.colorSpace = T.SRGBColorSpace; tTotem.anisotropy = 8;
  function pintarTotem(imgs) {
    g.fillStyle = '#0f2036'; g.fillRect(0, 0, 1024, 1060); g.textAlign = 'center';
    [['institucion', 'LOGO INSTITUCIÓN', 262], ['carrera', 'LOGO CARRERA', 762]].forEach(([k, nombre, cx]) => {
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(cx - 130, 30, 260, 220, 20); g.fill();
      const im = imgs[k];
      if (im) {
        const m = document.createElement('canvas').getContext('2d'); m.drawImage(im, 0, 0);
        const [r, v, a, alfa] = m.getImageData(1, 1, 1, 1).data;
        if (alfa === 255) { g.fillStyle = `rgb(${r},${v},${a})`; g.beginPath(); g.roundRect(cx - 130, 30, 260, 220, 20); g.fill(); }
        const s = Math.min(230 / im.width, 190 / im.height); g.drawImage(im, cx - im.width * s / 2, 140 - im.height * s / 2, im.width * s, im.height * s); }
      else { g.fillStyle = '#7a8796'; g.font = '600 24px system-ui'; g.fillText(nombre, cx, 148); }
    });
    let y = 315;
    const linea = (s, tam, color = '#fff') => { g.fillStyle = color; g.font = `700 ${tam}px system-ui`; g.fillText(s, 512, y, 970); y += tam * 1.45; };
    const palabras = C.institucion.split(' ');
    g.font = '700 42px system-ui';
    let renglon = '';
    for (const p of palabras) {
      if (renglon && g.measureText(renglon + ' ' + p).width > 940) { linea(renglon, 42); renglon = p; }
      else renglon = renglon ? renglon + ' ' + p : p;
    }
    linea(renglon, 42); linea(C.carrera, 36, '#8fdcff'); y += 12; linea(C.proyecto, 40, '#ffd479'); y += 18;
    linea('INTEGRANTES', 26, '#8fdcff'); C.integrantes.forEach((n) => linea(n, 34)); y += 14;
    linea('Asignatura: ' + C.asignatura, 32); linea(`Semestre: ${C.semestre}   ·   Grupo: ${C.grupo}`, 32); linea('Docente: ' + C.docente, 32);
    tTotem.needsUpdate = true;
  }
  const imgs = {}; pintarTotem(imgs);
  for (const k of ['institucion', 'carrera']) if (window.LOGOS && window.LOGOS[k]) {
    const im = new Image(); im.onload = () => { imgs[k] = im; pintarTotem(imgs); }; im.src = window.LOGOS[k];
  }
  const placa = malla(new T.PlaneGeometry(3.2, 3.31), new T.MeshBasicMaterial({ map: tTotem, toneMapped: false }), 0, 1.96, 0.095, totem);
  interactivo(placa, 'Ficha técnica del proyecto', fichaDe('bienvenida')); solido(-4.2, 6.2, 3.5, 1.4);
  rotulo([['LABORATORIO DE INGENIERÍA DE SOFTWARE', 52], ['Desarrollo web y móvil', 36, '#8fdcff']], 9, 1.1, 0, 3.9, 10.98, Math.PI);

  const loader = new T.GLTFLoader();
  const cargar = (nombre) => new Promise((ok, mal) => {
    const bin = Uint8Array.from(atob(window.MODELOS[nombre]), (c) => c.charCodeAt(0));
    loader.parse(bin.buffer, '', ok, mal);
  });
  function ajustar(obj, altura) {
    const caja = new T.Box3().setFromObject(obj), s = altura / (caja.max.y - caja.min.y);
    obj.scale.multiplyScalar(s); obj.position.y = -caja.min.y * s;
    obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const g = new T.Group(); g.add(obj); scene.add(g); return g;
  }
  const listo = Promise.allSettled([
    cargar('silla').then((gl) => {
      const base = ajustar(gl.scene, 1.05); scene.remove(base);
      [[-11.4, -2.6, -Math.PI / 2], [-11.4, 0.8, -Math.PI / 2], [11.4, -2.6, Math.PI / 2], [11.4, 0.8, Math.PI / 2]].forEach(([x, z, ry]) => {
        const s = base.clone(); s.position.set(x, 0, z); s.rotation.y = ry; scene.add(s); solido(x, z, 0.7, 0.7);
      });
    }),
    cargar('pato').then((gl) => {
      cilindro(0.5, 1, M.metal, 7.6, 0.5, -7.6); solido(7.6, -7.6, 1, 1);
      const pato = ajustar(gl.scene, 0.9); pato.position.set(7.6, 1.1, -7.6);
      animaciones.push((t) => { pato.rotation.y = t * 0.8; pato.position.y = 1.15 + 0.12 * Math.sin(t * 2); });
      interactivo(pato, 'Pato de depuración', (api) => api.ficha('Depuración con pato de goma', '<p>Explica tu código línea por línea a un pato. Al decirlo en voz alta es común descubrir el error.</p>'));
    }),
    cargar('zorro').then((gl) => {
      const zorro = ajustar(gl.scene, 0.9);
      const mixer = new T.AnimationMixer(gl.scene);
      mixer.clipAction(gl.animations.find((a) => a.name === 'Walk') || gl.animations[0]).play();
      const R = 1.5, cx = 10.4, cz = -7.6;
      animaciones.push((t, dt) => {
        const a = t * 0.55;
        zorro.position.set(cx + R * Math.cos(a), 0, cz + R * Math.sin(a)); zorro.rotation.y = -a; mixer.update(dt);
      });
      solido(cx, cz, 3.4, 3.4);
      interactivo(zorro, 'Mascota del videojuego', (api) => api.ficha('Personaje animado', '<p>Modelo glTF con esqueleto y animación de caminata, como los personajes de un videojuego.</p>'));
    }),
  ]).then((r) => r.forEach((x) => { if (x.status === 'rejected') console.error('Modelo no cargado', x.reason); }));

  scene.add(new T.HemisphereLight('#dcecff', '#6b5a48', 0.9));
  const sol = new T.DirectionalLight('#fff0d6', 2.0);
  sol.position.set(9, 18, 11); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 55 });
  sol.shadow.radius = 4; sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.03; scene.add(sol);
  function foco(color, x, z, tx, ty, tz, intensidad = 45) {
    const l = new T.SpotLight(color, intensidad, 14, 0.6, 0.6, 1.6);
    l.position.set(x, 4.9, z); l.target.position.set(tx, ty, tz); scene.add(l, l.target);
    const carcasa = cilindro(0.1, 0.3, M.oscuro, x, 4.9, z, scene, 0.18); carcasa.castShadow = false;
    carcasa.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), new T.Vector3(tx - x, ty - 4.9, tz - z).normalize());
    carcasa.position.y = 5.05;
  }
  foco('#7fb8ff', -10.5, -1, -14.5, 1.5, -1);
  foco('#c79bff', 0, -6.5, 0, 1.5, -10);
  foco('#7dffc0', 10.5, -1, 14.5, 1.5, -1);
  foco('#ffd9a0', -3, 9, -4.2, 1.8, 6.2, 35);
  foco('#8fe4ff', 2, 2, 0, 1.2, 0, 40);
  foco('#ffe08a', 7, -5.5, 7.6, 1.2, -7.6, 30);

  const estaciones = [
    { pos: [-1.8, 1.8, 10.3], mira: [-4.2, 1.9, 6.2], ficha: FICHAS.bienvenida },
    { pos: [-8, 2, -1], mira: [-15, 2.2, -1], ficha: FICHAS.web },
    { pos: [0, 2, -4.2], mira: [0, 2.1, -11], ficha: FICHAS.movil },
    { pos: [7.6, 2.2, -0.6], mira: [15, 2, -1], ficha: FICHAS.juegos },
  ];
  const pantallasDe = [[], [0, 1], [2], [3, 4]];

  return { scene, interactivos, animaciones, colisiones, pantallas, pantallasDe, estaciones, listo };
};
