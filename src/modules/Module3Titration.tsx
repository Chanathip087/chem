import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Droplet,
  Droplets,
  Eye,
  LineChart,
  Microscope,
  RotateCcw,
  Settings2,
  Trophy,
  Video,
  XCircle,
} from 'lucide-react';
import { INDICATORS, TITRATION_PRESETS } from '../chemistry/data';
import {
  evaluateIndicatorFit,
  generateTitrationCurve,
  getIndicatorVisual,
  solveTitrationPoint,
} from '../chemistry/engine';
import { IndicatorId, TitrationPresetId } from '../chemistry/types';
import { CollapsibleIconRail, IconRailItem } from '../components/CollapsibleIconRail';
import { TitrationChart } from '../components/charts/TitrationChart';
import { TitrationScene3D } from '../components/three/TitrationScene3D';
import { usePhTheme } from '../context/PhThemeContext';

const TITRATION_INDICATORS: IndicatorId[] = [
  'phenolphthalein',
  'bromothymol_blue',
  'methyl_orange',
];

const CHALLENGE_ANALYTE_VOLUME_ML = 20.0;

function generateUnknownMolarity(): number {
  // Uniform 0.050..0.250 M inclusive rounded to 3 decimal places
  const milli = Math.floor(Math.random() * 201) + 50; // 50..250
  return Number((milli / 1000).toFixed(3));
}

interface ChallengeResult {
  submittedMolarity: number;
  targetMolarity: number;
  errorPercent: number;
  grade: 'excellent' | 'passed' | 'failed';
  equivalenceVolumeMl: number;
  dispensedAtSubmitMl: number;
}

