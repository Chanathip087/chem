import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Video,
} from 'lucide-react';
import {
  SubReactionKey,
  TheoryKey,
  TheoryScene3D,
} from '../components/three/TheoryScene3D';

interface TheoryContentSpec {
  id: TheoryKey;
  thaiTitle: string;
  scientistYear: string;
  acidDef: string;
  baseDef: string;
  keyMechanism: string;
  limitation: string;
  reactions: {
    key: SubReactionKey;
    label: string;
    equation: string;
    caption: string;
    conjugateTags?: {
      pair1: string;
      pair2: string;
    };
  }[];
}

const THEORY_SPECS: TheoryContentSpec[] = [
  {
    id: 'arrhenius',
    thaiTitle: '1. ทฤษฎีกรด-เบส อาร์เรเนียส (Arrhenius)',
    scientistYear: 'สวานเต อาร์เรเนียส (ค.ศ. 1887)',
    acidDef: 'กรด คือ สารที่ละลายน้ำแล้วแตกตัวให้ไฮโดรเจนไอออน (H⁺ หรือ H₃O⁺)',
    baseDef: 'เบส คือ สารที่ละลายน้ำแล้วแตกตัวให้ไฮดรอกไซด์ไอออน (OH⁻)',
    keyMechanism:
      'โมเลกุลโควาเลนต์มีขั้วสูงอย่าง HCl หรือสารประกอบไอออนิกอย่าง NaOH แตกตัวเป็นไอออนอิสระในตัวทำละลายน้ำ',
    limitation:
      'อธิบายได้เฉพาะสารที่ละลายใน "น้ำ" เท่านั้น และไม่สามารถอธิบายสมบัติเบสของสารที่ไม่มีหมู่ OH ในโมเลกุล เช่น แอมโมเนีย (NH₃) ได้',
    reactions: [
      {
        key: 'first',
        label: 'การแตกตัวของกรด HCl',
        equation: 'HCl(aq)  →  H⁺(aq) + Cl⁻(aq)',
        caption: 'พันธะโคออร์ดิเนตมีขั้ว H–Cl แตกตัวออกเป็นไอออน H⁺ และ Cl⁻ อย่างสมบูรณ์ 100% ในน้ำ',
      },
      {
        key: 'second',
        label: 'การแตกตัวของเบส NaOH',
        equation: 'NaOH(s)  →  Na⁺(aq) + OH⁻(aq)',
        caption: 'โซเดียมไฮดรอกไซด์ละลายน้ำแล้วแยกตัวให้ไอออน Na⁺ และไฮดรอกไซด์ไอออน (OH⁻)',
      },
    ],
  },
  {
    id: 'bronsted',
    thaiTitle: '2. ทฤษฎีเบรินสเตด-ลาวรี (Brønsted-Lowry)',
    scientistYear: 'โยฮันเนส เบรินสเตด และ ทอมัส ลาวรี (ค.ศ. 1923)',
    acidDef: 'กรด คือ สารที่ให้โปรตอน (H⁺ donor) แก่สารอื่น',
    baseDef: 'เบส คือ สารที่รับโปรตอน (H⁺ acceptor) จากสารอื่น',
    keyMechanism:
      'ปฏิกิริยากรด-เบสคือการถ่ายโอนโปรตอน (H⁺) จากกรดไปยังเบส เกิดเป็น "คู่กรด-เบส (Conjugate Acid-Base Pairs)" ที่มี H⁺ ต่างกันอยู่ 1 ตัวเสมอ',
    limitation:
      'อธิบายปฏิกิริยาที่ไม่มีตัวทำละลายน้ำได้ และอธิบาย NH₃ ได้แล้ว แต่ยังไม่ครอบคลุมปฏิกิริยาที่ไม่มีการรับ-จ่ายโปรตอน (H⁺) เช่น BF₃ + NH₃',
    reactions: [
      {
        key: 'first',
        label: 'กรดอ่อน CH₃COOH ในน้ำ',
        equation: 'CH₃COOH(aq) + H₂O(l)  ⇌  CH₃COO⁻(aq) + H₃O⁺(aq)',
        caption:
          'CH₃COOH ทำหน้าที่เป็นกรด (ให้ H⁺) แก่น้ำซึ่งทำหน้าที่เป็นเบส (รับ H⁺) เกิดสมดุลผันกลับได้',
        conjugateTags: {
          pair1: 'คู่ที่ 1 (วงแหวนชมพู): CH₃COOH (กรด) ↔ CH₃COO⁻ (คู่เบส)',
          pair2: 'คู่ที่ 2 (วงแหวนฟ้า): H₂O (เบส) ↔ H₃O⁺ (คู่กรด)',
        },
      },
      {
        key: 'second',
        label: 'เบสอ่อน NH₃ ในน้ำ',
        equation: 'NH₃(aq) + H₂O(l)  ⇌  NH₄⁺(aq) + OH⁻(aq)',
        caption:
          'NH₃ ทำหน้าที่เป็นเบส (รับ H⁺) จากน้ำซึ่งทำหน้าที่เป็นกรด (ให้ H⁺) สังเกตว่าน้ำเป็นสารแอมโฟเทอริก!',
        conjugateTags: {
          pair1: 'คู่ที่ 1 (วงแหวนฟ้า): NH₃ (เบส) ↔ NH₄⁺ (คู่กรด)',
          pair2: 'คู่ที่ 2 (วงแหวนชมพู): H₂O (กรด) ↔ OH⁻ (คู่เบส)',
        },
      },
    ],
  },
  {
    id: 'lewis',
    thaiTitle: '3. ทฤษฎีกรด-เบส ลิวอิส (Lewis)',
    scientistYear: 'กิลเบิร์ต นิวตัน ลิวอิส (ค.ศ. 1923)',
    acidDef: 'กรดลิวอิส คือ สารที่รับคู่อิเล็กตรอน (Electron-pair acceptor)',
    baseDef: 'เบสลิวอิส คือ สารที่ให้คู่อิเล็กตรอน (Electron-pair donor)',
    keyMechanism:
      'ไนโตรเจนใน NH₃ มีอิเล็กตรอนคู่โดดเดี่ยว 1 คู่ ยื่นเข้าไปสร้าง "พันธะโคออร์ดิเนตโควาเลนต์" กับออร์บิทัลว่างของโบรอนใน BF₃ พร้อมปรับรูปร่าง BF₃ จากสามเหลี่ยมแบนราบเป็นทรงสี่หน้า',
    limitation:
      'เป็นทฤษฎีที่ครอบคลุมกว้างขวางที่สุด อธิบายได้ทั้งปฏิกิริยาที่มีและไม่มีโปรตอน รวมถึงการเกิดไอออนเชิงซ้อนของโลหะแทรนซิชัน',
    reactions: [
      {
        key: 'first',
        label: 'การเกิดพันธะ NH₃ + BF₃',
        equation: 'H₃N:(g) + BF₃(g)  →  H₃N–BF₃(s)',
        caption:
          'คู่อิเล็กตรอนโดดเดี่ยวสีฟ้าเรืองแสงบน NH₃ สร้างพันธะโคออร์ดิเนตโควาเลนต์กับ BF₃ โดยไม่มีการถ่ายโอน H⁺',
      },
    ],
  },
];

