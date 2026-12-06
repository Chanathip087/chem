import { CHEMICALS, INDICATORS, KW, PKW, TITRATION_PRESETS } from './data';
import {
  ChemicalId,
  EquilibriumResult,
  IndicatorId,
  IndicatorVisual,
  TitrationPoint,
  TitrationPresetId,
} from './types';

// Helper to clamp number
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

// Helper for RGB hex interpolation
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const ratio = clamp(t, 0, 1);
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return rgbToHex(r1 + (r2 - r1) * ratio, g1 + (g2 - g1) * ratio, b1 + (b2 - b1) * ratio);
}

/**
 * Smooth RGB color interpolation for all 4 indicators across pH 0..14
 */
export function getIndicatorVisual(indicatorId: IndicatorId, pH: number): IndicatorVisual {
  const spec = INDICATORS.find((i) => i.id === indicatorId) || INDICATORS[0];

  if (indicatorId === 'universal') {
    const stops: { ph: number; hex: string; label: string }[] = [
      { ph: 1.0, hex: '#DC2626', label: 'แดงเข้ม (กรดแก่)' },
      { ph: 3.0, hex: '#EA580C', label: 'ส้มแดง (กรดปานกลาง)' },
      { ph: 5.0, hex: '#EAB308', label: 'เหลือง (กรดอ่อน)' },
      { ph: 7.0, hex: '#10B981', label: 'เขียว (เป็นกลาง)' },
      { ph: 9.0, hex: '#0284C7', label: 'ฟ้าอมน้ำเงิน (เบสอ่อน)' },
      { ph: 11.5, hex: '#4F46E5', label: 'น้ำเงินคราม (เบสค่อนข้างแก่)' },
      { ph: 13.5, hex: '#7C3AED', label: 'ม่วงเข้ม (เบสแก่)' },
    ];

    if (pH <= stops[0].ph) {
      return { hex: stops[0].hex, opacity: 0.65, label: stops[0].label };
    }
    if (pH >= stops[stops.length - 1].ph) {
      const last = stops[stops.length - 1];
      return { hex: last.hex, opacity: 0.68, label: last.label };
    }

    for (let i = 0; i < stops.length - 1; i++) {
      const curr = stops[i];
      const next = stops[i + 1];
      if (pH >= curr.ph && pH <= next.ph) {
        const t = (pH - curr.ph) / (next.ph - curr.ph);
        return {
          hex: lerpColor(curr.hex, next.hex, t),
          opacity: 0.62,
          label: t < 0.5 ? curr.label : next.label,
        };
      }
    }
  }

  if (indicatorId === 'methyl_orange') {
    if (pH <= spec.lowPh) {
      return { hex: spec.lowColorHex, opacity: spec.lowOpacity, label: 'สีแดง (pH ≤ 3.1)' };
    }
    if (pH >= spec.highPh) {
      return { hex: spec.highColorHex, opacity: spec.highOpacity, label: 'สีเหลือง (pH ≥ 4.4)' };
    }
    const t = (pH - spec.lowPh) / (spec.highPh - spec.lowPh);
    return {
      hex: lerpColor(spec.lowColorHex, spec.highColorHex, t),
      opacity: spec.lowOpacity + (spec.highOpacity - spec.lowOpacity) * t,
      label: 'สีส้ม (ช่วงเปลี่ยนสี 3.1–4.4)',
    };
  }

  if (indicatorId === 'bromothymol_blue') {
    if (pH <= spec.lowPh) {
      return { hex: spec.lowColorHex, opacity: spec.lowOpacity, label: 'สีเหลือง (pH ≤ 6.0)' };
    }
    if (pH >= spec.highPh) {
      return { hex: spec.highColorHex, opacity: spec.highOpacity, label: 'สีน้ำเงิน (pH ≥ 7.6)' };
    }
    const t = (pH - spec.lowPh) / (spec.highPh - spec.lowPh);
    // Interpolate Yellow -> Emerald Green at midpoint -> Royal Blue
    const hex =
      t < 0.5
        ? lerpColor('#EAB308', '#10B981', t * 2)
        : lerpColor('#10B981', '#2563EB', (t - 0.5) * 2);
    return {
      hex,
      opacity: 0.60,
      label: 'สีเขียว (ช่วงเปลี่ยนสี 6.0–7.6)',
    };
  }

  // Phenolphthalein
  if (pH <= spec.lowPh) {
    return { hex: '#BAE6FD', opacity: 0.26, label: 'ใสไม่มีสี (pH ≤ 8.2)' };
  }
  if (pH >= spec.highPh) {
    return { hex: '#EC4899', opacity: 0.72, label: 'สีชมพูบานเย็น (pH ≥ 10.0)' };
  }
  const t = (pH - spec.lowPh) / (spec.highPh - spec.lowPh);
  return {
    hex: lerpColor('#BAE6FD', '#EC4899', t),
    opacity: 0.26 + 0.46 * t,
    label: 'สีชมพูอ่อน (ช่วงเปลี่ยนสี 8.2–10.0)',
  };
}

