import * as THREE from 'three';
import { createBrushedMetalTexture } from '../shared/threeProcedural';

export interface ShieldMaterialSet {
  brushedTexture: THREE.CanvasTexture;
  backingPlate: THREE.MeshStandardMaterial;
  recessedFace: THREE.MeshStandardMaterial;
  perimeterRail: THREE.MeshStandardMaterial;
  lettering: THREE.MeshStandardMaterial;
  emeraldNeon: THREE.MeshBasicMaterial;
  cyanNeon: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createShieldMaterialSet(): ShieldMaterialSet {
  const brushedTexture = createBrushedMetalTexture();

  const backingPlate = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#141d1a'),
    metalness: 0.88,
    roughness: 0.36,
    bumpMap: brushedTexture,
    bumpScale: 0.008,
  });

  const recessedFace = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0c1311'),
    metalness: 0.78,
    roughness: 0.44,
    bumpMap: brushedTexture,
    bumpScale: 0.012,
  });

  const perimeterRail = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4a5b54'),
    metalness: 0.9,
    roughness: 0.24,
    bumpMap: brushedTexture,
    bumpScale: 0.006,
  });

  const lettering = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ccd6d1'),
    metalness: 0.88,
    roughness: 0.24,
    bumpMap: brushedTexture,
    bumpScale: 0.006,
  });

  const emeraldNeon = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#00E599'),
    toneMapped: false,
  });

  const cyanNeon = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#22D3EE'),
    toneMapped: false,
  });

  return {
    brushedTexture,
    backingPlate,
    recessedFace,
    perimeterRail,
    lettering,
    emeraldNeon,
    cyanNeon,
    dispose: () => {
      brushedTexture.dispose();
      backingPlate.dispose();
      recessedFace.dispose();
      perimeterRail.dispose();
      lettering.dispose();
      emeraldNeon.dispose();
      cyanNeon.dispose();
    },
  };
}
