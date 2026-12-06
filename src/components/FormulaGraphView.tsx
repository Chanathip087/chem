import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, X } from 'lucide-react';
import { SciText } from './SciNotation';

interface GraphNodeData {
  id: string;
  label: string;
  category: string;
  formula: string;
  summary: string;
  examTip: string;
  isCore?: boolean;
  initX: number;
  initY: number;
}

interface SimNode extends GraphNodeData {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hoverLerp: number;
}

interface GraphEdge {
  source: string;
  target: string;
}

const NODES_DATA: GraphNodeData[] = [
  {
    id: 'core',
    label: 'สมดุลกรด-เบส (Kw)',
    category: 'แกนกลางสมดุลน้ำ',
    formula: 'Kw = [H₃O⁺][OH⁻] = 1.0 × 10⁻¹⁴',
    summary:
      'น้ำบริสุทธิ์เกิดการแตกตัวได้เองเล็กน้อยเป็นไฮโดรเนียมไอออน (H₃O⁺) และไฮดรอกไซด์ไอออน (OH⁻) ที่อุณหภูมิ 25°C ค่าคงที่การแตกตัวของน้ำ Kw มีค่าคงที่เสมอเท่ากับ 1.0 × 10⁻¹⁴ ใช้เชื่อมโยงความเข้มข้นของกรดและเบสในสารละลายน้ำทุกชนิด',
    examTip:
      'ปฏิกิริยาการแตกตัวของน้ำเป็นปฏิกิริยาดูดความร้อน เมื่ออุณหภูมิสูงขึ้น ค่า Kw จะเพิ่มขึ้น ทำให้ค่า pH ของน้ำบริสุทธิ์ลดลงต่ำกว่า 7 แต่ยังคงมีสมบัติเป็นกลางเสมอเพราะ [H₃O⁺] = [OH⁻]',
    isCore: true,
    initX: 0,
    initY: 0,
  },
  {
    id: 'theory',
    label: 'ทฤษฎีกรด-เบส',
    category: 'นิยามพื้นฐาน',
    formula: 'อาร์เรเนียส • เบรินสเตด-ลาวรี • ลิวอิส',
    summary:
      'วิวัฒนาการของนิยามกรด-เบสเริ่มจากอาร์เรเนียส (แตกตัวในน้ำให้ H⁺/OH⁻) ขยายสู่เบรินสเตด-ลาวรี (ให้/รับโปรตอน H⁺ และเกิดคู่กรด-เบส) และครอบคลุมกว้างที่สุดด้วยทฤษฎีลิวอิส (รับ/ให้คู่อิเล็กตรอนโดดเดี่ยวสร้างพันธะโคออร์ดิเนตโควาเลนต์)',
    examTip:
      'การหาคู่กรด-เบสตามเบรินสเตด-ลาวรี: คู่กรดจะมี H⁺ มากกว่าคู่เบสของมันอยู่ 1 อะตอมเสมอ เช่น H₂CO₃ / HCO₃⁻ และสารแอมโฟเทอริก (เช่น H₂O, HCO₃⁻) เป็นได้ทั้งกรดและเบส',
    initX: -165,
    initY: -125,
  },
  {
    id: 'ph',
    label: 'pH & pOH',
    category: 'มาตรวัดความเป็นกรด-เบส',
    formula: 'pH = −log[H₃O⁺] | pH + pOH = 14',
    summary:
      'มาตราส่วนลอการิทึมสำหรับบอกความเป็นกรด-เบสของสารละลายเจือจาง ที่ 25°C สารละลายกรดมี pH < 7 กลางมี pH = 7 และเบสมี pH > 7 โดยมี [H₃O⁺] = 10⁻ᵖᴴ และ [OH⁻] = 10⁻ᵖᴼᴴ',
    examTip:
      'จำแม่น: หากความเข้มข้น [H₃O⁺] เปลี่ยนไป 10 เท่า ค่า pH จะเปลี่ยนไป 1 หน่วยเสมอ และถ้าโจทย์ให้เบสแก่/เบสอ่อน ให้คำนวณ pOH จาก [OH⁻] ก่อนแล้วค่อยลบออกจาก 14',
    initX: 170,
    initY: -120,
  },
  {
    id: 'strong',
    label: 'กรดแก่ / เบสแก่',
    category: 'การแตกตัวสมบูรณ์ 100%',
    formula: '[H₃O⁺] = a · Cกรด | [OH⁻] = b · Cเบส',
    summary:
      'กรดแก่ (HCl, HBr, HI, HNO₃, HClO₄, H₂SO₄ ขั้นแรก) และเบสแก่ (ไฮดรอกไซด์หมู่ 1 และหมู่ 2 เช่น NaOH, KOH, Ba(OH)₂) แตกตัวเป็นไอออนได้สมบูรณ์ 100% ในน้ำ ไม่มีสมดุลย้อนกลับ',
    examTip:
      'ระวังจำนวนโปรตอน/ไฮดรอกไซด์ที่แตกตัวได้ (ค่า a, b) เช่น Ba(OH)₂ เข้มข้น 0.05 M จะให้ [OH⁻] = 2 × 0.05 = 0.10 M (pOH = 1, pH = 13)',
    initX: 245,
    initY: -10,
  },
  {
    id: 'weak',
    label: 'กรดอ่อน / เบสอ่อน',
    category: 'สมดุลการแตกตัวบางส่วน',
    formula: '[H₃O⁺] = √(Kₐ · C) | [OH⁻] = √(K_b · C)',
    summary:
      'กรดอ่อน (เช่น CH₃COOH, HF) และเบสอ่อน (เช่น NH₃) แตกตัวในน้ำได้เพียงบางส่วน เกิดภาวะสมดุลไดนามิก โดยมีค่าคงที่การแตกตัว Kₐ และ K_b เป็นตัวบอกความแรงของกรด-เบสอ่อน (ค่ามาก = แตกตัวได้ดี)',
    examTip:
      'ใช้สูตรลัด √(Kₐ·C) ได้เมื่อ C / Kₐ > 1,000 (หรือแตกตัวน้อยกว่า 5%) หากค่าน้อยกว่านี้ต้องแก้สมการกำลังสองแม่นยำ: x = (−Kₐ + √(Kₐ² + 4KₐC)) / 2',
    initX: -35,
    initY: -145,
  },
  {
    id: 'percent',
    label: 'ร้อยละการแตกตัว',
    category: 'อัตราส่วนการแตกตัว',
    formula: '% การแตกตัว = ([H₃O⁺] / C) × 100',
    summary:
      'แสดงสัดส่วนของโมเลกุลกรดอ่อนหรือเบสอ่อนที่แตกตัวเป็นไอออนเทียบกับความเข้มข้นเริ่มต้น สามารถประมาณค่าได้จาก % การแตกตัว ≈ √(Kₐ / C) × 100 สำหรับกรดอ่อน',
    examTip:
      'ข้อสอบออกบ่อยมาก: เมื่อเติมน้ำเจือจางกรดอ่อน (C ลดลง) ค่า Kₐ คงที่ ร้อยละการแตกตัวจะ "เพิ่มขึ้น" แต่ความเข้มข้น [H₃O⁺] สุทธิลดลง ทำให้ pH เพิ่มขึ้นเข้าใกล้ 7',
    initX: -120,
    initY: -245,
  },
  {
    id: 'salt',
    label: 'ไฮโดรลิซิสของเกลือ',
    category: 'ปฏิกิริยาไอออนกับน้ำ',
    formula: 'Kₕ = Kw / Kₐ หรือ Kw / K_b',
    summary:
      'เกลือที่เกิดจากกรดอ่อนหรือเบสอ่อนเมื่อละลายน้ำ ไอออนที่เป็นคู่กรด/คู่เบสของสารอ่อนจะทำปฏิกิริยากับน้ำ (ไฮโดรลิซิส) ทำให้สารละลายมีฤทธิ์เป็นกรด (เกลือกรด เช่น NH₄Cl) หรือเป็นเบส (เกลือเบส เช่น CH₃COONa)',
    examTip:
      'จำหลักง่ายๆ "ฝั่งไหนแก่ ให้ฤทธิ์ตามฝั่งนั้น": กรดแก่+เบสแก่ → กลาง (pH = 7), กรดแก่+เบสอ่อน → เกลือกรด (pH < 7), กรดอ่อน+เบสแก่ → เกลือเบส (pH > 7)',
    initX: -15,
    initY: 165,
  },
  {
    id: 'buffer',
    label: 'สารละลายบัฟเฟอร์',
    category: 'ระบบควบคุมค่า pH',
    formula: 'pH = pKₐ + log([เกลือ] / [กรดอ่อน])',
    summary:
      'สารละลายผสมระหว่างกรดอ่อนกับคู่เบส (หรือเบสอ่อนกับคู่กรด) ที่สามารถต้านทานการเปลี่ยนแปลงค่า pH เมื่อเติมกรดแก่หรือเบสแก่ลงไปเล็กน้อย เช่น ระบบบัฟเฟอร์ H₂CO₃ / HCO₃⁻ ในเลือดมนุษย์',
    examTip:
      'บัฟเฟอร์จะมีประสิทธิภาพควบคุม pH สูงสุดเมื่อ [เกลือ] = [กรดอ่อน] (จะได้ pH = pKₐ) และสามารถใช้ "จำนวนโมล" แทนความเข้มข้นในสูตรได้เลยเพราะอยู่ในปริมาตรรวมเดียวกัน',
    initX: -190,
    initY: 95,
  },
  {
    id: 'titration',
    label: 'การไทเทรต & อินดิเคเตอร์',
    category: 'การวิเคราะห์เชิงปริมาณ',
    formula: 'a · C₁V₁ = b · C₂V₂',
    summary:
      'กระบวนการหาความเข้มข้นของสารตัวอย่างโดยทำปฏิกิริยาสะเทินกับสารละลายมาตรฐานจนถึงจุดสมมูล (Equivalence Point) และอาศัยการเปลี่ยนสีของอินดิเคเตอร์เพื่อบอกจุดยุติ (Endpoint)',
    examTip:
      'เลือกอินดิเคเตอร์ให้ครอบคลุม pH ณ จุดสมมูล: กรดแก่+เบสแก่ (pH = 7 → โบรโมไทมอลบลู/ฟีนอล์ฟทาลีน), กรดอ่อน+เบสแก่ (pH > 7 → ฟีนอล์ฟทาลีน), กรดแก่+เบสอ่อน (pH < 7 → เมทิลออเรนจ์)',
    initX: 165,
    initY: 120,
  },
];