export const Module3Titration: React.FC = () => {
  const [presetId, setPresetId] = useState<TitrationPresetId>('weak_acid_strong_base');
  const [indicatorId, setIndicatorId] = useState<IndicatorId>('phenolphthalein');
  const [dispensedVolumeMl, setDispensedVolumeMl] = useState<number>(0);
  const [isDripping, setIsDripping] = useState<boolean>(false);
  const [isMicroView, setIsMicroView] = useState<boolean>(false);
  const [resetCamTrigger, setResetCamTrigger] = useState<number>(0);
  const [activePanelId, setActivePanelId] = useState<string | null>(null);

  // IPST Grade 11 Challenge Mode state
  const [isChallengeMode, setIsChallengeMode] = useState<boolean>(false);
  const [challengeTargetMolarity, setChallengeTargetMolarity] = useState<number>(() =>
    generateUnknownMolarity()
  );
  const [challengeAnswerInput, setChallengeAnswerInput] = useState<string>('');
  const [challengeValidationError, setChallengeValidationError] = useState<string | null>(null);
  const [challengeResult, setChallengeResult] = useState<ChallengeResult | null>(null);

  const dripIntervalRef = useRef<number | null>(null);
  const { setLivePh, accentColor, accentSoft } = usePhTheme();

  const activePreset = useMemo(
    () => TITRATION_PRESETS.find((p) => p.id === presetId) || TITRATION_PRESETS[0],
    [presetId]
  );

  const activeIndicator = useMemo(
    () => INDICATORS.find((i) => i.id === indicatorId) || INDICATORS[3],
    [indicatorId]
  );

  const isChallengeMasked = isChallengeMode && challengeResult === null;
  const effectiveAnalyteVolumeMl = isChallengeMode
    ? CHALLENGE_ANALYTE_VOLUME_ML
    : activePreset.analyteVolumeMl;
  const effectiveAnalyteMolarity = isChallengeMode
    ? challengeTargetMolarity
    : activePreset.defaultAnalyteMolarity;

  const equivalenceVolumeMl =
    (effectiveAnalyteMolarity * effectiveAnalyteVolumeMl) / activePreset.titrantMolarity;

  const fullCurve = useMemo(
    () =>
      generateTitrationCurve(
        presetId,
        effectiveAnalyteMolarity,
        50.0,
        effectiveAnalyteVolumeMl,
        activePreset.titrantMolarity
      ),
    [
      presetId,
      effectiveAnalyteMolarity,
      effectiveAnalyteVolumeMl,
      activePreset.titrantMolarity,
    ]
  );

  const currentPoint = useMemo(
    () =>
      solveTitrationPoint(
        presetId,
        effectiveAnalyteMolarity,
        effectiveAnalyteVolumeMl,
        activePreset.titrantMolarity,
        dispensedVolumeMl
      ),
    [
      presetId,
      effectiveAnalyteMolarity,
      effectiveAnalyteVolumeMl,
      activePreset.titrantMolarity,
      dispensedVolumeMl,
    ]
  );

  const equivalencePoint = useMemo(
    () =>
      solveTitrationPoint(
        presetId,
        effectiveAnalyteMolarity,
        effectiveAnalyteVolumeMl,
        activePreset.titrantMolarity,
        equivalenceVolumeMl
      ),
    [
      presetId,
      effectiveAnalyteMolarity,
      effectiveAnalyteVolumeMl,
      activePreset.titrantMolarity,
      equivalenceVolumeMl,
    ]
  );

  const indicatorVisual = useMemo(() => {
    const base = getIndicatorVisual(indicatorId, currentPoint.pH);
    if (currentPoint.neutralizedFraction <= 1) {
      return base;
    }
    const excessRatio = Math.min(1, (currentPoint.neutralizedFraction - 1) / 0.5);
    const factor = 1 - 0.35 * excessRatio;
    const clean = base.hex.replace('#', '');
    const r = Math.round(parseInt(clean.slice(0, 2), 16) * factor);
    const g = Math.round(parseInt(clean.slice(2, 4), 16) * factor);
    const b = Math.round(parseInt(clean.slice(4, 6), 16) * factor);
    const darkenedHex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    return {
      ...base,
      hex: darkenedHex,
      opacity: Math.min(0.95, base.opacity + 0.22 * excessRatio),
    };
  }, [indicatorId, currentPoint.pH, currentPoint.neutralizedFraction]);

  const indicatorFit = useMemo(
    () => evaluateIndicatorFit(presetId, indicatorId),
    [presetId, indicatorId]
  );

  const maskedColorLabel = useMemo(
    () => indicatorVisual.label.replace(/\s*\([^)]*\)/g, ''),
    [indicatorVisual.label]
  );

  const stopHoldDrip = useCallback(() => {
    if (dripIntervalRef.current !== null) {
      window.clearInterval(dripIntervalRef.current);
      dripIntervalRef.current = null;
    }
    setIsDripping(false);
  }, []);

  const addVolume = (deltaMl: number) => {
    setDispensedVolumeMl((prev) => Number(Math.min(50.0, prev + deltaMl).toFixed(2)));
  };

  const startHoldDrip = () => {
    if (dispensedVolumeMl >= 50.0 || dripIntervalRef.current !== null) return;
    setIsDripping(true);
    addVolume(0.2);
    dripIntervalRef.current = window.setInterval(() => {
      setDispensedVolumeMl((prev) => Math.min(50.0, Number((prev + 0.1).toFixed(1))));
    }, 95);
  };

  useEffect(() => {
    if (isDripping && dispensedVolumeMl >= 50.0) {
      stopHoldDrip();
    }
  }, [isDripping, dispensedVolumeMl, stopHoldDrip]);

  // Mask pH-reactive accent color while Challenge Mode is active and unsubmitted
  useEffect(() => {
    if (isChallengeMasked) {
      setLivePh(null);
    } else {
      setLivePh(currentPoint.pH);
    }
    return () => setLivePh(null);
  }, [isChallengeMasked, currentPoint.pH, setLivePh]);

  // Safety stop for hold-to-drip on window pointerup/blur/unmount
  useEffect(() => {
    const handleGlobalStop = () => stopHoldDrip();
    window.addEventListener('pointerup', handleGlobalStop);
    window.addEventListener('pointercancel', handleGlobalStop);
    window.addEventListener('blur', handleGlobalStop);
    return () => {
      window.removeEventListener('pointerup', handleGlobalStop);
      window.removeEventListener('pointercancel', handleGlobalStop);
      window.removeEventListener('blur', handleGlobalStop);
      stopHoldDrip();
    };
  }, [stopHoldDrip]);

  const handleSelectPreset = (id: TitrationPresetId) => {
    stopHoldDrip();
    setPresetId(id);
    setDispensedVolumeMl(0);
    if (isChallengeMode) {
      setChallengeTargetMolarity(generateUnknownMolarity());
      setChallengeAnswerInput('');
      setChallengeValidationError(null);
      setChallengeResult(null);
    } else {
      const spec = TITRATION_PRESETS.find((p) => p.id === id);
      if (spec) {
        setIndicatorId(spec.recommendedIndicator);
      }
    }
  };

  const startNewChallenge = () => {
    stopHoldDrip();
    setIsChallengeMode(true);
    setChallengeTargetMolarity(generateUnknownMolarity());
    setDispensedVolumeMl(0);
    setChallengeAnswerInput('');
    setChallengeValidationError(null);
    setChallengeResult(null);
  };

  const exitChallengeMode = () => {
    stopHoldDrip();
    setIsChallengeMode(false);
    setDispensedVolumeMl(0);
    setChallengeAnswerInput('');
    setChallengeValidationError(null);
    setChallengeResult(null);
  };

  const handleSubmitChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    const submitted = parseFloat(challengeAnswerInput.trim());
    if (!Number.isFinite(submitted) || submitted <= 0) {
      setChallengeValidationError(
        'กรุณากรอกค่าความเข้มข้นเป็นตัวเลขที่มากกว่า 0 (เช่น 0.125 mol/dm³)'
      );
      return;
    }
    setChallengeValidationError(null);
    const errorPercent =
      (Math.abs(submitted - challengeTargetMolarity) / challengeTargetMolarity) * 100;
    const grade: ChallengeResult['grade'] =
      errorPercent <= 2 + 1e-9 ? 'excellent' : errorPercent <= 5 + 1e-9 ? 'passed' : 'failed';
    setChallengeResult({
      submittedMolarity: submitted,
      targetMolarity: challengeTargetMolarity,
      errorPercent,
      grade,
      equivalenceVolumeMl,
      dispensedAtSubmitMl: dispensedVolumeMl,
    });
  };

  const railItems: IconRailItem[] = useMemo(
    () => [
      {
        id: 'setup',
        label: 'ตั้งค่าคู่ไทเทรต & อินดิเคเตอร์',
        icon: Settings2,
      },
      {
        id: 'burette',
        label: 'ควบคุมก๊อกบิวเรตต์ (หยดทีละหยด / กดค้าง / รีเซ็ต)',
        icon: Droplets,
      },
      {
        id: 'chart',
        label: 'กราฟไทเทรตเรียลไทม์',
        icon: LineChart,
      },
      {
        id: 'challenge',
        label: 'โหมดท้าทายหาความเข้มข้นปริศนา',
        icon: Trophy,
        badge: isChallengeMode ? 'LAB' : undefined,
      },
    ],
    [isChallengeMode]
  );

  const isAnalyteBase = presetId === 'strong_acid_weak_base';

  const renderPanelContent = (panelId: string) => {
    if (panelId === 'setup') {
      return (
        <div className="space-y-4">
          {/* 3 Titration Presets */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#1C1917]">
              เลือกระบบการไทเทรต (ไทแทรนต์มาตรฐาน {activePreset.titrantMolarity.toFixed(3)} M):
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {TITRATION_PRESETS.map((preset) => {
                const selected = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`px-3 py-2 rounded-xl border text-left transition-all duration-300 ${
                      selected
                        ? 'text-[#1C1917] shadow-sm'
                        : 'bg-[#F4F3EE]/70 border-[#E2DFD5] text-[#57534E] hover:bg-[#ECEAE2]'
                    }`}
                    style={
                      selected
                        ? { backgroundColor: accentSoft, borderColor: accentColor }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold leading-snug text-[#1C1917]">
                        {preset.thaiTitle}
                      </span>
                      <span
                        className="shrink-0 whitespace-nowrap font-mono text-[11px] font-semibold transition-colors duration-500"
                        style={{ color: selected ? accentColor : '#57534E' }}
                      >
                        {preset.analyteFormula} + {preset.titrantFormula}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#57534E] mt-0.5 leading-snug">
                      {preset.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
            {isChallengeMode && (
              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 leading-relaxed">
                โหมดท้าทายกำลังทำงาน: ใช้สารตัวอย่างปริศนา 20.0 mL และไทแทรนต์มาตรฐาน{' '}
                {activePreset.titrantMolarity.toFixed(3)} M (การเปลี่ยนระบบจะสุ่มโจทย์ใหม่)
              </p>
            )}
          </div>

          {/* Indicator Selector */}
          <div className="pt-3 border-t border-[#E2DFD5] space-y-2.5">
            <label className="block text-xs font-bold text-[#1C1917]">
              เลือกอินดิเคเตอร์หยดในขวดรูปชมพู่:
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {TITRATION_INDICATORS.map((id) => {
                const spec = INDICATORS.find((i) => i.id === id)!;
                const active = indicatorId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIndicatorId(id)}
                    className={`px-3 py-2 rounded-xl border text-left transition-all duration-300 flex items-center justify-between gap-2 ${
                      active
                        ? 'text-[#1C1917] font-bold shadow-sm'
                        : 'bg-[#F4F3EE]/70 border-[#E2DFD5] text-[#57534E] hover:bg-[#ECEAE2] font-medium'
                    }`}
                    style={
                      active
                        ? { backgroundColor: accentSoft, borderColor: accentColor }
                        : undefined
                    }
                  >
                    <span className="text-xs leading-snug">{spec.thaiName}</span>
                    <span className="text-[11px] font-mono text-[#57534E] shrink-0">
                      pH {spec.lowPh}–{spec.highPh}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Smart Indicator Suitability Feedback Badge (Hidden in unsubmitted Challenge Mode) */}
            {!isChallengeMasked && (
              <div
                className={`p-2.5 rounded-xl border text-xs leading-relaxed ${
                  indicatorFit.status === 'excellent'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : indicatorFit.status === 'acceptable'
                    ? 'bg-sky-50 border-sky-200 text-sky-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <span className="font-bold">
                  {indicatorFit.status === 'excellent'
                    ? '✅ อินดิเคเตอร์เหมาะสมที่สุด: '
                    : indicatorFit.status === 'acceptable'
                    ? 'ℹ️ ใช้งานได้: '
                    : '⚠️ ข้อควรระวัง: '}
                </span>
                {indicatorFit.messageThai}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (panelId === 'burette') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1C1917]">
              ไทแทรนต์ ({activePreset.titrantFormula} {activePreset.titrantMolarity.toFixed(3)} M)
            </span>
            <span className="font-mono text-xs font-bold text-[#1C1917] bg-[#ECEAE2] border border-[#E2DFD5] px-2 py-0.5 rounded-md">
              {dispensedVolumeMl.toFixed(1)} / 50.0 mL
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-[#ECEAE2] overflow-hidden border border-[#E2DFD5]">
            <div
              className="h-full transition-all duration-150"
              style={{
                width: `${Math.min(100, (dispensedVolumeMl / 50) * 100)}%`,
                backgroundColor: accentColor,
              }}
            />
          </div>

          <button
            type="button"
            disabled={dispensedVolumeMl >= 50}
            onClick={() => addVolume(0.1)}
            className="w-full flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold disabled:opacity-50 border transition-all duration-300 hover:brightness-95"
            style={{
              backgroundColor: accentSoft,
              borderColor: accentColor,
              color: '#1C1917',
            }}
          >
            <Droplet
              className="w-4 h-4 transition-colors duration-500"
              style={{ color: accentColor }}
            />
            <span>+0.1 mL (ทีละหยด)</span>
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={dispensedVolumeMl >= 50}
              onPointerDown={(e) => {
                e.preventDefault();
                startHoldDrip();
              }}
              onPointerUp={stopHoldDrip}
              onPointerLeave={stopHoldDrip}
              onPointerCancel={stopHoldDrip}
              style={{ touchAction: 'none' }}
              className={`col-span-2 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold text-white shadow-sm transition-all select-none ${
                isDripping
                  ? 'bg-emerald-600 scale-[0.99]'
                  : 'bg-[#1C1917] hover:bg-stone-800 disabled:opacity-50'
              }`}
            >
              <Droplet className="w-4 h-4" />
              <span>{isDripping ? 'กำลังหยดต่อเนื่อง...' : 'กดค้างเพื่อหยดต่อเนื่อง'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopHoldDrip();
                setDispensedVolumeMl(0);
              }}
              className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-xs font-bold bg-[#ECEAE2] hover:bg-[#E2DFD5] text-[#1C1917] border border-[#E2DFD5] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>รีเซ็ต</span>
            </button>
          </div>

          <p className="text-[11px] text-[#57534E] leading-relaxed bg-[#F4F3EE] rounded-xl p-2.5 border border-[#E2DFD5]">
            เคล็ดลับแล็บ ม.5: กดค้างเพื่อเติมเร็วในช่วงเริ่มต้น และเปลี่ยนเป็นกด{' '}
            <strong className="text-[#1C1917]">+0.1 mL</strong> เมื่อใกล้จุดยุติเพื่อให้สีเปลี่ยนพอดีในหยดเดียว
          </p>
        </div>
      );
    }

    if (panelId === 'chart') {
      return (
        <div className="space-y-2.5">
          <TitrationChart
            fullCurve={fullCurve}
            dispensedVolumeMl={dispensedVolumeMl}
            currentPoint={currentPoint}
            equivalenceVolumeMl={equivalenceVolumeMl}
            equivalencePh={equivalencePoint.pH}
            indicator={activeIndicator}
            isChallengeHidden={isChallengeMasked}
          />
          {!isChallengeMasked && (
            <div className="text-[11px] text-[#57534E] bg-[#F4F3EE] border border-[#E2DFD5] rounded-xl p-2.5 leading-relaxed">
              {activePreset.equivalenceExplanation}
            </div>
          )}
        </div>
      );
    }

    // panelId === 'challenge'
    return (
      <div className="space-y-3.5">
        {!isChallengeMode ? (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-[#F4F3EE] border border-[#E2DFD5] space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-xs font-bold text-[#1C1917]">
                    ภารกิจไทเทรตหาความเข้มข้นปริศนา (สสวท. ม.5)
                  </h3>
                  <p className="text-[11px] text-[#57534E]">
                    สุ่มความเข้มข้น 0.050–0.250 M (ปริมาตร 20.0 mL)
                  </p>
                </div>
              </div>

              <ul className="text-[11px] text-[#57534E] space-y-1 list-disc pl-4 leading-relaxed">
                <li>ระบบจะซ่อนความเข้มข้นจริง ค่า pH และกราฟไทเทรตชั่วคราว</li>
                <li>เลือกอินดิเคเตอร์ให้เหมาะกับคู่กรด-เบส แล้วไขบิวเรตต์หาจุดยุติจากสีในขวด 3 มิติ</li>
                <li>
                  คำนวณความเข้มข้นด้วยสูตร <span className="font-mono font-bold text-[#1C1917]">a·C₁V₁ = b·C₂V₂</span>
                </li>
                <li>เกณฑ์ผ่าน: คลาดเคลื่อนไม่เกิน ±5% (≤ ±2% ระดับยอดเยี่ยม)</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={startNewChallenge}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white shadow-sm transition-all hover:brightness-110"
              style={{ backgroundColor: accentColor }}
            >
              <Trophy className="w-4 h-4" />
              <span>เริ่มโหมดท้าทาย</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Known & Unknown Lab Sheet */}
            <div className="p-3 rounded-xl bg-[#F4F3EE] border border-[#E2DFD5] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                  กำลังทดสอบ: {activePreset.thaiTitle}
                </span>
                <span className="font-mono text-[11px] font-bold text-[#1C1917]">
                  ไขออก {dispensedVolumeMl.toFixed(1)} mL
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-white rounded-lg border border-[#E2DFD5] p-2">
                  <div className="text-[#57534E]">ไทแทรนต์มาตรฐาน</div>
                  <div className="font-mono font-bold text-[#1C1917] mt-0.5">
                    {activePreset.titrantFormula}
                  </div>
                  <div className="font-mono font-bold text-teal-700">
                    {activePreset.titrantMolarity.toFixed(3)} mol/dm³
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-[#E2DFD5] p-2">
                  <div className="text-[#57534E]">สารตัวอย่างปริศนา</div>
                  <div className="font-mono font-bold text-[#1C1917] mt-0.5">
                    {activePreset.analyteFormula} (20.0 mL)
                  </div>
                  <div className="font-mono font-bold text-amber-700">
                    {challengeResult ? `${challengeTargetMolarity.toFixed(3)} mol/dm³` : '??? mol/dm³'}
                  </div>
                </div>
              </div>

              <div className="text-[11px] font-mono font-semibold text-center bg-white border border-[#E2DFD5] rounded-lg py-1.5 text-[#1C1917]">
                a · C₁ · V₁ = b · C₂ · V₂ (อัตราส่วน 1 : 1)
              </div>
            </div>

            {/* Answer Submission Form (shown while unsubmitted, or allow inspecting result below) */}
            {challengeResult === null ? (
              <form onSubmit={handleSubmitChallenge} className="space-y-2.5">
                <div>
                  <label
                    htmlFor="challenge-molarity-input"
                    className="block text-xs font-bold text-[#1C1917] mb-1"
                  >
                    คำตอบความเข้มข้นของ {activePreset.analyteFormula} (mol/dm³):
                  </label>
                  <input
                    id="challenge-molarity-input"
                    type="number"
                    step="any"
                    min="0.001"
                    value={challengeAnswerInput}
                    onChange={(e) => {
                      setChallengeAnswerInput(e.target.value);
                      if (challengeValidationError) setChallengeValidationError(null);
                    }}
                    placeholder="เช่น 0.125"
                    className="w-full px-3 py-2 rounded-xl border border-[#D6D2C4] bg-white font-mono text-sm font-semibold text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-[#0D9488]"
                  />
                  {challengeValidationError && (
                    <p className="mt-1.5 text-[11px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{challengeValidationError}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white shadow-sm transition-all hover:brightness-110"
                  style={{ backgroundColor: accentColor }}
                >
                  ตรวจคำตอบ
                </button>
              </form>
            ) : (
              /* Post-Submission Grading & Breakdown */
              <div className="space-y-2.5">
                <div
                  className={`p-3 rounded-xl border space-y-1.5 ${
                    challengeResult.grade === 'excellent'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : challengeResult.grade === 'passed'
                      ? 'bg-sky-50 border-sky-200 text-sky-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm">
                      {challengeResult.grade === 'excellent' ? (
                        <>
                          <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>ยอดเยี่ยม (Excellent · ≤ 2%)</span>
                        </>
                      ) : challengeResult.grade === 'passed' ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
                          <span>ผ่านเกณฑ์ (Passed · ≤ 5%)</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          <span>ยังไม่ผ่านเกณฑ์ (&gt; 5%)</span>
                        </>
                      )}
                    </div>
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/80 border border-current/20">
                      คลาดเคลื่อน {challengeResult.errorPercent.toFixed(2)}%
                    </span>
                  </div>
                </div>

                {/* Comparison Metrics */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 rounded-xl bg-white border border-[#E2DFD5]">
                    <div className="text-[#57534E]">ความเข้มข้นจริง</div>
                    <div className="font-mono text-sm font-bold text-emerald-700 mt-0.5">
                      {challengeResult.targetMolarity.toFixed(3)} M
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-[#E2DFD5]">
                    <div className="text-[#57534E]">คำตอบของคุณ</div>
                    <div className="font-mono text-sm font-bold text-[#1C1917] mt-0.5">
                      {challengeResult.submittedMolarity.toFixed(3)} M
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-[#E2DFD5]">
                    <div className="text-[#57534E]">จุดสมมูลจริง (V_eq)</div>
                    <div className="font-mono text-xs font-bold text-[#1C1917] mt-0.5">
                      {challengeResult.equivalenceVolumeMl.toFixed(2)} mL
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-[#E2DFD5]">
                    <div className="text-[#57534E]">ปริมาตรที่ไขออก</div>
                    <div className="font-mono text-xs font-bold text-[#1C1917] mt-0.5">
                      {challengeResult.dispensedAtSubmitMl.toFixed(1)} mL
                    </div>
                  </div>
                </div>

                {/* Step-by-Step Stoichiometry Breakdown */}
                <div className="p-3 rounded-xl bg-[#ECEAE2]/75 border border-[#E2DFD5] space-y-1.5 text-[11px] text-[#1C1917]">
                  <div className="font-bold">วิธีคำนวณทีละขั้นตอน:</div>
                  <div className="font-mono leading-relaxed">
                    1) a · C₁ · V₁ = b · C₂ · V₂ (โดย a = 1, b = 1)
                  </div>
                  {isAnalyteBase ? (
                    <>
                      <div className="font-mono leading-relaxed">
                        2) 1 × {activePreset.titrantMolarity.toFixed(3)} ×{' '}
                        {challengeResult.equivalenceVolumeMl.toFixed(2)} = 1 × C₂ ×{' '}
                        {CHALLENGE_ANALYTE_VOLUME_ML.toFixed(1)}
                      </div>
                      <div className="font-mono font-bold text-teal-800 leading-relaxed">
                        3) C₂ = ({activePreset.titrantMolarity.toFixed(3)} ×{' '}
                        {challengeResult.equivalenceVolumeMl.toFixed(2)}) /{' '}
                        {CHALLENGE_ANALYTE_VOLUME_ML.toFixed(1)} ={' '}
                        {challengeResult.targetMolarity.toFixed(3)} mol/dm³
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="font-mono leading-relaxed">
                        2) 1 × C₁ × {CHALLENGE_ANALYTE_VOLUME_ML.toFixed(1)} = 1 ×{' '}
                        {activePreset.titrantMolarity.toFixed(3)} ×{' '}
                        {challengeResult.equivalenceVolumeMl.toFixed(2)}
                      </div>
                      <div className="font-mono font-bold text-teal-800 leading-relaxed">
                        3) C₁ = ({activePreset.titrantMolarity.toFixed(3)} ×{' '}
                        {challengeResult.equivalenceVolumeMl.toFixed(2)}) /{' '}
                        {CHALLENGE_ANALYTE_VOLUME_ML.toFixed(1)} ={' '}
                        {challengeResult.targetMolarity.toFixed(3)} mol/dm³
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Action Footer */}
            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                onClick={startNewChallenge}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-[#1C1917] hover:bg-stone-800 text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>โจทย์ใหม่ (New Challenge)</span>
              </button>
              <button
                type="button"
                onClick={exitChallengeMode}
                className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-[#ECEAE2] hover:bg-[#E2DFD5] text-[#1C1917] border border-[#E2DFD5] transition-colors"
              >
                กลับสู่โหมดทดลองปกติ
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full px-3 sm:px-4 py-2">
      <div
        className="relative w-full h-[calc(100vh-16px)] min-h-[360px] md:min-h-[520px] bg-white rounded-2xl border border-[#E2DFD5] shadow-sm overflow-hidden flex flex-col transition-all duration-500"
        style={{
          boxShadow: `0 0 0 1px ${accentSoft}, 0 14px 36px -12px ${accentSoft}, 0 2px 6px rgba(28, 25, 23, 0.06)`,
        }}
      >
        {/* Subtle pH-Reactive Radial Ambient Glow Rim */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] transition-all duration-500"
          style={{
            background: `radial-gradient(circle at 50% 0%, ${accentSoft} 0%, transparent 55%)`,
          }}
        />

        {/* Top Floating HUD */}
        <div className="absolute top-20 left-3.5 right-3.5 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-[#E2DFD5] shadow-sm flex flex-wrap items-center gap-3 pointer-events-auto">
            <div>
              <div className="text-[11px] font-semibold text-[#57534E]">
                {isChallengeMode
                  ? `${activePreset.thaiTitle} · สารตัวอย่างปริศนา ${effectiveAnalyteVolumeMl.toFixed(1)} mL (${
                      isChallengeMasked ? '??? M' : `${challengeTargetMolarity.toFixed(3)} M`
                    })`
                  : `${activePreset.thaiTitle} · สารตัวอย่าง ${effectiveAnalyteVolumeMl.toFixed(1)} mL (${effectiveAnalyteMolarity.toFixed(3)} M)`}
              </div>
              <div className="font-mono text-xs sm:text-sm font-bold text-[#1C1917]">
                {activePreset.reactionEquation}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-lg bg-[#ECEAE2] border border-[#E2DFD5] text-[#1C1917] font-mono font-bold text-xs">
                ไขออก {dispensedVolumeMl.toFixed(1)} mL
              </span>
              {isChallengeMasked ? (
                <span className="px-2.5 py-1 rounded-lg bg-[#ECEAE2] border border-[#D6D2C4] text-[#57534E] font-mono font-bold text-xs">
                  pH ??.?? (ถูกซ่อน)
                </span>
              ) : (
                <span
                  className="px-2.5 py-1 rounded-lg text-white font-mono font-bold text-xs shadow-sm transition-colors duration-500"
                  style={{ backgroundColor: accentColor }}
                >
                  pH {currentPoint.pH.toFixed(2)}
                </span>
              )}
            </div>
          </div>

        </div>

        {/* 3D Titration Canvas */}
        <div className="flex-1 w-full relative min-h-0">
          <TitrationScene3D
            presetId={presetId}
            dispensedVolumeMl={dispensedVolumeMl}
            currentPoint={currentPoint}
            indicatorVisual={indicatorVisual}
            isDripping={isDripping}
            isMicroView={isMicroView}
            resetCameraTrigger={resetCamTrigger}
          />

          {/* Macro vs Micro Neutralization View Toggle + Camera Reset (Desktop bottom-right) */}
          <div className="hidden md:flex items-center gap-2 pointer-events-auto absolute bottom-3 right-3 z-10">
            <div className="bg-[#ECEAE2]/95 backdrop-blur-md p-1 rounded-xl border border-[#E2DFD5] shadow-sm flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsMicroView(false)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  !isMicroView
                    ? 'bg-[#1C1917] text-white shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>ชุดไทเทรตเต็ม</span>
              </button>
              <button
                type="button"
                onClick={() => setIsMicroView(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isMicroView
                    ? 'bg-[#1C1917] text-white shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Microscope className="w-3.5 h-3.5" />
                <span>ซูมปฏิกิริยาสะเทิน</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setResetCamTrigger((c) => c + 1)}
              className="p-2 rounded-xl bg-white/95 hover:bg-white text-[#1C1917] border border-[#E2DFD5] shadow-sm"
              title="รีเซ็ตมุมกล้อง"
              aria-label="รีเซ็ตมุมกล้อง"
            >
              <Video
                className="w-4 h-4 transition-colors duration-500"
                style={{ color: accentColor }}
              />
            </button>
          </div>
        </div>

        {/* Mobile Bottom Action Controls (moved from top HUD on < md) */}
        <div className="md:hidden relative z-10 border-t border-[#E2DFD5] bg-white/95 px-2.5 py-2 flex flex-wrap items-center justify-center gap-1.5">
          <div className="bg-[#ECEAE2] p-0.5 rounded-xl border border-[#E2DFD5] flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setIsMicroView(false)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                !isMicroView ? 'bg-[#1C1917] text-white shadow-sm' : 'text-[#57534E]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>ชุดไทเทรตเต็ม</span>
            </button>
            <button
              type="button"
              onClick={() => setIsMicroView(true)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                isMicroView ? 'bg-[#1C1917] text-white shadow-sm' : 'text-[#57534E]'
              }`}
            >
              <Microscope className="w-3.5 h-3.5" />
              <span>ซูมสะเทิน</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setResetCamTrigger((c) => c + 1)}
            className="p-1.5 rounded-xl bg-white text-[#1C1917] border border-[#E2DFD5] shadow-sm"
            title="รีเซ็ตมุมกล้อง"
            aria-label="รีเซ็ตมุมกล้อง"
          >
            <Video
              className="w-3.5 h-3.5 transition-colors duration-500"
              style={{ color: accentColor }}
            />
          </button>
        </div>

        {/* Bottom Status & Micro Legend Bar */}
        <div className="border-t border-[#E2DFD5] bg-[#ECEAE2]/90 px-4 pt-2.5 pb-16 md:pb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          {isMicroView ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-bold text-[#1C1917] bg-white border border-[#E2DFD5] px-2 py-0.5 rounded">
                🔬 ระดับไอออนในขวดรูปชมพู่:
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white px-2 py-0.5 rounded border border-[#E2DFD5]">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                <span>ไอออนกรด (H₃O⁺)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white px-2 py-0.5 rounded border border-[#E2DFD5]">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                <span>ไอออนเบส (OH⁻ / NH₃)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white px-2 py-0.5 rounded border border-[#E2DFD5]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                <span>โมเลกุลน้ำ H₂O ที่สะเทินแล้ว</span>
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between w-full gap-2">
              <div className="flex items-center gap-2 text-[#1C1917]">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-[#D6D2C4] inline-block"
                  style={{ backgroundColor: indicatorVisual.hex }}
                />
                <span>
                  สีในขวดรูปชมพู่:{' '}
                  <strong>{isChallengeMasked ? maskedColorLabel : indicatorVisual.label}</strong>
                </span>
              </div>
              {isChallengeMasked ? (
                <span className="font-semibold border px-2.5 py-0.5 rounded-md bg-white/90 text-[#57534E] border-[#D6D2C4]">
                  โหมดท้าทาย: สังเกตการเปลี่ยนสีในขวดรูปชมพู่ 3 มิติเพื่อหาจุดยุติ
                </span>
              ) : (
                <span
                  className="font-semibold border px-2.5 py-0.5 rounded-md transition-colors duration-500"
                  style={{
                    color: accentColor,
                    backgroundColor: accentSoft,
                    borderColor: accentColor,
                  }}
                >
                  สถานะ: {currentPoint.regionThai}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right-Center Floating Collapsible Icon Rail */}
        <CollapsibleIconRail
          items={railItems}
          activePanelId={activePanelId}
          onChangePanel={setActivePanelId}
          renderPanelContent={renderPanelContent}
        />
      </div>
    </div>
  );
};
