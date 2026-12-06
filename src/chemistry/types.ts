export type ModuleId = 'theory' | 'sandbox' | 'titration' | 'learn';

export type ChemicalCategory = 'acids' | 'bases' | 'salts' | 'buffers';

export type ChemicalId =
  | 'HCl'
  | 'CH3COOH'
  | 'HF'
  | 'NaOH'
  | 'NH3'
  | 'NaCl'
  | 'NH4Cl'
  | 'CH3COONa'
  | 'buffer_acetate'
  | 'buffer_blood';

export type IndicatorId =
  | 'methyl_orange'
  | 'bromothymol_blue'
  | 'phenolphthalein'
  | 'universal';

export type TitrationPresetId =
  | 'strong_strong'
  | 'weak_acid_strong_base'
  | 'strong_acid_weak_base';

export interface ChemicalSpec {
  id: ChemicalId;
  category: ChemicalCategory;
  subType:
    | 'strong_acid'
    | 'weak_acid'
    | 'strong_base'
    | 'weak_base'
    | 'neutral_salt'
    | 'acidic_salt'
    | 'basic_salt'
    | 'buffer';
  formula: string;
  thaiName: string;
  badgeText: string;
  ka?: number;
  kb?: number;
  pka?: number;
  pkb?: number;
  equation: string;
  description: string;
  particleLabels: {
    intact?: string;
    cation: string;
    anion: string;
    spectator?: string;
  };
}

export interface IndicatorSpec {
  id: IndicatorId;
  thaiName: string;
  englishName: string;
  lowPh: number;
  highPh: number;
  lowColorHex: string;
  highColorHex: string;
  lowOpacity: number;
  highOpacity: number;
  rangeDescription: string;
}

export interface IndicatorVisual {
  hex: string;
  opacity: number;
  label: string;
}

export interface EquilibriumResult {
  pH: number;
  pOH: number;
  h3oPlus: number;
  ohMinus: number;
  effectiveConcentration: number;
  percentIonization: number;
  constantLabel?: string;
  constantValue?: number;
  equation: string;
  natureThai: 'กรด' | 'กลาง' | 'เบส';
  // Relative particle fractions (0..1) for 3D X-Ray simulation
  particleProfile: {
    intactCount: number;
    h3oCount: number;
    ohCount: number;
    conjugateIonCount: number;
    spectatorCount: number;
  };
  // Buffer specific fields
  bufferInfo?: {
    acidMoles: number;
    baseMoles: number;
    initialAcidMoles: number;
    initialBaseMoles: number;
    isOverflowed: boolean;
    overflowType: 'none' | 'acid_overflow' | 'base_overflow';
    pureWaterPh: number;
    pureWaterDeltaPh: number;
    bufferDeltaPh: number;
  };
}

export interface TitrationPreset {
  id: TitrationPresetId;
  thaiTitle: string;
  subtitle: string;
  analyteName: string;
  analyteFormula: string;
  titrantName: string;
  titrantFormula: string;
  defaultAnalyteMolarity: number;
  analyteVolumeMl: number;
  titrantMolarity: number;
  equivalencePhAtDefault: number;
  recommendedIndicator: IndicatorId;
  reactionEquation: string;
  equivalenceExplanation: string;
}

export interface TitrationPoint {
  volumeMl: number;
  pH: number;
  pOH: number;
  h3oPlus: number;
  ohMinus: number;
  regionThai: string;
  neutralizedFraction: number; // 0 to 1+
}

export interface FormulaCardItem {
  id: string;
  title: string;
  category: string;
  formulaDisplay: string;
  variablesThai: string[];
  noteThai: string;
}

export interface RealWorldTopic {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  phRange: string;
  equation: string;
  summary: string;
  mechanismSteps: string[];
  highlightFact: string;
}

export interface QuizQuestion {
  id: number;
  topicBadge: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
