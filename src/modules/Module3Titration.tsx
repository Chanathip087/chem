import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Droplet,
  Eye,
  Microscope,
  RotateCcw,
  Video,
} from 'lucide-react';
import { INDICATORS, TITRATION_PRESETS } from '../chemistry/data';
import {
  evaluateIndicatorFit,
  generateTitrationCurve,
  getIndicatorVisual,
  solveTitrationPoint,
} from '../chemistry/engine';
import { IndicatorId, TitrationPresetId } from '../chemistry/types';
import { TitrationChart } from '../components/charts/TitrationChart';
import { TitrationScene3D } from '../components/three/TitrationScene3D';
import { usePhTheme } from '../context/PhThemeContext';

const TITRATION_INDICATORS: IndicatorId[] = [
  'phenolphthalein',
  'bromothymol_blue',
  'methyl_orange',
];

export const Module3Titration: React.FC = () => {
  const [presetId, setPresetId] = useState<TitrationPresetId>('weak_acid_strong_base');
  const [indicatorId, setIndicatorId] = useState<IndicatorId>('phenolphthalein');
  const [dispensedVolumeMl, setDispensedVolumeMl] = useState<number>(0);
  const [isDripping, setIsDripping] = useState<boolean>(false);
  const [isMicroView, setIsMicroView] = useState<boolean>(false);
  const [resetCamTrigger, setResetCamTrigger] = useState<number>(0);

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

  const analyteMolarity = activePreset.defaultAnalyteMolarity;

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
    setLivePh(currentPoint.pH);
    return () => setLivePh(null);
  }, [currentPoint.pH, setLivePh]);

  useEffect(() => {
    return () => stopHoldDrip();
  }, []);

  const handleSelectPreset = (id: TitrationPresetId) => {
    stopHoldDrip();
    setPresetId(id);
    setDispensedVolumeMl(0);
    const spec = TITRATION_PRESETS.find((p) => p.id === id);
    if (spec) {
      setIndicatorId(spec.recommendedIndicator);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT 65% (8 cols): 3D Burette + Erlenmeyer Flask Viewport */}
        <div
          className="lg:col-span-7 xl:col-span-8 relative bg-white rounded-2xl border overflow-hidden flex flex-col min-h-[540px] lg:min-h-[690px] transition-all duration-500"
          style={{
            borderColor: '#E2DFD5',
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
          <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
            <div className="bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-[#E2DFD5] shadow-sm flex flex-wrap items-center gap-3 pointer-events-auto">
              <div>
                <div className="text-[11px] font-semibold text-[#57534E]">
                  {activePreset.thaiTitle} · สารตัวอย่าง 25.0 mL ({analyteMolarity.toFixed(3)} M)
                </div>
                <div className="font-mono text-xs sm:text-sm font-bold text-[#1C1917]">
                  {activePreset.reactionEquation}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#ECEAE2] border border-[#E2DFD5] text-[#1C1917] font-mono font-bold text-xs">
                  ไขออก {dispensedVolumeMl.toFixed(1)} mL
                </span>
                <span
                  className="px-2.5 py-1 rounded-lg text-white font-mono font-bold text-xs shadow-sm transition-colors duration-500"
                  style={{ backgroundColor: accentColor }}
                >
                  pH {currentPoint.pH.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Macro vs Micro Neutralization View Toggle */}
            <div className="flex items-center gap-2 pointer-events-auto">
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
              >
                <Video className="w-4 h-4 transition-colors duration-500" style={{ color: accentColor }} />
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
          <div className="border-t border-[#E2DFD5] bg-[#ECEAE2]/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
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
                    สีในขวดรูปชมพู่: <strong>{indicatorVisual.label}</strong>
                  </span>
                </div>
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
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 35% (4-5 cols): Controls, Valve Buttons & SVG Chart */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-3.5 lg:max-h-[calc(100vh-96px)] lg:overflow-y-auto pr-0.5">
          {/* 3 Titration Presets */}
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-4 shadow-sm">
            <label className="block text-xs font-bold text-[#1C1917] mb-2">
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
                      <span className="text-xs font-bold leading-snug text-[#1C1917]">{preset.thaiTitle}</span>
                      <span
                        className="shrink-0 whitespace-nowrap font-mono text-[11px] font-semibold transition-colors duration-500"
                        style={{ color: selected ? accentColor : '#57534E' }}
                      >
                        {preset.analyteFormula} + {preset.titrantFormula}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#57534E] mt-0.5 leading-snug">{preset.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Burette Stopcock Valve Controls */}
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1C1917]">
                ควบคุมวาล์วบิวเรตต์ ({activePreset.titrantFormula} 0.10 M)
              </span>
              <span className="font-mono text-xs font-bold text-[#57534E]">
                {dispensedVolumeMl.toFixed(1)} / 50.0 mL
              </span>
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
              <Droplet className="w-4 h-4 transition-colors duration-500" style={{ color: accentColor }} />
              <span>+0.1 mL (ทีละหยด)</span>
            </button>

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
                    : 'bg-[#1C1917] hover:bg-stone-800 disabled:opacity-50'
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
                className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-xs font-bold bg-[#ECEAE2] hover:bg-[#E2DFD5] text-[#1C1917] border border-[#E2DFD5] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>รีเซ็ต</span>
              </button>
            </div>
          </div>

          {/* Indicator Selector + Smart Thai Fit Feedback Badge */}
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-4 shadow-sm space-y-2.5">
            <label className="block text-xs font-bold text-[#1C1917]">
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
                    className={`px-2 py-2 rounded-xl border text-center transition-all duration-300 ${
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
                    <div className="text-[11px] leading-normal">{spec.thaiName}</div>
                    <div className="text-[10px] font-mono text-[#57534E] mt-0.5">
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
            isChallengeHidden={false}
          />
        </div>
      </div>
    </div>
  );
};
