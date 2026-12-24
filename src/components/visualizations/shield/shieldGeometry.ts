import * as THREE from 'three';
import {
  SHIELD_BOTTOM_RAIL_SHAPE,
  SHIELD_LETTER_SHAPES,
  SHIELD_TOP_RAIL_SHAPE,
  type ExtrudableShapeData,
  type Point2D,
} from './shieldLogoPaths';

function toThreeShape(data: ExtrudableShapeData): THREE.Shape {
  const shape = new THREE.Shape();
  if (data.outer.length === 0) return shape;

  shape.moveTo(data.outer[0]![0], data.outer[0]![1]);
  for (let i = 1; i < data.outer.length; i++) {
    shape.lineTo(data.outer[i]![0], data.outer[i]![1]);
  }
  shape.closePath();

  for (const holePts of data.holes) {
    if (holePts.length < 3) continue;
    const holePath = new THREE.Path();
    holePath.moveTo(holePts[0]![0], holePts[0]![1]);
    for (let i = 1; i < holePts.length; i++) {
      holePath.lineTo(holePts[i]![0], holePts[i]![1]);
    }
    holePath.closePath();
    shape.holes.push(holePath);
  }

  return shape;
}

/**
 * Generates the solid sculpted shield backplate silhouette matching the outer
 * arch crown and lower shield crest of the official Coder's Hub emblem.
 */
function createShieldBodyShape(inset = 0): THREE.Shape {
  const outerW = 1.27 - inset;
  const topSideY = 1.24 - inset * 0.65;
  const crownPeakY = 1.62 - inset;
  const waistY = -0.34;
  const bottomY = -1.62 + inset * 1.05;
  const shoulderBottomY = -1.04 + inset * 0.65;

  const s = new THREE.Shape();
  s.moveTo(-outerW, topSideY);
  s.quadraticCurveTo(0, crownPeakY + (crownPeakY - topSideY) * 0.42, outerW, topSideY);
  s.lineTo(outerW, waistY);
  s.bezierCurveTo(
    outerW,
    shoulderBottomY,
    outerW * 0.46,
    bottomY + 0.2,
    0,
    bottomY
  );
  s.bezierCurveTo(
    -outerW * 0.46,
    bottomY + 0.2,
    -outerW,
    shoulderBottomY,
    -outerW,
    waistY
  );
  s.closePath();
  return s;
}

/**
 * Creates smooth 3D tube loops hugging the exact inner perimeter channels of
 * SHIELD_TOP_RAIL_SHAPE and SHIELD_BOTTOM_RAIL_SHAPE so the crown & left rim emit
 * Electric Emerald (#00E599) and the right & lower-right rim emit Digital Cyan (#22D3EE).
 */
function createPerimeterGlowGeometries(): {
  emeraldChannel: THREE.BufferGeometry;
  cyanChannel: THREE.BufferGeometry;
} {
  // Crown Arch Inner Glow (Emerald)
  const crownCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.07, 1.07, 0.105),
    new THREE.Vector3(-1.06, 1.175, 0.105),
    new THREE.Vector3(-0.60, 1.36, 0.105),
    new THREE.Vector3(0.0, 1.44, 0.105),
    new THREE.Vector3(0.60, 1.36, 0.105),
    new THREE.Vector3(1.06, 1.175, 0.105),
    new THREE.Vector3(1.07, 1.07, 0.105),
  ]);
  const crownTube = new THREE.TubeGeometry(crownCurve, 44, 0.022, 8, false);

  // Left Lower U-Rail Inner Glow (Emerald)
  const leftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.07, 0.21, 0.105),
    new THREE.Vector3(-1.065, -0.46, 0.105),
    new THREE.Vector3(-0.80, -0.97, 0.105),
    new THREE.Vector3(-0.42, -1.26, 0.105),
    new THREE.Vector3(-0.02, -1.44, 0.105),
  ]);
  const leftTube = new THREE.TubeGeometry(leftCurve, 36, 0.022, 8, false);

  const emeraldChannel = mergeNonIndexedOrIndexed([crownTube, leftTube]);
  crownTube.dispose();
  leftTube.dispose();

  // Right & Lower-Right Inner Glow (Cyan)
  const rightCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, -1.44, 0.105),
    new THREE.Vector3(0.55, -1.16, 0.105),
    new THREE.Vector3(0.99, -0.66, 0.105),
    new THREE.Vector3(1.065, -0.34, 0.105),
    new THREE.Vector3(1.07, 0.21, 0.105),
  ]);
  const cyanChannel = new THREE.TubeGeometry(rightCurve, 36, 0.023, 8, false);

  return { emeraldChannel, cyanChannel };
}

