import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Beaker,
  Droplets,
  FlaskConical,
  Microscope,
  Palette,
  PlusCircle,
  RotateCcw,
  SlidersHorizontal,
  TestTube2,
  Video,
} from 'lucide-react';
import { CHEMICALS, INDICATORS } from '../chemistry/data';
import {
  calculateSandboxEquilibrium,
  getIndicatorVisual,
} from '../chemistry/engine';
import {
  CollapsibleIconRail,
  IconRailItem,
} from '../components/CollapsibleIconRail';
import { SciNotation } from '../components/SciNotation';
import {
  ChemicalCategory,
  ChemicalId,
  IndicatorId,
} from '../chemistry/types';
import { DropBurstSignal, SandboxScene3D } from '../components/three/SandboxScene3D';
import { usePhTheme } from '../context/PhThemeContext';

const CATEGORY_TABS: { id: ChemicalCategory; label: string }[] = [
  { id: 'acids', label: 'กรดแก่/อ่อน' },
  { id: 'bases', label: 'เบสแก่/อ่อน' },
  { id: 'salts', label: 'เกลือ' },
  { id: 'buffers', label: 'บัฟเฟอร์' },
];

export const Module2Sandbox: React.FC = () => {
  const [category, setCategory] = useState<ChemicalCategory>('acids');
  const [chemicalId, setChemicalId] = useState<ChemicalId>('CH3COOH');
  const [concentrationM, setConcentrationM] = useState<number>(0.10);
  const [addedWaterMl, setAddedWaterMl] = useState<number>(0);
  const [indicatorId, setIndicatorId] = useState<IndicatorId>('universal');
  const [isXRayMode, setIsXRayMode] = useState<boolean>(false);
  const [litmusDipSeq, setLitmusDipSeq] = useState<number>(0);
  const [hclDrops, setHclDrops] = useState<number>(0);
  const [naohDrops, setNaohDrops] = useState<number>(0);
  const [bloodPhysioRatio, setBloodPhysioRatio] = useState<boolean>(false);
  const [dropBurst, setDropBurst] = useState<DropBurstSignal | null>(null);
  const [resetCamTrigger, setResetCamTrigger] = useState<number>(0);
  const [activePanelId, setActivePanelId] = useState<string | null>(null);

  const activeChemical = useMemo(
    () => CHEMICALS.find((c) => c.id === chemicalId) || CHEMICALS[0],
    [chemicalId]
  );

  const filteredChemicals = useMemo(
    () => CHEMICALS.filter((c) => c.category === category),
    [category]
  );

  const equilibrium = useMemo(
    () =>
      calculateSandboxEquilibrium({
        chemicalId,
        baseConcentrationM: concentrationM,
        addedWaterMl,
        hclDrops: category === 'buffers' ? hclDrops : 0,
        naohDrops: category === 'buffers' ? naohDrops : 0,
        bloodPhysiologicalRatio: bloodPhysioRatio,
      }),
    [chemicalId, concentrationM, addedWaterMl, category, hclDrops, naohDrops, bloodPhysioRatio]
  );

  const indicatorVisual = useMemo(
    () => getIndicatorVisual(indicatorId, equilibrium.pH),
    [indicatorId, equilibrium.pH]
  );

  const { setLivePh, accentColor, accentSoft } = usePhTheme();

  useEffect(() => {
    setLivePh(equilibrium.pH);
    return () => setLivePh(null);
  }, [equilibrium.pH, setLivePh]);

  // Reset litmus paper when switching to a different chemical so user tests the new solution fresh
  useEffect(() => {
    setLitmusDipSeq(0);
  }, [chemicalId]);

  const handleSelectCategory = (cat: ChemicalCategory) => {
    setCategory(cat);
    const firstInCat = CHEMICALS.find((c) => c.category === cat);
    if (firstInCat) {
      setChemicalId(firstInCat.id);
    }
    setHclDrops(0);
    setNaohDrops(0);
  };

  const handleAddBufferDrop = (type: 'acid' | 'base') => {
    if (type === 'acid') {
      setHclDrops((d) => d + 1);
    } else {
      setNaohDrops((d) => d + 1);
    }
    setDropBurst((prev) => ({ type, seq: (prev?.seq ?? 0) + 1 }));
  };

  const litmusStatusText =
    equilibrium.pH <= 6.2
      ? 'กระดาษลิตมัสน้ำเงิน → เปลี่ยนเป็นสีแดง (สารละลายกรด)'
      : equilibrium.pH >= 7.8
      ? 'กระดาษลิตมัสแดง → เปลี่ยนเป็นสีน้ำเงิน (สารละลายเบส)'
      : 'กระดาษลิตมัสทั้งสองสีไม่เปลี่ยนสี (ใกล้เป็นกลาง)';

  const railItems: IconRailItem[] = [
    {
      id: 'chemicals',
      label: 'เลือกสารเคมีตัวอย่าง (กรด/เบส/เกลือ/บัฟเฟอร์)',
      icon: FlaskConical,
    },
    {
      id: 'concentration',
      label: 'ความเข้มข้น & การเจือจาง (และปุ่มหยดบัฟเฟอร์)',
      icon: SlidersHorizontal,
    },
    {
      id: 'indicator',
      label: 'อินดิเคเตอร์ในบีกเกอร์',
      icon: Palette,
    },
    {
      id: 'equilibrium',
      label: 'ข้อมูลสมดุลเคมีที่ 25°C',
      icon: Activity,
    },
  ];

  const renderPanelContent = (panelId: string) => {
    if (panelId === 'chemicals') {
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1 bg-[#ECEAE2] p-1 rounded-xl border border-[#E2DFD5]">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectCategory(tab.id)}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold leading-snug whitespace-nowrap transition-all ${
                  category === tab.id
                    ? 'bg-[#1C1917] text-white shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1C1917] mb-1.5">
              เลือกสารเคมีตัวอย่าง:
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {filteredChemicals.map((chem) => {
                const selected = chem.id === chemicalId;
                return (
                  <button
                    key={chem.id}
                    type="button"
                    onClick={() => {
                      setChemicalId(chem.id);
                      setHclDrops(0);
                      setNaohDrops(0);
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-all duration-300 ${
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
                    <div className="min-w-0 leading-snug">
                      <span className="font-mono font-bold text-xs sm:text-sm text-[#1C1917]">
                        {chem.formula}
                      </span>
                      <span className="text-xs text-[#57534E] ml-2 break-words">{chem.thaiName}</span>
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-[#E2DFD5] text-[#57534E]">
                      {chem.subType.includes('strong')
                        ? 'แก่'
                        : chem.subType.includes('weak')
                        ? 'อ่อน'
                        : chem.category === 'salts'
                        ? chem.badgeText.split(' ')[0]
                        : `pKa ${chem.pka}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Physiological Blood Ratio Quick Toggle when Blood Buffer is selected */}
          {chemicalId === 'buffer_blood' && (
            <div className="pt-2.5 border-t border-[#ECEAE2] flex flex-col gap-2">
              <span className="text-xs font-semibold text-[#1C1917]">
                สัดส่วนเริ่มต้น [HCO₃⁻] : [H₂CO₃]
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setBloodPhysioRatio(false);
                    setHclDrops(0);
                    setNaohDrops(0);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border leading-snug ${
                    !bloodPhysioRatio
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-white text-[#57534E] border-[#E2DFD5]'
                  }`}
                >
                  1 : 1 (pH 6.10)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBloodPhysioRatio(true);
                    setHclDrops(0);
                    setNaohDrops(0);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border leading-snug ${
                    bloodPhysioRatio
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-[#57534E] border-[#E2DFD5]'
                  }`}
                >
                  เลือดจริง 20 : 1 (pH 7.40)
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (panelId === 'concentration') {
      return (
        <div className="space-y-4">
          <div className="space-y-3.5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs mb-1">
                <span className="font-bold text-[#1C1917]">ความเข้มข้นเริ่มต้น (C₀)</span>
                <span
                  className="shrink-0 whitespace-nowrap font-mono font-bold px-2 py-0.5 rounded border transition-colors duration-500"
                  style={{
                    color: accentColor,
                    backgroundColor: accentSoft,
                    borderColor: accentColor,
                  }}
                >
                  {concentrationM.toFixed(2)} mol/dm³
                </span>
              </div>
              <input
                type="range"
                min={0.01}
                max={1.0}
                step={0.01}
                value={concentrationM}
                onChange={(e) => setConcentrationM(parseFloat(e.target.value))}
                className="w-full cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-[#57534E]">
                <span>0.01 M</span>
                <span>0.50 M</span>
                <span>1.00 M</span>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs mb-1">
                <span className="font-bold text-[#1C1917] flex items-center gap-1">
                  <Droplets
                    className="w-3.5 h-3.5 shrink-0 transition-colors duration-500"
                    style={{ color: accentColor }}
                  />
                  เติมน้ำกลั่นเจือจาง (บนฐาน 100 mL)
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono font-semibold text-[#1C1917]">
                  +{addedWaterMl} mL (รวม {100 + addedWaterMl} mL)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={400}
                step={25}
                value={addedWaterMl}
                onChange={(e) => setAddedWaterMl(parseInt(e.target.value, 10))}
                className="w-full cursor-pointer"
              />
              <div className="text-[11px] text-[#57534E] mt-0.5">
                ความเข้มข้นสุทธิหลังเจือจาง:{' '}
                <span className="font-mono font-semibold text-[#1C1917]">
                  {equilibrium.effectiveConcentration.toFixed(4)} M
                </span>
              </div>
            </div>
          </div>

          {category === 'buffers' && equilibrium.bufferInfo && (
            <div className="pt-3 border-t border-[#E2DFD5] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#1C1917]">
                  ทดสอบความจุบัฟเฟอร์ (หยดละ 0.5 mL, 1.0 M)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setHclDrops(0);
                    setNaohDrops(0);
                  }}
                  className="shrink-0 flex items-center gap-1 text-[11px] font-semibold text-[#57534E] hover:text-[#1C1917]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>รีเซ็ตหยด</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleAddBufferDrop('acid')}
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>+ หยด HCl ({hclDrops})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddBufferDrop('base')}
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>+ หยด NaOH ({naohDrops})</span>
                </button>
              </div>

              {/* Buffer Moles Progress Bars */}
              <div className="space-y-1.5 text-[11px]">
                <div>
                  <div className="flex justify-between font-medium text-slate-700">
                    <span>กรดอ่อนคงเหลือ ({activeChemical.particleLabels.intact})</span>
                    <span className="font-mono">
                      {(equilibrium.bufferInfo.acidMoles * 1000).toFixed(1)} mmol
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden mt-0.5">
                    <div
                      className="h-full bg-amber-500 transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          (equilibrium.bufferInfo.acidMoles /
                            (equilibrium.bufferInfo.initialAcidMoles +
                              equilibrium.bufferInfo.initialBaseMoles)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-medium text-slate-700">
                    <span>คู่เบสคงเหลือ ({activeChemical.particleLabels.anion})</span>
                    <span className="font-mono">
                      {(equilibrium.bufferInfo.baseMoles * 1000).toFixed(1)} mmol
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden mt-0.5">
                    <div
                      className="h-full bg-violet-500 transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          (equilibrium.bufferInfo.baseMoles /
                            (equilibrium.bufferInfo.initialAcidMoles +
                              equilibrium.bufferInfo.initialBaseMoles)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {equilibrium.bufferInfo.isOverflowed && (
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-[11px] font-semibold text-red-800">
                  ⚠️ เกินความจุบัฟเฟอร์แล้ว! สารคู่บัฟเฟอร์ฝั่งหนึ่งถูกใช้จนหมด ทำให้ค่า pH เปลี่ยนแปลงอย่างรวดเร็ว
                </div>
              )}

              {/* Side-by-side Pure Water Comparison */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div
                  className="p-2.5 rounded-xl border transition-colors duration-500"
                  style={{ backgroundColor: accentSoft, borderColor: accentColor }}
                >
                  <div className="text-[11px] font-bold text-[#1C1917]">ในสารละลายบัฟเฟอร์นี้</div>
                  <div
                    className="font-mono text-base font-bold mt-0.5 transition-colors duration-500"
                    style={{ color: accentColor }}
                  >
                    pH {equilibrium.pH.toFixed(2)}
                  </div>
                  <div className="text-[10px] font-mono text-[#57534E]">
                    ΔpH = {equilibrium.bufferInfo.bufferDeltaPh >= 0 ? '+' : ''}
                    {equilibrium.bufferInfo.bufferDeltaPh.toFixed(2)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#ECEAE2] border border-[#E2DFD5]">
                  <div className="text-[11px] font-bold text-[#57534E]">เทียบกับน้ำบริสุทธิ์</div>
                  <div className="font-mono text-base font-bold text-[#1C1917] mt-0.5">
                    pH {equilibrium.bufferInfo.pureWaterPh.toFixed(2)}
                  </div>
                  <div className="text-[10px] font-mono text-rose-700 font-semibold">
                    ΔpH = {equilibrium.bufferInfo.pureWaterDeltaPh >= 0 ? '+' : ''}
                    {equilibrium.bufferInfo.pureWaterDeltaPh.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (panelId === 'indicator') {
      return (
        <div className="space-y-3">
          <label className="block text-xs font-bold text-[#1C1917]">
            เลือกอินดิเคเตอร์ในบีกเกอร์:
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {INDICATORS.map((ind) => (
              <button
                key={ind.id}
                type="button"
                onClick={() => setIndicatorId(ind.id)}
                className={`px-2.5 py-2 rounded-xl border text-left text-xs font-semibold transition-all duration-300 ${
                  indicatorId === ind.id
                    ? 'text-[#1C1917]'
                    : 'bg-[#F4F3EE]/70 border-[#E2DFD5] text-[#57534E] hover:bg-[#ECEAE2]'
                }`}
                style={
                  indicatorId === ind.id
                    ? { backgroundColor: accentSoft, borderColor: accentColor }
                    : undefined
                }
              >
                {ind.thaiName}
              </button>
            ))}
          </div>

          {/* Visual pH 0-14 Spectrum Bar with Live Pointer */}
          <div className="pt-1.5">
            <div className="relative h-3.5 rounded-full overflow-hidden border border-[#E2DFD5] bg-gradient-to-r from-red-600 via-amber-400 via-emerald-500 via-sky-500 to-purple-700">
              <div
                className="absolute top-0 bottom-0 w-1.5 bg-white border border-[#1C1917] rounded-sm shadow"
                style={{
                  left: `calc(${Math.min(100, Math.max(0, (equilibrium.pH / 14) * 100))}% - 3px)`,
                }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-[#57534E] mt-1">
              <span>0 (กรดแก่)</span>
              <span>7 (กลาง)</span>
              <span>14 (เบสแก่)</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F4F3EE] border border-[#E2DFD5] flex items-center gap-2.5 text-xs">
            <span
              className="w-4 h-4 rounded-full border border-slate-300 shrink-0"
              style={{ backgroundColor: indicatorVisual.hex }}
            />
            <div className="text-[#57534E]">
              สีที่สังเกตได้:{' '}
              <strong className="text-[#1C1917]">{indicatorVisual.label}</strong>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#1C1917]">
            {activeChemical.formula} · {activeChemical.thaiName}
          </span>
          <span
            className={`shrink-0 whitespace-nowrap text-[11px] font-bold px-2 py-0.5 rounded-full ${
              equilibrium.natureThai === 'กรด'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : equilibrium.natureThai === 'เบส'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'bg-[#CCFBF1] text-teal-900 border border-teal-200'
            }`}
          >
            ฤทธิ์เป็น{equilibrium.natureThai}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-xl bg-[#F4F3EE]/80 border border-[#E2DFD5]">
            <div className="text-[11px] text-[#57534E]">ค่า pH / pOH</div>
            <div className="font-mono text-sm font-bold text-[#1C1917] mt-0.5">
              {equilibrium.pH.toFixed(2)} <span className="text-[#57534E]/60">/</span>{' '}
              {equilibrium.pOH.toFixed(2)}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F4F3EE]/80 border border-[#E2DFD5]">
            <div className="text-[11px] text-[#57534E]">
              {category === 'salts' ? '% ไฮโดรลิซิส' : '% การแตกตัว'}
            </div>
            <div
              className="font-mono text-sm font-bold mt-0.5 transition-colors duration-500"
              style={{ color: accentColor }}
            >
              {equilibrium.percentIonization >= 99.9
                ? '100%'
                : equilibrium.percentIonization === 0
                ? '0% (ไม่เกิด)'
                : `${equilibrium.percentIonization.toFixed(3)}%`}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-red-50/50 border border-red-200/70">
            <div className="text-[11px] text-red-800 font-medium">[H₃O⁺] (mol/dm³)</div>
            <div className="font-mono text-xs font-bold text-[#1C1917] mt-0.5">
              <SciNotation value={equilibrium.h3oPlus} />
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-50/50 border border-blue-200/70">
            <div className="text-[11px] text-blue-800 font-medium">[OH⁻] (mol/dm³)</div>
            <div className="font-mono text-xs font-bold text-[#1C1917] mt-0.5">
              <SciNotation value={equilibrium.ohMinus} />
            </div>
          </div>
        </div>

        {equilibrium.constantLabel && equilibrium.constantValue !== undefined && (
          <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#ECEAE2]/75 border border-[#E2DFD5] text-xs">
            <span className="text-[#57534E] font-medium">
              ค่าคงที่สมดุล ({equilibrium.constantLabel}):
            </span>
            <span className="font-mono font-bold text-[#1C1917]">
              <SciNotation value={equilibrium.constantValue} />
            </span>
          </div>
        )}

        <div className="p-2.5 rounded-xl bg-[#ECEAE2]/75 border border-[#E2DFD5]">
          <div className="text-[10px] font-semibold text-[#57534E] mb-0.5">สมการเคมีในสารละลาย:</div>
          <div className="font-mono text-xs font-bold text-[#1C1917] break-words leading-relaxed">
            {equilibrium.equation}
          </div>
          <p className="text-[11px] text-[#57534E] mt-1.5 leading-relaxed">
            {activeChemical.description}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full px-3 sm:px-4 py-2">
      <div
        className="relative w-full h-[calc(100vh-16px)] min-h-[520px] bg-white rounded-2xl border overflow-hidden flex flex-col transition-all duration-500"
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
        <div className="absolute top-20 left-3 right-3 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
            {/* Live Chemical & pH Floating Badge */}
            <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
              <div className="bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-[#E2DFD5] shadow-sm flex items-center gap-3">
                <div>
                  <div className="text-[11px] font-semibold text-[#57534E]">
                    {activeChemical.badgeText}
                  </div>
                  <div className="text-sm font-bold text-[#1C1917]">
                    <span className="font-mono">{activeChemical.formula}</span> ·{' '}
                    {activeChemical.thaiName}
                  </div>
                </div>
                <div
                  className="px-3 py-1 rounded-lg text-white font-mono font-bold text-sm shadow-sm transition-colors duration-500"
                  style={{ backgroundColor: accentColor }}
                >
                  pH {equilibrium.pH.toFixed(2)}
                </div>
              </div>

              {/* Dip Litmus Button (Desktop top HUD) */}
              <button
                type="button"
                onClick={() => setLitmusDipSeq((s) => s + 1)}
                className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/95 hover:bg-[#ECEAE2] text-[#1C1917] border border-[#E2DFD5] shadow-sm transition-all"
              >
                <TestTube2 className="w-4 h-4 text-amber-600" />
                <span>จุ่มกระดาษลิตมัส</span>
              </button>
            </div>

            {/* Prominent View Mode Switch (Macro vs Particle X-Ray) + Camera Reset (Desktop top HUD) */}
            <div className="hidden md:flex items-center gap-2 pointer-events-auto">
              <div className="bg-[#ECEAE2]/95 backdrop-blur-md p-1 rounded-xl border border-[#E2DFD5] shadow-sm flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsXRayMode(false)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    !isXRayMode
                      ? 'bg-[#1C1917] text-white shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <Beaker className="w-3.5 h-3.5" />
                  <span>โหมดโต๊ะแล็บ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsXRayMode(true)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    isXRayMode
                      ? 'bg-[#1C1917] text-white shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <Microscope className="w-3.5 h-3.5" />
                  <span>โหมดซูมอนุภาค 3D</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setResetCamTrigger((c) => c + 1)}
                className="p-2 rounded-xl bg-white/95 hover:bg-white text-[#1C1917] border border-[#E2DFD5] shadow-sm transition-colors"
                title="รีเซ็ตมุมกล้อง"
              >
                <Video className="w-4 h-4 transition-colors duration-500" style={{ color: accentColor }} />
              </button>
            </div>
          </div>

        {/* 3D Canvas */}
        <div className="flex-1 w-full relative min-h-0">
          <SandboxScene3D
            chemical={activeChemical}
            equilibrium={equilibrium}
            indicatorVisual={indicatorVisual}
            addedWaterMl={addedWaterMl}
            isXRayMode={isXRayMode}
            litmusDipSeq={litmusDipSeq}
            dropBurst={dropBurst}
            resetCameraTrigger={resetCamTrigger}
          />
        </div>

        {/* Mobile Bottom Action Controls (moved from top HUD on < md) */}
        <div className="md:hidden relative z-10 border-t border-[#E2DFD5] bg-white/95 px-2.5 py-2 flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => setLitmusDipSeq((s) => s + 1)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-[#F4F3EE] text-[#1C1917] border border-[#E2DFD5] shadow-sm"
          >
            <TestTube2 className="w-3.5 h-3.5 text-amber-600" />
            <span>จุ่มลิตมัส</span>
          </button>

          <div className="bg-[#ECEAE2] p-0.5 rounded-xl border border-[#E2DFD5] flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setIsXRayMode(false)}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                !isXRayMode ? 'bg-[#1C1917] text-white shadow-sm' : 'text-[#57534E]'
              }`}
            >
              <Beaker className="w-3 h-3" />
              <span>โต๊ะแล็บ</span>
            </button>
            <button
              type="button"
              onClick={() => setIsXRayMode(true)}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                isXRayMode ? 'bg-[#1C1917] text-white shadow-sm' : 'text-[#57534E]'
              }`}
            >
              <Microscope className="w-3 h-3" />
              <span>ซูมอนุภาค</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setResetCamTrigger((c) => c + 1)}
            className="p-1.5 rounded-xl bg-white text-[#1C1917] border border-[#E2DFD5] shadow-sm"
            title="รีเซ็ตมุมกล้อง"
            aria-label="รีเซ็ตมุมกล้อง"
          >
            <Video className="w-3.5 h-3.5 transition-colors duration-500" style={{ color: accentColor }} />
          </button>
        </div>

        {/* Bottom Floating Legend / Litmus & X-Ray Particle Guide */}
        <div className="relative z-10 border-t border-[#E2DFD5] bg-[#ECEAE2]/90 px-4 pt-2.5 pb-16 md:pb-2.5 flex flex-wrap items-center justify-between gap-2">
            {isXRayMode ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#1C1917] bg-white border border-[#E2DFD5] px-2 py-0.5 rounded-md">
                  🔬 อนุภาคภายในบีกเกอร์:
                </span>
                {activeChemical.particleLabels.intact && (
                  <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-0.5 rounded-md border border-slate-200 font-medium text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                    <span className="font-mono font-bold">
                      {activeChemical.particleLabels.intact}
                    </span>
                    <span className="text-slate-500">
                      ({equilibrium.particleProfile.intactCount})
                    </span>
                  </span>
                )}
                {equilibrium.particleProfile.h3oCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-0.5 rounded-md border border-slate-200 font-medium text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                    <span className="font-mono font-bold">H₃O⁺</span>
                    <span className="text-slate-500">({equilibrium.particleProfile.h3oCount})</span>
                  </span>
                )}
                {equilibrium.particleProfile.ohCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-0.5 rounded-md border border-slate-200 font-medium text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                    <span className="font-mono font-bold">OH⁻</span>
                    <span className="text-slate-500">({equilibrium.particleProfile.ohCount})</span>
                  </span>
                )}
                {equilibrium.particleProfile.conjugateIonCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-0.5 rounded-md border border-slate-200 font-medium text-slate-700">
                    <span
                      className={`w-2.5 h-2.5 rounded-full inline-block ${
                        activeChemical.subType === 'strong_acid' ||
                        activeChemical.subType === 'neutral_salt'
                          ? 'bg-emerald-500'
                          : 'bg-violet-500'
                      }`}
                    />
                    <span className="font-mono font-bold">
                      {activeChemical.subType === 'weak_base'
                        ? activeChemical.particleLabels.cation
                        : activeChemical.particleLabels.anion}
                    </span>
                    <span className="text-slate-500">
                      ({equilibrium.particleProfile.conjugateIonCount})
                    </span>
                  </span>
                )}
                {activeChemical.particleLabels.spectator && (
                  <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-0.5 rounded-md border border-slate-200 font-medium text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
                    <span className="font-mono">{activeChemical.particleLabels.spectator}</span>
                    <span className="text-[11px] text-slate-400">(ไอออนดูดาย)</span>
                  </span>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between w-full gap-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block"
                    style={{ backgroundColor: indicatorVisual.hex }}
                  />
                  <span>
                    สีสารละลาย ({INDICATORS.find((i) => i.id === indicatorId)?.thaiName}):{' '}
                    <strong className="text-slate-800">{indicatorVisual.label}</strong>
                  </span>
                </div>
                {litmusDipSeq > 0 && (
                  <span className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md">
                    ผลลิตมัส: {litmusStatusText}
                  </span>
                )}
              </div>
            )}
          </div>

        {/* Right-Center Collapsible Icon Rail */}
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
