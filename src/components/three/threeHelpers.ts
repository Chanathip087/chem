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
 * Create a warm light-stone studio gradient texture (#EAE7DD to #DFDBD0)
 * so glassware bevels, white H atoms, and pale indicators stand out sharply.
 */
function createWarmStudioBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 210, 40, 256, 256, 390);
  grad.addColorStop(0, '#EAE7DD');
  grad.addColorStop(1, '#DFDBD0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Create warm editorial studio lighting + stone laboratory bench
 */
export function setupLabEnvironment(scene: THREE.Scene, benchY = -1.6) {
  scene.background = createWarmStudioBackdropTexture();
  scene.fog = new THREE.Fog(0xe3dfd4, 15, 32);

  const hemiLight = new THREE.HemisphereLight(0xfffbf2, 0xd6d1c4, 1.2);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff8ec, 1.38);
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

  const fillLight = new THREE.DirectionalLight(0xf3efe4, 0.7);
  fillLight.position.set(-6, 4, -4);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0x99f6e4, 0.35, 18);
  rimLight.position.set(0, 4, -5);
  scene.add(rimLight);

  // Clean warm reflective stone laboratory bench surface
  const benchGeo = new THREE.CylinderGeometry(9, 9, 0.25, 64);
  const benchMat = new THREE.MeshPhysicalMaterial({
    color: 0xdcd7ca,
    roughness: 0.26,
    metalness: 0.05,
    clearcoat: 0.38,
    clearcoatRoughness: 0.22,
  });
  const bench = new THREE.Mesh(benchGeo, benchMat);
  bench.position.y = benchY - 0.125;
  bench.receiveShadow = true;
  scene.add(bench);

  // Subtle concentric grid ring on bench for spatial depth
  const gridHelper = new THREE.PolarGridHelper(6.5, 12, 6, 64, 0xc7c2b4, 0xd6d2c4);
  gridHelper.position.y = benchY + 0.008;
  (gridHelper.material as THREE.Material).depthWrite = false;
  scene.add(gridHelper);
}

/**
 * Compute responsive vertical FOV so portrait / mobile viewports get a wider overview
 * while preserving the exact baseFov on desktop screens.
 */
export function getResponsiveFov(baseFov: number, width: number, height: number): number {
  if (width <= 0 || height <= 0) return baseFov;
  const aspect = width / height;
  if (width >= 768 && aspect >= 0.95) return baseFov;
  const aspectBoost = Math.round((1 - Math.min(1, aspect)) * 32);
  const mobileBoost = width < 768 ? 6 : 0;
  return Math.min(68, baseFov + aspectBoost + mobileBoost);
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
  sharedRenderer.domElement.style.display = 'block';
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
  if (root instanceof THREE.Scene && root.background instanceof THREE.Texture) {
    root.background.dispose();
  }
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
