import {
  ChemicalSpec,
  FormulaCardItem,
  IndicatorSpec,
  QuizQuestion,
  RealWorldTopic,
  TitrationPreset,
} from './types';

export const KW = 1.0e-14;
export const PKW = 14.0;

export const CHEMICALS: ChemicalSpec[] = [
  {
    id: 'HCl',
    category: 'acids',
    subType: 'strong_acid',
    formula: 'HCl',
    thaiName: 'กรดไฮโดรคลอริก',
    badgeText: 'กรดแก่ (Strong Acid)',
    equation: 'HCl(aq) + H₂O(l) → H₃O⁺(aq) + Cl⁻(aq)',
    description:
      'กรดแก่แตกตัวเป็นไอออนได้ 100% ในน้ำ จึงไม่มีโมเลกุล HCl เหลืออยู่ในสารละลาย ความเข้มข้นของ H₃O⁺ เท่ากับความเข้มข้นเริ่มต้นของกรด',
    particleLabels: {
      cation: 'H₃O⁺',
      anion: 'Cl⁻',
    },
  },
  {
    id: 'CH3COOH',
    category: 'acids',
    subType: 'weak_acid',
    formula: 'CH₃COOH',
    thaiName: 'กรดแอซีติก (น้ำส้มสายชู)',
    badgeText: 'กรดอ่อน (Weak Acid)',
    ka: 1.8e-5,
    pka: 4.74,
    equation: 'CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq)',
    description:
      'กรดอ่อนแตกตัวได้เพียงบางส่วนและเกิดภาวะสมดุลไดนามิก โมเลกุลส่วนใหญ่ยังคงเป็น CH₃COOH ไม่แตกตัว เมื่อเจือจางลง ร้อยละการแตกตัวจะเพิ่มขึ้น',
    particleLabels: {
      intact: 'CH₃COOH',
      cation: 'H₃O⁺',
      anion: 'CH₃COO⁻',
    },
  },
  {
    id: 'HF',
    category: 'acids',
    subType: 'weak_acid',
    formula: 'HF',
    thaiName: 'กรดไฮโดรฟลูออริก',
    badgeText: 'กรดอ่อน (Weak Acid)',
    ka: 6.8e-4,
    pka: 3.17,
    equation: 'HF(aq) + H₂O(l) ⇌ F⁻(aq) + H₃O⁺(aq)',
    description:
      'แม้พันธะ H–F จะมีสภาพขั้วสูง แต่มีพลังงานพันธะแข็งแรงมาก จึงแตกตัวได้ไม่สมบูรณ์ จัดเป็นกรดอ่อนที่มีค่า Kₐ สูงกว่ากรดแอซีติก',
    particleLabels: {
      intact: 'HF',
      cation: 'H₃O⁺',
      anion: 'F⁻',
    },
  },
  {
    id: 'NaOH',
    category: 'bases',
    subType: 'strong_base',
    formula: 'NaOH',
    thaiName: 'โซเดียมไฮดรอกไซด์ (โซดาไฟ)',
    badgeText: 'เบสแก่ (Strong Base)',
    equation: 'NaOH(aq) → Na⁺(aq) + OH⁻(aq)',
    description:
      'เบสแก่แตกตัวให้ไอออน Na⁺ และ OH⁻ อย่างสมบูรณ์ 100% ในน้ำ ทำให้สารละลายมีความเป็นเบสสูง',
    particleLabels: {
      cation: 'Na⁺',
      anion: 'OH⁻',
    },
  },
  {
    id: 'NH3',
    category: 'bases',
    subType: 'weak_base',
    formula: 'NH₃',
    thaiName: 'แอมโมเนีย',
    badgeText: 'เบสอ่อน (Weak Base)',
    kb: 1.8e-5,
    pkb: 4.74,
    equation: 'NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)',
    description:
      'เบสอ่อนรับโปรตอน (H⁺) จากน้ำได้เพียงบางส่วน เกิดสมดุลระหว่างโมเลกุล NH₃ กับไอออน NH₄⁺ และ OH⁻',
    particleLabels: {
      intact: 'NH₃',
      cation: 'NH₄⁺',
      anion: 'OH⁻',
    },
  },
  {
    id: 'NaCl',
    category: 'salts',
    subType: 'neutral_salt',
    formula: 'NaCl',
    thaiName: 'โซเดียมคลอไรด์ (เกลือแกง)',
    badgeText: 'เกลือกลาง (Neutral Salt)',
    equation: 'NaCl(aq) → Na⁺(aq) + Cl⁻(aq)  (ไม่เกิดไฮโดรลิซิส)',
    description:
      'เกิดจากกรดแก่ (HCl) และเบสแก่ (NaOH) ทั้ง Na⁺ และ Cl⁻ ไม่ทำปฏิกิริยาไฮโดรลิซิสกับน้ำ สารละลายจึงมีสมบัติเป็นกลาง (pH = 7.00)',
    particleLabels: {
      cation: 'Na⁺',
      anion: 'Cl⁻',
      spectator: 'Na⁺, Cl⁻',
    },
  },
  {
    id: 'NH4Cl',
    category: 'salts',
    subType: 'acidic_salt',
    formula: 'NH₄Cl',
    thaiName: 'แอมโมเนียมคลอไรด์',
    badgeText: 'เกลือกรด (Acidic Salt)',
    kb: 1.8e-5, // parent NH3 Kb used for Kh = Kw / Kb
    equation: 'NH₄⁺(aq) + H₂O(l) ⇌ NH₃(aq) + H₃O⁺(aq)',
    description:
      'เกิดจากกรดแก่ (HCl) และเบสอ่อน (NH₃) ไอออน NH₄⁺ เกิดปฏิกิริยาไฮโดรลิซิสกับน้ำให้ H₃O⁺ ส่วน Cl⁻ เป็นไอออนดูดาย (Spectator Ion) สารละลายจึงมีฤทธิ์เป็นกรด',
    particleLabels: {
      intact: 'NH₄⁺',
      cation: 'H₃O⁺',
      anion: 'NH₃',
      spectator: 'Cl⁻',
    },
  },
  {
    id: 'CH3COONa',
    category: 'salts',
    subType: 'basic_salt',
    formula: 'CH₃COONa',
    thaiName: 'โซเดียมแอซีเตต',
    badgeText: 'เกลือเบส (Basic Salt)',
    ka: 1.8e-5, // parent CH3COOH Ka used for Kh = Kw / Ka
    equation: 'CH₃COO⁻(aq) + H₂O(l) ⇌ CH₃COOH(aq) + OH⁻(aq)',
    description:
      'เกิดจากกรดอ่อน (CH₃COOH) และเบสแก่ (NaOH) ไอออน CH₃COO⁻ เกิดปฏิกิริยาไฮโดรลิซิสรับโปรตอนจากน้ำทำให้ได้ OH⁻ เพิ่มขึ้น สารละลายจึงมีฤทธิ์เป็นเบส',
    particleLabels: {
      intact: 'CH₃COO⁻',
      cation: 'CH₃COOH',
      anion: 'OH⁻',
      spectator: 'Na⁺',
    },
  },
  {
    id: 'buffer_acetate',
    category: 'buffers',
    subType: 'buffer',
    formula: 'CH₃COOH / CH₃COONa',
    thaiName: 'บัฟเฟอร์แอซีเตต (บัฟเฟอร์กรด)',
    badgeText: 'สารละลายบัฟเฟอร์ (pKa = 4.74)',
    ka: 1.8e-5,
    pka: 4.74,
    equation: 'CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq)',
    description:
      'ประกอบด้วยกรดอ่อน CH₃COOH และคู่เบส CH₃COO⁻ ในปริมาณใกล้เคียงกัน สามารถควบคุมค่า pH ให้คงที่เมื่อเติมกรดแก่หรือเบสแก่ลงไปเล็กน้อย',
    particleLabels: {
      intact: 'CH₃COOH',
      cation: 'H₃O⁺',
      anion: 'CH₃COO⁻',
      spectator: 'Na⁺',
    },
  },
  {
    id: 'buffer_blood',
    category: 'buffers',
    subType: 'buffer',
    formula: 'H₂CO₃ / HCO₃⁻',
    thaiName: 'บัฟเฟอร์คาร์บอเนตในเลือด',
    badgeText: 'บัฟเฟอร์ในเลือด (pKa = 6.10)',
    ka: Math.pow(10, -6.1), // 7.943e-7
    pka: 6.10,
    equation: 'H₂CO₃(aq) + H₂O(l) ⇌ HCO₃⁻(aq) + H₃O⁺(aq)',
    description:
      'ระบบบัฟเฟอร์หลักที่รักษา pH ของเลือดมนุษย์ให้อยู่ในช่วง 7.35–7.45 โดยในเลือดปกติจะมีอัตราส่วน [HCO₃⁻] : [H₂CO₃] ประมาณ 20 : 1',
    particleLabels: {
      intact: 'H₂CO₃',
      cation: 'H₃O⁺',
      anion: 'HCO₃⁻',
      spectator: 'Na⁺',
    },
  },
];

