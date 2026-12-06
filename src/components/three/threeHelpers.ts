import * as THREE from 'three';

/**
 * CPK Standard Atom Colors
 */
export const CPK_COLORS = {
  H: 0xffffff,
  O: 0xef4444,
  N: 0x2563eb,
  Cl: 0x16a34a,
  B: 0xf472b6,
  F: 0x34d399,
  C: 0x334155,
  Na: 0x8b5cf6,
  LonePair: 0x06b6d4,
};

/**
 * Create clean studio lighting + bright scientific lab bench
 */
export function setupLabEnvironment(scene: THREE.Scene, benchY = -1.6) {
  scene.background = new THREE.Color(0xf1f5f9);
  scene.fog = new THREE.Fog(0xf1f5f9, 14, 30);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.15);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(5, 9, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 25;
  const d = 6;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.65);
  fillLight.position.set(-6, 4, -4);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0x38bdf8, 0.45, 18);
  rimLight.position.set(0, 4, -5);
  scene.add(rimLight);

  // Clean reflective laboratory bench surface
  const benchGeo = new THREE.CylinderGeometry(9, 9, 0.25, 64);
  const benchMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.06,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
  });
  const bench = new THREE.Mesh(benchGeo, benchMat);
  bench.position.y = benchY - 0.125;
  bench.receiveShadow = true;
  scene.add(bench);

  // Subtle concentric grid ring on bench for spatial depth
  const gridHelper = new THREE.PolarGridHelper(6.5, 12, 6, 64, 0xcbd5e1, 0xdbeafe);
  gridHelper.position.y = benchY + 0.008;
  (gridHelper.material as THREE.Material).depthWrite = false;
  scene.add(gridHelper);
}

/**
 * Shared singleton WebGLRenderer to prevent WebGL context loss warnings on rapid tab switching
 */
let sharedRenderer: THREE.WebGLRenderer | null = null;

export function acquireSharedRenderer(
  container: HTMLElement,
  width: number,
  height: number
): THREE.WebGLRenderer {
  if (sharedRenderer) {
    const gl = sharedRenderer.getContext();
    if (gl && gl.isContextLost()) {
      sharedRenderer.dispose();
      sharedRenderer = null;
    }
  }

  if (!sharedRenderer) {
    sharedRenderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    sharedRenderer.shadowMap.enabled = true;
    sharedRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  sharedRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  sharedRenderer.setSize(width, height);
  sharedRenderer.renderLists.dispose();
  sharedRenderer.info.reset();

  container.innerHTML = '';
  container.appendChild(sharedRenderer.domElement);
  return sharedRenderer;
}

export function releaseSharedRenderer(container: HTMLElement) {
  if (!sharedRenderer) return;
  sharedRenderer.renderLists.dispose();
  if (sharedRenderer.domElement.parentNode === container) {
    container.removeChild(sharedRenderer.domElement);
  }
}

/**
 * Create realistic borosilicate laboratory glassware material
 */
export function createLabGlassMaterial(
  opacity = 0.22,
  side: THREE.Side = THREE.FrontSide
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity,
    roughness: 0.07,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.9,
    depthWrite: false,
    side,
  });
}

/**
 * Create layered front/back glass vessel meshes so back glass sits behind internal liquid/particles
 * and front glass specular highlights sit cleanly on top without washing out colors.
 */
export function createGlassVesselMeshes(
  geometry: THREE.BufferGeometry,
  frontOpacity = 0.22,
  backOpacity = 0.11
): THREE.Group {
  const group = new THREE.Group();

  const backMesh = new THREE.Mesh(
    geometry,
    createLabGlassMaterial(backOpacity, THREE.BackSide)
  );
  backMesh.renderOrder = 1;

  const frontMesh = new THREE.Mesh(
    geometry,
    createLabGlassMaterial(frontOpacity, THREE.FrontSide)
  );
  frontMesh.renderOrder = 8;

  group.add(backMesh, frontMesh);
  return group;
}

/**
 * Create high-DPI floating text badge sprite in 3D space
 */
export function createLabelSprite(
  text: string,
  options?: {
    bgColor?: string;
    borderColor?: string;
    textColor?: string;
    scale?: number;
  }
): THREE.Sprite {
  const bgColor = options?.bgColor ?? 'rgba(255, 255, 255, 0.94)';
  const borderColor = options?.borderColor ?? '#CBD5E1';
  const textColor = options?.textColor ?? '#0F172A';
  const scale = options?.scale ?? 1.0;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const fontSize = 40;
  const fontSpec = `600 ${fontSize}px "JetBrains Mono", "Noto Sans Thai", sans-serif`;
  ctx.font = fontSpec;
  const metrics = ctx.measureText(text);
  const padX = 30;
  const width = Math.max(128, Math.ceil(metrics.width + padX * 2));
  const height = 76;

  canvas.width = width;
  canvas.height = height;

  ctx.font = fontSpec;
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;

  // Rounded pill
  const r = 22;
  ctx.beginPath();
  ctx.moveTo(r, 4);
  ctx.lineTo(width - r, 4);
  ctx.quadraticCurveTo(width - 4, 4, width - 4, r);
  ctx.lineTo(width - 4, height - r);
  ctx.quadraticCurveTo(width - 4, height - 4, width - r, height - 4);
  ctx.lineTo(r, height - 4);
  ctx.quadraticCurveTo(4, height - 4, 4, height - r);
  ctx.lineTo(4, r);
  ctx.quadraticCurveTo(4, 4, r, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  const spriteMat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });

  const sprite = new THREE.Sprite(spriteMat);
  const aspect = width / height;
  sprite.scale.set(0.52 * aspect * scale, 0.52 * scale, 1);
  sprite.renderOrder = 999;
  return sprite;
}

/**
 * Position and orient a cylinder bond between two 3D vectors
 */
export function updateCylinderBond(
  mesh: THREE.Mesh,
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius = 0.065
) {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = dir.length();
  if (len < 0.001) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.scale.set(radius, len, radius);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
}

/**
 * Deeply dispose all geometries, materials, and textures in a Three.js scene
 */
export function disposeSceneGraph(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach(disposeMaterial);
      } else if (mat) {
        disposeMaterial(mat);
      }
    } else if (obj instanceof THREE.Sprite) {
      if (obj.material) {
        disposeMaterial(obj.material);
      }
    }
  });
}

function disposeMaterial(mat: THREE.Material) {
  const anyMat = mat as unknown as Record<string, unknown>;
  for (const key of Object.keys(anyMat)) {
    const val = anyMat[key];
    if (val && val instanceof THREE.Texture) {
      val.dispose();
    }
  }
  mat.dispose();
}