/**
 * Semantic pH badge color for UI readouts
 */
export function getSemanticPhColor(pH: number): string {
  if (pH < 3.0) return '#EF4444';
  if (pH < 6.5) return '#F97316';
  if (pH <= 7.5) return '#10B981';
  if (pH <= 11.0) return '#3B82F6';
  return '#7C3AED';
}

/**
 * Solve exact weak monoprotic equilibrium quadratic: x^2 + K*x - K*C = 0
 * x = (-K + sqrt(K^2 + 4*K*C)) / 2
 */
export function solveQuadraticWeak(kConstant: number, concentration: number): number {
  if (concentration <= 0 || kConstant <= 0) return 0;
  return (-kConstant + Math.sqrt(kConstant * kConstant + 4 * kConstant * concentration)) / 2;
}

/**
 * Format scientific concentration cleanly (e.g., 1.34 × 10⁻³ M)
 */
export function formatScientific(val: number, digits = 2): string {
  if (!Number.isFinite(val) || val <= 0) return '0';
  if (val >= 0.01 && val < 10) {
    return val.toFixed(digits + 1);
  }
  const exp = Math.floor(Math.log10(val));
  const mantissa = val / Math.pow(10, exp);
  const supMap: Record<string, string> = {
    '-': '⁻',
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
  };
  const expSup = String(exp)
    .split('')
    .map((ch) => supMap[ch] ?? ch)
    .join('');
  return `${mantissa.toFixed(digits)} × 10${expSup}`;
}

export interface SandboxCalcInput {
  chemicalId: ChemicalId;
  baseConcentrationM: number; // 0.01 to 1.00 M
  addedWaterMl: number; // 0 to 400 mL added to 100 mL base volume
  hclDrops: number; // each drop = 0.5 mL of 1.0 M HCl (0.0005 mol)
  naohDrops: number; // each drop = 0.5 mL of 1.0 M NaOH (0.0005 mol)
  bloodPhysiologicalRatio?: boolean; // when true on buffer_blood, [HCO3-]:[H2CO3] = 20:1 (pH 7.40)
}

const BASE_VOLUME_L = 0.10; // 100 mL initial solution in beaker
const DROP_VOLUME_L = 0.0005; // 0.5 mL per drop
const DROP_MOLARITY = 1.0; // 1.0 M strong acid/base per drop
const MOLES_PER_DROP = DROP_VOLUME_L * DROP_MOLARITY; // 0.0005 mol (0.5 mmol)

/**
 * Master Sandbox Equilibrium Solver (Acids, Bases, Salts, Buffers + Pure Water Comparison)
 */