const CPK_LEGEND = [
  { sym: 'H', name: 'ไฮโดรเจน', color: '#FFFFFF', border: '#94A3B8' },
  { sym: 'O', name: 'ออกซิเจน', color: '#EF4444', border: '#DC2626' },
  { sym: 'N', name: 'ไนโตรเจน', color: '#2563EB', border: '#1D4ED8' },
  { sym: 'Cl', name: 'คลอรีน', color: '#16A34A', border: '#15803D' },
  { sym: 'C', name: 'คาร์บอน', color: '#334155', border: '#1E293B' },
  { sym: 'Na', name: 'โซเดียม', color: '#8B5CF6', border: '#7C3AED' },
  { sym: 'B', name: 'โบรอน', color: '#F472B6', border: '#EC4899' },
  { sym: 'F', name: 'ฟลูออรีน', color: '#34D399', border: '#10B981' },
];

export const Module1Theory: React.FC = () => {
  const [activeTheory, setActiveTheory] = useState<TheoryKey>('bronsted');
  const [subReaction, setSubReaction] = useState<SubReactionKey>('first');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [replayTrigger, setReplayTrigger] = useState<number>(0);
  const [showConjugatePairs, setShowConjugatePairs] = useState<boolean>(true);
  const [resetCamTrigger, setResetCamTrigger] = useState<number>(0);

  const currentSpec =
    THEORY_SPECS.find((t) => t.id === activeTheory) || THEORY_SPECS[0];
  const currentReaction =
    currentSpec.reactions.find((r) => r.key === subReaction) ||
    currentSpec.reactions[0];

  const handleSelectTheory = (key: TheoryKey) => {
    setActiveTheory(key);
    setSubReaction('first');
    setIsPlaying(true);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT 68% (8 cols): 3D Molecular Stage */}
        <div className="lg:col-span-8 relative bg-white rounded-2xl border border-[#E2DFD5] shadow-sm overflow-hidden flex flex-col min-h-[520px] lg:min-h-[650px]">
          {/* Top Floating HUD */}
          <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
            <div className="bg-white/95 backdrop-blur-md p-2.5 sm:px-3.5 sm:py-2 rounded-xl border border-[#E2DFD5] shadow-sm pointer-events-auto max-w-full">
              <div className="text-[11px] font-semibold text-[#0D9488] uppercase tracking-wide leading-snug">
                แบบจำลองโมเลกุล 3 มิติ · {currentSpec.scientistYear}
              </div>
              <div className="font-mono text-xs sm:text-sm font-bold text-[#1C1917] mt-0.5 break-words leading-relaxed">
                {currentReaction.equation}
              </div>
            </div>

            <div className="flex items-center gap-2 pointer-events-auto">
              {activeTheory === 'bronsted' && (
                <button
                  type="button"
                  onClick={() => setShowConjugatePairs((v) => !v)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shadow-sm ${
                    showConjugatePairs
                      ? 'bg-rose-50 text-rose-700 border-rose-300'
                      : 'bg-white/95 text-[#57534E] border-[#E2DFD5] hover:bg-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{showConjugatePairs ? 'ซ่อนวงแหวนคู่กรด-เบส' : 'แสดงคู่กรด-เบส'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setResetCamTrigger((c) => c + 1)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/95 hover:bg-white text-[#1C1917] border border-[#E2DFD5] shadow-sm transition-colors"
              >
                <Video className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>รีเซ็ตมุมกล้อง</span>
              </button>
            </div>
          </div>

          {/* 3D Canvas */}
          <div className="flex-1 w-full relative">
            <TheoryScene3D
              theory={activeTheory}
              subReaction={currentReaction.key}
              isPlaying={isPlaying}
              replayTrigger={replayTrigger}
              showConjugatePairs={showConjugatePairs}
              resetCameraTrigger={resetCamTrigger}
            />
          </div>

          {/* Bottom Floating Legend & Playback Bar */}
          <div className="border-t border-[#E2DFD5] bg-[#ECEAE2]/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            {/* CPK Atom Color Legend */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-[#57534E] mr-1">
                สัญลักษณ์อะตอม (CPK):
              </span>
              {CPK_LEGEND.map((atom) => (
                <span
                  key={atom.sym}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1C1917] bg-white px-2 py-0.5 rounded-md border border-[#E2DFD5]"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{
                      backgroundColor: atom.color,
                      border: `1px solid ${atom.border}`,
                    }}
                  />
                  <span className="font-mono font-bold">{atom.sym}</span>
                  <span className="hidden sm:inline text-[#57534E]">{atom.name}</span>
                </span>
              ))}
              {activeTheory === 'lewis' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-900 bg-[#CCFBF1] px-2 py-0.5 rounded-md border border-teal-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500 inline-block animate-pulse" />
                  <span>คู่อิเล็กตรอนโดดเดี่ยว (e⁻)</span>
                </span>
              )}
            </div>

            {/* Playback Controls */}
            <div className="flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="shrink-0 whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1C1917] hover:bg-stone-800 text-white transition-colors shadow-sm"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'หยุดชั่วคราว' : 'เล่นต่อ'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplayTrigger((r) => r + 1);
                  setIsPlaying(true);
                }}
                className="shrink-0 whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-[#F4F3EE] text-[#1C1917] border border-[#E2DFD5] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>เล่นซ้ำ</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT 32% (4 cols): Clean Theory Selector & Explanation Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {/* Theory Selector Card */}
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-4 shadow-sm">
            <h2 className="text-sm font-bold text-[#1C1917] mb-2.5">
              เลือกทฤษฎีกรด-เบสที่ต้องการศึกษา
            </h2>
            <div className="grid grid-cols-1 gap-2">
              {THEORY_SPECS.map((spec) => {
                const active = spec.id === activeTheory;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => handleSelectTheory(spec.id)}
                    className={`text-left px-3.5 py-2.5 rounded-xl border transition-all ${
                      active
                        ? 'bg-[#CCFBF1]/45 border-[#0D9488] text-[#1C1917] shadow-sm'
                        : 'bg-[#F4F3EE]/70 border-[#E2DFD5] text-[#57534E] hover:bg-[#ECEAE2]'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-bold text-[#1C1917]">{spec.thaiTitle}</div>
                    <div className="text-[11px] text-[#57534E] mt-0.5">{spec.scientistYear}</div>
                  </button>
                );
              })}
            </div>

            {/* Reaction Preset Selector inside Active Theory */}
            {currentSpec.reactions.length > 1 && (
              <div className="mt-3.5 pt-3 border-t border-[#ECEAE2]">
                <div className="text-xs font-semibold text-[#57534E] mb-2">
                  เลือกตัวอย่างปฏิกิริยาจำลอง:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {currentSpec.reactions.map((rxn) => {
                    const isSub = rxn.key === currentReaction.key;
                    return (
                      <button
                        key={rxn.key}
                        type="button"
                        onClick={() => setSubReaction(rxn.key)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                          isSub
                            ? 'bg-[#1C1917] text-white border-[#1C1917]'
                            : 'bg-white text-[#1C1917] border-[#E2DFD5] hover:bg-[#F4F3EE]'
                        }`}
                      >
                        {rxn.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Conjugate Acid-Base Mapped Tags (Bronsted Mode) */}
          {activeTheory === 'bronsted' && currentReaction.conjugateTags && (
            <div className="bg-white rounded-2xl border border-[#E2DFD5] p-4 shadow-sm space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#1C1917]">
                  การจับคู่กรด-เบส (Conjugate Pairs)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowConjugatePairs((v) => !v)}
                  className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#0D9488] hover:underline"
                >
                  {showConjugatePairs ? 'ปิดไฮไลต์ 3D' : 'เปิดไฮไลต์ 3D'}
                </button>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-900">
                {currentReaction.conjugateTags.pair1}
              </div>
              <div className="p-2.5 rounded-xl bg-[#CCFBF1]/45 border border-teal-300 text-xs font-semibold text-teal-950">
                {currentReaction.conjugateTags.pair2}
              </div>
              <p className="text-[11px] text-[#57534E]">
                หลักจำง่าย: สารที่เป็นคู่กรดจะมีโปรตอน (<span className="font-mono">H⁺</span>)
                มากกว่าคู่เบสของมันอยู่ 1 อะตอมเสมอ
              </p>
            </div>
          )}

          {/* Core Thai Theory Definition & Limitations Card */}
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-4 shadow-sm space-y-3 flex-1">
            <div>
              <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#CCFBF1] text-teal-900 mb-1.5">
                สรุปสาระสำคัญ
              </span>
              <h3 className="text-sm font-bold text-[#1C1917]">{currentSpec.thaiTitle}</h3>
            </div>

            <div className="space-y-2">
              <div className="p-2.5 rounded-xl bg-red-50/70 border border-red-200/80">
                <div className="text-xs font-bold text-red-800">นิยามของกรด (Acid)</div>
                <p className="text-xs text-[#1C1917] mt-0.5 leading-relaxed">{currentSpec.acidDef}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-[#CCFBF1]/40 border border-teal-200">
                <div className="text-xs font-bold text-teal-900">นิยามของเบส (Base)</div>
                <p className="text-xs text-[#1C1917] mt-0.5 leading-relaxed">{currentSpec.baseDef}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#ECEAE2]/70 border border-[#E2DFD5]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1C1917] mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>กลไกระดับอนุภาคในฉาก 3D</span>
              </div>
              <p className="text-xs text-[#57534E] leading-relaxed">{currentReaction.caption}</p>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-1">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                <span>ขอบเขตและข้อจำกัดของทฤษฎี</span>
              </div>
              <p className="text-xs text-amber-950/90 leading-relaxed">{currentSpec.limitation}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