export const INDICATORS: IndicatorSpec[] = [
  {
    id: 'universal',
    thaiName: 'ยูนิเวอร์แซลอินดิเคเตอร์',
    englishName: 'Universal Indicator',
    lowPh: 1.0,
    highPh: 14.0,
    lowColorHex: '#EF4444',
    highColorHex: '#7C3AED',
    lowOpacity: 0.62,
    highOpacity: 0.65,
    rangeDescription: 'เปลี่ยนสีต่อเนื่องตลอดช่วง pH 1–14 (แดง → ส้ม → เหลือง → เขียว → น้ำเงิน → ม่วง)',
  },
  {
    id: 'methyl_orange',
    thaiName: 'เมทิลออเรนจ์',
    englishName: 'Methyl Orange',
    lowPh: 3.1,
    highPh: 4.4,
    lowColorHex: '#EF4444',
    highColorHex: '#FACC15',
    lowOpacity: 0.64,
    highOpacity: 0.56,
    rangeDescription: 'ช่วง pH 3.1 – 4.4 (แดง → ส้ม → เหลือง)',
  },
  {
    id: 'bromothymol_blue',
    thaiName: 'โบรโมไทมอลบลู',
    englishName: 'Bromothymol Blue',
    lowPh: 6.0,
    highPh: 7.6,
    lowColorHex: '#EAB308',
    highColorHex: '#2563EB',
    lowOpacity: 0.56,
    highOpacity: 0.64,
    rangeDescription: 'ช่วง pH 6.0 – 7.6 (เหลือง → เขียว → น้ำเงิน)',
  },
  {
    id: 'phenolphthalein',
    thaiName: 'ฟีนอล์ฟทาลีน',
    englishName: 'Phenolphthalein',
    lowPh: 8.2,
    highPh: 10.0,
    lowColorHex: '#E2E8F0',
    highColorHex: '#EC4899',
    lowOpacity: 0.22,
    highOpacity: 0.68,
    rangeDescription: 'ช่วง pH 8.2 – 10.0 (ใสไม่มีสี → ชมพูบานเย็น)',
  },
];

