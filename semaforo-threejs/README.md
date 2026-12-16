# Semáforo 3D — Three.js

Práctica de geometrías, materiales, posiciones e iluminación con Three.js y Vite.

## Requisitos
- Node.js 20.19+ o 22.12+
- npm

## Ejecutar en local
```bash
npm install
npm run dev
```
Abre en el navegador la dirección local que muestra Vite.

## Compilar
```bash
npm run build
npm run preview
```

## Elementos de la práctica
- Caja del semáforo: `THREE.BoxGeometry(1.35, 4.25, 0.72)`.
- Esfera roja: posición Y = `1.2`.
- Esfera amarilla: posición Y = `0`.
- Esfera verde: posición Y = `-1.2`.

El botón permite cambiar la luz activa. Arrastra sobre la escena para girar el modelo y usa la rueda del ratón para cambiar el zoom.