function mergeNonIndexedOrIndexed(
  geometries: THREE.BufferGeometry[]
): THREE.BufferGeometry {
  const nonIndexed = geometries.map((g) => (g.index ? g.toNonIndexed() : g));
  let totalVerts = 0;
  for (const g of nonIndexed) {
    const pos = g.getAttribute('position');
    if (pos) totalVerts += pos.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let offset3 = 0;
  let offset2 = 0;

  for (const g of nonIndexed) {
    const pos = g.getAttribute('position');
    const norm = g.getAttribute('normal');
    const uv = g.getAttribute('uv');
    if (!pos) continue;

    positions.set(pos.array as Float32Array, offset3);
    if (norm) {
      normals.set(norm.array as Float32Array, offset3);
    }
    if (uv) {
      uvs.set(uv.array as Float32Array, offset2);
    }

    offset3 += pos.count * 3;
    offset2 += pos.count * 2;
  }

  for (let i = 0; i < nonIndexed.length; i++) {
    if (nonIndexed[i] !== geometries[i]) {
      nonIndexed[i]!.dispose();
    }
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return merged;
}

export interface ShieldGeometrySet {
  backingPlate: THREE.BufferGeometry;
  recessedFace: THREE.BufferGeometry;
  perimeterRails: THREE.BufferGeometry;
  lettering: THREE.BufferGeometry;
  emeraldChannel: THREE.BufferGeometry;
  cyanChannel: THREE.BufferGeometry;
  dispose: () => void;
}

export function createShieldGeometrySet(): ShieldGeometrySet {
  // 1. Solid outer titanium monolith plate
  const backingShape = createShieldBodyShape(0);
  const backingPlate = new THREE.ExtrudeGeometry(backingShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 20,
  });
  backingPlate.translate(0, 0, -0.14);

  // 2. Stepped recessed brushed face inside perimeter
  const recessedShape = createShieldBodyShape(0.11);
  const recessedFace = new THREE.ExtrudeGeometry(recessedShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 20,
  });
  recessedFace.translate(0, 0, 0.018);

  // 3. Official interrupted Crown + U-Rail in 3D relief
  const railShapes = [
    toThreeShape(SHIELD_TOP_RAIL_SHAPE),
    toThreeShape(SHIELD_BOTTOM_RAIL_SHAPE),
  ];
  const perimeterRails = new THREE.ExtrudeGeometry(railShapes, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  perimeterRails.translate(0, 0, 0.065);

  // 4. Official CODER'S / HUB / DSPMU 3D extruded metallic lettering
  const letterThreeShapes: THREE.Shape[] = SHIELD_LETTER_SHAPES.map(
    (item: ExtrudableShapeData & { outer: readonly Point2D[] }) =>
      toThreeShape(item)
  );
  const lettering = new THREE.ExtrudeGeometry(letterThreeShapes, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  lettering.translate(0, 0, 0.11);

  // 5. Dual Emerald & Cyan illuminated inner channels
  const { emeraldChannel, cyanChannel } = createPerimeterGlowGeometries();

  return {
    backingPlate,
    recessedFace,
    perimeterRails,
    lettering,
    emeraldChannel,
    cyanChannel,
    dispose: () => {
      backingPlate.dispose();
      recessedFace.dispose();
      perimeterRails.dispose();
      lettering.dispose();
      emeraldChannel.dispose();
      cyanChannel.dispose();
    },
  };
}