export const TITRATION_PRESETS: TitrationPreset[] = [
  {
    id: 'strong_strong',
    thaiTitle: 'กรดแก่ + เบสแก่',
    subtitle: 'HCl (ขวดรูปชมพู่) ไทเทรตด้วย NaOH (บิวเรตต์)',
    analyteName: 'กรดไฮโดรคลอริก',
    analyteFormula: 'HCl',
    titrantName: 'โซเดียมไฮดรอกไซด์',
    titrantFormula: 'NaOH',
    defaultAnalyteMolarity: 0.10,
    analyteVolumeMl: 25.0,
    titrantMolarity: 0.10,
    equivalencePhAtDefault: 7.00,
    recommendedIndicator: 'bromothymol_blue',
    reactionEquation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
    equivalenceExplanation:
      'ที่จุดสมมูลได้เกลือ NaCl ซึ่งไม่เกิดไฮโดรลิซิส จึงมี pH = 7.00 และช่วงกราฟชันกว้างมาก (pH ~4 ถึง 10) ใช้ได้ทั้งโบรโมไทมอลบลูและฟีนอล์ฟทาลีน',
  },
  {
    id: 'weak_acid_strong_base',
    thaiTitle: 'กรดอ่อน + เบสแก่',
    subtitle: 'CH₃COOH (ขวดรูปชมพู่) ไทเทรตด้วย NaOH (บิวเรตต์)',
    analyteName: 'กรดแอซีติก',
    analyteFormula: 'CH₃COOH',
    titrantName: 'โซเดียมไฮดรอกไซด์',
    titrantFormula: 'NaOH',
    defaultAnalyteMolarity: 0.10,
    analyteVolumeMl: 25.0,
    titrantMolarity: 0.10,
    equivalencePhAtDefault: 8.72,
    recommendedIndicator: 'phenolphthalein',
    reactionEquation: 'CH₃COOH(aq) + NaOH(aq) → CH₃COONa(aq) + H₂O(l)',
    equivalenceExplanation:
      'ที่จุดสมมูลได้เกลือเบส CH₃COONa เกิดไฮโดรลิซิสให้ OH⁻ ทำให้จุดสมมูลมี pH ≈ 8.72 (ค่อนไปทางเบส) ต้องเลือกใช้ฟีนอล์ฟทาลีน (ช่วง pH 8.2–10.0)',
  },
  {
    id: 'strong_acid_weak_base',
    thaiTitle: 'กรดแก่ + เบสอ่อน',
    subtitle: 'NH₃ (ขวดรูปชมพู่) ไทเทรตด้วย HCl (บิวเรตต์)',
    analyteName: 'แอมโมเนีย',
    analyteFormula: 'NH₃',
    titrantName: 'กรดไฮโดรคลอริก',
    titrantFormula: 'HCl',
    defaultAnalyteMolarity: 0.10,
    analyteVolumeMl: 25.0,
    titrantMolarity: 0.10,
    equivalencePhAtDefault: 5.28,
    recommendedIndicator: 'methyl_orange',
    reactionEquation: 'NH₃(aq) + HCl(aq) → NH₄Cl(aq)',
    equivalenceExplanation:
      'ที่จุดสมมูลได้เกลือกรด NH₄Cl เกิดไฮโดรลิซิสให้ H₃O⁺ ทำให้จุดสมมูลมี pH ≈ 5.28 (ค่อนไปทางกรด) จึงเหมาะกับเมทิลออเรนจ์ (ช่วง pH 3.1–4.4)',
  },
];