export function calculateSandboxEquilibrium(input: SandboxCalcInput): EquilibriumResult {
  const spec = CHEMICALS.find((c) => c.id === input.chemicalId) || CHEMICALS[0];
  const waterL = Math.max(0, input.addedWaterMl) / 1000;
  const totalVolBeforeDropsL = BASE_VOLUME_L + waterL;
  const effectiveC = (input.baseConcentrationM * BASE_VOLUME_L) / totalVolBeforeDropsL;

  const totalParticlesTarget = 36;

  // 1. STRONG ACID (HCl)
  if (spec.subType === 'strong_acid') {
    const h3o = (effectiveC + Math.sqrt(effectiveC * effectiveC + 4 * KW)) / 2;
    const oh = KW / h3o;
    const pH = -Math.log10(h3o);
    const ionPairs = clamp(Math.round(6 + effectiveC * 16), 6, 20);
    return {
      pH,
      pOH: PKW - pH,
      h3oPlus: h3o,
      ohMinus: oh,
      effectiveConcentration: effectiveC,
      percentIonization: 100.0,
      equation: spec.equation,
      natureThai: pH < 6.98 ? 'กรด' : 'กลาง',
      particleProfile: {
        intactCount: 0,
        h3oCount: ionPairs,
        ohCount: 0,
        conjugateIonCount: ionPairs,
        spectatorCount: 0,
      },
    };
  }

  // 2. STRONG BASE (NaOH)
  if (spec.subType === 'strong_base') {
    const oh = (effectiveC + Math.sqrt(effectiveC * effectiveC + 4 * KW)) / 2;
    const h3o = KW / oh;
    const pH = -Math.log10(h3o);
    const ionPairs = clamp(Math.round(6 + effectiveC * 16), 6, 20);
    return {
      pH,
      pOH: PKW - pH,
      h3oPlus: h3o,
      ohMinus: oh,
      effectiveConcentration: effectiveC,
      percentIonization: 100.0,
      equation: spec.equation,
      natureThai: pH > 7.02 ? 'เบส' : 'กลาง',
      particleProfile: {
        intactCount: 0,
        h3oCount: 0,
        ohCount: ionPairs,
        conjugateIonCount: 0,
        spectatorCount: ionPairs, // Na+
      },
    };
  }

  // 3. WEAK ACID (CH3COOH, HF)
  if (spec.subType === 'weak_acid') {
    const ka = spec.ka ?? 1.8e-5;
    const hFromAcid = solveQuadraticWeak(ka, effectiveC);
    const h3o = Math.max(hFromAcid, 1e-7);
    const oh = KW / h3o;
    const pH = -Math.log10(h3o);
    const pct = clamp((hFromAcid / effectiveC) * 100, 0, 100);
    // Exaggerate visual ion count slightly (at least 2-5 pairs) so students clearly see partial dissociation in 3D
    const totalMols = clamp(Math.round(16 + effectiveC * 16), 16, 32);
    const dissociatedPairs = clamp(Math.round((pct / 100) * totalMols * 3.2), 2, Math.floor(totalMols * 0.45));
    return {
      pH,
      pOH: PKW - pH,
      h3oPlus: h3o,
      ohMinus: oh,
      effectiveConcentration: effectiveC,
      percentIonization: pct,
      constantLabel: 'Kₐ',
      constantValue: ka,
      equation: spec.equation,
      natureThai: 'กรด',
      particleProfile: {
        intactCount: totalMols - dissociatedPairs,
        h3oCount: dissociatedPairs,
        ohCount: 0,
        conjugateIonCount: dissociatedPairs,
        spectatorCount: 0,
      },
    };
  }

  // 4. WEAK BASE (NH3)
  if (spec.subType === 'weak_base') {
    const kb = spec.kb ?? 1.8e-5;
    const ohFromBase = solveQuadraticWeak(kb, effectiveC);
    const oh = Math.max(ohFromBase, 1e-7);
    const h3o = KW / oh;
    const pH = -Math.log10(h3o);
    const pct = clamp((ohFromBase / effectiveC) * 100, 0, 100);
    const totalMols = clamp(Math.round(16 + effectiveC * 16), 16, 32);
    const dissociatedPairs = clamp(Math.round((pct / 100) * totalMols * 3.2), 2, Math.floor(totalMols * 0.45));
    return {
      pH,
      pOH: PKW - pH,
      h3oPlus: h3o,
      ohMinus: oh,
      effectiveConcentration: effectiveC,
      percentIonization: pct,
      constantLabel: 'K_b',
      constantValue: kb,
      equation: spec.equation,
      natureThai: 'เบส',
      particleProfile: {
        intactCount: totalMols - dissociatedPairs,
        h3oCount: 0,
        ohCount: dissociatedPairs,
        conjugateIonCount: dissociatedPairs, // NH4+
        spectatorCount: 0,
      },
    };
  }

  // 5. SALTS (NaCl, NH4Cl, CH3COONa)
  if (spec.subType === 'neutral_salt') {
    const pairs = clamp(Math.round(8 + effectiveC * 12), 8, 18);
    return {
      pH: 7.0,
      pOH: 7.0,
      h3oPlus: 1.0e-7,
      ohMinus: 1.0e-7,
      effectiveConcentration: effectiveC,
      percentIonization: 0,
      equation: spec.equation,
      natureThai: 'กลาง',
      particleProfile: {
        intactCount: 0,
        h3oCount: 1,
        ohCount: 1,
        conjugateIonCount: pairs, // Cl-
        spectatorCount: pairs, // Na+
      },
    };
  }

  if (spec.subType === 'acidic_salt') {
    const kh = KW / (spec.kb ?? 1.8e-5);
    const hHydro = solveQuadraticWeak(kh, effectiveC);
    const h3o = Math.sqrt(hHydro * hHydro + KW);
    const oh = KW / h3o;
    const pH = -Math.log10(h3o);
    const pct = (hHydro / effectiveC) * 100;
    const saltPairs = clamp(Math.round(10 + effectiveC * 10), 10, 18);
    return {
      pH,
      pOH: PKW - pH,
      h3oPlus: h3o,
      ohMinus: oh,
      effectiveConcentration: effectiveC,
      percentIonization: pct,
      constantLabel: 'K_h',
      constantValue: kh,
      equation: spec.equation,
      natureThai: 'กรด',
      particleProfile: {
        intactCount: saltPairs - 2, // NH4+ remaining
        h3oCount: 3, // excess H3O+ from hydrolysis
        ohCount: 0,
        conjugateIonCount: 2, // hydrolyzed NH3
        spectatorCount: saltPairs, // Cl- spectator
      },
    };
  }

  if (spec.subType === 'basic_salt') {
    const kh = KW / (spec.ka ?? 1.8e-5);
    const ohHydro = solveQuadraticWeak(kh, effectiveC);
    const oh = Math.sqrt(ohHydro * ohHydro + KW);
    const h3o = KW / oh;
    const pH = -Math.log10(h3o);
    const pct = (ohHydro / effectiveC) * 100;
    const saltPairs = clamp(Math.round(10 + effectiveC * 10), 10, 18);
    return {
      pH,
      pOH: PKW - pH,
      h3oPlus: h3o,
      ohMinus: oh,
      effectiveConcentration: effectiveC,
      percentIonization: pct,
      constantLabel: 'K_h',
      constantValue: kh,
      equation: spec.equation,
      natureThai: 'เบส',
      particleProfile: {
        intactCount: saltPairs - 2, // CH3COO- remaining
        h3oCount: 0,
        ohCount: 3, // excess OH- from hydrolysis
        conjugateIonCount: 2, // hydrolyzed CH3COOH
        spectatorCount: saltPairs, // Na+ spectator
      },
    };
  }

  // 6. BUFFER SOLUTIONS (Acetate & Blood Carbonate)
  const ka = spec.ka ?? 1.8e-5;
  const pka = -Math.log10(ka);
  const useBloodRatio = spec.id === 'buffer_blood' && Boolean(input.bloodPhysiologicalRatio);

  // Initial moles of HA and A- in beaker
  const initialAcidMoles = useBloodRatio
    ? (input.baseConcentrationM * BASE_VOLUME_L) / 20
    : input.baseConcentrationM * BASE_VOLUME_L;
  const initialBaseMoles = input.baseConcentrationM * BASE_VOLUME_L;

  const initialPh = pka + Math.log10(initialBaseMoles / initialAcidMoles);

  const addedHclMoles = input.hclDrops * MOLES_PER_DROP;
  const addedNaohMoles = input.naohDrops * MOLES_PER_DROP;
  const netBaseAddedMoles = addedNaohMoles - addedHclMoles;
  const totalVolL =
    totalVolBeforeDropsL + (input.hclDrops + input.naohDrops) * DROP_VOLUME_L;

  let acidMoles = initialAcidMoles - netBaseAddedMoles;
  let baseMoles = initialBaseMoles + netBaseAddedMoles;
  let isOverflowed = false;
  let overflowType: 'none' | 'acid_overflow' | 'base_overflow' = 'none';
  let pH = initialPh;

  if (acidMoles > 1e-7 && baseMoles > 1e-7) {
    // Inside Henderson-Hasselbalch buffer region
    pH = pka + Math.log10(baseMoles / acidMoles);
  } else if (baseMoles <= 1e-7) {
    // Buffer capacity exceeded by strong acid (all A- converted to HA, plus excess HCl)
    isOverflowed = true;
    overflowType = 'acid_overflow';
    const excessStrongAcidMoles = Math.max(0, -baseMoles);
    baseMoles = 0;
    acidMoles = initialAcidMoles + initialBaseMoles;
    const cStrong = excessStrongAcidMoles / totalVolL;
    const cWeak = acidMoles / totalVolL;
    const h3oCalc =
      cStrong > 1e-6
        ? (cStrong + Math.sqrt(cStrong * cStrong + 4 * ka * cWeak)) / 2
        : Math.max(solveQuadraticWeak(ka, cWeak), 1e-7);
    pH = -Math.log10(h3oCalc);
  } else {
    // Buffer capacity exceeded by strong base (all HA converted to A-, plus excess NaOH)
    isOverflowed = true;
    overflowType = 'base_overflow';
    const excessStrongBaseMoles = Math.max(0, -acidMoles);
    acidMoles = 0;
    baseMoles = initialAcidMoles + initialBaseMoles;
    const cStrongBase = excessStrongBaseMoles / totalVolL;
    const cConjugateBase = baseMoles / totalVolL;
    const kh = KW / ka;
    const ohCalc =
      cStrongBase > 1e-6
        ? cStrongBase
        : Math.max(solveQuadraticWeak(kh, cConjugateBase), 1e-7);
    const h3oCalc = KW / ohCalc;
    pH = -Math.log10(h3oCalc);
  }

  pH = clamp(pH, 0, 14);
  const h3o = Math.pow(10, -pH);
  const oh = KW / h3o;

  // Parallel Pure Water Comparison with exact same drops & volume!
  const waterDeltaConcentration = netBaseAddedMoles / totalVolL; // [OH-] - [H+] = netBase / V
  // [H+]^2 + waterDeltaConcentration * [H+] - Kw = 0
  const pureWaterH3o =
    (-waterDeltaConcentration +
      Math.sqrt(waterDeltaConcentration * waterDeltaConcentration + 4 * KW)) /
    2;
  const pureWaterPh = clamp(-Math.log10(pureWaterH3o), 0, 14);

  const totalBufferMoles = Math.max(acidMoles + baseMoles, 1e-9);
  const haParticles = Math.round((acidMoles / totalBufferMoles) * (totalParticlesTarget - 8));
  const aMinusParticles = Math.round((baseMoles / totalBufferMoles) * (totalParticlesTarget - 8));

  return {
    pH,
    pOH: PKW - pH,
    h3oPlus: h3o,
    ohMinus: oh,
    effectiveConcentration: (acidMoles + baseMoles) / totalVolL,
    percentIonization: (h3o / Math.max(acidMoles / totalVolL, 1e-6)) * 100,
    constantLabel: 'Kₐ',
    constantValue: ka,
    equation: spec.equation,
    natureThai: pH < 6.95 ? 'กรด' : pH > 7.05 ? 'เบส' : 'กลาง',
    particleProfile: {
      intactCount: clamp(haParticles, 0, 28),
      h3oCount: overflowType === 'acid_overflow' ? 6 : 1,
      ohCount: overflowType === 'base_overflow' ? 6 : 1,
      conjugateIonCount: clamp(aMinusParticles, 0, 28),
      spectatorCount: 6,
    },
    bufferInfo: {
      acidMoles,
      baseMoles,
      initialAcidMoles,
      initialBaseMoles,
      isOverflowed,
      overflowType,
      pureWaterPh,
      pureWaterDeltaPh: pureWaterPh - 7.0,
      bufferDeltaPh: pH - initialPh,
    },
  };
}

