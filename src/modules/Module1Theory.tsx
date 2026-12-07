import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  FileText,
  GitCompare,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Video,
} from 'lucide-react';
import {
  CollapsibleIconRail,
  IconRailItem,
} from '../components/CollapsibleIconRail';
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
  const [activePanelId, setActivePanelId] = useState<string | null>(null);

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

  const railItems: IconRailItem[] = [
    {
      id: 'theory-select',
      label: 'เลือกทฤษฎี & ตัวอย่างปฏิกิริยา',
      icon: BookOpen,
    },
    {
      id: 'conjugate-pairs',
      label: 'การจับคู่กรด-เบส (Conjugate Pairs)',
      icon: GitCompare,
    },
    {
      id: 'theory-summary',
      label: 'สรุปสาระสำคัญ & ข้อจำกัดทฤษฎี',
      icon: FileText,
    },
  ];

  const renderPanelContent = (panelId: string) => {
    if (panelId === 'theory-select') {
      return (
        <div className="space-y-3.5">
          <div>
            <div className="text-xs font-bold text-[#1C1917] mb-2">
              เลือกทฤษฎีกรด-เบสที่ต้องการศึกษา
            </div>
            <div className="grid grid-cols-1 gap-2">
              {THEORY_SPECS.map((spec) => {
                const active = spec.id === activeTheory;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => handleSelectTheory(spec.id)}
                    className={`text-left px-3 py-2.5 rounded-xl border transition-all ${
                      active
                        ? 'text-[#1C1917] shadow-sm'
                        : 'bg-[#F4F3EE]/70 border-[#E2DFD5] text-[#57534E] hover:bg-[#ECEAE2]'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent-soft)',
                            borderColor: 'var(--accent-color)',
                          }
                        : undefined
                    }
                  >
                    <div className="text-xs font-bold text-[#1C1917]">{spec.thaiTitle}</div>
                    <div className="text-[11px] text-[#57534E] mt-0.5">{spec.scientistYear}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {currentSpec.reactions.length > 1 && (
            <div className="pt-3 border-t border-[#ECEAE2]">
              <div className="text-xs font-semibold text-[#57534E] mb-2">
                เลือกตัวอย่างปฏิกิริยาจำลอง:
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {currentSpec.reactions.map((rxn) => {
                  const isSub = rxn.key === currentReaction.key;
                  return (
                    <button
                      key={rxn.key}
                      type="button"
                      onClick={() => setSubReaction(rxn.key)}
                      className={`px-3 py-2 rounded-lg text-left text-xs font-semibold border transition-all ${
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
      );
    }

    if (panelId === 'conjugate-pairs') {
      if (activeTheory === 'bronsted' && currentReaction.conjugateTags) {
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1C1917]">
                {currentReaction.label}
              </span>
              <button
                type="button"
                onClick={() => setShowConjugatePairs((v) => !v)}
                className="shrink-0 whitespace-nowrap text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-color)' }}
              >
                {showConjugatePairs ? 'ปิดไฮไลต์ 3D' : 'เปิดไฮไลต์ 3D'}
              </button>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-900 leading-relaxed">
              {currentReaction.conjugateTags.pair1}
            </div>
            <div className="p-2.5 rounded-xl bg-[#CCFBF1]/45 border border-teal-300 text-xs font-semibold text-teal-950 leading-relaxed">
              {currentReaction.conjugateTags.pair2}
            </div>
            <div className="p-3 rounded-xl bg-[#F4F3EE] border border-[#E2DFD5] text-[11px] text-[#57534E] leading-relaxed">
              หลักจำง่าย: สารที่เป็นคู่กรดจะมีโปรตอน (<span className="font-mono font-semibold text-[#1C1917]">H⁺</span>)
              มากกว่าคู่เบสของมันอยู่ 1 อะตอมเสมอ
            </div>
          </div>
        );
      }

      return (
        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-[#F4F3EE] border border-[#E2DFD5] space-y-2">
            <div className="text-xs font-bold text-[#1C1917]">
              แนวคิดคู่กรด-เบส (Conjugate Acid-Base Pairs)
            </div>
            <p className="text-xs text-[#57534E] leading-relaxed">
              การจับคู่กรด-เบสที่มีโปรตอน (<span className="font-mono">H⁺</span>) ต่างกัน 1 ตัว
              เป็นหัวใจสำคัญของ<strong className="text-[#1C1917]">ทฤษฎีเบรินสเตด-ลาวรี</strong>{' '}
              (ขณะนี้กำลังแสดง{currentSpec.thaiTitle})
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSelectTheory('bronsted')}
            className="w-full py-2.5 px-3 rounded-xl text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent-color)' }}
          >
            สลับไปดูทฤษฎีเบรินสเตด-ลาวรี
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-3">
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
    );
  };

  return (
    <div className="w-full px-3 sm:px-4 py-2">
      <div className="relative w-full h-[calc(100vh-16px)] min-h-[360px] md:min-h-[520px] bg-white rounded-2xl border border-[#E2DFD5] shadow-sm overflow-hidden flex flex-col">
        {/* Top Floating HUD */}
        <div className="absolute top-20 left-3 right-3 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-md p-2.5 sm:px-3.5 sm:py-2 rounded-xl border border-[#E2DFD5] shadow-sm pointer-events-auto max-w-full">
            <div
              className="text-[11px] font-semibold uppercase tracking-wide leading-snug"
              style={{ color: 'var(--accent-color)' }}
            >
              แบบจำลองโมเลกุล 3 มิติ · {currentSpec.scientistYear}
            </div>
            <div className="font-mono text-xs sm:text-sm font-bold text-[#1C1917] mt-0.5 break-words leading-relaxed">
              {currentReaction.equation}
            </div>
          </div>

        </div>

        {/* 3D Canvas */}
        <div className="flex-1 w-full relative min-h-0">
          <TheoryScene3D
            theory={activeTheory}
            subReaction={currentReaction.key}
            isPlaying={isPlaying}
            replayTrigger={replayTrigger}
            showConjugatePairs={showConjugatePairs}
            resetCameraTrigger={resetCamTrigger}
          />

          {/* Desktop Bottom-Right Camera & Overlay Controls */}
          <div className="hidden md:flex items-center gap-2 pointer-events-auto absolute bottom-3 right-3 z-10">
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

        {/* Mobile Bottom Action Controls (moved from top HUD on < md) */}
        <div className="md:hidden relative z-10 border-t border-[#E2DFD5] bg-white/95 px-3 py-2 flex flex-wrap items-center justify-center gap-1.5">
          {activeTheory === 'bronsted' && (
            <button
              type="button"
              onClick={() => setShowConjugatePairs((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all shadow-sm ${
                showConjugatePairs
                  ? 'bg-rose-50 text-rose-700 border-rose-300'
                  : 'bg-white text-[#57534E] border-[#E2DFD5]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{showConjugatePairs ? 'ซ่อนคู่กรด-เบส' : 'แสดงคู่กรด-เบส'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setResetCamTrigger((c) => c + 1)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white text-[#1C1917] border border-[#E2DFD5] shadow-sm transition-colors"
          >
            <Video className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>รีเซ็ตมุมกล้อง</span>
          </button>
        </div>

        {/* Bottom Floating Legend & Playback Bar */}
        <div className="relative z-10 border-t border-[#E2DFD5] bg-[#ECEAE2]/90 px-4 pt-2.5 pb-16 md:pb-2.5 flex flex-wrap items-center justify-between gap-3">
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