export const FORMULA_CARDS: FormulaCardItem[] = [
  {
    id: 'kw',
    title: 'การแตกตัวของน้ำบริสุทธิ์ (Kw)',
    category: 'สมดุลของน้ำ',
    formulaDisplay: 'Kw = [H₃O⁺][OH⁻] = 1.0 × 10⁻¹⁴  (ที่ 25°C)',
    variablesThai: [
      'ในน้ำบริสุทธิ์: [H₃O⁺] = [OH⁻] = 1.0 × 10⁻⁷ mol/dm³',
      'เมื่ออุณหภูมิสูงขึ้น ค่า Kw จะเพิ่มขึ้น (ปฏิกิริยาดูดความร้อน)',
    ],
    noteThai: 'ใช้เชื่อมโยงความเข้มข้นของ H₃O⁺ และ OH⁻ ในสารละลายเจือจางทุกชนิด',
  },
  {
    id: 'ph_poh',
    title: 'ความสัมพันธ์ของ pH และ pOH',
    category: 'มาตรวัดความเป็นกรด-เบส',
    formulaDisplay: 'pH = −log[H₃O⁺] ,  pOH = −log[OH⁻] ,  pH + pOH = 14.00',
    variablesThai: [
      '[H₃O⁺] = 10⁻ᵖᴴ  และ  [OH⁻] = 10⁻ᵖᴼᴴ',
      'ที่ 25°C: กรด pH < 7 | กลาง pH = 7 | เบส pH > 7',
    ],
    noteThai: 'หาก [H₃O⁺] เพิ่มขึ้น 10 เท่า ค่า pH จะลดลง 1 หน่วยเสมอ',
  },
  {
    id: 'ka_kb',
    title: 'การแตกตัวของกรดอ่อนและเบสอ่อน (Ka, Kb)',
    category: 'สมดุลกรด-เบสอ่อน',
    formulaDisplay: 'Ka = [H₃O⁺][A⁻] / [HA]  ≈  [H₃O⁺]² / C  →  [H₃O⁺] = √(Ka · C)',
    variablesThai: [
      'กรณีแม่นยำ (ไม่ตัด x): [H₃O⁺] = (−Ka + √(Ka² + 4·Ka·C)) / 2',
      'สำหรับคู่กรด-เบสเดียวกัน: Ka × Kb = Kw = 1.0 × 10⁻¹⁴',
    ],
    noteThai: 'ตัด x ในตัวส่วนได้เมื่อ C / Ka > 1,000 หรือร้อยละการแตกตัวน้อยกว่า 5%',
  },
  {
    id: 'percent_ion',
    title: 'ร้อยละการแตกตัว (% Ionization)',
    category: 'สมดุลกรด-เบสอ่อน',
    formulaDisplay: '% การแตกตัว = ([H₃O⁺] / C) × 100%',
    variablesThai: [
      'สำหรับกรดอ่อน: % การแตกตัว ≈ √(Ka / C) × 100%',
      'เมื่อเจือจางสารละลาย (C ลดลง) ร้อยละการแตกตัวจะเพิ่มขึ้นเสมอ',
    ],
    noteThai: 'กรดแก่และเบสแก่มีร้อยละการแตกตัว = 100% ทุกความเข้มข้น',
  },
  {
    id: 'hydrolysis',
    title: 'ปฏิกิริยาไฮโดรลิซิสของเกลือ (Kh)',
    category: 'สมบัติกรด-เบสของเกลือ',
    formulaDisplay: 'Kh(เกลือเบส) = Kw / Ka  ,  Kh(เกลือกรด) = Kw / Kb',
    variablesThai: [
      'เกลือจาก กรดอ่อน + เบสแก่ → เกลือเบส (pH > 7): [OH⁻] ≈ √(Kh · C_salt)',
      'เกลือจาก กรดแก่ + เบสอ่อน → เกลือกรด (pH < 7): [H₃O⁺] ≈ √(Kh · C_salt)',
    ],
    noteThai: 'เกลือจากกรดแก่ + เบสแก่ (เช่น NaCl, KNO₃) ไม่เกิดไฮโดรลิซิส มี pH = 7',
  },
  {
    id: 'buffer',
    title: 'สมการแฮนเดอร์สัน-แฮสเซลบาล์ก (Buffer)',
    category: 'สารละลายบัฟเฟอร์',
    formulaDisplay: 'pH = pKa + log([เกลือ คู่เบส] / [กรดอ่อน])',
    variablesThai: [
      'บัฟเฟอร์เบส: pOH = pKb + log([เกลือ คู่กรด] / [เบสอ่อน])',
      'เมื่อ [คู่เบส] = [กรดอ่อน] จะได้ pH = pKa และมีความจุบัฟเฟอร์สูงสุด',
    ],
    noteThai: 'อัตราส่วนโมลสามารถใช้แทนอัตราส่วนความเข้มข้นได้ เพราะอยู่ในปริมาตรรวมเดียวกัน',
  },
  {
    id: 'titration',
    title: 'การคำนวณปริมาณสัมพันธ์การไทเทรต',
    category: 'การไทเทรตกรด-เบส',
    formulaDisplay: 'a · C₁ · V₁  =  b · C₂ · V₂   (ที่จุดสมมูล)',
    variablesThai: [
      'a = จำนวน H⁺ ที่กรด 1 โมลแตกตัวให้ได้',
      'b = จำนวน OH⁻ ที่เบส 1 โมลแตกตัวให้ได้',
      'C₁, V₁ = ความเข้มข้นและปริมาตรของกรด | C₂, V₂ = ความเข้มข้นและปริมาตรของเบส',
    ],
    noteThai: 'เลือกอินดิเคเตอร์ที่มีช่วง pH การเปลี่ยนสีครอบคลุมค่า pH ณ จุดสมมูล',
  },
];