/**
 * Exact Monotonic Charge-Balance Titration Solver (0 to 50 mL)
 */
export function solveTitrationPoint(
  presetId: TitrationPresetId,
  analyteMolarity: number,
  analyteVolMl: number,
  titrantMolarity: number,
  titrantVolMl: number
): TitrationPoint {
  const vaL = analyteVolMl / 1000;
  const vtL = Math.max(0, titrantVolMl) / 1000;
  const vTotL = vaL + vtL;

  const eqVolMl = (analyteMolarity * analyteVolMl) / titrantMolarity;
  const neutralizedFraction = eqVolMl > 0 ? titrantVolMl / eqVolMl : 0;

  let pH = 7.0;
  let regionThai = 'เริ่มต้นก่อนไทเทรต';

  if (presetId === 'strong_strong') {
    // Analyte: HCl, Titrant: NaOH
    const nAcid = analyteMolarity * vaL;
    const nBase = titrantMolarity * vtL;
    const delta = (nAcid - nBase) / vTotL;
    const h3o = (delta + Math.sqrt(delta * delta + 4 * KW)) / 2;
    pH = clamp(-Math.log10(h3o), 0, 14);

    if (titrantVolMl === 0) regionThai = 'เริ่มต้น (กรดแก่ HCl ล้วน)';
    else if (Math.abs(titrantVolMl - eqVolMl) <= 0.08) regionThai = 'จุดสมมูล (เกลือกลาง NaCl, pH = 7.00)';
    else if (titrantVolMl < eqVolMl) regionThai = 'ก่อนจุดสมมูล (เหลือ H₃O⁺ จากกรดแก่)';
    else regionThai = 'หลังจุดสมมูล (เบสแก่ NaOH เกิน)';
  } else if (presetId === 'weak_acid_strong_base') {
    // Analyte: CH3COOH (Ka = 1.8e-5), Titrant: NaOH
    const ka = 1.8e-5;
    const cAcid = (analyteMolarity * vaL) / vTotL;
    const cBase = (titrantMolarity * vtL) / vTotL;

    // Monotonic charge balance: f(pH) = [H+] + cBase - Kw/[H+] - cAcid * Ka / ([H+] + Ka) = 0
    let low = 0.0;
    let high = 14.0;
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) * 0.5;
      const h = Math.pow(10, -mid);
      const oh = KW / h;
      const aMinus = cAcid * (ka / (h + ka));
      const f = h + cBase - oh - aMinus;
      if (f > 0) {
        low = mid;
      } else {
        high = mid;
      }
    }
    pH = (low + high) * 0.5;

    if (titrantVolMl === 0) regionThai = 'เริ่มต้น (กรดอ่อน CH₃COOH)';
    else if (Math.abs(titrantVolMl - eqVolMl) <= 0.08)
      regionThai = 'จุดสมมูล (ไฮโดรลิซิส CH₃COONa, pH > 7)';
    else if (Math.abs(titrantVolMl - eqVolMl * 0.5) <= 0.4)
      regionThai = 'จุดกึ่งสมมูล (บัฟเฟอร์สูงสุด pH ≈ pKₐ = 4.74)';
    else if (titrantVolMl < eqVolMl) regionThai = 'ช่วงบัฟเฟอร์ (CH₃COOH / CH₃COO⁻)';
    else regionThai = 'หลังจุดสมมูล (เบสแก่ NaOH เกิน)';
  } else {
    // strong_acid_weak_base: Analyte: NH3 (Kb = 1.8e-5), Titrant: HCl
    const kb = 1.8e-5;
    const cBase = (analyteMolarity * vaL) / vTotL;
    const cAcid = (titrantMolarity * vtL) / vTotL;

    // Monotonic charge balance: f(pH) = [H+] + [NH4+] - [OH-] - cAcid = 0
    let low = 0.0;
    let high = 14.0;
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) * 0.5;
      const h = Math.pow(10, -mid);
      const oh = KW / h;
      const bhPlus = cBase * (kb / (oh + kb));
      const f = h + bhPlus - oh - cAcid;
      if (f > 0) {
        low = mid;
      } else {
        high = mid;
      }
    }
    pH = (low + high) * 0.5;

    if (titrantVolMl === 0) regionThai = 'เริ่มต้น (เบสอ่อน NH₃)';
    else if (Math.abs(titrantVolMl - eqVolMl) <= 0.08)
      regionThai = 'จุดสมมูล (ไฮโดรลิซิส NH₄Cl, pH < 7)';
    else if (Math.abs(titrantVolMl - eqVolMl * 0.5) <= 0.4)
      regionThai = 'จุดกึ่งสมมูล (บัฟเฟอร์เบส pH ≈ 14 − pK_b = 9.26)';
    else if (titrantVolMl < eqVolMl) regionThai = 'ช่วงบัฟเฟอร์เบส (NH₃ / NH₄⁺)';
    else regionThai = 'หลังจุดสมมูล (กรดแก่ HCl เกิน)';
  }

  const h3oPlus = Math.pow(10, -pH);
  const ohMinus = KW / h3oPlus;

  return {
    volumeMl: Number(titrantVolMl.toFixed(2)),
    pH,
    pOH: PKW - pH,
    h3oPlus,
    ohMinus,
    regionThai,
    neutralizedFraction,
  };
}

