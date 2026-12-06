import React from 'react';
import {
  Atom,
  FlaskConical,
  GraduationCap,
  Pipette,
} from 'lucide-react';
import { ModuleId } from '../chemistry/types';
import { usePhTheme } from '../context/PhThemeContext';

interface NavbarProps {
  activeModule: ModuleId;
  onSelectModule: (mod: ModuleId) => void;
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
}) => {
  const { isPhReactive, setIsPhReactive, accentColor, accentSoft } = usePhTheme();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2DFD5] shadow-sm">
      <div className="max-w-[1600px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand Title */}
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm transition-colors duration-500"
            style={{ backgroundColor: accentColor }}
          >
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#1C1917]">
                ChemLab 3D · กรด-เบส
              </h1>
            </div>
            <p className="text-[11px] text-[#57534E] hidden sm:block">
              ห้องปฏิบัติการเคมีจำลอง 3 มิติ เชิงโต้ตอบเรื่องกรด-เบส
            </p>
          </div>
        </div>

        {/* 4 Module Navigation Tabs */}
        <nav className="no-scrollbar flex items-center gap-1 bg-[#ECEAE2] p-1 rounded-xl border border-[#E2DFD5] overflow-x-auto max-w-full">
          {NAV_TABS.map((tab) => {
            const isActive = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectModule(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-300 whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#1C1917] shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917] hover:bg-white/60'
                }`}
              >
                <span
                  className="transition-colors duration-500"
                  style={{ color: isActive ? accentColor : undefined }}
                >
                  {tab.icon}
                </span>
                <span className="hidden lg:inline">{tab.label}</span>
                <span className="lg:hidden">{tab.shortLabel}</span>
                {isActive && (
                  <>
                    <span
                      className="w-1.5 h-1.5 rounded-full ml-0.5 transition-colors duration-500"
                      style={{ backgroundColor: accentColor }}
                    />
                    <span
                      className="absolute bottom-0 left-2.5 right-2.5 h-[2.5px] rounded-full transition-colors duration-500"
                      style={{ backgroundColor: accentColor }}
                    />
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* pH-Reactive Accent Mode Toggle Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={isPhReactive}
          onClick={() => setIsPhReactive((prev) => !prev)}
          className="shrink-0 whitespace-nowrap flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all duration-500 shadow-sm"
          style={{
            backgroundColor: isPhReactive ? accentSoft : '#FFFFFF',
            borderColor: isPhReactive ? accentColor : '#E2DFD5',
            color: '#1C1917',
          }}
          title="สลับโหมดสีตามค่า pH ในแล็บผสมสารและแล็บไทเทรต"
        >
          <span
            className="w-2.5 h-2.5 rounded-full transition-colors duration-500 shrink-0"
            style={{ backgroundColor: isPhReactive ? accentColor : '#A8A29E' }}
          />
          <span>สีตามค่า pH</span>
          <span
            className="relative inline-flex h-4 w-7 items-center rounded-full transition-colors duration-300"
            style={{ backgroundColor: isPhReactive ? accentColor : '#D6D3CB' }}
          >
            <span
              className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                isPhReactive ? 'translate-x-3.5' : 'translate-x-0.5'
              }`}
            />
          </span>
        </button>
      </div>
    </header>
  );
};
