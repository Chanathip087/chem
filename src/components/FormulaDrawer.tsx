import React from 'react';
import { BookOpen, X } from 'lucide-react';
import { FORMULA_CARDS, INDICATORS } from '../chemistry/data';
import { SciText } from './SciNotation';

interface FormulaDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FormulaDrawer: React.FC<FormulaDrawerProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                แผ่นสรุปสูตรเคมี กรด-เบส
              </h2>
              <p className="text-xs text-slate-500">
                สูตรคำนวณหลักที่ 25°C และตารางช่วงสีอินดิเคเตอร์
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition-colors"
            aria-label="ปิดแผ่นสรุปสูตร"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {FORMULA_CARDS.map((card) => (
            <div
              key={card.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-sky-200 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="text-sm font-bold text-slate-800 leading-snug">{card.title}</span>
                <span className="shrink-0 whitespace-nowrap text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {card.category}
                </span>
              </div>
              <div className="my-2 px-3 py-2 rounded-lg bg-sky-50/80 border border-sky-100 font-mono text-xs sm:text-sm font-semibold text-sky-900 break-words overflow-x-auto leading-relaxed">
                <SciText text={card.formulaDisplay} />
              </div>
              <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                {card.variablesThai.map((v, idx) => (
                  <li key={idx}>
                    <SciText text={v} />
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-amber-800 bg-amber-50 border border-amber-100 rounded-md px-2.5 py-1">
                💡 {card.noteThai}
              </p>
            </div>
          ))}

          {/* Quick Indicator Reference */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-2.5">
              ช่วงการเปลี่ยนสีของอินดิเคเตอร์สำคัญ
            </h3>
            <div className="space-y-2">
              {INDICATORS.map((ind) => (
                <div
                  key={ind.id}
                  className="bg-white rounded-lg p-2.5 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800">{ind.thaiName}</div>
                    <div className="text-[11px] text-slate-500">{ind.rangeDescription}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="w-4 h-4 rounded-full border border-slate-300"
                      style={{ backgroundColor: ind.lowColorHex }}
                    />
                    <span className="text-[10px] text-slate-400">→</span>
                    <span
                      className="w-4 h-4 rounded-full border border-slate-300"
                      style={{ backgroundColor: ind.highColorHex }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
