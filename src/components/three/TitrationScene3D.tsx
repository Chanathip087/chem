import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { IndicatorVisual, TitrationPoint, TitrationPresetId } from '../../chemistry/types';
import {
  acquireSharedRenderer,
  createGlassVesselMeshes,
  createLabGlassMaterial,
  disposeSceneGraph,
  getResponsiveFov,
  releaseSharedRenderer,
  setupLabEnvironment,
} from './threeHelpers';

interface TitrationScene3DProps {
  presetId: TitrationPresetId;
  dispensedVolumeMl: number; // 0 to 50 mL
  currentPoint: TitrationPoint;
  indicatorVisual: IndicatorVisual;
  isDripping: boolean;
  isMicroView: boolean;
  resetCameraTrigger: number;
}

function createBuretteScaleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 1024);

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.font = '700 24px "JetBrains Mono", monospace';

  for (let ml = 0; ml <= 50; ml += 2) {
    const y = 60 + (ml / 50) * 900;
    const isMajor = ml % 10 === 0;
    ctx.lineWidth = isMajor ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(95, y);
    ctx.lineTo(isMajor ? 148 : 128, y);
    ctx.stroke();

    if (isMajor) {
      ctx.fillText(`${ml}`, 156, y + 8);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function outerFlaskRadiusAtY(y: number): number {
  if (y <= 0.08) {
    return 0.95 + (Math.max(0, y) / 0.08) * (1.02 - 0.95);
  }
  if (y <= 0.22) {
    return 1.02 + ((y - 0.08) / (0.22 - 0.08)) * (0.98 - 1.02);
  }
  if (y <= 1.48) {
    return 0.98 + ((y - 0.22) / (1.48 - 0.22)) * (0.32 - 0.98);
  }
  return 0.32;
}

function buildFlaskLiquidGeometry(liquidTopY: number): THREE.LatheGeometry {
  const bottomY = 0.045;
  const clampedTop = Math.max(bottomY + 0.08, Math.min(1.42, liquidTopY));
  const pts: THREE.Vector2[] = [new THREE.Vector2(0.0, bottomY)];
  const steps = 13;
  for (let i = 0; i <= steps; i++) {
    const y = bottomY + ((clampedTop - bottomY) * i) / steps;
    const r = Math.max(0.05, outerFlaskRadiusAtY(y) - 0.038);
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, 48);
}

interface MicroIon {
  mesh: THREE.Group;
  vel: THREE.Vector3;
  kind: 'analyte' | 'water' | 'excess';
}

export const TitrationScene3D: React.FC<TitrationScene3DProps> = React.memo(({
  presetId,
  dispensedVolumeMl,
  currentPoint,
  indicatorVisual,
  isDripping,
  isMicroView,
  resetCameraTrigger,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    presetId,
    dispensedVolumeMl,
    currentPoint,
    indicatorVisual,
    isDripping,
    isMicroView,
  });
  stateRef.current = {
    presetId,
    dispensedVolumeMl,
    currentPoint,
    indicatorVisual,
    isDripping,
    isMicroView,
  };

  const spawnDropletRef = useRef<(() => void) | null>(null);
  const rebuildMicroIonsRef = useRef<(() => void) | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);
  const prevVolRef = useRef(dispensedVolumeMl);

  // Spawn visual falling droplet whenever dispensedVolumeMl increases
  useEffect(() => {
    if (dispensedVolumeMl > prevVolRef.current + 0.01) {
      spawnDropletRef.current?.();
    }
    prevVolRef.current = dispensedVolumeMl;
  }, [dispensedVolumeMl]);

  // Update micro view neutralization population coarsely as neutralization progresses
  const neutralBucket = Math.round(Math.min(1.6, currentPoint.neutralizedFraction) * 12);
  useEffect(() => {
    rebuildMicroIonsRef.current?.();
  }, [presetId, neutralBucket]);

  useEffect(() => {
    if (resetCameraTrigger > 0) {
      resetCamRef.current?.();
    }
  }, [resetCameraTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const benchY = -2.25;
    setupLabEnvironment(scene, benchY);

    const baseFov = 42;
    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(baseFov, width, height),
      width / height,
      0.1,
      100
    );
    camera.position.set(0.2, 0.85, 7.6);

    const renderer = acquireSharedRenderer(container, width, height);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.75;
    controls.maxDistance = 13.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.target.set(0, 0.15, 0);

    // =========================================================================
    // 1. RETORT STAND, CLAMP & WHITE PORCELAIN BASE TILE
    // =========================================================================
    const standMetal = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.78,
      roughness: 0.25,
    });
    const chromeMetal = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.88,
      roughness: 0.18,
    });
    const whiteTileMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.15,
      clearcoat: 0.6,
    });

    const standGroup = new THREE.Group();
    standGroup.position.set(0, benchY, 0);
    scene.add(standGroup);

    // Heavy iron stand base + white porcelain titration tile (offset Y to avoid coplanar z-fighting)
    const ironBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.9), standMetal);
    ironBase.position.set(-0.35, 0.075, -0.15);
    ironBase.castShadow = true;
    ironBase.receiveShadow = true;

    const porcelainTile = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 1.55), whiteTileMat);
    porcelainTile.position.set(0, 0.175, 0);
    porcelainTile.receiveShadow = true;

    // Vertical chrome rod
    const verticalRod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 6.2, 24), chromeMetal);
    verticalRod.position.set(-1.35, 3.15, -0.25);
    verticalRod.castShadow = true;

    // Burette clamp arm
    const clampArm = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.09, 0.09), standMetal);
    clampArm.position.set(-0.68, 4.35, -0.12);
    const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 16, 32), standMetal);
    clampRing.rotation.x = Math.PI / 2;
    clampRing.position.set(0, 4.35, 0);

    standGroup.add(ironBase, porcelainTile, verticalRod, clampArm, clampRing);

    // =========================================================================
    // 2. GRADUATED 3D BURETTE + STOPCOCK VALVE
    // =========================================================================
    const buretteGroup = new THREE.Group();
    // Burette spans from y = 2.65 (bottom tip) to y = 5.85 (top) above benchY
    buretteGroup.position.set(0, benchY, 0);
    scene.add(buretteGroup);

    const buretteTubeH = 2.75;
    const buretteCenterY = 4.25;
    const buretteR = 0.145;

    const buretteTubeGeo = new THREE.CylinderGeometry(buretteR, buretteR, buretteTubeH, 32, 1, true);
    const buretteVessel = createGlassVesselMeshes(buretteTubeGeo, 0.22, 0.11);
    buretteVessel.position.y = buretteCenterY;

    // Graduated scale markings (polygonOffset prevents z-fighting with glass tube)
    const buretteScaleTex = createBuretteScaleTexture();
    const buretteScaleMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(buretteR + 0.008, buretteR + 0.008, buretteTubeH, 32, 1, true),
      new THREE.MeshBasicMaterial({
        map: buretteScaleTex,
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    buretteScaleMesh.position.y = buretteCenterY;
    buretteScaleMesh.renderOrder = 9;

    // Tapered nozzle tip below stopcock
    const nozzleMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(buretteR * 0.85, 0.032, 0.55, 24),
      createLabGlassMaterial(0.32, THREE.FrontSide)
    );
    nozzleMesh.position.y = 2.6;
    nozzleMesh.renderOrder = 8;

    // Titrant liquid column inside burette
    const titrantLiquidR = buretteR - 0.022;
    const titrantLiquidGeo = new THREE.CylinderGeometry(titrantLiquidR, titrantLiquidR, 1, 28);
    const titrantLiquidMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.62,
      roughness: 0.1,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    const titrantLiquidMesh = new THREE.Mesh(titrantLiquidGeo, titrantLiquidMat);
    titrantLiquidMesh.renderOrder = 5;

    const buretteMeniscus = new THREE.Mesh(
      new THREE.CircleGeometry(titrantLiquidR, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.78,
        roughness: 0.08,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    buretteMeniscus.rotation.x = -Math.PI / 2;
    buretteMeniscus.renderOrder = 6;

    // Rotating Stopcock Valve (PTFE white sleeve + red valve handle)
    const valveCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.17, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    valveCollar.rotation.z = Math.PI / 2;
    valveCollar.position.y = 2.82;

    const valveHandleGroup = new THREE.Group();
    valveHandleGroup.position.set(0.2, 2.82, 0);
    const handleBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.09, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
    );
    valveHandleGroup.add(handleBar);

    buretteGroup.add(
      buretteVessel,
      buretteScaleMesh,
      nozzleMesh,
      titrantLiquidMesh,
      buretteMeniscus,
      valveCollar,
      valveHandleGroup
    );

    // =========================================================================
    // 3. 3D ERLENMEYER FLASK + CONICAL SWIRLING LIQUID
    // =========================================================================
    const flaskGroup = new THREE.Group();
    flaskGroup.position.set(0, benchY + 0.212, 0);
    scene.add(flaskGroup);

    // LatheGeometry profile for authentic Erlenmeyer flask
    const flaskProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.95, 0.0),
      new THREE.Vector2(1.02, 0.08),
      new THREE.Vector2(0.98, 0.22),
      new THREE.Vector2(0.32, 1.48),
      new THREE.Vector2(0.31, 1.92),
      new THREE.Vector2(0.36, 1.98),
    ];
    const flaskGeo = new THREE.LatheGeometry(flaskProfile, 48);
    const flaskVessel = createGlassVesselMeshes(flaskGeo, 0.22, 0.11);
    flaskVessel.children.forEach((c) => {
      c.castShadow = true;
    });
    flaskGroup.add(flaskVessel);

    // Conical liquid matching exact inner Erlenmeyer wall profile (zero clipping!)
    let builtLiquidTopY = 0.48;
    const flaskLiquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(stateRef.current.indicatorVisual.hex),
      transparent: true,
      opacity: stateRef.current.indicatorVisual.opacity,
      roughness: 0.1,
      clearcoat: 0.95,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    const flaskLiquidMesh = new THREE.Mesh(
      buildFlaskLiquidGeometry(builtLiquidTopY),
      flaskLiquidMat
    );
    flaskLiquidMesh.renderOrder = 5;
    flaskGroup.add(flaskLiquidMesh);

    const flaskMeniscus = new THREE.Mesh(
      new THREE.CircleGeometry(1, 48),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(stateRef.current.indicatorVisual.hex),
        transparent: true,
        opacity: 0.72,
        roughness: 0.08,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    flaskMeniscus.rotation.x = -Math.PI / 2;
    flaskMeniscus.renderOrder = 6;
    flaskGroup.add(flaskMeniscus);

    // Splash ripple inside flask
    const splashRing = new THREE.Mesh(
      new THREE.RingGeometry(0.06, 0.12, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    splashRing.rotation.x = -Math.PI / 2;
    splashRing.renderOrder = 7;
    flaskGroup.add(splashRing);

    // Magnetic stir bar spinning gently at bottom of flask!
    const stirBar = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 0.26, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
    );
    stirBar.rotation.z = Math.PI / 2;
    stirBar.position.y = 0.095;
    stirBar.renderOrder = 3;
    flaskGroup.add(stirBar);

    // =========================================================================
    // 4. FALLING DROPLETS + MICRO NEUTRALIZATION VIEW
    // =========================================================================
    const sharedSphere = new THREE.SphereGeometry(1, 20, 20);
    const droplets: { mesh: THREE.Mesh; vy: number }[] = [];
    let valveOpenHold = 0;
    let splashAlpha = 0;

    spawnDropletRef.current = () => {
      valveOpenHold = 0.35;
      const drop = new THREE.Mesh(
        sharedSphere,
        new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.85,
          roughness: 0.08,
          clearcoat: 1,
        })
      );
      drop.scale.set(0.042, 0.062, 0.042);
      drop.position.set(0, benchY + 2.32, 0);
      scene.add(drop);
      droplets.push({ mesh: drop, vy: -2.4 });
    };

    // Full-Flask Particle Simulation (attached to flaskGroup so particles fill the exact conical liquid)
    const minFlaskIonY = 0.11;
    const microIonsContainer = new THREE.Group();
    flaskGroup.add(microIonsContainer);

    let microIons: MicroIon[] = [];

    const makeMicroIon = (kind: 'analyte' | 'water' | 'excess', preset: TitrationPresetId) => {
      const g = new THREE.Group();
      if (kind === 'water') {
        // Neutralized H2O molecule (Emerald-tinted O + 2 white H)
        const o = new THREE.Mesh(
          sharedSphere,
          new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.25 })
        );
        o.scale.setScalar(0.032);
        const hMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
        const h1 = new THREE.Mesh(sharedSphere, hMat);
        h1.scale.setScalar(0.018);
        h1.position.set(0.028, 0.018, 0);
        const h2 = new THREE.Mesh(sharedSphere, hMat);
        h2.scale.setScalar(0.018);
        h2.position.set(-0.028, 0.018, 0);
        g.add(o, h1, h2);
        return g;
      }

      const isAcidParticle =
        (kind === 'analyte' && preset !== 'strong_acid_weak_base') ||
        (kind === 'excess' && preset === 'strong_acid_weak_base');

      const col = isAcidParticle ? 0xef4444 : 0x3b82f6;
      const core = new THREE.Mesh(
        sharedSphere,
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.35,
          roughness: 0.2,
        })
      );
      core.scale.setScalar(0.036);
      const h = new THREE.Mesh(
        sharedSphere,
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
      );
      h.scale.setScalar(0.02);
      h.position.set(0.032, 0.015, 0);
      g.add(core, h);
      return g;
    };

    rebuildMicroIonsRef.current = () => {
      while (microIonsContainer.children.length > 0) {
        const c = microIonsContainer.children[0];
        c.traverse((o) => {
          if (o instanceof THREE.Mesh && o.material) {
            (o.material as THREE.Material).dispose();
          }
        });
        microIonsContainer.remove(c);
      }
      microIons = [];

      const { presetId: preset, currentPoint: pt } = stateRef.current;
      const frac = Math.max(0, pt.neutralizedFraction);
      const total = 48;
      const analyteRemaining = Math.round(Math.max(0, 1 - frac) * total);
      const waterFormed = Math.round(Math.min(1, frac) * total);
      const excessCount = frac > 1.02 ? Math.min(28, Math.round((frac - 1) * 32)) : 0;

      const curMaxIonY = Math.max(minFlaskIonY + 0.08, builtLiquidTopY - 0.05);

      const spawn = (n: number, kind: 'analyte' | 'water' | 'excess') => {
        for (let i = 0; i < n; i++) {
          const m = makeMicroIon(kind, preset);
          m.traverse((o) => {
            if (o instanceof THREE.Mesh) {
              o.renderOrder = 3;
            }
          });
          const y = minFlaskIonY + Math.random() * (curMaxIonY - minFlaskIonY);
          const maxR = Math.max(0.08, outerFlaskRadiusAtY(y) - 0.09);
          const r = maxR * Math.sqrt(Math.random());
          const theta = Math.random() * Math.PI * 2;
          m.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
          microIonsContainer.add(m);
          microIons.push({
            mesh: m,
            vel: new THREE.Vector3(
              (Math.random() * 2 - 1) * 0.34,
              (Math.random() * 2 - 1) * 0.34,
              (Math.random() * 2 - 1) * 0.34
            ),
            kind,
          });
        }
      };

      spawn(analyteRemaining, 'analyte');
      spawn(waterFormed, 'water');
      spawn(excessCount, 'excess');
    };

    rebuildMicroIonsRef.current();

    resetCamRef.current = () => {
      if (stateRef.current.isMicroView) {
        const focusY = benchY + 0.212 + builtLiquidTopY * 0.5;
        camera.position.set(0, focusY + 0.14, 1.85);
        controls.target.set(0, focusY, 0);
      } else {
        camera.position.set(0.2, 0.85, 7.6);
        controls.target.set(0, 0.15, 0);
      }
      controls.update();
    };

    let prevMicro = stateRef.current.isMicroView;
    let camLerp = 0;
    const targetCamPos = new THREE.Vector3();
    const targetCtrl = new THREE.Vector3();

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.fov = getResponsiveFov(baseFov, w, h);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);
    if (container.clientWidth > 0 && container.clientHeight > 0) {
      camera.fov = getResponsiveFov(baseFov, container.clientWidth, container.clientHeight);
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    }

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);

      const {
        dispensedVolumeMl: volMl,
        indicatorVisual: indVis,
        isDripping: dripping,
        isMicroView: micro,
      } = stateRef.current;

      // 1. Burette liquid level drops accurately from 0 to 50 mL
      const fillFrac = Math.max(0.02, 1 - volMl / 50);
      const fullColH = buretteTubeH - 0.18;
      const curColH = fullColH * fillFrac;
      titrantLiquidMesh.scale.y = curColH;
      const buretteBottomY = buretteCenterY - buretteTubeH / 2 + 0.06;
      titrantLiquidMesh.position.y = buretteBottomY + curColH / 2;
      buretteMeniscus.position.y = buretteBottomY + curColH + 0.001;

      // 2. Stopcock valve rotation (open = Math.PI/2 when dripping, closed = 0)
      if (dripping) valveOpenHold = 0.25;
      else valveOpenHold = Math.max(0, valveOpenHold - dt);
      const targetValveAngle = valveOpenHold > 0 ? Math.PI / 2 : 0;
      valveHandleGroup.rotation.x = THREE.MathUtils.lerp(
        valveHandleGroup.rotation.x,
        targetValveAngle,
        0.2
      );

      // 3. Erlenmeyer flask conical liquid height & color (matches inner wall profile)
      const targetTopY = THREE.MathUtils.lerp(0.48, 0.96, volMl / 50);
      if (Math.abs(targetTopY - builtLiquidTopY) > 0.002) {
        const nextTopY = THREE.MathUtils.lerp(builtLiquidTopY, targetTopY, 0.22);
        flaskLiquidMesh.geometry.dispose();
        flaskLiquidMesh.geometry = buildFlaskLiquidGeometry(nextTopY);
        builtLiquidTopY = nextTopY;
      }

      const topRadius = Math.max(0.05, outerFlaskRadiusAtY(builtLiquidTopY) - 0.042);
      flaskMeniscus.scale.setScalar(topRadius);
      flaskMeniscus.position.y = builtLiquidTopY + 0.002;

      const targetCol = new THREE.Color(indVis.hex);
      flaskLiquidMat.color.lerp(targetCol, 0.15);
      (flaskMeniscus.material as THREE.MeshPhysicalMaterial).color.lerp(targetCol, 0.15);

      const desiredOp = micro ? 0.18 : Math.max(0.28, indVis.opacity);
      flaskLiquidMat.opacity = THREE.MathUtils.lerp(flaskLiquidMat.opacity, desiredOp, 0.15);
      (flaskMeniscus.material as THREE.MeshPhysicalMaterial).opacity = micro
        ? 0.22
        : Math.max(0.34, indVis.opacity + 0.12);

      // Spin stir bar smoothly
      stirBar.rotation.y += dt * (valveOpenHold > 0 ? 11.0 : 5.5);

      // 4. Falling droplets & splash ring
      const flaskSurfaceWorldY = benchY + 0.212 + flaskMeniscus.position.y;
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i];
        d.vy -= 7.5 * dt;
        d.mesh.position.y += d.vy * dt;
        if (d.mesh.position.y <= flaskSurfaceWorldY) {
          (d.mesh.material as THREE.Material).dispose();
          scene.remove(d.mesh);
          droplets.splice(i, 1);
          splashAlpha = 1.0;
          splashRing.position.y = flaskMeniscus.position.y + 0.006;
        }
      }

      if (splashAlpha > 0) {
        splashAlpha = Math.max(0, splashAlpha - dt * 2.4);
        splashRing.scale.setScalar(1 + (1 - splashAlpha) * 4.2);
        (splashRing.material as THREE.MeshBasicMaterial).opacity = splashAlpha * 0.75;
      }

      // 5. Micro View camera transition & full-flask bouncing ions
      const focusY = benchY + 0.212 + builtLiquidTopY * 0.5;
      if (micro !== prevMicro) {
        prevMicro = micro;
        camLerp = 1.0;
        if (micro) {
          targetCamPos.set(0, focusY + 0.14, 1.85);
          targetCtrl.set(0, focusY, 0);
        } else {
          targetCamPos.set(0.2, 0.85, 7.6);
          targetCtrl.set(0, 0.15, 0);
        }
      }

      if (camLerp > 0.01) {
        camera.position.lerp(targetCamPos, 0.09);
        controls.target.lerp(targetCtrl, 0.09);
        camLerp *= 0.91;
      }

      microIonsContainer.visible = true;
      microIonsContainer.scale.setScalar(1.0);

      const maxIonY = Math.max(minFlaskIonY + 0.08, builtLiquidTopY - 0.05);
      for (const ion of microIons) {
        ion.mesh.position.addScaledVector(ion.vel, dt);
        ion.mesh.rotation.x += dt * 1.1;
        ion.mesh.rotation.y += dt * 0.9;

        if (ion.mesh.position.y > maxIonY) {
          ion.mesh.position.y = maxIonY;
          ion.vel.y = -Math.abs(ion.vel.y);
        } else if (ion.mesh.position.y < minFlaskIonY) {
          ion.mesh.position.y = minFlaskIonY;
          ion.vel.y = Math.abs(ion.vel.y);
        }

        const maxR = Math.max(0.08, outerFlaskRadiusAtY(ion.mesh.position.y) - 0.09);
        const ix = ion.mesh.position.x;
        const iz = ion.mesh.position.z;
        const r = Math.hypot(ix, iz);
        if (r > maxR && r > 1e-5) {
          const nx = ix / r;
          const nz = iz / r;
          ion.mesh.position.x = nx * maxR;
          ion.mesh.position.z = nz * maxR;
          const dot = ion.vel.x * nx + ion.vel.z * nz;
          if (dot > 0) {
            ion.vel.x -= 2 * dot * nx;
            ion.vel.z -= 2 * dot * nz;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      sharedSphere.dispose();
      disposeSceneGraph(scene);
      releaseSharedRenderer(container);
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full min-h-0 select-none" />;
});
