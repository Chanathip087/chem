import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ChemicalSpec, EquilibriumResult, IndicatorVisual } from '../../chemistry/types';
import {
  acquireSharedRenderer,
  createGlassVesselMeshes,
  createLabGlassMaterial,
  disposeSceneGraph,
  getResponsiveFov,
  releaseSharedRenderer,
  setupLabEnvironment,
} from './threeHelpers';

export interface DropBurstSignal {
  type: 'acid' | 'base';
  seq: number;
}

interface SandboxScene3DProps {
  chemical: ChemicalSpec;
  equilibrium: EquilibriumResult;
  indicatorVisual: IndicatorVisual;
  addedWaterMl: number;
  isXRayMode: boolean;
  litmusDipSeq: number;
  dropBurst: DropBurstSignal | null;
  resetCameraTrigger: number;
}

type ParticleRole = 'intact' | 'h3o' | 'oh' | 'conjugate' | 'spectator' | 'burst';

interface SimParticle {
  mesh: THREE.Object3D;
  vel: THREE.Vector3;
  role: ParticleRole;
  flashTimer: number;
  life?: number;
}

function createBeakerScaleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(30, 41, 59, 0.65)';
  ctx.fillStyle = 'rgba(30, 41, 59, 0.8)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.lineWidth = 3;

  const marks = [
    { ml: 500, y: 75 },
    { ml: 400, y: 155 },
    { ml: 300, y: 235 },
    { ml: 200, y: 315 },
    { ml: 100, y: 395 },
  ];

  marks.forEach((m) => {
    ctx.beginPath();
    ctx.moveTo(210, m.y);
    ctx.lineTo(265, m.y);
    ctx.stroke();
    ctx.fillText(`${m.ml} mL`, 275, m.y + 7);
  });

  // Sub-ticks
  ctx.lineWidth = 2;
  for (let y = 115; y <= 435; y += 80) {
    ctx.beginPath();
    ctx.moveTo(230, y);
    ctx.lineTo(265, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function drawMeterScreen(ctx: CanvasRenderingContext2D, pH: number) {
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 116);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 20px "Inter", sans-serif';
  ctx.fillText('DIGITAL pH METER', 22, 34);

  ctx.fillStyle = pH < 6.95 ? '#F87171' : pH > 7.05 ? '#60A5FA' : '#34D399';
  ctx.font = '700 52px "JetBrains Mono", monospace';
  ctx.fillText(pH.toFixed(2), 24, 96);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('25°C', 184, 96);
}

export const SandboxScene3D: React.FC<SandboxScene3DProps> = React.memo(({
  chemical,
  equilibrium,
  indicatorVisual,
  addedWaterMl,
  isXRayMode,
  litmusDipSeq,
  dropBurst,
  resetCameraTrigger,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Latest reactive state refs for smooth 60fps loop without recreating WebGL context
  const stateRef = useRef({
    chemical,
    equilibrium,
    indicatorVisual,
    addedWaterMl,
    isXRayMode,
  });
  stateRef.current = {
    chemical,
    equilibrium,
    indicatorVisual,
    addedWaterMl,
    isXRayMode,
  };

  const meterCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  const meterTexRef = useRef<THREE.CanvasTexture | null>(null);
  const rebuildParticlesRef = useRef<(() => void) | null>(null);
  const triggerDipAnimRef = useRef<(() => void) | null>(null);
  const resetLitmusRef = useRef<(() => void) | null>(null);
  const spawnDropBurstRef = useRef<((type: 'acid' | 'base') => void) | null>(null);
  const resetCamFnRef = useRef<(() => void) | null>(null);

  // Update 3D pH meter LCD texture when pH changes
  useEffect(() => {
    if (meterCtxRef.current && meterTexRef.current) {
      drawMeterScreen(meterCtxRef.current, equilibrium.pH);
      meterTexRef.current.needsUpdate = true;
    }
  }, [equilibrium.pH]);

  // Rebuild particle population when species or counts change
  useEffect(() => {
    rebuildParticlesRef.current?.();
  }, [
    chemical.id,
    equilibrium.particleProfile.intactCount,
    equilibrium.particleProfile.h3oCount,
    equilibrium.particleProfile.ohCount,
    equilibrium.particleProfile.conjugateIonCount,
    equilibrium.particleProfile.spectatorCount,
  ]);

  // Trigger or reset Litmus strip dip animation
  useEffect(() => {
    if (litmusDipSeq > 0) {
      triggerDipAnimRef.current?.();
    } else {
      resetLitmusRef.current?.();
    }
  }, [litmusDipSeq]);

  // Trigger incoming HCl / NaOH drop animation
  useEffect(() => {
    if (dropBurst && dropBurst.seq > 0) {
      spawnDropBurstRef.current?.(dropBurst.type);
    }
  }, [dropBurst]);

  // Camera reset button
  useEffect(() => {
    if (resetCameraTrigger > 0) {
      resetCamFnRef.current?.();
    }
  }, [resetCameraTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const benchY = -1.75;
    setupLabEnvironment(scene, benchY);

    const baseFov = 52;
    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(baseFov, width, height),
      width / height,
      0.1,
      100
    );
    camera.position.set(0, 1.35, 6.4);

    const renderer = acquireSharedRenderer(container, width, height);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.95;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.target.set(0, -0.25, 0);

    // =========================================================================
    // 1. BOROSILICATE GLASS BEAKER + DYNAMIC LIQUID
    // =========================================================================
    const beakerGroup = new THREE.Group();
    beakerGroup.position.set(0, benchY, 0);
    scene.add(beakerGroup);

    const beakerRadius = 1.28;
    const beakerHeight = 2.75;

    // Outer glass wall (layered BackSide + FrontSide)
    const wallGeo = new THREE.CylinderGeometry(beakerRadius, beakerRadius, beakerHeight, 48, 1, true);
    const wallVessel = createGlassVesselMeshes(wallGeo, 0.21, 0.11);
    wallVessel.position.y = beakerHeight / 2 + 0.08;
    beakerGroup.add(wallVessel);

    // Thick glass base disc (offset slightly above benchY to prevent coplanar z-fighting)
    const baseGeo = new THREE.CylinderGeometry(beakerRadius, beakerRadius, 0.08, 48);
    const baseMat = createLabGlassMaterial(0.36, THREE.FrontSide);
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = 0.045;
    baseMesh.castShadow = true;
    baseMesh.renderOrder = 1;
    beakerGroup.add(baseMesh);

    // Top pouring lip torus
    const rimGeo = new THREE.TorusGeometry(beakerRadius, 0.045, 16, 64);
    const rimMesh = new THREE.Mesh(rimGeo, createLabGlassMaterial(0.42, THREE.FrontSide));
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = beakerHeight + 0.08;
    rimMesh.renderOrder = 8;
    beakerGroup.add(rimMesh);

    // Graduation markings overlay cylinder (with polygonOffset to avoid z-fighting)
    const scaleTex = createBeakerScaleTexture();
    const scaleGeo = new THREE.CylinderGeometry(
      beakerRadius + 0.01,
      beakerRadius + 0.01,
      beakerHeight,
      48,
      1,
      true
    );
    const scaleMat = new THREE.MeshBasicMaterial({
      map: scaleTex,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const scaleMesh = new THREE.Mesh(scaleGeo, scaleMat);
    scaleMesh.position.y = beakerHeight / 2 + 0.08;
    scaleMesh.renderOrder = 9;
    beakerGroup.add(scaleMesh);

    // Dynamic Liquid Body (unit cylinder scaled in Y)
    const liquidRadius = beakerRadius - 0.048;
    const liquidGeo = new THREE.CylinderGeometry(liquidRadius, liquidRadius, 1, 48);
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(stateRef.current.indicatorVisual.hex),
      transparent: true,
      opacity: stateRef.current.indicatorVisual.opacity,
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 0.9,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.renderOrder = 5;
    beakerGroup.add(liquidMesh);

    // Liquid top meniscus disc
    const meniscusGeo = new THREE.CircleGeometry(liquidRadius, 48);
    const meniscusMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(stateRef.current.indicatorVisual.hex),
      transparent: true,
      opacity: Math.min(0.85, stateRef.current.indicatorVisual.opacity + 0.16),
      roughness: 0.08,
      clearcoat: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscusMesh.rotation.x = -Math.PI / 2;
    meniscusMesh.renderOrder = 6;
    beakerGroup.add(meniscusMesh);

    // Surface splash ring for incoming acid/base drops
    const rippleRing = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 0.14, 36),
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
    rippleRing.rotation.x = -Math.PI / 2;
    rippleRing.renderOrder = 7;
    beakerGroup.add(rippleRing);

    // =========================================================================
    // 2. 3D DIGITAL pH PROBE & LCD DISPLAY
    // =========================================================================
    const probeGroup = new THREE.Group();
    probeGroup.position.set(1.85, benchY, -0.25);
    scene.add(probeGroup);

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.75,
      roughness: 0.25,
    });
    const darkPlasticMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.4,
      metalness: 0.1,
    });

    // Stand base & vertical rod
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.95), darkPlasticMat);
    standBase.position.y = 0.05;
    standBase.castShadow = true;
    const standRod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 20), metalMat);
    standRod.position.set(0.2, 1.75, 0);
    const standArm = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.09), metalMat);
    standArm.position.set(-0.48, 3.15, 0.12);

    // Electrode submerged in beaker
    const electrodeBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 2.45, 20),
      darkPlasticMat
    );
    electrodeBody.position.set(-1.12, 2.0, 0.12);
    const sensorBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 20, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.1,
        clearcoat: 1,
        transparent: true,
        opacity: 0.85,
      })
    );
    sensorBulb.position.set(-1.12, 0.75, 0.12);

    // Digital LCD Meter Head
    const meterCanvas = document.createElement('canvas');
    meterCanvas.width = 256;
    meterCanvas.height = 128;
    const meterCtx = meterCanvas.getContext('2d')!;
    drawMeterScreen(meterCtx, stateRef.current.equilibrium.pH);
    const meterTex = new THREE.CanvasTexture(meterCanvas);
    meterCtxRef.current = meterCtx;
    meterTexRef.current = meterTex;

    const meterBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 0.18), darkPlasticMat);
    meterBox.position.set(0.18, 2.45, 0.2);
    meterBox.rotation.y = -0.22;
    const screenPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.52),
      new THREE.MeshBasicMaterial({ map: meterTex })
    );
    screenPlane.position.set(0, 0, 0.095);
    meterBox.add(screenPlane);

    probeGroup.add(standBase, standRod, standArm, electrodeBody, sensorBulb, meterBox);

    // =========================================================================
    // 3. ANIMATED LITMUS / INDICATOR PAPER STRIPS
    // =========================================================================
    const beakerTopWorldY = benchY + beakerHeight + 0.08 + 0.045;
    // Bottom tip of wet strip is at local y = -0.55; keep tip slightly above beaker rim
    const litmusHoverY = beakerTopWorldY + 0.13 + 0.55;

    const stripHolderGroup = new THREE.Group();
    stripHolderGroup.position.set(-0.55, litmusHoverY, 0.25);
    stripHolderGroup.visible = false;
    scene.add(stripHolderGroup);

    // Red Litmus + Blue Litmus twin strips held by tweezers clip
    const clipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.08), metalMat);
    clipMesh.position.y = 0.55;
    stripHolderGroup.add(clipMesh);

    const redStripDry = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.55, 0.015),
      new THREE.MeshStandardMaterial({ color: 0xfca5a5, roughness: 0.8 })
    );
    redStripDry.position.set(-0.12, 0.22, 0);
    const redStripWetMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55 });
    const redStripWet = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.016), redStripWetMat);
    redStripWet.position.set(-0.12, -0.3, 0);

    const blueStripDry = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.55, 0.015),
      new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.8 })
    );
    blueStripDry.position.set(0.12, 0.22, 0);
    const blueStripWetMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.55 });
    const blueStripWet = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.016), blueStripWetMat);
    blueStripWet.position.set(0.12, -0.3, 0);

    stripHolderGroup.add(redStripDry, redStripWet, blueStripDry, blueStripWet);

    let dipAnimProgress = -1; // -1 inactive, 0..1 animating
    let hasReactedInCurrentDip = false;

    resetLitmusRef.current = () => {
      stripHolderGroup.visible = false;
      stripHolderGroup.position.y = litmusHoverY;
      dipAnimProgress = -1;
      hasReactedInCurrentDip = false;
      redStripWetMat.color.setHex(0xfca5a5);
      blueStripWetMat.color.setHex(0x93c5fd);
    };

    triggerDipAnimRef.current = () => {
      stripHolderGroup.visible = true;
      stripHolderGroup.position.y = litmusHoverY;
      dipAnimProgress = 0;
      hasReactedInCurrentDip = false;
      redStripWetMat.color.setHex(0xfca5a5);
      blueStripWetMat.color.setHex(0x93c5fd);
    };

    // =========================================================================
    // 4. FULL-BEAKER PARTICLE SIMULATION ENGINE
    // =========================================================================
    const maxParticleR = liquidRadius - 0.09;
    const minParticleY = 0.14;
    const xrayGroup = new THREE.Group();
    xrayGroup.position.set(0, benchY, 0);
    scene.add(xrayGroup);

    const particlesContainer = new THREE.Group();
    xrayGroup.add(particlesContainer);

    // Dark-slate translucent interior tint visible ONLY when zoomed in X-Ray mode
    // so glowing 3D ions pop with crisp contrast against the warm stone studio
    const xrayTintMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const xrayTintMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(liquidRadius - 0.01, liquidRadius - 0.01, 1, 48),
      xrayTintMat
    );
    xrayTintMesh.renderOrder = 2;
    beakerGroup.add(xrayTintMesh);

    const sharedSphereGeo = new THREE.SphereGeometry(1, 20, 20);
    let simParticles: SimParticle[] = [];

    const createSpeciesMesh = (role: ParticleRole, subType: ChemicalSpec['subType']) => {
      const g = new THREE.Group();
      if (role === 'h3o') {
        // Red O + 3 tiny white H (Hydronium H3O+)
        const o = new THREE.Mesh(
          sharedSphereGeo,
          new THREE.MeshStandardMaterial({
            color: 0xef4444,
            emissive: 0xdc2626,
            emissiveIntensity: 0.35,
            roughness: 0.25,
          })
        );
        o.scale.setScalar(0.042);
        g.add(o);
        const hMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
        [
          [0.036, 0.025, 0],
          [-0.032, 0.02, 0.022],
          [0, -0.035, -0.025],
        ].forEach(([x, y, z]) => {
          const h = new THREE.Mesh(sharedSphereGeo, hMat);
          h.scale.setScalar(0.022);
          h.position.set(x, y, z);
          g.add(h);
        });
        return g;
      }

      if (role === 'oh') {
        // Blue-Cyan O + White H (Hydroxide OH-)
        const o = new THREE.Mesh(
          sharedSphereGeo,
          new THREE.MeshStandardMaterial({
            color: 0x2563eb,
            emissive: 0x1d4ed8,
            emissiveIntensity: 0.35,
            roughness: 0.25,
          })
        );
        o.scale.setScalar(0.042);
        const h = new THREE.Mesh(
          sharedSphereGeo,
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
        );
        h.scale.setScalar(0.024);
        h.position.set(0.04, 0.018, 0);
        g.add(o, h);
        return g;
      }

      if (role === 'intact') {
        // Intact Weak Acid HA / Weak Base B / Hydrolyzing Ion
        const baseColor =
          subType === 'weak_base' || subType === 'acidic_salt' ? 0x0ea5e9 : 0xf59e0b;
        const core = new THREE.Mesh(
          sharedSphereGeo,
          new THREE.MeshStandardMaterial({
            color: baseColor,
            roughness: 0.28,
            metalness: 0.08,
          })
        );
        core.scale.setScalar(0.046);
        const cap = new THREE.Mesh(
          sharedSphereGeo,
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
        );
        cap.scale.setScalar(0.026);
        cap.position.set(0.044, 0.015, 0);
        g.add(core, cap);
        return g;
      }

      if (role === 'conjugate') {
        // Conjugate ion (Cl-, A-, NH4+)
        const col =
          subType === 'strong_acid' || subType === 'neutral_salt' ? 0x10b981 : 0x8b5cf6;
        const m = new THREE.Mesh(
          sharedSphereGeo,
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 0.18,
            roughness: 0.25,
          })
        );
        m.scale.setScalar(0.043);
        g.add(m);
        return g;
      }

      // Spectator ion (Na+ or Cl- muted silver-indigo)
      const specMesh = new THREE.Mesh(
        sharedSphereGeo,
        new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          roughness: 0.35,
          metalness: 0.2,
          transparent: true,
          opacity: 0.72,
        })
      );
      specMesh.scale.setScalar(0.036);
      g.add(specMesh);
      return g;
    };

    const randomInBeaker = (maxY: number) => {
      const r = maxParticleR * Math.sqrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const y = minParticleY + Math.random() * Math.max(0.1, maxY - minParticleY);
      return new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r);
    };

    const randomVel = (speed = 0.42) =>
      new THREE.Vector3(
        (Math.random() * 2 - 1) * speed,
        (Math.random() * 2 - 1) * speed,
        (Math.random() * 2 - 1) * speed
      );

    rebuildParticlesRef.current = () => {
      // Clear previous particle materials
      while (particlesContainer.children.length > 0) {
        const child = particlesContainer.children[0];
        child.traverse((o) => {
          if (o instanceof THREE.Mesh && o.material) {
            (o.material as THREE.Material).dispose();
          }
        });
        particlesContainer.remove(child);
      }
      simParticles = [];

      const { chemical: chem, equilibrium: eq, addedWaterMl: waterMl } = stateRef.current;
      const prof = eq.particleProfile;
      const curMaxY = 0.085 + THREE.MathUtils.lerp(1.02, 2.28, waterMl / 400) - 0.06;
      const densityScale = 2.2;

      const addBatch = (count: number, role: ParticleRole) => {
        const scaledCount = count > 0 ? Math.max(2, Math.round(count * densityScale)) : 0;
        for (let i = 0; i < scaledCount; i++) {
          const mesh = createSpeciesMesh(role, chem.subType);
          mesh.traverse((o) => {
            if (o instanceof THREE.Mesh) {
              o.renderOrder = 3;
            }
          });
          mesh.position.copy(randomInBeaker(curMaxY));
          particlesContainer.add(mesh);
          simParticles.push({
            mesh,
            vel: randomVel(role === 'spectator' ? 0.28 : 0.44),
            role,
            flashTimer: Math.random() * 4,
          });
        }
      };

      addBatch(prof.intactCount, 'intact');
      addBatch(prof.h3oCount, 'h3o');
      addBatch(prof.ohCount, 'oh');
      addBatch(prof.conjugateIonCount, 'conjugate');
      addBatch(prof.spectatorCount, 'spectator');
    };

    rebuildParticlesRef.current();

    // Macro falling droplet + micro ion burst when adding HCl/NaOH to buffer
    interface MacroDrop {
      mesh: THREE.Mesh;
      vy: number;
      type: 'acid' | 'base';
    }
    const activeMacroDrops: MacroDrop[] = [];
    let rippleTimer = 0;

    spawnDropBurstRef.current = (type: 'acid' | 'base') => {
      // 1. Macro droplet falling into beaker
      const dropColor = type === 'acid' ? 0xef4444 : 0x2563eb;
      const dropMesh = new THREE.Mesh(
        sharedSphereGeo,
        new THREE.MeshPhysicalMaterial({
          color: dropColor,
          emissive: dropColor,
          emissiveIntensity: 0.4,
          roughness: 0.1,
        })
      );
      dropMesh.scale.set(0.06, 0.085, 0.06);
      dropMesh.position.set(-0.2, benchY + 3.2, 0);
      scene.add(dropMesh);
      activeMacroDrops.push({ mesh: dropMesh, vy: -3.2, type });

      // 2. Incoming burst ions absorbed by buffer at liquid surface
      const curTopY = Math.max(0.3, 0.085 + liquidMesh.scale.y - 0.08);
      for (let i = 0; i < 6; i++) {
        const burstMesh = createSpeciesMesh(type === 'acid' ? 'h3o' : 'oh', 'buffer');
        burstMesh.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.renderOrder = 3;
          }
        });
        burstMesh.position.set(
          (Math.random() - 0.5) * 0.65,
          curTopY,
          (Math.random() - 0.5) * 0.65
        );
        burstMesh.scale.setScalar(1.35);
        particlesContainer.add(burstMesh);
        simParticles.push({
          mesh: burstMesh,
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.4, -0.75, (Math.random() - 0.5) * 0.4),
          role: 'burst',
          flashTimer: 0,
          life: 1.35,
        });
      }
    };

    resetCamFnRef.current = () => {
      if (stateRef.current.isXRayMode) {
        const focusY = benchY + 0.085 + liquidMesh.scale.y * 0.5;
        camera.position.set(0, focusY + 0.22, 2.35);
        controls.target.set(0, focusY, 0);
      } else {
        camera.position.set(0, 1.35, 6.4);
        controls.target.set(0, -0.25, 0);
      }
      controls.update();
    };

    // Track previous X-Ray mode to trigger smooth camera transition
    let prevXRay = stateRef.current.isXRayMode;
    let camLerpAlpha = 0;
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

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
      const elapsed = clock.getElapsedTime();

      const {
        equilibrium: eq,
        indicatorVisual: indVis,
        addedWaterMl: waterMl,
        isXRayMode: xray,
        chemical: chem,
      } = stateRef.current;

      // 1. Update liquid height & color smoothly
      const totalMl = 100 + waterMl; // 100..500 mL
      const targetLiquidH = THREE.MathUtils.lerp(1.02, 2.28, (totalMl - 100) / 400);
      liquidMesh.scale.y = THREE.MathUtils.lerp(liquidMesh.scale.y, targetLiquidH, 0.12);
      liquidMesh.position.y = 0.085 + liquidMesh.scale.y / 2;
      meniscusMesh.position.y = 0.085 + liquidMesh.scale.y;

      const targetCol = new THREE.Color(indVis.hex);
      liquidMat.color.lerp(targetCol, 0.12);
      meniscusMat.color.lerp(targetCol, 0.12);

      // In X-Ray mode, make outer liquid extra translucent so inner micro-cube shines crisply
      const targetOp = xray ? Math.min(0.18, indVis.opacity) : indVis.opacity;
      liquidMat.opacity = THREE.MathUtils.lerp(liquidMat.opacity, targetOp, 0.12);
      meniscusMat.opacity = THREE.MathUtils.lerp(
        meniscusMat.opacity,
        xray ? 0.22 : Math.min(0.82, indVis.opacity + 0.15),
        0.12
      );

      // Center camera focus inside current liquid height
      const focusY = benchY + 0.085 + liquidMesh.scale.y * 0.5;
      const maxParticleY = Math.max(minParticleY + 0.15, 0.085 + liquidMesh.scale.y - 0.06);

      // 2. Smooth Camera Lerp on X-Ray Toggle
      if (xray !== prevXRay) {
        prevXRay = xray;
        camLerpAlpha = 1.0;
        if (xray) {
          desiredCamPos.set(0, focusY + 0.22, 2.35);
          desiredTarget.set(0, focusY, 0);
        } else {
          desiredCamPos.set(0, 1.35, 6.4);
          desiredTarget.set(0, -0.25, 0);
        }
      }

      if (camLerpAlpha > 0.01) {
        camera.position.lerp(desiredCamPos, 0.09);
        controls.target.lerp(desiredTarget, 0.09);
        camLerpAlpha *= 0.91;
      }

      particlesContainer.visible = true;
      particlesContainer.scale.setScalar(1.0);

      // Smoothly tint beaker interior dark-slate (rgba(15, 23, 42, 0.82)) when in Particle X-Ray zoom mode
      xrayTintMesh.scale.y = liquidMesh.scale.y;
      xrayTintMesh.position.y = liquidMesh.position.y;
      xrayTintMat.opacity = THREE.MathUtils.lerp(xrayTintMat.opacity, xray ? 0.82 : 0.0, 0.12);
      xrayTintMesh.visible = xrayTintMat.opacity > 0.01;

      // 3. Update bouncing 3D particles across entire beaker liquid volume
      for (let i = simParticles.length - 1; i >= 0; i--) {
        const p = simParticles[i];
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += dt * 0.8;
        p.mesh.rotation.y += dt * 1.1;

        // Bounce vertically between beaker bottom and liquid surface
        if (p.mesh.position.y > maxParticleY) {
          p.mesh.position.y = maxParticleY;
          p.vel.y = -Math.abs(p.vel.y);
        } else if (p.mesh.position.y < minParticleY) {
          p.mesh.position.y = minParticleY;
          p.vel.y = Math.abs(p.vel.y);
        }

        // Bounce radially inside cylindrical beaker wall
        const px = p.mesh.position.x;
        const pz = p.mesh.position.z;
        const r = Math.hypot(px, pz);
        if (r > maxParticleR && r > 1e-5) {
          const nx = px / r;
          const nz = pz / r;
          p.mesh.position.x = nx * maxParticleR;
          p.mesh.position.z = nz * maxParticleR;
          const dot = p.vel.x * nx + p.vel.z * nz;
          if (dot > 0) {
            p.vel.x -= 2 * dot * nx;
            p.vel.z -= 2 * dot * nz;
          }
        }

        // Weak acid/base dynamic equilibrium subtle pulse
        if (
          (chem.subType === 'weak_acid' || chem.subType === 'weak_base') &&
          (p.role === 'intact' || p.role === 'h3o' || p.role === 'oh')
        ) {
          const pulse = 1 + Math.sin(elapsed * 3.5 + p.flashTimer * 2.5) * 0.12;
          p.mesh.scale.setScalar(pulse);
        }

        // Burst particle absorption animation in buffer mode
        if (p.role === 'burst' && p.life !== undefined) {
          p.life -= dt;
          p.mesh.scale.setScalar(Math.max(0.01, p.life));
          if (p.life <= 0) {
            p.mesh.traverse((o) => {
              if (o instanceof THREE.Mesh && o.material) {
                (o.material as THREE.Material).dispose();
              }
            });
            particlesContainer.remove(p.mesh);
            simParticles.splice(i, 1);
          }
        }
      }

      // 4. Update falling macro droplets & ripple ring
      const surfaceWorldY = benchY + meniscusMesh.position.y;
      for (let i = activeMacroDrops.length - 1; i >= 0; i--) {
        const d = activeMacroDrops[i];
        d.vy -= 5.5 * dt;
        d.mesh.position.y += d.vy * dt;
        if (d.mesh.position.y <= surfaceWorldY) {
          (d.mesh.material as THREE.Material).dispose();
          scene.remove(d.mesh);
          activeMacroDrops.splice(i, 1);
          rippleTimer = 1.0;
          rippleRing.position.set(-0.2, meniscusMesh.position.y + 0.008, 0);
        }
      }

      if (rippleTimer > 0) {
        rippleTimer = Math.max(0, rippleTimer - dt * 1.8);
        const s = 1 + (1 - rippleTimer) * 5.5;
        rippleRing.scale.setScalar(s);
        (rippleRing.material as THREE.MeshBasicMaterial).opacity = rippleTimer * 0.7;
      }

      // 5. Update Litmus paper strip dip animation & wet color
      if (dipAnimProgress >= 0) {
        dipAnimProgress = Math.min(1, dipAnimProgress + dt * 0.7);
        // Dip down into liquid (0->0.45), hold (0.45->0.72), lift to hover just above beaker rim (0.72->1.0)
        const dipBottomY = surfaceWorldY + 0.18;
        let targetHolderY = litmusHoverY;

        if (dipAnimProgress < 0.45) {
          const t = THREE.MathUtils.smoothstep(dipAnimProgress / 0.45, 0, 1);
          targetHolderY = THREE.MathUtils.lerp(litmusHoverY, dipBottomY, t);
        } else if (dipAnimProgress < 0.72) {
          targetHolderY = dipBottomY;
        } else {
          const t = THREE.MathUtils.smoothstep((dipAnimProgress - 0.72) / 0.28, 0, 1);
          targetHolderY = THREE.MathUtils.lerp(dipBottomY, litmusHoverY, t);
        }

        stripHolderGroup.position.y = targetHolderY;

        if (
          !hasReactedInCurrentDip &&
          (dipAnimProgress >= 0.36 || stripHolderGroup.position.y - 0.55 <= surfaceWorldY)
        ) {
          hasReactedInCurrentDip = true;
          // Wet litmus reactions (evaluated once upon touching the solution):
          // Red litmus turns blue when pH >= 7.8, stays red otherwise
          redStripWetMat.color.setHex(eq.pH >= 7.8 ? 0x3b82f6 : 0xef4444);
          // Blue litmus turns red when pH <= 6.2, stays blue otherwise
          blueStripWetMat.color.setHex(eq.pH <= 6.2 ? 0xef4444 : 0x2563eb);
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
      sharedSphereGeo.dispose();
      disposeSceneGraph(scene);
      releaseSharedRenderer(container);
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full min-h-0 select-none" />;
});