export const REAL_WORLD_TOPICS: RealWorldTopic[] = [
  {
    id: 'blood_buffer',
    title: 'ระบบบัฟเฟอร์ในเลือดมนุษย์',
    subtitle: 'กลไกรักษาดุลยภาพ H₂CO₃ / HCO₃⁻ ร่วมกับการหายใจ',
    badge: 'ชีวเคมีในร่างกาย',
    phRange: 'pH 7.35 – 7.45',
    equation: 'CO₂(g) + H₂O(l) ⇌ H₂CO₃(aq) ⇌ H⁺(aq) + HCO₃⁻(aq)',
    summary:
      'เลือดมนุษย์ต้องควบคุมค่า pH ให้อยู่ในช่วงแคบมาก (7.35–7.45) หากต่ำกว่า 7.35 จะเกิดภาวะเลือดเป็นกรด (Acidosis) และหากสูงกว่า 7.45 จะเกิดภาวะเลือดเป็นเบส (Alkalosis) ซึ่งอันตรายต่อการทำงานของเอนไซม์และหัวใจ',
    mechanismSteps: [
      'เมื่อออกกำลังกายหนัก กล้ามเนื้อสร้างกรดแลกติก (ให้ H⁺ เพิ่มขึ้น) ไอออน HCO₃⁻ ในเลือดจะเข้ารับ H⁺ กลายเป็น H₂CO₃ ทันที',
      'H₂CO₃ สลายตัวเป็นน้ำและแก๊ส CO₂ จากนั้นสมองสั่งให้ปอดหายใจเร็วขึ้นเพื่อขับ CO₂ ออก ดึงสมดุลไปข้างหน้าและรักษา pH ให้คงที่',
      'หากหายใจหอบเร็วเกินไป (Hyperventilation) ร่างกายเสีย CO₂ มากเกิน สมดุลย้อนกลับทำให้เลือดเป็นเบสเล็กน้อย',
    ],
    highlightFact: 'ในพลาสมาเลือดปกติ มีอัตราส่วน [HCO₃⁻] ต่อ [H₂CO₃] เท่ากับ 20 : 1 สอดคล้องกับ pH = 6.10 + log(20) = 7.40 พอดี!',
  },
  {
    id: 'antacids',
    title: 'ยาลดกรดในกระเพาะอาหาร',
    subtitle: 'ปฏิกิริยาสะเทินด้วยเบสอ่อนที่ไม่ทำลายเยื่อบุกระเพาะ',
    badge: 'เภสัชเคมีใกล้ตัว',
    phRange: 'ปรับจาก pH ~1.5 สู่ pH 3.5 – 4.5',
    equation: 'Mg(OH)₂(s) + 2HCl(aq) → MgCl₂(aq) + 2H₂O(l)',
    summary:
      'น้ำย่อยในกระเพาะอาหารมีกรดไฮโดรคลอริก (HCl) เข้มข้นประมาณ 0.03–0.10 M (pH 1.0–2.0) เมื่อมีกรดเกินจะเกิดอาการแสบร้อนกลางอก ยาลดกรดจึงใช้สารประกอบเบสอ่อนหรือเกลือคาร์บอเนตเข้าไปทำปฏิกิริยาสะเทินส่วนเกิน',
    mechanismSteps: [
      'ใช้สารแขวนลอย Mg(OH)₂ (Milk of Magnesia) และ Al(OH)₃ ซึ่งเป็นเบสอ่อนละลายน้ำน้อย จึงไม่ทำให้กระเพาะกลายเป็นเบสแรงกะทันหัน',
      'ยาลดกรดกลุ่ม NaHCO₃ หรือ CaCO₃ ออกฤทธิ์เร็วแต่เกิดแก๊ส CO₂ จึงอาจทำให้รู้สึกท้องอืดหรือเรอได้',
      'ห้ามใช้เบสแก่เช่น NaOH เด็ดขาด เพราะมีฤทธิ์กัดกร่อนเนื้อเยื่อรุนแรงและปล่อยความร้อนสูง',
    ],
    highlightFact: 'ยาลดกรดสูตรผสมมักรวม Mg(OH)₂ (ออกฤทธิ์เร็วแต่ระบายท้อง) เข้ากับ Al(OH)₃ (ออกฤทธิ์นานแต่ทำให้ท้องผูก) เพื่อถ่วงดุลผลข้างเคียง!',
  },
  {
    id: 'soil_pool',
    title: 'การปรับสภาพ pH ดินและสระว่ายน้ำ',
    subtitle: 'เคมีเกษตรกรรมและสุขาภิบาลน้ำเพื่อประสิทธิภาพสูงสุด',
    badge: 'เกษตรและสิ่งแวดล้อม',
    phRange: 'ดินเพาะปลูก pH 6.0–7.0 | สระน้ำ pH 7.2–7.6',
    equation: 'CaO(s) + 2H⁺(aq) → Ca²⁺(aq) + H₂O(l)',
    summary:
      'พืชส่วนใหญ่ดูดซึมธาตุอาหารหลัก (N, P, K) ได้ดีที่สุดเมื่อดินมี pH 6.0–7.0 ขณะที่สระว่ายน้ำต้องคุม pH 7.2–7.6 เพื่อให้คลอรีนฆ่าเชื้อในรูปกรดไฮโปคลอรัส (HOCl) ทำงานได้เต็มประสิทธิภาพและไม่ระคายเคืองตา',
    mechanismSteps: [
      'แก้ดินเปรี้ยว (pH < 5.5): หว่านปูนขาว CaO, Ca(OH)₂ หรือหินปูนบด CaCO₃ เพื่อสะเทิน H⁺ ในดิน',
      'แก้ดินด่าง (pH > 8.0): เติมกำมะถันผง (S) หรือแอมโมเนียมซัลเฟต (NH₄)₂SO₄ ซึ่งเป็นเกลือกรด',
      'สระว่ายน้ำ: เติมโซดาแอช (Na₂CO₃) เมื่อน้ำเป็นกรดเกินไป หรือเติม NaHSO₄ เมื่อน้ำเป็นเบสเกินไป',
    ],
    highlightFact: 'ดอกไฮเดรนเยียทำหน้าที่เหมือนอินดิเคเตอร์ธรรมชาติ! ในดินกรด (pH < 5.5) ดอกจะมีสีน้ำเงิน เพราะละลาย Al³⁺ ได้ดี แต่ในดินเบสจะเปลี่ยนเป็นสีชมพู',
  },
  {
    id: 'acid_rain',
    title: 'ปรากฏการณ์ฝนกรด (Acid Rain)',
    subtitle: 'จากออกไซด์ของอโลหะในอากาศสู่การกัดกร่อนหินปูนและระบบนิเวศ',
    badge: 'เคมีบรรยากาศ',
    phRange: 'น้ำฝนปกติ pH ~5.6 | ฝนกรด pH < 5.0',
    equation: 'SO₃(g) + H₂O(l) → H₂SO₄(aq)  และ  CaCO₃(s) + H₂SO₄(aq) → CaSO₄(aq) + CO₂(g) + H₂O(l)',
    summary:
      'น้ำฝนธรรมชาติมีฤทธิ์เป็นกรดอ่อนอยู่แล้ว (pH ≈ 5.6) เพราะละลายแก๊ส CO₂ กลายเป็นกรดคาร์บอนิก (H₂CO₃) แต่เมื่อโรงงานและรถยนต์ปล่อยแก๊ส SO₂ และ NOₓ จะเกิดกรดแก่ H₂SO₄ และ HNO₃ ทำให้ค่า pH ลดต่ำกว่า 5.0',
    mechanismSteps: [
      'การเผาไหม้ถ่านหินและน้ำมันปล่อย SO₂ ซึ่งถูกออกซิไดส์ในอากาศเป็น SO₃ แล้วรวมกับละอองน้ำได้กรดซัลฟิวริก (H₂SO₄)',
      'เครื่องยนต์อุณหภูมิสูงทำให้ N₂ รวมกับ O₂ ได้ NO และ NO₂ ซึ่งทำปฏิกิริยากับน้ำเกิดเป็นกรดไนตริก (HNO₃)',
      'ฝนกรดกัดกร่อนโบราณสถานหินอ่อน/หินปูน (CaCO₃) ชะล้างธาตุอาหารในดิน และทำให้น้ำในแหล่งน้ำไม่เหมาะต่อสัตว์น้ำ',
    ],
    highlightFact: 'โรงไฟฟ้าสมัยใหม่ติดตั้งระบบ Flue-Gas Desulfurization (FGD) พ่นน้ำปูนขาว CaCO₃ ดักจับแก๊ส SO₂ ก่อนปล่อยออกปล่องได้มากกว่า 90%!',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    topicBadge: 'ทฤษฎีกรด-เบส',
    question:
      'จากปฏิกิริยา HSO₃⁻(aq) + NH₃(aq) ⇌ SO₃²⁻(aq) + NH₄⁺(aq) ข้อใดระบุ "คู่กรด-เบส" ตามทฤษฎีเบรินสเตด-ลาวรี ได้ถูกต้องทั้งหมด?',
    options: [
      'HSO₃⁻ เป็นคู่กรดของ NH₄⁺ และ NH₃ เป็นคู่เบสของ SO₃²⁻',
      'HSO₃⁻ เป็นคู่กรดของ SO₃²⁻ และ NH₄⁺ เป็นคู่กรดของ NH₃',
      'SO₃²⁻ เป็นคู่กรดของ HSO₃⁻ และ NH₃ เป็นคู่กรดของ NH₄⁺',
      'HSO₃⁻ และ NH₃ ต่างทำหน้าที่เป็นเบสทั้งคู่',
    ],
    correctIndex: 1,
    explanation:
      'ตามทฤษฎีเบรินสเตด-ลาวรี HSO₃⁻ ให้โปรตอน (H⁺) แก่ NH₃ แล้วกลายเป็น SO₃²⁻ ดังนั้น HSO₃⁻ / SO₃²⁻ จึงเป็นคู่กรด-เบสกัน และ NH₃ รับ H⁺ กลายเป็น NH₄⁺ ดังนั้น NH₄⁺ / NH₃ จึงเป็นคู่กรด-เบสกัน (ตัวที่มี H⁺ มากกว่า 1 ตัวคือคู่กรด)',
  },
  {
    id: 2,
    topicBadge: 'ทฤษฎีลิวอิส',
    question:
      'ในปฏิกิริยาการเกิดพันธะโคออร์ดิเนตโควาเลนต์ NH₃ + BF₃ → H₃N–BF₃ เหตุใด BF₃ จึงจัดเป็น "กรดลิวอิส (Lewis Acid)"?',
    options: [
      'เพราะ BF₃ สามารถแตกตัวให้ H⁺ ในน้ำได้',
      'เพราะโบรอน (B) ใน BF₃ มีเวเลนซ์อิเล็กตรอนไม่ครบออกเตต จึงรับคู่อิเล็กตรอนจาก NH₃',
      'เพราะฟลูออรีน (F) ให้คู่อิเล็กตรอนโดดเดี่ยวแก่ไนโตรเจน (N)',
      'เพราะ BF₃ สามารถให้ OH⁻ เมื่อละลายในตัวทำละลายอินทรีย์',
    ],
    correctIndex: 1,
    explanation:
      'นิยามของลิวอิสระบุว่า "กรดคือสารที่รับคู่อิเล็กตรอน" และ "เบสคือสารที่ให้คู่อิเล็กตรอน" อะตอม B ใน BF₃ มีอิเล็กตรอนรอบตัวเพียง 6 ตัว (มีออร์บิทัลว่าง) จึงรับคู่อิเล็กตรอนโดดเดี่ยวจาก N ใน NH₃ ได้',
  },
  {
    id: 3,
    topicBadge: 'การคำนวณ pH กรดอ่อน',
    question:
      'สารละลายกรดแอซีติก (CH₃COOH) เข้มข้น 0.05 mol/dm³ (กำหนดให้ Kₐ = 1.8 × 10⁻⁵ และ log 9.5 ≈ 0.98) จะมีค่า pH ประมาณเท่าใด?',
    options: ['pH = 1.30', 'pH = 2.02', 'pH = 3.02', 'pH = 4.74'],
    correctIndex: 2,
    explanation:
      'คำนวณจาก [H₃O⁺] ≈ √(Kₐ × C) = √(1.8 × 10⁻⁵ × 0.05) = √(0.90 × 10⁻⁶) = √(9.0 × 10⁻⁷) = 9.49 × 10⁻⁴ M ดังนั้น pH = −log(9.5 × 10⁻⁴) = 4 − log(9.5) ≈ 4 − 0.98 = 3.02',
  },
  {
    id: 4,
    topicBadge: 'ร้อยละการแตกตัว',
    question:
      'เมื่อเติมน้ำกลั่นลงในสารละลายกรดอ่อน HF เพื่อเจือจางให้มีความเข้มข้นลดลง ข้อใดกล่าวถึงการเปลี่ยนแปลงที่เกิดขึ้นได้ถูกต้อง (ที่อุณหภูมิคงที่)?',
    options: [
      'ค่า Kₐ เพิ่มขึ้น และร้อยละการแตกตัวเพิ่มขึ้น',
      'ค่า Kₐ คงที่ ร้อยละการแตกตัวเพิ่มขึ้น และค่า pH เพิ่มขึ้น',
      'ค่า Kₐ คงที่ ร้อยละการแตกตัวลดลง และความเข้มข้น [H₃O⁺] เพิ่มขึ้น',
      'ค่า Kₐ ลดลง และค่า pH ลดลง',
    ],
    correctIndex: 1,
    explanation:
      'ค่าคงที่สมดุล Kₐ ขึ้นกับอุณหภูมิเท่านั้นจึงคงที่ เมื่อเจือจาง (C ลดลง) ร้อยละการแตกตัว (% = √(Kₐ/C) × 100) จะเพิ่มขึ้น แต่ความเข้มข้น [H₃O⁺] สุทธิต่อปริมาตรจะลดลง ทำให้ค่า pH เพิ่มขึ้นเข้าใกล้ 7',
  },
  {
    id: 5,
    topicBadge: 'ไฮโดรลิซิสของเกลือ',
    question:
      'เมื่อนำเกลือต่อไปนี้ละลายน้ำที่ความเข้มข้น 0.10 M เท่ากัน ข้อใดเรียงลำดับค่า pH ของสารละลายจาก "น้อยไปมาก" ได้ถูกต้อง?',
    options: [
      'NH₄Cl < NaCl < CH₃COONa',
      'CH₃COONa < NaCl < NH₄Cl',
      'NaCl < NH₄Cl < CH₃COONa',
      'NH₄Cl < CH₃COONa < NaCl',
    ],
    correctIndex: 0,
    explanation:
      'NH₄Cl เป็นเกลือกรด (NH₄⁺ ไฮโดรลิซิสให้ H₃O⁺, pH ≈ 5.13) < NaCl เป็นเกลือกลางไม่เกิดไฮโดรลิซิส (pH = 7.00) < CH₃COONa เป็นเกลือเบส (CH₃COO⁻ ไฮโดรลิซิสให้ OH⁻, pH ≈ 8.87)',
  },
  {
    id: 6,
    topicBadge: 'การเลือกอินดิเคเตอร์',
    question:
      'ในการไทเทรตสารละลาย CH₃COOH เข้มข้น 0.10 M ปริมาตร 25.0 mL ด้วยสารละลาย NaOH เข้มข้น 0.10 M ควรเลือกใช้อินดิเคเตอร์ชนิดใดจึงจะบอกจุดยุติได้ใกล้เคียงจุดสมมูลมากที่สุด?',
    options: [
      'เมทิลออเรนจ์ (ช่วง pH 3.1 – 4.4)',
      'เมทิลเรด (ช่วง pH 4.2 – 6.3)',
      'ฟีนอล์ฟทาลีน (ช่วง pH 8.2 – 10.0)',
      'ไทมอลบลูช่วงกรด (ช่วง pH 1.2 – 2.8)',
    ],
    correctIndex: 2,
    explanation:
      'การไทเทรตกรดอ่อน (CH₃COOH) ด้วยเบสแก่ (NaOH) ณ จุดสมมูลจะได้เกลือเบส CH₃COONa ซึ่งเกิดไฮโดรลิซิสทำให้มี pH ≈ 8.72 ดังนั้นฟีนอล์ฟทาลีน (เปลี่ยนสีช่วง pH 8.2–10.0) จึงเหมาะสมที่สุด',
  },
  {
    id: 7,
    topicBadge: 'ปริมาณสัมพันธ์การไทเทรต',
    question:
      'ในการไทเทรตสารละลาย H₂SO₄ ปริมาตร 20.0 mL ต้องใช้สารละลายมาตรฐาน NaOH เข้มข้น 0.20 M ปริมาตร 30.0 mL จึงจะถึงจุดสมมูลพอดี สารละลาย H₂SO₄ มีความเข้มข้นกี่ mol/dm³?',
    options: ['0.075 M', '0.15 M', '0.30 M', '0.60 M'],
    correctIndex: 1,
    explanation:
      'จากสมการ 2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O ใช้สูตร a·C₁·V₁ = b·C₂·V₂ โดย H₂SO₄ แตกตัวให้ H⁺ ได้ 2 โมล (a = 2) และ NaOH ให้ OH⁻ 1 โมล (b = 1) แทนค่า: 2 × C₁ × 20.0 = 1 × 0.20 × 30.0 → 40·C₁ = 6.0 → C₁ = 0.15 M',
  },
  {
    id: 8,
    topicBadge: 'สารละลายบัฟเฟอร์',
    question:
      'สารละลายผสมคู่ใดต่อไปนี้ เมื่อผสมเข้าด้วยกันแล้วเกิดเป็น "สารละลายบัฟเฟอร์"?',
    options: [
      'HCl 0.10 M 50 mL ผสมกับ NaCl 0.10 M 50 mL',
      'HNO₃ 0.10 M 25 mL ผสมกับ KOH 0.10 M 25 mL',
      'CH₃COOH 0.20 M 50 mL ผสมกับ NaOH 0.10 M 50 mL',
      'CH₃COOH 0.10 M 50 mL ผสมกับ NaOH 0.20 M 50 mL',
    ],
    correctIndex: 2,
    explanation:
      'CH₃COOH (0.20 × 50 = 10 mmol) ทำปฏิกิริยากับ NaOH (0.10 × 50 = 5 mmol) ได้เกลือ CH₃COONa 5 mmol และเหลือกรดอ่อน CH₃COOH 5 mmol ในสารละลายเดียวกัน จึงมีทั้งกรดอ่อนและคู่เบส เกิดเป็นบัฟเฟอร์พอดี!',
  },
  {
    id: 9,
    topicBadge: 'การคำนวณ pH บัฟเฟอร์',
    question:
      'สารละลายบัฟเฟอร์ประกอบด้วย CH₃COOH เข้มข้น 0.10 M และ CH₃COONa เข้มข้น 0.20 M จะมีค่า pH เท่าใด? (กำหนดให้ pKₐ ของ CH₃COOH = 4.74 และ log 2 = 0.30)',
    options: ['pH = 4.44', 'pH = 4.74', 'pH = 5.04', 'pH = 9.26'],
    correctIndex: 2,
    explanation:
      'จากสมการแฮนเดอร์สัน-แฮสเซลบาล์ก: pH = pKₐ + log([เกลือ]/[กรด]) = 4.74 + log(0.20 / 0.10) = 4.74 + log(2) = 4.74 + 0.30 = 5.04',
  },
  {
    id: 10,
    topicBadge: 'กลไกบัฟเฟอร์และกราฟไทเทรต',
    question:
      'เมื่อเติม HCl จำนวนเล็กน้อยลงในระบบบัฟเฟอร์ NH₃ / NH₄Cl ปฏิกิริยาใดจะเกิดขึ้นเพื่อต้านทานการเปลี่ยนแปลงค่า pH?',
    options: [
      'NH₄⁺(aq) + H₃O⁺(aq) → NH₅²⁺(aq) + H₂O(l)',
      'NH₃(aq) + H₃O⁺(aq) → NH₄⁺(aq) + H₂O(l)',
      'Cl⁻(aq) + H₃O⁺(aq) → HCl(g) + H₂O(l)',
      'NH₄⁺(aq) + OH⁻(aq) → NH₃(aq) + H₂O(l)',
    ],
    correctIndex: 1,
    explanation:
      'เมื่อเติมกรดแก่ (เพิ่ม H₃O⁺) เบสอ่อน NH₃ ที่มีอยู่ในบัฟเฟอร์จะเข้ารับโปรตอนทันที กลายเป็นคู่กรด NH₄⁺ และน้ำ (NH₃ + H₃O⁺ → NH₄⁺ + H₂O) ทำให้ H₃O⁺ อิสระแทบไม่เพิ่มขึ้น ค่า pH จึงลดลงเพียงเล็กน้อยเท่านั้น',
  },
];
