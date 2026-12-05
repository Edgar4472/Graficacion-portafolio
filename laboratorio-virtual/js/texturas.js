window.Tex = (() => {
  let semilla = 7;
  const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

  function lienzo(w, h, dibujar) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    dibujar(c.getContext('2d'), w, h);
    return c;
  }
  function textura(canvas, rx, ry, esColor = true) {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    if (esColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function ruido(g, w, h, n, alfa) {
    for (let i = 0; i < n; i++) {
      const v = rnd() < 0.5 ? 0 : 255;
      g.fillStyle = `rgba(${v},${v},${v},${rnd() * alfa})`;
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
    }
  }
  const madera = lienzo(512, 512, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      const y = i * 64, tono = 32 + rnd() * 12;
      g.fillStyle = `hsl(28,45%,${tono}%)`; g.fillRect(0, y, w, 64);
      for (let v = 0; v < 26; v++) {
        g.strokeStyle = `rgba(50,25,8,${0.08 + rnd() * 0.2})`; g.lineWidth = 0.5 + rnd() * 1.5; g.beginPath();
        const y0 = y + rnd() * 64, fase = rnd() * 6;
        for (let x = 0; x <= w; x += 16) g.lineTo(x, y0 + Math.sin(x / 60 + fase) * 2.5);
        g.stroke();
      }
      g.fillStyle = '#2a170a'; g.fillRect(0, y, w, 2); g.fillRect(rnd() * w, y, 2, 64);
    }
  });
  const concreto = lienzo(512, 512, (g, w, h) => {
    g.fillStyle = '#a9aaa6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 80, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rnd() < 0.5 ? 'rgba(80,80,76,.10)' : 'rgba(230,230,225,.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ruido(g, w, h, 14000, 0.18);
    g.strokeStyle = 'rgba(60,60,60,.35)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
  });
  const metal = lienzo(512, 512, (g, w, h) => {
    g.fillStyle = '#b8bfc6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) {
      const v = 120 + rnd() * 130;
      g.fillStyle = `rgba(${v},${v},${v + 8},.35)`; g.fillRect(rnd() * w, rnd() * h, 40 + rnd() * 200, 1);
    }
  });
  const rugoso = lienzo(256, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); ruido(g, w, h, 9000, 0.7);
  });

  return {
    madera: (rx = 1, ry = 1) => textura(madera, rx, ry),
    concreto: (rx = 1, ry = 1) => textura(concreto, rx, ry),
    metal: (rx = 1, ry = 1) => textura(metal, rx, ry),
    rugoso: (rx = 1, ry = 1) => textura(rugoso, rx, ry, false),
  };
})();
