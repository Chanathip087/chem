import React from 'react';
import {
  Atom,
  BookOpen,
  FlaskConical,
  GraduationCap,
  Pipette,
} from 'lucide-react';
import { ModuleId } from '../chemistry/types';

interface NavbarProps {
  activeModule: ModuleId;
  onSelectModule: (mod: ModuleId) => void;
  onToggleFormulaDrawer: () => void;
}

const NAV_TABS: { id: ModuleId; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  {
    id: 'theory',
    label: '1. ทฤษฎีกรด-เบส 3D',
    shortLabel: 'ทฤษฎี 3D',
    icon: <Atom className="w-4 h-4" />,
  },
  {
    id: 'sandbox',
    label: '2. แล็บผสมสาร & ซูมอนุภาค',
    shortLabel: 'แล็บผสมสาร',
    icon: <FlaskConical className="w-4 h-4" />,
  },
  {
    id: 'titration',
    label: '3. แล็บไทเทรต 3D',
    shortLabel: 'ไทเทรต 3D',
    icon: <Pipette className="w-4 h-4" />,
  },
  {
    id: 'learn',
    label: '4. คลังสูตร & แบบทดสอบ',
    shortLabel: 'สูตร & ทดสอบ',
    icon: <GraduationCap className="w-4 h-4" />,
  },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeModule,
  onSelectModule,
  onToggleFormulaDrawer,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="max-w-[1600px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center text-white shadow-sm">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                ChemLab 3D · กรด-เบส
              </h1>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              ห้องปฏิบัติการเคมีจำลอง 3 มิติ เชิงโต้ตอบเรื่องกรด-เบส
            </p>
          </div>
        </div>

        {/* 4 Module Navigation Tabs */}
        <nav className="no-scrollbar flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto max-w-full">
          {NAV_TABS.map((tab) => {
            const isActive = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectModule(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                }`}
              >
                {tab.icon}
                <span className="hidden lg:inline">{tab.label}</span>
                <span className="lg:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Formula Drawer Toggle */}
        <button
          type="button"
          onClick={onToggleFormulaDrawer}
          className="shrink-0 whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors shadow-sm"
        >
          <BookOpen className="w-4 h-4" />
          <span>แผ่นสรุปสูตร</span>
        </button>
      </div>
    </header>
  );
};
