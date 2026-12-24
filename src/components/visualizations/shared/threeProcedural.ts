import * as THREE from 'three';

export function createBrushedMetalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const lum = 112 + ((Math.sin(y * 1.37) * 0.5 + 0.5) * 32) | 0;
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(0, y, size, 1);
    }

    ctx.globalAlpha = 0.14;
    for (let i = 0; i < 180; i++) {
      const y = (i * 19) % size;
      const lum = i % 2 === 0 ? 200 : 60;
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(0, y, size, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

export function createAmbientParticleField(
  count: number,
  radiusX: number,
  radiusY: number,
  depthSpread: number,
  pointSize = 0.032
): {
  geometry: THREE.BufferGeometry;
  material: THREE.PointsMaterial;
} {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const emerald = new THREE.Color('#00E599');
  const cyan = new THREE.Color('#22D3EE');

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radialScale = 0.85 + ((i * 7) % 11) * 0.04;
    const yJitter = (((i * 5) % 7) - 3) * 0.14;
    const zJitter = (((i * 13) % 9) - 4) * depthSpread;

    positions[i * 3] = Math.cos(angle) * radiusX * radialScale;
    positions[i * 3 + 1] = Math.sin(angle) * radiusY * radialScale + yJitter;
    positions[i * 3 + 2] = Math.sin(angle * 2) * 0.3 + zJitter;

    const c = i % 3 === 0 ? cyan : emerald;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: pointSize,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    sizeAttenuation: true,
    depthWrite: false,
  });

  return { geometry, material };
}
