window.Pantallas = (() => {
  const W = 640, H = 400;
  const caja = (g, x, y, w, h, c, r = 8) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const texto = (g, s, x, y, t = 20, c = '#fff', al = 'left') => { g.fillStyle = c; g.font = `600 ${t}px system-ui,sans-serif`; g.textAlign = al; g.fillText(s, x, y); };

  const dibujos = {
    web(g, t) {
      caja(g, 0, 0, W, H, '#f3f6fa', 0); caja(g, 0, 0, W, 52, '#1f4e8c', 0);
      texto(g, 'TiendaCampus · HTML + CSS + JavaScript', 18, 34);
      ['Libros', 'Equipo', 'Cursos'].forEach((n, i) => {
        const y = 80 + Math.sin(t * 2 + i) * 5;
        caja(g, 24 + i * 204, y, 184, 190, '#fff'); caja(g, 38 + i * 204, y + 14, 156, 100, ['#f4a259', '#5b8e7d', '#8e6cc2'][i]);
        texto(g, n, 38 + i * 204, y + 144, 22, '#17202c'); caja(g, 38 + i * 204, y + 156, 90, 22, '#1f4e8c', 11);
      });
      caja(g, 24, 300, 592, 70, '#dfe7f2'); texto(g, 'Diseño adaptable (responsive)', 40, 342, 22, '#17202c');
    },
    sistema(g, t) {
      caja(g, 0, 0, W, H, '#101826', 0); texto(g, 'Sistema Escolar · Panel de control', 20, 36, 22);
      [['Alumnos', '1 248'], ['Grupos', '42'], ['Docentes', '67']].forEach(([a, b], i) => {
        caja(g, 20 + i * 204, 56, 192, 80, '#1d2b42'); texto(g, a, 34 + i * 204, 84, 16, '#9fb4d0'); texto(g, b, 34 + i * 204, 120, 30);
      });
      for (let i = 0; i < 12; i++) { const h = 70 + 55 * Math.sin(t * 1.5 + i * 0.7) + i * 4; caja(g, 34 + i * 49, 370 - h, 32, h, '#4cc9f0', 4); }
      texto(g, 'Datos de demostración', 20, 164, 14, '#9fb4d0');
    },
    movil(g, t) {
      caja(g, 0, 0, W, H, '#241b3a', 0);
      ['Agenda', 'Salud', 'Mapa'].forEach((n, i) => {
        const x = 40 + i * 205; caja(g, x, 24, 150, 340, '#05070a', 24); caja(g, x + 8, 40, 134, 308, '#f7f5ff', 14);
        caja(g, x + 8, 40, 134, 46, ['#7b4dff', '#e0517a', '#1c9c7c'][i], 14); texto(g, n, x + 75, 71, 20, '#fff', 'center');
        if (i === 0) for (let k = 0; k < 5; k++) caja(g, x + 18, 100 + k * 48, 114 - ((k * 23 + t * 30) % 40), 36, '#ddd4ff');
        if (i === 1) {
          g.strokeStyle = '#e0517a'; g.lineWidth = 12; g.beginPath(); g.arc(x + 75, 180, 48, -1.57, -1.57 + 1 + 4 * (0.5 + 0.5 * Math.sin(t))); g.stroke();
          texto(g, 'Actividad', x + 75, 270, 18, '#333', 'center');
        }
        if (i === 2) {
          g.strokeStyle = '#b8d8cc'; g.lineWidth = 9; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x + 12, 110 + k * 52); g.lineTo(x + 138, 135 + k * 38); g.stroke(); }
          caja(g, x + 65 + Math.cos(t) * 35, 200 + Math.sin(t) * 55, 20, 20, '#e63946', 10);
        }
      });
      texto(g, 'Flutter · Kotlin · Swift · React Native', 320, 390, 18, '#cdbfff', 'center');
    },
    juego(g, t) {
      caja(g, 0, 0, W, H, '#0b1030', 0);
      for (let i = 0; i < 50; i++) caja(g, (i * 137 - t * (20 + i % 3 * 25)) % W + (((i * 137 - t * (20 + i % 3 * 25)) % W) < 0 ? W : 0), (i * 71) % 300, 3, 3, '#fff', 1);
      caja(g, 0, 330, W, 70, '#2f8f4e', 0);
      const salto = Math.abs(Math.sin(t * 3)) * 110; caja(g, 110, 285 - salto, 44, 44, '#ffd23f', 6); caja(g, 138, 296 - salto, 8, 8, '#000', 2);
      for (let i = 0; i < 3; i++) { const x = W - ((t * 170 + i * 240) % 720); caja(g, x, 292, 28, 38, '#ef476f', 4); }
      texto(g, 'PIXEL RUN', 20, 40, 30); texto(g, 'Puntos ' + Math.floor(t * 10), W - 20, 40, 22, '#ffd23f', 'right');
      texto(g, 'Motor de juego · Física · Sprites', 320, 372, 18, '#fff', 'center');
    },
    datos(g, t) {
      caja(g, 0, 0, W, H, '#07130f', 0); texto(g, 'API REST + Base de datos', 20, 36, 24, '#7dffb0');
      const lineas = ['GET  /api/alumnos        200 OK', 'SELECT nombre FROM alumnos;', 'POST /api/inscripciones  201', 'INSERT INTO inscripciones VALUES(...);', 'GET  /api/materias       200 OK', 'COMMIT;'];
      for (let i = 0; i < 11; i++) { const k = Math.floor(t * 2) + i; texto(g, '> ' + lineas[k % lineas.length], 20, 80 + i * 29, 19, i === 10 ? '#fff' : '#4fcf86'); }
    },
  };

  function crear(tipo, titulo) {
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d');
    const textura = new THREE.CanvasTexture(canvas); textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 8;
    const p = {
      textura, encendida: false, t: 0,
      apagar() { caja(g, 0, 0, W, H, '#0a0f16', 0); texto(g, titulo, 320, 190, 34, '#8fdcff', 'center'); texto(g, '⏻  Clic para activar', 320, 245, 22, '#7d8c9c', 'center'); textura.needsUpdate = true; },
      alternar() { this.encendida = !this.encendida; if (this.encendida) this.pintar(0); else this.apagar(); },
      pintar(dt) { this.t += dt; g.save(); dibujos[tipo](g, this.t); g.restore(); textura.needsUpdate = true; },
    };
    p.apagar();
    return p;
  }
  return { crear };
})();