/**
 * Generate full titration curve up to maxVolMl (default 50 mL) with dense resolution near equivalence
 */
export function generateTitrationCurve(
  presetId: TitrationPresetId,
  analyteMolarity: number,
  maxVolMl: number,
  analyteVolMl = 25.0,
  titrantMolarity = 0.10
): TitrationPoint[] {
  const eqVol = (analyteMolarity * analyteVolMl) / titrantMolarity;
  const vols = new Set<number>();

  // Step 0.5 mL overall, and 0.1 mL within ±3 mL of equivalence for razor-sharp S-curve
  for (let v = 0; v <= maxVolMl + 1e-6; v += 0.5) {
    vols.add(Number(Math.min(v, maxVolMl).toFixed(2)));
  }
  const fineStart = Math.max(0, Math.floor((eqVol - 3) * 10) / 10);
  const fineEnd = Math.min(maxVolMl, Math.ceil((eqVol + 3) * 10) / 10);
  for (let v = fineStart; v <= fineEnd + 1e-6; v += 0.1) {
    vols.add(Number(Math.min(v, maxVolMl).toFixed(2)));
  }
  vols.add(Number(Math.min(maxVolMl, eqVol).toFixed(2)));

  const sortedVols = Array.from(vols).sort((a, b) => a - b);
  return sortedVols.map((v) =>
    solveTitrationPoint(presetId, analyteMolarity, analyteVolMl, titrantMolarity, v)
  );
}

