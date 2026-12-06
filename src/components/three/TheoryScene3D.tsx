import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  CPK_COLORS,
  createLabelSprite,
  disposeSceneGraph,
  setupLabEnvironment,
  updateCylinderBond,
} from './threeHelpers';

export type TheoryKey = 'arrhenius' | 'bronsted' | 'lewis';
export type SubReactionKey = 'first' | 'second';

interface TheoryScene3DProps {
  theory: TheoryKey;
  subReaction: SubReactionKey;
  isPlaying: boolean;
  replayTrigger: number;
  showConjugatePairs: boolean;
  resetCameraTrigger: number;
}

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const TheoryScene3D: React.FC<TheoryScene3DProps> = ({
  theory,
  subReaction,
  isPlaying,
  replayTrigger,
  showConjugatePairs,
  resetCameraTrigger,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const showConjugateRef = useRef(showConjugatePairs);
  const animTimeRef = useRef(0);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    showConjugateRef.current = showConjugatePairs;
  }, [showConjugatePairs]);

  useEffect(() => {
    animTimeRef.current = 0;
  }, [replayTrigger, theory, subReaction]);

  useEffect(() => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 1.4, 6.8);
      controlsRef.current.target.set(0, 0.2, 0);
      controlsRef.current.update();
    }
  }, [resetCameraTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    setupLabEnvironment(scene, -1.65);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 6.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.target.set(0, 0.2, 0);
    controlsRef.current = controls;

    // Shared sphere & unit-height cylinder geometry
    const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
    const unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 20);

    const makeAtom = (colorHex: number, radius: number, emissiveHex = 0x000000) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.65,
        clearcoatRoughness: 0.15,
        emissive: emissiveHex,
        emissiveIntensity: emissiveHex ? 0.45 : 0,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.scale.setScalar(radius);
      mesh.castShadow = true;
      return mesh;
    };

    const makeBond = (colorHex = 0x94a3b8, transparent = false) => {
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.3,
        metalness: 0.15,
        transparent,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(unitCylGeo, mat);
      mesh.castShadow = true;
      return mesh;
    };

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Subtle aqueous environment box for Arrhenius & Bronsted
    if (theory === 'arrhenius' || theory === 'bronsted') {
      const waterBoxGeo = new THREE.BoxGeometry(6.8, 3.1, 3.2);
      const waterBoxMat = new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.14,
        roughness: 0.1,
        clearcoat: 0.8,
        depthWrite: false,
      });
      const waterBox = new THREE.Mesh(waterBoxGeo, waterBoxMat);
      waterBox.position.set(0, 0.15, 0);
      stageGroup.add(waterBox);

      const edges = new THREE.EdgesGeometry(waterBoxGeo);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.35,
      });
      const wireframe = new THREE.LineSegments(edges, lineMat);
      wireframe.position.copy(waterBox.position);
      stageGroup.add(wireframe);
    }

    // Dynamic update callback per frame
    let updateFrame: (dt: number, elapsed: number) => void = () => {};

    // =========================================================================
    // CASE 1: ARRHENIUS
    // =========================================================================
    if (theory === 'arrhenius') {
      // Background solvent water molecules gently bobbing
      const bgWaters: { group: THREE.Group; basePos: THREE.Vector3; phase: number }[] = [];
      const bgPositions = [
        new THREE.Vector3(-2.4, 0.9, -0.9),
        new THREE.Vector3(2.4, 0.85, -0.8),
        new THREE.Vector3(-2.1, -0.85, 0.7),
        new THREE.Vector3(2.2, -0.8, 0.8),
      ];
      bgPositions.forEach((pos, idx) => {
        const g = new THREE.Group();
        const o = makeAtom(CPK_COLORS.O, 0.22);
        const h1 = makeAtom(CPK_COLORS.H, 0.14);
        const h2 = makeAtom(CPK_COLORS.H, 0.14);
        h1.position.set(-0.22, 0.16, 0);
        h2.position.set(0.22, 0.16, 0);
        const b1 = makeBond();
        const b2 = makeBond();
        updateCylinderBond(b1, o.position, h1.position, 0.04);
        updateCylinderBond(b2, o.position, h2.position, 0.04);
        g.add(o, h1, h2, b1, b2);
        g.position.copy(pos);
        stageGroup.add(g);
        bgWaters.push({ group: g, basePos: pos.clone(), phase: idx * 1.4 });
      });

      if (subReaction === 'first') {
        // HCl -> H+ + Cl- in H2O
        const hAtom = makeAtom(CPK_COLORS.H, 0.28, 0xf97316);
        const clAtom = makeAtom(CPK_COLORS.Cl, 0.48);
        const bond = makeBond(0x94a3b8, true);

        const hLabel = createLabelSprite('H⁺ (โปรตอน)', {
          borderColor: '#EF4444',
          textColor: '#B91C1C',
        });
        const clLabel = createLabelSprite('Cl⁻ (คลอไรด์ไอออน)', {
          borderColor: '#16A34A',
          textColor: '#15803D',
        });
        const hclLabel = createLabelSprite('HCl(g) ละลายน้ำ', {
          borderColor: '#64748B',
          textColor: '#1E293B',
        });

        // Ion charge glow halos
        const hHalo = new THREE.Mesh(
          new THREE.RingGeometry(0.38, 0.48, 32),
          new THREE.MeshBasicMaterial({
            color: 0xef4444,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
          })
        );
        const clHalo = new THREE.Mesh(
          new THREE.RingGeometry(0.6, 0.72, 32),
          new THREE.MeshBasicMaterial({
            color: 0x16a34a,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
          })
        );

        stageGroup.add(hAtom, clAtom, bond, hLabel, clLabel, hclLabel, hHalo, clHalo);

        updateFrame = (_dt, elapsed) => {
          const cycle = (animTimeRef.current % 6.5) / 6.5;
          const split = smoothStep(0.18, 0.62, cycle);
          const bob = Math.sin(elapsed * 2.2) * 0.05;

          const hPos = new THREE.Vector3(
            THREE.MathUtils.lerp(-0.42, -1.65, split),
            0.2 + bob,
            0
          );
          const clPos = new THREE.Vector3(
            THREE.MathUtils.lerp(0.42, 1.55, split),
            0.2 - bob,
            0
          );

          hAtom.position.copy(hPos);
          clAtom.position.copy(clPos);
          updateCylinderBond(bond, hPos, clPos, 0.075 * (1 - split * 0.85));
          (bond.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 1 - split * 1.4);
          bond.visible = split < 0.72;

          hclLabel.position.set(0, 1.15, 0);
          hclLabel.material.opacity = 1 - split;
          hclLabel.visible = split < 0.55;

          hLabel.position.set(hPos.x, hPos.y + 0.78, 0);
          clLabel.position.set(clPos.x, clPos.y + 0.92, 0);
          hLabel.material.opacity = split;
          clLabel.material.opacity = split;
          hLabel.visible = split > 0.25;
          clLabel.visible = split > 0.25;

          hHalo.position.copy(hPos);
          clHalo.position.copy(clPos);
          hHalo.lookAt(camera.position);
          clHalo.lookAt(camera.position);
          (hHalo.material as THREE.MeshBasicMaterial).opacity = split * 0.7;
          (clHalo.material as THREE.MeshBasicMaterial).opacity = split * 0.6;

          bgWaters.forEach((w) => {
            w.group.position.y = w.basePos.y + Math.sin(elapsed * 1.6 + w.phase) * 0.08;
            w.group.rotation.z = Math.sin(elapsed * 0.9 + w.phase) * 0.15;
          });
        };
      } else {
        // NaOH -> Na+ + OH- in H2O
        const naAtom = makeAtom(CPK_COLORS.Na, 0.44);
        const oAtom = makeAtom(CPK_COLORS.O, 0.38);
        const hAtom = makeAtom(CPK_COLORS.H, 0.24);
        const ohBond = makeBond(0x94a3b8, false);
        const ionicBond = makeBond(0xcbd5e1, true);

        const naohLabel = createLabelSprite('NaOH(s) ในน้ำ', {
          borderColor: '#64748B',
          textColor: '#1E293B',
        });
        const naLabel = createLabelSprite('Na⁺ (โซเดียมไอออน)', {
          borderColor: '#8B5CF6',
          textColor: '#6D28D9',
        });
        const ohLabel = createLabelSprite('OH⁻ (ไฮดรอกไซด์ไอออน)', {
          borderColor: '#2563EB',
          textColor: '#1D4ED8',
        });

        const ohHalo = new THREE.Mesh(
          new THREE.RingGeometry(0.58, 0.7, 32),
          new THREE.MeshBasicMaterial({
            color: 0x2563eb,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
          })
        );

        stageGroup.add(naAtom, oAtom, hAtom, ohBond, ionicBond, naohLabel, naLabel, ohLabel, ohHalo);

        updateFrame = (_dt, elapsed) => {
          const cycle = (animTimeRef.current % 6.5) / 6.5;
          const split = smoothStep(0.18, 0.62, cycle);
          const bob = Math.sin(elapsed * 2.2) * 0.05;

          const naPos = new THREE.Vector3(
            THREE.MathUtils.lerp(-0.48, -1.65, split),
            0.2 + bob,
            0
          );
          const oPos = new THREE.Vector3(
            THREE.MathUtils.lerp(0.38, 1.38, split),
            0.2 - bob,
            0
          );
          const hPos = new THREE.Vector3(oPos.x + 0.56, oPos.y + 0.22, 0);

          naAtom.position.copy(naPos);
          oAtom.position.copy(oPos);
          hAtom.position.copy(hPos);

          updateCylinderBond(ohBond, oPos, hPos, 0.068);
          updateCylinderBond(ionicBond, naPos, oPos, 0.055);
          (ionicBond.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 1 - split * 1.5);
          ionicBond.visible = split < 0.65;

          naohLabel.position.set(0, 1.15, 0);
          naohLabel.material.opacity = 1 - split;
          naohLabel.visible = split < 0.5;

          naLabel.position.set(naPos.x, naPos.y + 0.88, 0);
          ohLabel.position.set(oPos.x + 0.2, oPos.y + 0.88, 0);
          naLabel.material.opacity = split;
          ohLabel.material.opacity = split;
          naLabel.visible = split > 0.25;
          ohLabel.visible = split > 0.25;

          ohHalo.position.set(oPos.x + 0.22, oPos.y + 0.08, 0);
          ohHalo.lookAt(camera.position);
          (ohHalo.material as THREE.MeshBasicMaterial).opacity = split * 0.65;

          bgWaters.forEach((w) => {
            w.group.position.y = w.basePos.y + Math.sin(elapsed * 1.6 + w.phase) * 0.08;
          });
        };
      }
    }

    // =========================================================================
    // CASE 2: BRØNSTED-LOWRY & CONJUGATE PAIRS
    // =========================================================================
    else if (theory === 'bronsted') {
      // Conjugate glow rings on floor/behind molecules
      const pair1RingMat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      const pair2RingMat = new THREE.MeshBasicMaterial({
        color: 0x0284c7,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      const leftRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.12, 48), pair1RingMat);
      const rightRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.02, 48), pair2RingMat);
      stageGroup.add(leftRing, rightRing);

      // Proton trajectory arc curve
      const arcPoints: THREE.Vector3[] = [];
      for (let i = 0; i <= 32; i++) {
        const u = i / 32;
        arcPoints.push(
          new THREE.Vector3(
            THREE.MathUtils.lerp(-0.65, 1.05, u),
            0.25 + Math.sin(u * Math.PI) * 0.72,
            0
          )
        );
      }
      const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
      const arcLine = new THREE.Line(
        arcGeo,
        new THREE.LineDashedMaterial({
          color: 0xf59e0b,
          dashSize: 0.14,
          gapSize: 0.08,
          transparent: true,
          opacity: 0.75,
        })
      );
      arcLine.computeLineDistances();
      stageGroup.add(arcLine);

      if (subReaction === 'first') {
        // CH3COOH + H2O <=> CH3COO- + H3O+
        const acetateGroup = new THREE.Group();
        const cMethyl = makeAtom(CPK_COLORS.C, 0.34);
        cMethyl.position.set(-0.78, -0.1, 0);
        const hM1 = makeAtom(CPK_COLORS.H, 0.2);
        hM1.position.set(-1.18, 0.34, 0.28);
        const hM2 = makeAtom(CPK_COLORS.H, 0.2);
        hM2.position.set(-1.18, -0.45, 0.32);
        const hM3 = makeAtom(CPK_COLORS.H, 0.2);
        hM3.position.set(-1.12, -0.12, -0.52);

        const cCarb = makeAtom(CPK_COLORS.C, 0.34);
        cCarb.position.set(0, 0.05, 0);
        const oDouble = makeAtom(CPK_COLORS.O, 0.33);
        oDouble.position.set(0.12, 0.72, 0);
        const oHydroxyl = makeAtom(CPK_COLORS.O, 0.35);
        oHydroxyl.position.set(0.62, -0.28, 0);

        const bCC = makeBond();
        updateCylinderBond(bCC, cMethyl.position, cCarb.position, 0.065);
        const bCO1 = makeBond();
        updateCylinderBond(bCO1, cCarb.position, oDouble.position, 0.075);
        const bCO2 = makeBond();
        updateCylinderBond(bCO2, cCarb.position, oHydroxyl.position, 0.065);
        [hM1, hM2, hM3].forEach((hm) => {
          const b = makeBond();
          updateCylinderBond(b, cMethyl.position, hm.position, 0.05);
          acetateGroup.add(b);
        });

        acetateGroup.add(cMethyl, hM1, hM2, hM3, cCarb, oDouble, oHydroxyl, bCC, bCO1, bCO2);
        acetateGroup.position.set(-1.55, 0.15, 0);
        stageGroup.add(acetateGroup);

        // H2O on right
        const waterGroup = new THREE.Group();
        const oWater = makeAtom(CPK_COLORS.O, 0.37);
        const hW1 = makeAtom(CPK_COLORS.H, 0.22);
        hW1.position.set(0.46, 0.34, 0.24);
        const hW2 = makeAtom(CPK_COLORS.H, 0.22);
        hW2.position.set(0.46, -0.34, -0.22);
        const bW1 = makeBond();
        const bW2 = makeBond();
        updateCylinderBond(bW1, oWater.position, hW1.position, 0.058);
        updateCylinderBond(bW2, oWater.position, hW2.position, 0.058);
        waterGroup.add(oWater, hW1, hW2, bW1, bW2);
        waterGroup.position.set(1.65, 0.15, 0);
        stageGroup.add(waterGroup);

        // Moving Proton H+
        const proton = makeAtom(CPK_COLORS.H, 0.25, 0xf59e0b);
        const protonLabel = createLabelSprite('H⁺ (โปรตอน)', {
          bgColor: 'rgba(254, 243, 199, 0.96)',
          borderColor: '#F59E0B',
          textColor: '#B45309',
          scale: 0.88,
        });
        const oldBond = makeBond(0xf59e0b, true);
        const newBond = makeBond(0xf59e0b, true);

        const leftLabelAcid = createLabelSprite('CH₃COOH (กรด)', {
          borderColor: '#F43F5E',
          textColor: '#BE123C',
        });
        const leftLabelConj = createLabelSprite('CH₃COO⁻ (คู่เบส)', {
          borderColor: '#F43F5E',
          textColor: '#BE123C',
        });
        const rightLabelBase = createLabelSprite('H₂O (เบส)', {
          borderColor: '#0284C7',
          textColor: '#0369A1',
        });
        const rightLabelConj = createLabelSprite('H₃O⁺ (คู่กรด)', {
          borderColor: '#0284C7',
          textColor: '#0369A1',
        });

        stageGroup.add(
          proton,
          protonLabel,
          oldBond,
          newBond,
          leftLabelAcid,
          leftLabelConj,
          rightLabelBase,
          rightLabelConj
        );

        updateFrame = (_dt, elapsed) => {
          // Reversible cycle: forward 0->0.5, backward 0.5->1.0
          const raw = (animTimeRef.current % 9.0) / 9.0;
          const t =
            raw < 0.5
              ? smoothStep(0.12, 0.42, raw)
              : 1 - smoothStep(0.62, 0.92, raw);

          const bob = Math.sin(elapsed * 2.0) * 0.04;
          acetateGroup.position.y = 0.15 + bob;
          waterGroup.position.y = 0.15 - bob;

          const startProton = new THREE.Vector3(-1.55 + 0.62 + 0.48, 0.15 - 0.28 + 0.22 + bob, 0);
          const endProton = new THREE.Vector3(1.65 - 0.52, 0.15 + 0.12 - bob, 0);

          const pPos = new THREE.Vector3().lerpVectors(startProton, endProton, t);
          pPos.y += Math.sin(t * Math.PI) * 0.72;
          proton.position.copy(pPos);

          protonLabel.position.set(pPos.x, pPos.y + 0.52, 0);
          protonLabel.visible = t > 0.06 && t < 0.94;

          const donorO = new THREE.Vector3(-1.55 + 0.62, 0.15 - 0.28 + bob, 0);
          const acceptorO = new THREE.Vector3(1.65, 0.15 - bob, 0);

          updateCylinderBond(oldBond, donorO, pPos, 0.055);
          oldBond.visible = t < 0.35;
          (oldBond.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 1 - t * 2.8);

          updateCylinderBond(newBond, acceptorO, pPos, 0.055);
          newBond.visible = t > 0.65;
          (newBond.material as THREE.MeshStandardMaterial).opacity = Math.max(0, (t - 0.65) * 2.8);

          leftLabelAcid.position.set(-1.7, 1.32, 0);
          leftLabelConj.position.set(-1.7, 1.32, 0);
          leftLabelAcid.visible = t < 0.5;
          leftLabelConj.visible = t >= 0.5;

          rightLabelBase.position.set(1.65, 1.32, 0);
          rightLabelConj.position.set(1.65, 1.32, 0);
          rightLabelBase.visible = t < 0.5;
          rightLabelConj.visible = t >= 0.5;

          leftRing.position.set(-1.65, 0.15 + bob, -0.15);
          rightRing.position.set(1.65, 0.15 - bob, -0.15);
          leftRing.lookAt(camera.position);
          rightRing.lookAt(camera.position);
          pair1RingMat.opacity = showConjugateRef.current ? 0.65 : 0;
          pair2RingMat.opacity = showConjugateRef.current ? 0.65 : 0;
        };
      } else {
        // NH3 + H2O <=> NH4+ + OH- (H+ moves from right H2O to left NH3!)
        const nh3Group = new THREE.Group();
        const nAtom = makeAtom(CPK_COLORS.N, 0.39);
        const hN1 = makeAtom(CPK_COLORS.H, 0.22);
        hN1.position.set(-0.44, 0.35, 0.24);
        const hN2 = makeAtom(CPK_COLORS.H, 0.22);
        hN2.position.set(-0.44, -0.35, 0.24);
        const hN3 = makeAtom(CPK_COLORS.H, 0.22);
        hN3.position.set(-0.32, 0.0, -0.5);
        [hN1, hN2, hN3].forEach((hn) => {
          const b = makeBond();
          updateCylinderBond(b, nAtom.position, hn.position, 0.058);
          nh3Group.add(b);
        });
        nh3Group.add(nAtom, hN1, hN2, hN3);
        nh3Group.position.set(-1.55, 0.15, 0);
        stageGroup.add(nh3Group);

        const waterGroup = new THREE.Group();
        const oWater = makeAtom(CPK_COLORS.O, 0.37);
        const hKeep = makeAtom(CPK_COLORS.H, 0.22);
        hKeep.position.set(0.5, 0.25, 0);
        const bKeep = makeBond();
        updateCylinderBond(bKeep, oWater.position, hKeep.position, 0.058);
        waterGroup.add(oWater, hKeep, bKeep);
        waterGroup.position.set(1.65, 0.15, 0);
        stageGroup.add(waterGroup);

        const proton = makeAtom(CPK_COLORS.H, 0.25, 0xf59e0b);
        const protonLabel = createLabelSprite('H⁺ (โปรตอน)', {
          bgColor: 'rgba(254, 243, 199, 0.96)',
          borderColor: '#F59E0B',
          textColor: '#B45309',
          scale: 0.88,
        });
        const oldBond = makeBond(0xf59e0b, true);
        const newBond = makeBond(0xf59e0b, true);

        const leftLabelBase = createLabelSprite('NH₃ (เบส)', {
          borderColor: '#0284C7',
          textColor: '#0369A1',
        });
        const leftLabelConj = createLabelSprite('NH₄⁺ (คู่กรด)', {
          borderColor: '#0284C7',
          textColor: '#0369A1',
        });
        const rightLabelAcid = createLabelSprite('H₂O (กรด)', {
          borderColor: '#F43F5E',
          textColor: '#BE123C',
        });
        const rightLabelConj = createLabelSprite('OH⁻ (คู่เบส)', {
          borderColor: '#F43F5E',
          textColor: '#BE123C',
        });

        stageGroup.add(
          proton,
          protonLabel,
          oldBond,
          newBond,
          leftLabelBase,
          leftLabelConj,
          rightLabelAcid,
          rightLabelConj
        );

        updateFrame = (_dt, elapsed) => {
          const raw = (animTimeRef.current % 9.0) / 9.0;
          const t =
            raw < 0.5
              ? smoothStep(0.12, 0.42, raw)
              : 1 - smoothStep(0.62, 0.92, raw);

          const bob = Math.sin(elapsed * 2.0) * 0.04;
          nh3Group.position.y = 0.15 + bob;
          waterGroup.position.y = 0.15 - bob;

          const startProton = new THREE.Vector3(1.65 - 0.5, 0.15 + 0.18 - bob, 0);
          const endProton = new THREE.Vector3(-1.55 + 0.52, 0.15 + 0.06 + bob, 0);

          const pPos = new THREE.Vector3().lerpVectors(startProton, endProton, t);
          pPos.y += Math.sin(t * Math.PI) * 0.72;
          proton.position.copy(pPos);

          protonLabel.position.set(pPos.x, pPos.y + 0.52, 0);
          protonLabel.visible = t > 0.06 && t < 0.94;

          const donorO = new THREE.Vector3(1.65, 0.15 - bob, 0);
          const acceptorN = new THREE.Vector3(-1.55, 0.15 + bob, 0);

          updateCylinderBond(oldBond, donorO, pPos, 0.055);
          oldBond.visible = t < 0.35;
          (oldBond.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 1 - t * 2.8);

          updateCylinderBond(newBond, acceptorN, pPos, 0.055);
          newBond.visible = t > 0.65;
          (newBond.material as THREE.MeshStandardMaterial).opacity = Math.max(0, (t - 0.65) * 2.8);

          leftLabelBase.position.set(-1.55, 1.32, 0);
          leftLabelConj.position.set(-1.55, 1.32, 0);
          leftLabelBase.visible = t < 0.5;
          leftLabelConj.visible = t >= 0.5;

          rightLabelAcid.position.set(1.65, 1.32, 0);
          rightLabelConj.position.set(1.65, 1.32, 0);
          rightLabelAcid.visible = t < 0.5;
          rightLabelConj.visible = t >= 0.5;

          leftRing.position.set(-1.55, 0.15 + bob, -0.15);
          rightRing.position.set(1.65, 0.15 - bob, -0.15);
          leftRing.lookAt(camera.position);
          rightRing.lookAt(camera.position);
          // Match blue to NH3/NH4+ and rose to H2O/OH-
          pair1RingMat.color.setHex(0x0284c7);
          pair2RingMat.color.setHex(0xf43f5e);
          pair1RingMat.opacity = showConjugateRef.current ? 0.65 : 0;
          pair2RingMat.opacity = showConjugateRef.current ? 0.65 : 0;
        };
      }
    }

    // =========================================================================
    // CASE 3: LEWIS (NH3 + BF3 -> H3N-BF3 coordinate covalent bond)
    // =========================================================================
    else {
      // NH3 (Lewis Base) on left
      const nh3Group = new THREE.Group();
      const nAtom = makeAtom(CPK_COLORS.N, 0.42);
      const hOffsets = [
        new THREE.Vector3(-0.38, 0.48, 0.25),
        new THREE.Vector3(-0.38, -0.46, 0.28),
        new THREE.Vector3(-0.38, -0.02, -0.52),
      ];
      hOffsets.forEach((off) => {
        const h = makeAtom(CPK_COLORS.H, 0.23);
        h.position.copy(off);
        const b = makeBond();
        updateCylinderBond(b, new THREE.Vector3(0, 0, 0), off, 0.06);
        nh3Group.add(h, b);
      });

      // Glowing cyan lone pair orbital + 2 electron spheres
      const lobeGeo = new THREE.SphereGeometry(0.28, 24, 24);
      lobeGeo.scale(1.35, 0.75, 0.75);
      const lobeMat = new THREE.MeshPhysicalMaterial({
        color: 0x06b6d4,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.42,
        roughness: 0.1,
      });
      const lonePairLobe = new THREE.Mesh(lobeGeo, lobeMat);
      lonePairLobe.position.set(0.48, 0, 0);

      const e1 = makeAtom(CPK_COLORS.LonePair, 0.085, 0x22d3ee);
      const e2 = makeAtom(CPK_COLORS.LonePair, 0.085, 0x22d3ee);
      e1.position.set(0.52, 0.11, 0);
      e2.position.set(0.52, -0.11, 0);

      nh3Group.add(nAtom, lonePairLobe, e1, e2);
      stageGroup.add(nh3Group);

      // BF3 (Lewis Acid) on right - dynamically puckers from planar sp2 to tetrahedral sp3!
      const bf3Group = new THREE.Group();
      const bAtom = makeAtom(CPK_COLORS.B, 0.4);
      const fAtoms: THREE.Mesh[] = [];
      const bfBonds: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const f = makeAtom(CPK_COLORS.F, 0.31);
        const bond = makeBond();
        fAtoms.push(f);
        bfBonds.push(bond);
        bf3Group.add(f, bond);
      }

      // Empty orbital ring indicator on Boron before bonding
      const emptyOrbital = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.025, 16, 32),
        new THREE.MeshBasicMaterial({
          color: 0xf472b6,
          transparent: true,
          opacity: 0.75,
        })
      );
      emptyOrbital.rotation.y = Math.PI / 2;
      emptyOrbital.position.set(-0.46, 0, 0);
      bf3Group.add(bAtom, emptyOrbital);
      stageGroup.add(bf3Group);

      // Coordinate covalent bond cylinder (glowing cyan)
      const coordBond = makeBond(0x06b6d4, true);
      (coordBond.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(0x0891b2);
      (coordBond.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.6;
      stageGroup.add(coordBond);

      const nh3Label = createLabelSprite('NH₃ (เบสลิวอิส: ให้คู่อิเล็กตรอน)', {
        borderColor: '#0284C7',
        textColor: '#0369A1',
      });
      const bf3Label = createLabelSprite('BF₃ (กรดลิวอิส: รับคู่อิเล็กตรอน)', {
        borderColor: '#EC4899',
        textColor: '#BE185D',
      });
      const adductLabel = createLabelSprite('H₃N → BF₃ (พันธะโคออร์ดิเนตโควาเลนต์)', {
        bgColor: 'rgba(236, 254, 255, 0.96)',
        borderColor: '#06B6D4',
        textColor: '#0E7490',
      });
      stageGroup.add(nh3Label, bf3Label, adductLabel);

      updateFrame = (_dt, elapsed) => {
        const cycle = (animTimeRef.current % 7.5) / 7.5;
        const bondT = smoothStep(0.18, 0.62, cycle);
        const pulse = 1 + Math.sin(elapsed * 4.5) * 0.08;

        const nX = THREE.MathUtils.lerp(-1.75, -0.58, bondT);
        const bX = THREE.MathUtils.lerp(1.75, 0.58, bondT);

        nh3Group.position.set(nX, 0.2, 0);
        bf3Group.position.set(bX, 0.2, 0);

        // Animate F atoms puckering rightwards from x=0 (planar) to x=+0.34 (tetrahedral)
        const fLen = 0.78;
        const puckerX = THREE.MathUtils.lerp(0.0, 0.34, bondT);
        const radialR = Math.sqrt(fLen * fLen - puckerX * puckerX);
        for (let i = 0; i < 3; i++) {
          const angle = (i * 2 * Math.PI) / 3 + elapsed * 0.25;
          const fPos = new THREE.Vector3(
            puckerX,
            Math.cos(angle) * radialR,
            Math.sin(angle) * radialR
          );
          fAtoms[i].position.copy(fPos);
          updateCylinderBond(bfBonds[i], new THREE.Vector3(0, 0, 0), fPos, 0.062);
        }

        // Orbiting lone pair electrons settle into shared coordinate bond midpoint
        const eSpin = elapsed * 3.5;
        const eSpread = THREE.MathUtils.lerp(0.13, 0.09, bondT);
        const eLocalX = THREE.MathUtils.lerp(0.52, 0.58, bondT);
        e1.position.set(eLocalX, Math.cos(eSpin) * eSpread, Math.sin(eSpin) * eSpread);
        e2.position.set(eLocalX, -Math.cos(eSpin) * eSpread, -Math.sin(eSpin) * eSpread);
        lonePairLobe.scale.set(1.35 * pulse, 0.75, 0.75);
        lonePairLobe.position.x = THREE.MathUtils.lerp(0.48, 0.58, bondT);

        (emptyOrbital.material as THREE.MeshBasicMaterial).opacity = (1 - bondT) * 0.8;
        emptyOrbital.scale.setScalar(pulse);

        const worldN = new THREE.Vector3(nX, 0.2, 0);
        const worldB = new THREE.Vector3(bX, 0.2, 0);
        updateCylinderBond(coordBond, worldN, worldB, 0.085);
        coordBond.visible = bondT > 0.35;
        (coordBond.material as THREE.MeshStandardMaterial).opacity = Math.max(
          0,
          (bondT - 0.35) / 0.65
        );

        nh3Label.position.set(nX - 0.2, 1.38, 0);
        bf3Label.position.set(bX + 0.2, 1.38, 0);
        nh3Label.visible = bondT < 0.7;
        bf3Label.visible = bondT < 0.7;

        adductLabel.position.set(0, 1.42, 0);
        adductLabel.visible = bondT >= 0.7;
      };
    }

    // ResizeObserver for crisp responsive viewport
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (isPlayingRef.current) {
        animTimeRef.current += dt;
      }

      updateFrame(dt, elapsed);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeSceneGraph(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theory, subReaction]);

  return <div ref={containerRef} className="w-full h-full min-h-[420px] select-none" />;
};
