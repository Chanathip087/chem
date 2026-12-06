import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Droplet,
  Eye,
  HelpCircle,
  Microscope,
  RefreshCw,
  RotateCcw,
  Video,
  XCircle,
} from 'lucide-react';
import { INDICATORS, TITRATION_PRESETS } from '../chemistry/data';
import {
  evaluateIndicatorFit,
  generateTitrationCurve,
  getIndicatorVisual,
  getSemanticPhColor,
  solveTitrationPoint,
} from '../chemistry/engine';
import { IndicatorId, TitrationPresetId } from '../chemistry/types';
import { TitrationChart } from '../components/charts/TitrationChart';
import { TitrationScene3D } from '../components/three/TitrationScene3D';

const TITRATION_INDICATORS: IndicatorId[] = [
  'phenolphthalein',
  'bromothymol_blue',
  'methyl_orange',
];

function randomMysteryMolarity(): number {
  // Randomize between 0.06 and 0.14 M in clean 0.005 M increments (so V_eq is an exact 0.25-1.25 mL step!)
  const stepIndex = Math.floor(Math.random() * 17); // 0..16 -> 0.060 .. 0.140 M
  return Number((0.06 + stepIndex * 0.005).toFixed(3));
}

export const Module3Titration: React.FC = () => {
  const [presetId, setPresetId] = useState<TitrationPresetId>('weak_acid_strong_base');
  const [indicatorId, setIndicatorId] = useState<IndicatorId>('phenolphthalein');
  const [dispensedVolumeMl, setDispensedVolumeMl] = useState<number>(0);
  const [isDripping, setIsDripping] = useState<boolean>(false);
  const [isMicroView, setIsMicroView] = useState<boolean>(false);
  const [resetCamTrigger, setResetCamTrigger] = useState<number>(0);

  // Challenge Mode State
  const [isChallengeMode, setIsChallengeMode] = useState<boolean>(false);
  const [mysteryMolarity, setMysteryMolarity] = useState<number>(() => randomMysteryMolarity());
  const [studentAnswerInput, setStudentAnswerInput] = useState<string>('');
  const [challengeSubmitted, setChallengeSubmitted] = useState<boolean>(false);

  const dripIntervalRef = useRef<number | null>(null);

  const activePreset = useMemo(
    () => TITRATION_PRESETS.find((p) => p.id === presetId) || TITRATION_PRESETS[0],
    [presetId]
  );

  const activeIndicator = useMemo(
    () => INDICATORS.find((i) => i.id === indicatorId) || INDICATORS[3],
    [indicatorId]
  );

  const analyteMolarity = isChallengeMode
    ? mysteryMolarity
    : activePreset.defaultAnalyteMolarity;

  const equivalenceVolumeMl =
    (analyteMolarity * activePreset.analyteVolumeMl) / activePreset.titrantMolarity;

  const fullCurve = useMemo(
    () =>
      generateTitrationCurve(
        presetId,
        analyteMolarity,
        50.0,
        activePreset.analyteVolumeMl,
        activePreset.titrantMolarity
      ),
    [presetId, analyteMolarity, activePreset.analyteVolumeMl, activePreset.titrantMolarity]
  );

  const currentPoint = useMemo(
    () =>
      solveTitrationPoint(
        presetId,
        analyteMolarity,
        activePreset.analyteVolumeMl,
        activePreset.titrantMolarity,
        dispensedVolumeMl
      ),
    [
      presetId,
      analyteMolarity,
      activePreset.analyteVolumeMl,
      activePreset.titrantMolarity,
      dispensedVolumeMl,
    ]
  );

  const equivalencePoint = useMemo(
    () =>
      solveTitrationPoint(
        presetId,
        analyteMolarity,
        activePreset.analyteVolumeMl,
        activePreset.titrantMolarity,
        equivalenceVolumeMl
      ),
    [
      presetId,
      analyteMolarity,
      activePreset.analyteVolumeMl,
      activePreset.titrantMolarity,
      equivalenceVolumeMl,
    ]
  );

  const indicatorVisual = useMemo(
    () => getIndicatorVisual(indicatorId, currentPoint.pH),
    [indicatorId, currentPoint.pH]
  );

  const indicatorFit = useMemo(
    () => evaluateIndicatorFit(presetId, indicatorId),
    [presetId, indicatorId]
  );

  const addVolume = (deltaMl: number) => {
    setDispensedVolumeMl((prev) => Number(Math.min(50.0, prev + deltaMl).toFixed(2)));
  };

  const startHoldDrip = () => {
    if (dripIntervalRef.current !== null) return;
    setIsDripping(true);
    addVolume(0.2);
    dripIntervalRef.current = window.setInterval(() => {
      setDispensedVolumeMl((prev) => {
        if (prev >= 50.0) {
          stopHoldDrip();
          return 50.0;
        }
        return Number(Math.min(50.0, prev + 0.2).toFixed(2));
      });
    }, 95);
  };

  const stopHoldDrip = () => {
    if (dripIntervalRef.current !== null) {
      window.clearInterval(dripIntervalRef.current);
      dripIntervalRef.current = null;
    }
    setIsDripping(false);
  };

  useEffect(() => {
    return () => stopHoldDrip();
  }, []);

  const handleSelectPreset = (id: TitrationPresetId) => {
    stopHoldDrip();
    setPresetId(id);
    setDispensedVolumeMl(0);
    setChallengeSubmitted(false);
    setStudentAnswerInput('');
    const spec = TITRATION_PRESETS.find((p) => p.id === id);
    if (spec && !isChallengeMode) {
      setIndicatorId(spec.recommendedIndicator);
    }
  };

  const handleNewChallenge = () => {
    stopHoldDrip();
    setMysteryMolarity(randomMysteryMolarity());
    setDispensedVolumeMl(0);
    setStudentAnswerInput('');
    setChallengeSubmitted(false);
  };

  const parsedGuess = parseFloat(studentAnswerInput);
  const isGuessValid = Number.isFinite(parsedGuess) && parsedGuess > 0;
  // Accept within ±0.005 M (equivalent to ±1.25 mL endpoint reading tolerance)
  const isGuessCorrect =
    isGuessValid && Math.abs(parsedGuess - mysteryMolarity) <= 0.0055;

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT 65% (8 cols): 3D Burette + Erlenmeyer Flask Viewport */}
        <div className="lg:col-span-7 xl:col-span-8 relative bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[540px] lg:min-h-[690px]">
          {/* Top Floating HUD */}
          <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
            <div className="bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3 pointer-events-auto">
              <div>
                <div className="text-[11px] font-semibold text-slate-500">
                  {activePreset.thaiTitle} · สารตัวอย่าง 25.0 mL (
                  {isChallengeMode && !challengeSubmitted
                    ? '? M ปริศนา'
                    : `${analyteMolarity.toFixed(3)} M`}
                  )
                </div>
                <div className="font-mono text-xs sm:text-sm font-bold text-slate-900">
                  {activePreset.reactionEquation}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 font-mono font-bold text-xs">
                  ไขออก {dispensedVolumeMl.toFixed(1)} mL
                </span>
                <span
                  className="px-2.5 py-1 rounded-lg text-white font-mono font-bold text-xs shadow-sm"
                  style={{ backgroundColor: getSemanticPhColor(currentPoint.pH) }}
                >
                  pH {currentPoint.pH.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Macro vs Micro Neutralization View Toggle */}
            <div className="flex items-center gap-2 pointer-events-auto">
              <div className="bg-white/95 backdrop-blur-md p-1 rounded-xl border border-slate-200 shadow-sm flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsMicroView(false)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    !isMicroView
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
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
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Microscope className="w-3.5 h-3.5" />
                  <span>ซูมปฏิกิริยาสะเทิน</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setResetCamTrigger((c) => c + 1)}
                className="p-2 rounded-xl bg-white/95 hover:bg-white text-slate-700 border border-slate-200 shadow-sm"
                title="รีเซ็ตมุมกล้อง"
              >
                <Video className="w-4 h-4 text-sky-600" />
              </button>
            </div>
          </div>

          {/* 3D Titration Canvas */}
          <div className="flex-1 w-full relative">
            <TitrationScene3D
              presetId={presetId}
              dispensedVolumeMl={dispensedVolumeMl}
              currentPoint={currentPoint}
              indicatorVisual={indicatorVisual}
              isDripping={isDripping}
              isMicroView={isMicroView}
              resetCameraTrigger={resetCamTrigger}
            />
          </div>

          {/* Bottom Status & Micro Legend Bar */}
          <div className="border-t border-slate-200 bg-slate-50/95 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            {isMicroView ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-bold text-sky-800 bg-sky-100 px-2 py-0.5 rounded">
                  🔬 ระดับไอออนในขวดรูปชมพู่:
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white px-2 py-0.5 rounded border border-slate-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                  <span>ไอออนกรด (H₃O⁺)</span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white px-2 py-0.5 rounded border border-slate-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                  <span>ไอออนเบส (OH⁻ / NH₃)</span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white px-2 py-0.5 rounded border border-slate-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  <span>โมเลกุลน้ำ H₂O ที่สะเทินแล้ว</span>
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between w-full gap-2">
                <div className="flex items-center gap-2 text-slate-700">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block"
                    style={{ backgroundColor: indicatorVisual.hex }}
                  />
                  <span>
                    สีในขวดรูปชมพู่: <strong>{indicatorVisual.label}</strong>
                  </span>
                </div>
                {(!isChallengeMode || challengeSubmitted) && (
                  <span className="font-semibold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-md">
                    สถานะ: {currentPoint.regionThai}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 35% (4-5 cols): Controls, Valve Buttons, Challenge Mode & SVG Chart */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-3.5 lg:max-h-[calc(100vh-96px)] lg:overflow-y-auto pr-0.5">
          {/* Mode Switch: Learning vs Challenge */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setIsChallengeMode(false);
                  setDispensedVolumeMl(0);
                }}
                className={`py-2 px-2 rounded-lg text-xs font-bold leading-snug transition-all ${
                  !isChallengeMode
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                โหมดทดลองปกติ
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsChallengeMode(true);
                  handleNewChallenge();
                }}
                className={`flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-bold leading-snug text-center transition-all ${
                  isChallengeMode
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>โหมดท้าทายหาความเข้มข้นปริศนา</span>
              </button>
            </div>

            {/* 3 Titration Presets */}
            <div className="mt-3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                เลือกระบบการไทเทรต (ไทแทรนต์ในบิวเรตต์เข้มข้น 0.10 M):
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {TITRATION_PRESETS.map((preset) => {
                  const selected = preset.id === presetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`px-3 py-2 rounded-xl border text-left transition-all ${
                        selected
                          ? 'bg-sky-50 border-sky-400 text-sky-950 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold leading-snug">{preset.thaiTitle}</span>
                        <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-sky-800 font-semibold">
                          {preset.analyteFormula} + {preset.titrantFormula}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{preset.subtitle}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Burette Stopcock Valve Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                ควบคุมวาล์วบิวเรตต์ ({activePreset.titrantFormula} 0.10 M)
              </span>
              <span className="font-mono text-xs font-bold text-slate-600">
                {dispensedVolumeMl.toFixed(1)} / 50.0 mL
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={dispensedVolumeMl >= 50}
                onClick={() => addVolume(0.1)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-sky-50 hover:bg-sky-100 disabled:opacity-50 text-sky-800 border border-sky-200 transition-colors"
              >
                <Droplet className="w-3.5 h-3.5" />
                <span>+0.1 mL (ทีละหยด)</span>
              </button>

              <button
                type="button"
                disabled={dispensedVolumeMl >= 50}
                onClick={() => addVolume(1.0)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-sky-50 hover:bg-sky-100 disabled:opacity-50 text-sky-800 border border-sky-200 transition-colors"
              >
                <Droplet className="w-3.5 h-3.5" />
                <span>+1.0 mL</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={dispensedVolumeMl >= 50}
                onMouseDown={startHoldDrip}
                onMouseUp={stopHoldDrip}
                onMouseLeave={stopHoldDrip}
                onTouchStart={(e) => {
                  e.preventDefault();
                  startHoldDrip();
                }}
                onTouchEnd={stopHoldDrip}
                className={`col-span-2 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold text-white shadow-sm transition-all select-none ${
                  isDripping
                    ? 'bg-emerald-600 scale-[0.99]'
                    : 'bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50'
                }`}
              >
                <Droplet className="w-4 h-4" />
                <span>{isDripping ? 'กำลังเปิดวาล์วหยดสาร...' : 'กดค้างเพื่อหยดต่อเนื่อง'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopHoldDrip();
                  setDispensedVolumeMl(0);
                }}
                className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>รีเซ็ต</span>
              </button>
            </div>
          </div>

          {/* Challenge Mode Mystery Calculation Panel */}
          {isChallengeMode && (
            <div className="bg-amber-50/90 rounded-2xl border-2 border-amber-300 p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-950">
                  <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>ภารกิจหาความเข้มข้นของ {activePreset.analyteFormula}</span>
                </div>
                <button
                  type="button"
                  onClick={handleNewChallenge}
                  className="shrink-0 whitespace-nowrap flex items-center gap-1 text-[11px] font-bold text-amber-800 hover:text-amber-950 bg-white px-2.5 py-1 rounded-lg border border-amber-300"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>สุ่มโจทย์ใหม่</span>
                </button>
              </div>

              <p className="text-xs text-amber-900 leading-relaxed">
                สารตัวอย่าง <strong>{activePreset.analyteFormula}</strong> ปริมาตร{' '}
                <span className="font-mono font-bold">25.0 mL</span> ถูกไทเทรตด้วย{' '}
                <strong>{activePreset.titrantFormula}</strong> เข้มข้น{' '}
                <span className="font-mono font-bold">0.10 M</span> จงไทเทรตหาจุดยุติและคำนวณความเข้มข้นของสารตัวอย่าง!
              </p>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.001"
                  min="0.01"
                  max="0.50"
                  placeholder="กรอกค่า M เช่น 0.085"
                  value={studentAnswerInput}
                  onChange={(e) => {
                    setStudentAnswerInput(e.target.value);
                    setChallengeSubmitted(false);
                  }}
                  className="min-w-0 flex-1 px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs sm:text-sm font-mono font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="button"
                  disabled={!isGuessValid}
                  onClick={() => setChallengeSubmitted(true)}
                  className="shrink-0 whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white shadow-sm transition-colors"
                >
                  ตรวจคำตอบ
                </button>
              </div>

              {challengeSubmitted && (
                <div
                  className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                    isGuessCorrect
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-rose-50 border-rose-300 text-rose-950'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    {isGuessCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>ถูกต้องยอดเยี่ยม! คำนวณได้แม่นยำมาก</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <span>
                          ยังไม่ตรง (คำตอบจริงคือ {mysteryMolarity.toFixed(3)} mol/dm³)
                        </span>
                      </>
                    )}
                  </div>
                  <div className="font-mono text-[11px] bg-white/80 p-2 rounded-lg border border-slate-200 text-slate-800 space-y-0.5">
                    <div>1) ปริมาตรไทแทรนต์ ณ จุดสมมูล (V₂) = {equivalenceVolumeMl.toFixed(2)} mL</div>
                    <div>2) จากสูตร C₁ · V₁ = C₂ · V₂ (อัตราส่วน 1:1)</div>
                    <div>
                      3) C₁ × 25.0 = 0.10 × {equivalenceVolumeMl.toFixed(2)} → C₁ ={' '}
                      <strong>{mysteryMolarity.toFixed(3)} M</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Indicator Selector + Smart Thai Fit Feedback Badge */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
            <label className="block text-xs font-bold text-slate-700">
              เลือกอินดิเคเตอร์หยดในขวดรูปชมพู่:
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {TITRATION_INDICATORS.map((id) => {
                const spec = INDICATORS.find((i) => i.id === id)!;
                const active = indicatorId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIndicatorId(id)}
                    className={`px-2 py-2 rounded-xl border text-center transition-all ${
                      active
                        ? 'bg-sky-50 border-sky-400 text-sky-950 font-bold shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-medium'
                    }`}
                  >
                    <div className="text-[11px] leading-normal">{spec.thaiName}</div>
                    <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                      pH {spec.lowPh}–{spec.highPh}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Smart Indicator Suitability Feedback Badge */}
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
          </div>

          {/* Live SVG Titration Curve */}
          <TitrationChart
            fullCurve={fullCurve}
            dispensedVolumeMl={dispensedVolumeMl}
            currentPoint={currentPoint}
            equivalenceVolumeMl={equivalenceVolumeMl}
            equivalencePh={equivalencePoint.pH}
            indicator={activeIndicator}
            isChallengeHidden={isChallengeMode && !challengeSubmitted}
          />
        </div>
      </div>
    </div>
  );
};