/**
 * Evaluate whether chosen indicator fits the titration preset's equivalence point
 */
export function evaluateIndicatorFit(
  presetId: TitrationPresetId,
  indicatorId: IndicatorId
): { status: 'excellent' | 'acceptable' | 'inappropriate'; messageThai: string } {
  const preset = TITRATION_PRESETS.find((p) => p.id === presetId) || TITRATION_PRESETS[0];

  if (preset.recommendedIndicator === indicatorId) {
    return {
      status: 'excellent',
      messageThai: `เหมาะสมที่สุด! ช่วงการเปลี่ยนสีครอบคลุมจุดสมมูล (pH ≈ ${preset.equivalencePhAtDefault.toFixed(2)}) ได้อย่างแม่นยำ`,
    };
  }

  if (presetId === 'strong_strong' && indicatorId === 'phenolphthalein') {
    return {
      status: 'acceptable',
      messageThai:
        'ใช้งานได้ดี! แม้จุดสมมูลอยู่ที่ pH 7.00 แต่กราฟกรดแก่+เบสแก่ชันกว้างมาก (pH 4–10 ในหยดเดียว) ฟีนอล์ฟทาลีนจึงให้จุดยุติที่แม่นยำและสังเกตง่าย',
    };
  }

  if (presetId === 'strong_strong' && indicatorId === 'methyl_orange') {
    return {
      status: 'acceptable',
      messageThai:
        'พอใช้ได้ในช่วงขอบกราฟชัน แต่เปลี่ยนสีก่อนถึง pH 7.00 เล็กน้อย แนะนำโบรโมไทมอลบลูหรือฟีนอล์ฟทาลีนจะแม่นยำกว่า',
    };
  }

  if (presetId === 'weak_acid_strong_base') {
    return {
      status: 'inappropriate',
      messageThai:
        'ไม่เหมาะสม! จุดสมมูลเป็นเบส (pH ≈ 8.72) อินดิเคเตอร์นี้จะเปลี่ยนสีตั้งแต่ก่อนถึงจุดสมมูลมาก แนะนำให้ใช้ "ฟีนอล์ฟทาลีน"',
    };
  }

  return {
    status: 'inappropriate',
    messageThai:
      'ไม่เหมาะสม! จุดสมมูลเป็นกรด (pH ≈ 5.28) อินดิเคเตอร์นี้จะเปลี่ยนสีคลาดเคลื่อนจากจุดสมมูล แนะนำให้ใช้ "เมทิลออเรนจ์"',
  };
}