const EDGES: GraphEdge[] = [
  { source: 'core', target: 'theory' },
  { source: 'core', target: 'ph' },
  { source: 'core', target: 'weak' },
  { source: 'core', target: 'salt' },
  { source: 'core', target: 'titration' },
  { source: 'theory', target: 'weak' },
  { source: 'theory', target: 'buffer' },
  { source: 'ph', target: 'strong' },
  { source: 'ph', target: 'weak' },
  { source: 'strong', target: 'titration' },
  { source: 'weak', target: 'percent' },
  { source: 'weak', target: 'salt' },
  { source: 'weak', target: 'buffer' },
  { source: 'salt', target: 'titration' },
  { source: 'buffer', target: 'titration' },
];

const MIN_SCALE = 0.45;
const MAX_SCALE = 2.6;

function createInitialNodes(): SimNode[] {
  return NODES_DATA.map((n) => ({
    ...n,
    x: n.initX,
    y: n.initY,
    vx: 0,
    vy: 0,
    hoverLerp: 0,
  }));
}

export const FormulaGraphView: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [cursorStyle, setCursorStyle] = useState<'grab' | 'grabbing' | 'pointer'>('grab');

  // Mutable simulation & camera refs for 60fps canvas rendering
  const nodesRef = useRef<SimNode[]>(createInitialNodes());
  const cameraRef = useRef({ x: 0, y: 0, scale: 1 });
  const hoveredIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const sizeRef = useRef({ width: 800, height: 560 });

  // Pointer & pinch tracking
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStateRef = useRef<{
    mode: 'none' | 'node' | 'pan' | 'pinch';
    nodeId: string | null;
    startScreenX: number;
    startScreenY: number;
    lastScreenX: number;
    lastScreenY: number;
    movedDist: number;
    lastPinchDist: number;
    lastPinchMidX: number;
    lastPinchMidY: number;
  }>({
    mode: 'none',
    nodeId: null,
    startScreenX: 0,
    startScreenY: 0,
    lastScreenX: 0,
    lastScreenY: 0,
    movedDist: 0,
    lastPinchDist: 0,
    lastPinchMidX: 0,
    lastPinchMidY: 0,
  });

  // Precompute adjacency map for O(1) neighbor lookup
  const adjacencyMap = useMemo(() => {
    const map = new Map<string, Set<string>>();
    NODES_DATA.forEach((n) => map.set(n.id, new Set()));
    EDGES.forEach(({ source, target }) => {
      map.get(source)?.add(target);
      map.get(target)?.add(source);
    });
    return map;
  }, []);

  useEffect(() => {
    selectedIdRef.current = selectedNodeId;
  }, [selectedNodeId]);

  // Escape key closes drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedNodeId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const screenToWorld = useCallback((sx: number, sy: number) => {
    const { width, height } = sizeRef.current;
    const cam = cameraRef.current;
    return {
      x: (sx - width / 2 - cam.x) / cam.scale,
      y: (sy - height / 2 - cam.y) / cam.scale,
    };
  }, []);

  const hitTestNode = useCallback(
    (sx: number, sy: number): SimNode | null => {
      const world = screenToWorld(sx, sy);
      const hitRadius = Math.max(16 / cameraRef.current.scale, 12);
      let closest: SimNode | null = null;
      let bestDistSq = hitRadius * hitRadius;

      for (const node of nodesRef.current) {
        const dx = world.x - node.x;
        const dy = world.y - node.y;
        const distSq = dx * dx + dy * dy;
        if (distSq <= bestDistSq) {
          bestDistSq = distSq;
          closest = node;
        }
      }
      return closest;
    },
    [screenToWorld]
  );

  // Zoom controls
  const zoomByFactor = useCallback((factor: number, anchorSx?: number, anchorSy?: number) => {
    const cam = cameraRef.current;
    const { width, height } = sizeRef.current;
    const cx = anchorSx ?? width / 2;
    const cy = anchorSy ?? height / 2;

    const prevScale = cam.scale;
    const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prevScale * factor));
    if (Math.abs(nextScale - prevScale) < 1e-4) return;

    const worldX = (cx - width / 2 - cam.x) / prevScale;
    const worldY = (cy - height / 2 - cam.y) / prevScale;

    cam.scale = nextScale;
    cam.x = cx - width / 2 - worldX * nextScale;
    cam.y = cy - height / 2 - worldY * nextScale;
  }, []);

  const handleReset = useCallback(() => {
    nodesRef.current = createInitialNodes();
    cameraRef.current = { x: 0, y: 0, scale: 1 };
    setSelectedNodeId(null);
  }, []);

  // Jump to neighbor node from drawer backlink
  const handleSelectBacklink = useCallback((targetId: string) => {
    setSelectedNodeId(targetId);
    const target = nodesRef.current.find((n) => n.id === targetId);
    if (target) {
      // Gently nudge camera so the jumped node is comfortably visible to the right of the drawer
      const cam = cameraRef.current;
      const drawerOffsetX = sizeRef.current.width >= 640 ? 110 : 0;
      cam.x = -target.x * cam.scale + drawerOffsetX;
      cam.y = -target.y * cam.scale;
    }
  }, []);

  // Main Canvas ResizeObserver, Wheel Listener, Physics & Render Loop
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { width: w, height: h };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();
    const resizeObserver = new ResizeObserver(syncCanvasSize);
    resizeObserver.observe(container);

    // Non-passive wheel handler so page does not scroll while zooming the graph
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      zoomByFactor(factor, sx, sy);
    };
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    let rafId = 0;

    const stepPhysicsAndDraw = () => {
      rafId = requestAnimationFrame(stepPhysicsAndDraw);
      const containerStyle = getComputedStyle(container);
      const rootStyle = getComputedStyle(document.documentElement);
      const accentColor =
        containerStyle.getPropertyValue('--accent-color').trim() ||
        rootStyle.getPropertyValue('--accent-color').trim() ||
        '#0F766E';
      const accentSoft =
        containerStyle.getPropertyValue('--accent-soft').trim() ||
        rootStyle.getPropertyValue('--accent-soft').trim() ||
        'rgba(15, 118, 110, 0.14)';

      const nodes = nodesRef.current;
      const draggedId =
        dragStateRef.current.mode === 'node' ? dragStateRef.current.nodeId : null;

      // 1. Force-directed elastic physics
      const repulsionStrength = 4800;
      const springRestLength = 155;
      const springK = 0.018;
      const centerGravity = 0.0045;
      const damping = 0.84;

      // Pairwise repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let distSq = dx * dx + dy * dy;
          if (distSq < 16) {
            dx = (Math.random() - 0.5) * 4;
            dy = (Math.random() - 0.5) * 4;
            distSq = dx * dx + dy * dy + 16;
          }
          const dist = Math.sqrt(distSq);
          const force = repulsionStrength / distSq;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          if (a.id !== draggedId) {
            a.vx -= fx;
            a.vy -= fy;
          }
          if (b.id !== draggedId) {
            b.vx += fx;
            b.vy += fy;
          }
        }
      }

      // Spring attraction along edges
      const nodeById = new Map<string, SimNode>();
      for (const n of nodes) nodeById.set(n.id, n);

      for (const edge of EDGES) {
        const a = nodeById.get(edge.source);
        const b = nodeById.get(edge.target);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const displacement = dist - springRestLength;
        const force = springK * displacement;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (a.id !== draggedId) {
          a.vx += fx;
          a.vy += fy;
        }
        if (b.id !== draggedId) {
          b.vx -= fx;
          b.vy -= fy;
        }
      }

      // Center gravity + integration with damping
      for (const n of nodes) {
        if (n.id === draggedId) {
          n.vx = 0;
          n.vy = 0;
          continue;
        }
        const grav = n.isCore ? centerGravity * 2.2 : centerGravity;
        n.vx -= n.x * grav;
        n.vy -= n.y * grav;

        n.vx *= damping;
        n.vy *= damping;

        // Clamp max step speed for smooth stability
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 18) {
          n.vx = (n.vx / speed) * 18;
          n.vy = (n.vy / speed) * 18;
        }

        n.x += n.vx;
        n.y += n.vy;
      }

      // 2. Render 2D Canvas
      const { width, height } = sizeRef.current;
      const cam = cameraRef.current;
      const focusId = hoveredIdRef.current ?? selectedIdRef.current;
      const focusNeighbors = focusId ? adjacencyMap.get(focusId) : null;

      ctx.clearRect(0, 0, width, height);

      ctx.save();
      ctx.translate(width / 2 + cam.x, height / 2 + cam.y);
      ctx.scale(cam.scale, cam.scale);

      // Draw edges
      for (const edge of EDGES) {
        const a = nodeById.get(edge.source);
        const b = nodeById.get(edge.target);
        if (!a || !b) continue;

        const isConnectedToFocus =
          focusId !== null && (edge.source === focusId || edge.target === focusId);

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);

        if (focusId === null) {
          ctx.strokeStyle = '#C8C3B8';
          ctx.lineWidth = 1.25 / Math.sqrt(cam.scale);
        } else if (isConnectedToFocus) {
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 2.0 / Math.sqrt(cam.scale);
        } else {
          ctx.strokeStyle = 'rgba(200, 195, 184, 0.35)';
          ctx.lineWidth = 1.0 / Math.sqrt(cam.scale);
        }
        ctx.stroke();
      }

      // Draw nodes and Thai labels (draw active hovered/selected nodes last so enlarged labels stay on top)
      const baseLabelFontSize = Math.max(10.5, Math.min(13, 12 / Math.pow(cam.scale, 0.16)));
      const activeLabelFontSize = baseLabelFontSize + 3.5;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      const drawNode = (node: SimNode, isActive: boolean, isNeighbor: boolean, isDimmed: boolean) => {
        const targetHover = isActive ? 1 : 0;
        node.hoverLerp += (targetHover - node.hoverLerp) * 0.22;
        if (Math.abs(targetHover - node.hoverLerp) < 0.005) {
          node.hoverLerp = targetHover;
        }

        const baseRadius = node.isCore ? 6.0 : 4.5;
        const radius = baseRadius * (1 + 0.38 * node.hoverLerp);

        // Soft glow halo on hover/select or core node
        if (node.hoverLerp > 0.02) {
          ctx.save();
          ctx.globalAlpha = 0.9 * node.hoverLerp;
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 7.5, 0, Math.PI * 2);
          ctx.fillStyle = accentSoft;
          ctx.fill();
          ctx.restore();
        } else if (node.isCore && !isDimmed) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 5.5, 0, Math.PI * 2);
          ctx.fillStyle = accentSoft;
          ctx.fill();
        }

        // Core dot
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = isDimmed ? 'rgba(180, 174, 162, 0.5)' : accentColor;
        ctx.fill();

        // Crisp white ring on active node for high contrast on warm cream canvas
        if (node.hoverLerp > 0.05) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 1.2, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * node.hoverLerp})`;
          ctx.lineWidth = 1.6 / Math.sqrt(cam.scale);
          ctx.stroke();
        }

        // Crisp Noto Sans Thai label underneath dot (smoothly enlarges on hover/select)
        const fontSize =
          baseLabelFontSize + (activeLabelFontSize - baseLabelFontSize) * node.hoverLerp;
        const fontWeight = node.hoverLerp > 0.35 ? 700 : isNeighbor ? 600 : 500;
        ctx.font = `${fontWeight} ${fontSize.toFixed(2)}px "Noto Sans Thai", "Inter", sans-serif`;

        const labelY = node.y + radius + 6 + node.hoverLerp * 1.5;

        // Subtle cream halo behind active label so it reads crisply over any edge
        if (node.hoverLerp > 0.1) {
          ctx.save();
          ctx.lineJoin = 'round';
          ctx.lineWidth = 3.5 / Math.sqrt(cam.scale);
          ctx.strokeStyle = `rgba(244, 243, 238, ${0.92 * node.hoverLerp})`;
          ctx.strokeText(node.label, node.x, labelY);
          ctx.restore();
        }

        const isHoveredOrSelected = isActive;
        ctx.fillStyle = isHoveredOrSelected
          ? accentColor
          : isDimmed
          ? 'rgba(87, 83, 78, 0.36)'
          : '#1C1917';
        ctx.fillText(node.label, node.x, labelY);
      };

      const activeNodesToDrawLast: SimNode[] = [];
      for (const node of nodes) {
        const isActive = hoveredIdRef.current === node.id || selectedIdRef.current === node.id;
        if (isActive) {
          activeNodesToDrawLast.push(node);
          continue;
        }
        const isNeighbor = Boolean(focusNeighbors?.has(node.id));
        const isDimmed = focusId !== null && !isNeighbor;
        drawNode(node, false, isNeighbor, isDimmed);
      }

      for (const node of activeNodesToDrawLast) {
        drawNode(node, true, false, false);
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(stepPhysicsAndDraw);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [adjacencyMap, zoomByFactor]);

  // Pointer & Multi-touch Pinch-to-Zoom Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button === 2) return; // Ignore right-click
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);

    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    activePointersRef.current.set(e.pointerId, { x: sx, y: sy });

    if (activePointersRef.current.size === 2) {
      // Transition into 2-finger pinch-to-zoom
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      dragStateRef.current = {
        mode: 'pinch',
        nodeId: null,
        startScreenX: sx,
        startScreenY: sy,
        lastScreenX: sx,
        lastScreenY: sy,
        movedDist: 999,
        lastPinchDist: Math.max(10, dist),
        lastPinchMidX: (pts[0].x + pts[1].x) / 2,
        lastPinchMidY: (pts[0].y + pts[1].y) / 2,
      };
      return;
    }

    if (activePointersRef.current.size === 1) {
      const hit = hitTestNode(sx, sy);
      if (hit) {
        dragStateRef.current = {
          mode: 'node',
          nodeId: hit.id,
          startScreenX: sx,
          startScreenY: sy,
          lastScreenX: sx,
          lastScreenY: sy,
          movedDist: 0,
          lastPinchDist: 0,
          lastPinchMidX: 0,
          lastPinchMidY: 0,
        };
        setCursorStyle('grabbing');
      } else {
        dragStateRef.current = {
          mode: 'pan',
          nodeId: null,
          startScreenX: sx,
          startScreenY: sy,
          lastScreenX: sx,
          lastScreenY: sy,
          movedDist: 0,
          lastPinchDist: 0,
          lastPinchMidX: 0,
          lastPinchMidY: 0,
        };
        setCursorStyle('grabbing');
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: sx, y: sy });
    }

    const drag = dragStateRef.current;

    // 2-Finger Pinch-to-Zoom & Pan
    if (drag.mode === 'pinch' && activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;

      const factor = dist / drag.lastPinchDist;
      zoomByFactor(factor, midX, midY);

      cameraRef.current.x += midX - drag.lastPinchMidX;
      cameraRef.current.y += midY - drag.lastPinchMidY;

      drag.lastPinchDist = dist;
      drag.lastPinchMidX = midX;
      drag.lastPinchMidY = midY;
      return;
    }

    // Dragging a single node
    if (drag.mode === 'node' && drag.nodeId) {
      const dx = sx - drag.lastScreenX;
      const dy = sy - drag.lastScreenY;
      drag.movedDist += Math.hypot(dx, dy);
      drag.lastScreenX = sx;
      drag.lastScreenY = sy;

      const world = screenToWorld(sx, sy);
      const node = nodesRef.current.find((n) => n.id === drag.nodeId);
      if (node) {
        node.x = world.x;
        node.y = world.y;
        node.vx = 0;
        node.vy = 0;
      }
      return;
    }

    // Panning empty canvas
    if (drag.mode === 'pan') {
      const dx = sx - drag.lastScreenX;
      const dy = sy - drag.lastScreenY;
      drag.movedDist += Math.hypot(dx, dy);
      drag.lastScreenX = sx;
      drag.lastScreenY = sy;

      cameraRef.current.x += dx;
      cameraRef.current.y += dy;
      return;
    }

    // Passive hover detection
    const hit = hitTestNode(sx, sy);
    hoveredIdRef.current = hit ? hit.id : null;
    setCursorStyle(hit ? 'pointer' : 'grab');
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }

    activePointersRef.current.delete(e.pointerId);
    const drag = dragStateRef.current;

    if (drag.mode === 'node' && drag.movedDist < 6 && drag.nodeId) {
      setSelectedNodeId(drag.nodeId);
    } else if (drag.mode === 'pan' && drag.movedDist < 6) {
      setSelectedNodeId(null);
    }

    if (activePointersRef.current.size === 0) {
      dragStateRef.current.mode = 'none';
      dragStateRef.current.nodeId = null;
      setCursorStyle(hoveredIdRef.current ? 'pointer' : 'grab');
    } else if (activePointersRef.current.size === 1 && drag.mode === 'pinch') {
      // Prevent jump when lifting one finger from a pinch
      const remaining = Array.from(activePointersRef.current.values())[0];
      dragStateRef.current.mode = 'pan';
      dragStateRef.current.lastScreenX = remaining.x;
      dragStateRef.current.lastScreenY = remaining.y;
      dragStateRef.current.movedDist = 999;
    }
  };

  const handlePointerLeave = () => {
    if (dragStateRef.current.mode === 'none') {
      hoveredIdRef.current = null;
      setCursorStyle('grab');
    }
  };

  const selectedNode = useMemo(
    () => NODES_DATA.find((n) => n.id === selectedNodeId) ?? null,
    [selectedNodeId]
  );

  const connectedNodes = useMemo(() => {
    if (!selectedNode) return [];
    const neighborIds = adjacencyMap.get(selectedNode.id);
    if (!neighborIds) return [];
    return NODES_DATA.filter((n) => neighborIds.has(n.id));
  }, [selectedNode, adjacencyMap]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[420px] rounded-2xl overflow-hidden relative select-none border border-[#E2DFD5] shadow-sm"
      style={{
        backgroundColor: '#F4F3EE',
        backgroundImage: 'radial-gradient(#D6D3C9 1.25px, transparent 1.25px)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* Pure 2D Interactive Force-Directed Canvas */}
      <canvas
        ref={canvasRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onPointerLeave={handlePointerLeave}
        style={{ touchAction: 'none', cursor: cursorStyle }}
        className="block w-full h-full"
      />

      {/* Minimal Floating HUD — Top-Left Pill */}
      <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none max-w-[calc(100%-150px)] sm:max-w-md">
        <div className="bg-white/95 backdrop-blur-md border border-[#E2DFD5] text-[#1C1917] rounded-2xl px-3.5 py-2 shadow-sm">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 transition-colors duration-300"
              style={{ backgroundColor: 'var(--accent-color)' }}
            />
            <span className="text-xs sm:text-sm font-bold text-[#1C1917] tracking-tight">
              กรด-เบส ม.5 · Graph View
            </span>
          </div>
          <p className="text-[11px] text-[#57534E] mt-0.5 leading-snug">
            ลากพื้นหลังเพื่อเลื่อน • ลากโหนดได้ • คลิกโหนดเพื่อเปิดโน้ต
          </p>
        </div>
      </div>

      {/* Minimal Floating HUD — Top-Right Zoom & Reset Pill */}
      <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-1 bg-white/95 backdrop-blur-md border border-[#E2DFD5] text-[#1C1917] rounded-xl p-1 shadow-sm">
        <button
          type="button"
          onClick={() => zoomByFactor(1.22)}
          className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F3EE] transition-colors"
          title="ซูมเข้า"
          aria-label="ซูมเข้า"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => zoomByFactor(1 / 1.22)}
          className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F3EE] transition-colors"
          title="ซูมออก"
          aria-label="ซูมออก"
        >
          <Minus className="w-4 h-4" />
        </button>
        <div className="w-px h-4 bg-[#E2DFD5] mx-0.5" />
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#F4F3EE] transition-colors whitespace-nowrap"
          style={{ color: 'var(--accent-color)' }}
          title="รีเซ็ตมุมมองและฟิสิกส์"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>รีเซ็ต</span>
        </button>
      </div>

      {/* Left Slide-Out Note Drawer (Warm Editorial Lab) */}
      <aside
        className={`absolute top-0 left-0 bottom-0 z-20 w-[88%] sm:w-96 bg-white/95 backdrop-blur-xl border-r border-[#E2DFD5] text-[#1C1917] shadow-xl flex flex-col transition-transform duration-300 ease-out ${
          selectedNode ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
        aria-hidden={!selectedNode}
      >
        {selectedNode && (
          <>
            {/* 1. Drawer Header */}
            <div className="px-5 py-4 border-b border-[#E2DFD5] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 transition-colors duration-300"
                  style={{ backgroundColor: 'var(--accent-color)' }}
                />
                <span
                  className="text-xs font-semibold border px-2.5 py-0.5 rounded-full truncate"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-color)',
                    color: 'var(--accent-color)',
                  }}
                >
                  {selectedNode.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F3EE] transition-colors shrink-0"
                aria-label="ปิดโน้ต"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* 2. Topic Title & Subtitle */}
              <div>
                <h2 className="text-xl font-bold text-[#1C1917] leading-snug">
                  {selectedNode.label}
                </h2>
                <p className="text-xs text-[#57534E] mt-1">
                  โน้ตสรุปหัวข้อ • เคมี ม.5 (สสวท.)
                </p>
              </div>

              {/* 3. Equation Box */}
              <div className="bg-[#ECEAE2]/75 border border-[#E2DFD5] rounded-xl p-4 text-center">
                <div
                  className="font-mono text-sm sm:text-base font-semibold break-words leading-relaxed"
                  style={{ color: 'var(--accent-color)' }}
                >
                  <SciText text={selectedNode.formula} />
                </div>
              </div>

              {/* 4. Core Concept Summary */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
                  สรุปแนวคิดหลัก
                </h3>
                <p className="text-sm text-[#1C1917] leading-relaxed">
                  <SciText text={selectedNode.summary} />
                </p>
              </div>

              {/* 5. Exam Tip Callout */}
              <div
                className="rounded-xl p-4 space-y-1.5 border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-color)',
                }}
              >
                <h3
                  className="text-xs font-bold"
                  style={{ color: 'var(--accent-color)' }}
                >
                  จุดเน้นข้อสอบ
                </h3>
                <p className="text-xs sm:text-sm text-[#1C1917] leading-relaxed">
                  <SciText text={selectedNode.examTip} />
                </p>
              </div>

              {/* 6. Backlinks */}
              <div className="space-y-2.5 pt-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
                  ลิงก์ที่เชื่อมโยง ({connectedNodes.length})
                </h3>
                <ul className="space-y-1.5">
                  {connectedNodes.map((neighbor) => (
                    <li key={neighbor.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectBacklink(neighbor.id)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#F4F3EE]/80 hover:bg-[#ECEAE2] border border-[#E2DFD5] text-left text-xs font-medium text-[#1C1917] transition-colors"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: 'var(--accent-color)' }}
                        />
                        <span className="leading-snug">{neighbor.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
