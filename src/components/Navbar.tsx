import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Atom,
  Check,
  ChevronDown,
  FlaskConical,
  GraduationCap,
  Maximize2,
  Minimize2,
  Pipette,
} from 'lucide-react';
import { ModuleId } from '../chemistry/types';
import { usePhTheme } from '../context/PhThemeContext';

interface NavbarProps {
  activeModule: ModuleId;
  onSelectModule: (mod: ModuleId) => void;
}

interface NavTabItem {
  id: ModuleId;
  label: string;
  shortLabel: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_TABS: NavTabItem[] = [
  {
    id: 'theory',
    label: '1. ทฤษฎีกรด-เบส',
    shortLabel: 'ทฤษฎี',
    subtitle: 'อาร์เรเนียส • เบรินสเตด-ลาวรี • ลิวอิส',
    icon: Atom,
  },
  {
    id: 'sandbox',
    label: '2. แล็บผสมสาร',
    shortLabel: 'ผสมสาร',
    subtitle: 'จำลอง pH • ลิตมัส • ซูมอนุภาค',
    icon: FlaskConical,
  },
  {
    id: 'titration',
    label: '3. แล็บไทเทรต',
    shortLabel: 'ไทเทรต',
    subtitle: 'บิวเรต • กราฟ pH • จุดสมมูล',
    icon: Pipette,
  },
  {
    id: 'learn',
    label: '4. คลังสูตร & ทดสอบ',
    shortLabel: 'สูตร & สอบ',
    subtitle: 'Mind Map สูตร • แบบทดสอบ ม.5',
    icon: GraduationCap,
  },
];

export const Navbar: React.FC<NavbarProps> = React.memo(({ activeModule, onSelectModule }) => {
  const { isPhReactive, setIsPhReactive, accentColor, accentSoft } = usePhTheme();

  const [isCompact, setIsCompact] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Sliding pill state for desktop expanded segmented bar
  const [pillRect, setPillRect] = useState<{ left: number; width: number; ready: boolean }>({
    left: 4,
    width: 0,
    ready: false,
  });
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubPreviewId, setScrubPreviewId] = useState<ModuleId | null>(null);

  // Compact swipe micro-feedback offset
  const [swipeNudgeX, setSwipeNudgeX] = useState(0);

  const islandRootRef = useRef<HTMLElement | null>(null);
  const expandedWrapRef = useRef<HTMLDivElement | null>(null);
  const compactWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const scrubStateRef = useRef<{
    pointerId: number;
    startX: number;
    isDragging: boolean;
    nearestIndex: number;
    pressedIndex: number;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const swipeStateRef = useRef<{
    pointerId: number;
    startX: number;
    lastDx: number;
  } | null>(null);

  const showCompactLayout = isMobile || isCompact;
  const activeIndex = Math.max(
    0,
    NAV_TABS.findIndex((t) => t.id === activeModule)
  );
  const activeTab = NAV_TABS[activeIndex];
  const ActiveIcon = activeTab.icon;
  const highlightedModuleId = scrubPreviewId ?? activeModule;

  // Track viewport < 768px reactively
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Measure active tab position inside segmented control
  const syncPillToIndex = useCallback((index: number) => {
    const el = tabRefs.current[index];
    if (!el || el.offsetWidth === 0) return;
    setPillRect({
      left: el.offsetLeft,
      width: el.offsetWidth,
      ready: true,
    });
  }, []);

  // Recalculate pill immediately & after expand morph transition finishes
  useLayoutEffect(() => {
    if (showCompactLayout || isScrubbing) return;
    syncPillToIndex(activeIndex);
  }, [activeIndex, showCompactLayout, isScrubbing, syncPillToIndex]);

  useEffect(() => {
    if (showCompactLayout) return;
    const rafId = window.requestAnimationFrame(() => syncPillToIndex(activeIndex));
    const timerId = window.setTimeout(() => {
      if (!scrubStateRef.current?.isDragging) {
        syncPillToIndex(activeIndex);
      }
    }, 440);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [activeIndex, showCompactLayout, syncPillToIndex]);

  useEffect(() => {
    const handleResize = () => {
      if (!scrubStateRef.current?.isDragging) {
        syncPillToIndex(activeIndex);
      }
    };
    window.addEventListener('resize', handleResize);
    const trackEl = trackRef.current;
    let ro: ResizeObserver | null = null;
    if (trackEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handleResize);
      ro.observe(trackEl);
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      ro?.disconnect();
    };
  }, [activeIndex, syncPillToIndex]);

  // Close dropdown when leaving compact mode
  useEffect(() => {
    if (!showCompactLayout && isDropdownOpen) {
      setIsDropdownOpen(false);
    }
  }, [showCompactLayout, isDropdownOpen]);

  // Close dropdown on outside tap or Escape
  useEffect(() => {
    if (!isDropdownOpen) return;

    const handlePointerDownOutside = (e: PointerEvent) => {
      if (!(e.target instanceof Node)) return;
      if (!islandRootRef.current?.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDownOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDownOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);

  // Blur focused element inside containers becoming inert to avoid focus retention warnings
  useLayoutEffect(() => {
    const activeEl = document.activeElement;
    if (!(activeEl instanceof HTMLElement)) return;
    if (!isDropdownOpen && dropdownRef.current?.contains(activeEl)) {
      activeEl.blur();
    }
    if (showCompactLayout && expandedWrapRef.current?.contains(activeEl)) {
      activeEl.blur();
    }
    if (!showCompactLayout && compactWrapRef.current?.contains(activeEl)) {
      activeEl.blur();
    }
  }, [isDropdownOpen, showCompactLayout]);

  // Find nearest tab index given local X inside segmented track
  const getNearestTabIndex = (localX: number): number => {
    let bestIdx = activeIndex;
    let bestDist = Infinity;
    for (let i = 0; i < NAV_TABS.length; i++) {
      const btn = tabRefs.current[i];
      if (!btn) continue;
      const center = btn.offsetLeft + btn.offsetWidth / 2;
      const dist = Math.abs(localX - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  // Drag-to-Scrub pointer handlers for desktop segmented tabs
  const handleTrackPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const track = trackRef.current;
    if (!track) return;

    track.setPointerCapture(e.pointerId);
    const rect = track.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const pressedIdx = getNearestTabIndex(localX);

    scrubStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      isDragging: false,
      nearestIndex: pressedIdx,
      pressedIndex: pressedIdx,
    };
    suppressClickRef.current = false;
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const scrub = scrubStateRef.current;
    const track = trackRef.current;
    if (!scrub || scrub.pointerId !== e.pointerId || !track) return;

    const dx = e.clientX - scrub.startX;
    if (!scrub.isDragging && Math.abs(dx) >= 5) {
      scrub.isDragging = true;
      suppressClickRef.current = true;
      setIsScrubbing(true);
    }

    if (!scrub.isDragging) return;

    const rect = track.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const nearestIdx = getNearestTabIndex(localX);
    scrub.nearestIndex = nearestIdx;

    const firstBtn = tabRefs.current[0];
    const lastBtn = tabRefs.current[NAV_TABS.length - 1];
    const nearestBtn = tabRefs.current[nearestIdx];
    if (!firstBtn || !lastBtn || !nearestBtn) return;

    const targetWidth = nearestBtn.offsetWidth;
    const minX = firstBtn.offsetLeft;
    const maxX = Math.max(minX, lastBtn.offsetLeft + lastBtn.offsetWidth - targetWidth);
    const clampedX = Math.max(minX, Math.min(maxX, localX - targetWidth / 2));

    setPillRect({ left: clampedX, width: targetWidth, ready: true });
    setScrubPreviewId(NAV_TABS[nearestIdx].id);
  };

  const finishScrub = (e: React.PointerEvent<HTMLElement>, cancelled: boolean) => {
    const scrub = scrubStateRef.current;
    const track = trackRef.current;
    if (!scrub || scrub.pointerId !== e.pointerId) return;

    if (track?.hasPointerCapture(e.pointerId)) {
      track.releasePointerCapture(e.pointerId);
    }

    const wasDragging = scrub.isDragging;
    const targetIdx = wasDragging ? scrub.nearestIndex : scrub.pressedIndex;
    scrubStateRef.current = null;
    setIsScrubbing(false);
    setScrubPreviewId(null);

    if (cancelled) {
      syncPillToIndex(activeIndex);
      return;
    }

    suppressClickRef.current = true;
    const targetMod = NAV_TABS[targetIdx].id;
    if (targetMod !== activeModule) {
      onSelectModule(targetMod);
    } else {
      syncPillToIndex(activeIndex);
    }
  };

  // Horizontal swipe & tap handlers for Compact / Mobile module trigger
  const handleCompactPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    swipeStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      lastDx: 0,
    };
  };

  const handleCompactPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const swipe = swipeStateRef.current;
    if (!swipe || swipe.pointerId !== e.pointerId) return;
    const dx = e.clientX - swipe.startX;
    swipe.lastDx = dx;
    if (Math.abs(dx) > 6) {
      setSwipeNudgeX(Math.max(-10, Math.min(10, dx * 0.22)));
    }
  };

  const finishCompactSwipe = (e: React.PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const swipe = swipeStateRef.current;
    if (!swipe || swipe.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const dx = swipe.lastDx;
    swipeStateRef.current = null;
    setSwipeNudgeX(0);

    if (cancelled) return;

    if (Math.abs(dx) > 28) {
      const dir = dx < 0 ? 1 : -1;
      const nextIdx = (activeIndex + dir + NAV_TABS.length) % NAV_TABS.length;
      onSelectModule(NAV_TABS[nextIdx].id);
      setIsDropdownOpen(false);
    } else {
      setIsDropdownOpen((prev) => !prev);
    }
  };

  const isMenuVisible = showCompactLayout && isDropdownOpen;

  return (
    <header
      ref={islandRootRef}
      className="fixed top-3.5 left-1/2 -translate-x-1/2 z-40 w-max max-w-[calc(100vw-24px)] flex flex-col items-center pointer-events-none"
    >
      {/* Floating Glass Dynamic Island Pill */}
      <div className="pointer-events-auto w-max max-w-full rounded-full bg-white/85 backdrop-blur-xl border border-[#E2DFD5] shadow-[0_10px_30px_-8px_rgba(28,25,23,0.14)] px-2 sm:px-2.5 py-1.5 flex items-center gap-1.5 sm:gap-2 transition-[transform,opacity,max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
        {/* 1. Left Brand Pill & Manual Compact Toggle */}
        <button
          type="button"
          onClick={() => {
            if (isMobile) {
              setIsDropdownOpen((prev) => !prev);
            } else {
              setIsCompact((prev) => !prev);
              setIsDropdownOpen(false);
            }
          }}
          title={
            isMobile
              ? 'เปิด/ปิดเมนูเลือกแล็บ'
              : isCompact
              ? 'ขยายแถบเมนูทั้งหมด'
              : 'ย่อ Dynamic Island เป็นโหมดกะทัดรัด'
          }
          className="group shrink-0 flex items-center gap-2 pl-1 pr-2 sm:pr-2.5 py-0.5 rounded-full hover:bg-[#F4F3EE]/90 transition-all duration-300 active:scale-[0.97]"
        >
          <span
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white shadow-sm transition-colors duration-500 shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            <FlaskConical className="w-4 h-4" />
          </span>
          <span className="text-xs sm:text-sm font-bold tracking-tight text-[#1C1917] whitespace-nowrap">
            ChemLab
          </span>
          <span className="hidden md:inline-flex items-center justify-center text-[#57534E]/75 group-hover:text-[#1C1917] transition-transform duration-300">
            {isCompact ? (
              <Maximize2 className="w-3 h-3" />
            ) : (
              <Minimize2 className="w-3 h-3" />
            )}
          </span>
        </button>

        {/* Subtle Divider */}
        <div className="w-px h-5 bg-[#E2DFD5] shrink-0" />

        {/* 2. Center Morphing Slot (Both 4-Tab Bar & Compact Pill Stay Mounted for Smooth CSS Morph) */}
        <div className="flex items-center min-w-0">
          {/* Desktop 4-Tab Segmented Container */}
          <div
            ref={expandedWrapRef}
            onTransitionEnd={(e) => {
              if (!showCompactLayout && e.target === e.currentTarget) {
                syncPillToIndex(activeIndex);
              }
            }}
            {...(showCompactLayout ? ({ inert: '' } as React.HTMLAttributes<HTMLDivElement>) : {})}
            className={`hidden md:grid origin-center transition-[grid-template-columns,max-width,opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              showCompactLayout
                ? 'grid-cols-[0fr] max-w-0 opacity-0 scale-90 pointer-events-none'
                : 'grid-cols-[1fr] max-w-[920px] opacity-100 scale-100 pointer-events-auto'
            }`}
          >
            <div className="min-w-0 overflow-hidden">
              <nav
                ref={trackRef}
                aria-label="เลือกโมดูลการทดลอง"
                onPointerDown={handleTrackPointerDown}
                onPointerMove={handleTrackPointerMove}
                onPointerUp={(e) => finishScrub(e, false)}
                onPointerCancel={(e) => finishScrub(e, true)}
                style={{ touchAction: 'none' }}
                className="relative w-max flex items-center bg-[#F4F3EE]/90 border border-[#E2DFD5] rounded-full p-1 select-none cursor-grab active:cursor-grabbing"
              >
                {/* Animated Sliding Active Pill */}
                <span
                  aria-hidden="true"
                  className="absolute top-1 bottom-1 left-0 rounded-full shadow-sm pointer-events-none"
                  style={{
                    backgroundColor: 'var(--accent-color)',
                    width: pillRect.ready ? `${pillRect.width}px` : undefined,
                    transform: `translateX(${pillRect.left}px)`,
                    opacity: pillRect.ready ? 1 : 0,
                    transition: isScrubbing
                      ? 'transform 40ms linear, width 90ms ease, background-color 500ms ease'
                      : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 500ms ease',
                  }}
                />

                {NAV_TABS.map((tab, idx) => {
                  const Icon = tab.icon;
                  const isHighlighted = highlightedModuleId === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      tabIndex={showCompactLayout ? -1 : 0}
                      onClick={() => {
                        if (suppressClickRef.current) {
                          suppressClickRef.current = false;
                          return;
                        }
                        onSelectModule(tab.id);
                      }}
                      aria-current={activeModule === tab.id ? 'page' : undefined}
                      className={`relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-200 ${
                        isHighlighted
                          ? 'text-white'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden xl:inline">{tab.label}</span>
                      <span className="xl:hidden">{tab.shortLabel}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Compact / Mobile Active Module Pill Trigger */}
          <div
            ref={compactWrapRef}
            {...(!showCompactLayout ? ({ inert: '' } as React.HTMLAttributes<HTMLDivElement>) : {})}
            className={`grid origin-center transition-[grid-template-columns,max-width,opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              showCompactLayout
                ? 'grid-cols-[1fr] max-w-[220px] opacity-100 scale-100 pointer-events-auto'
                : 'grid-cols-[0fr] max-w-0 opacity-0 scale-90 pointer-events-none'
            }`}
          >
            <div className="min-w-0 overflow-hidden">
              <button
                type="button"
                tabIndex={showCompactLayout ? 0 : -1}
                onPointerDown={handleCompactPointerDown}
                onPointerMove={handleCompactPointerMove}
                onPointerUp={(e) => finishCompactSwipe(e, false)}
                onPointerCancel={(e) => finishCompactSwipe(e, true)}
                aria-expanded={isDropdownOpen}
                aria-haspopup="menu"
                style={{
                  touchAction: 'none',
                  transform: swipeNudgeX ? `translateX(${swipeNudgeX}px)` : undefined,
                }}
                className="w-max flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F3EE]/90 hover:bg-[#ECEAE2] border border-[#E2DFD5] text-xs font-bold text-[#1C1917] select-none transition-all duration-200 active:scale-[0.98]"
                title="แตะเพื่อเลือกแล็บ หรือปัดซ้าย/ขวาเพื่อสลับโมดูล"
              >
                <span
                  className="shrink-0 transition-colors duration-500"
                  style={{ color: accentColor }}
                >
                  <ActiveIcon className="w-3.5 h-3.5" />
                </span>
                <span className="truncate max-w-[104px] sm:max-w-[150px] whitespace-nowrap">
                  {activeTab.shortLabel}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#57534E] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Subtle Divider */}
        <div className="w-px h-5 bg-[#E2DFD5] shrink-0" />

        {/* 3. Right pH-Reactive Switch */}
        <div className="shrink-0 flex items-center">
          <button
            type="button"
            role="switch"
            aria-checked={isPhReactive}
            onClick={() => setIsPhReactive((prev) => !prev)}
            className="shrink-0 whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] sm:text-xs font-semibold transition-all duration-500"
            style={{
              backgroundColor: isPhReactive ? accentSoft : '#FFFFFF',
              borderColor: isPhReactive ? accentColor : '#E2DFD5',
              color: '#1C1917',
            }}
            title="สลับโหมดสีตามค่า pH ในแล็บผสมสารและแล็บไทเทรต"
          >
            <span className="hidden sm:inline">สีตามค่า pH</span>
            <span className="sm:hidden text-[11px]">สี pH</span>
            <span
              className="relative inline-flex h-4 w-7 items-center rounded-full transition-colors duration-300 shrink-0"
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
      </div>

      {/* Mobile / Compact Spring Dropdown Card */}
      <div
        ref={dropdownRef}
        role="menu"
        aria-label="เลือกโมดูลเคมีกรด-เบส"
        {...(!isMenuVisible ? ({ inert: '' } as React.HTMLAttributes<HTMLDivElement>) : {})}
        className={`mt-2 w-[min(320px,calc(100vw-24px))] rounded-3xl bg-white/95 backdrop-blur-2xl border border-[#E2DFD5] shadow-[0_18px_40px_-10px_rgba(28,25,23,0.18)] p-2 origin-top transition-[transform,opacity,max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isMenuVisible
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
        }`}
      >
        <div className="space-y-1">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="menuitem"
                tabIndex={isMenuVisible ? 0 : -1}
                onClick={() => {
                  onSelectModule(tab.id);
                  setIsDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-2xl text-left border transition-all duration-200 ${
                  isActive
                    ? 'shadow-sm'
                    : 'border-transparent hover:bg-[#F4F3EE]/90 text-[#1C1917]'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: accentSoft,
                        borderColor: accentColor,
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300"
                    style={
                      isActive
                        ? { backgroundColor: accentColor, color: '#FFFFFF' }
                        : { backgroundColor: '#F4F3EE', color: '#57534E' }
                    }
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1C1917] leading-snug truncate">
                      {tab.label}
                    </div>
                    <div className="text-[10px] text-[#57534E] leading-snug truncate mt-0.5">
                      {tab.subtitle}
                    </div>
                  </div>
                </div>
                {isActive && (
                  <Check className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-1.5 pt-1.5 border-t border-[#ECEAE2] px-2 flex items-center justify-between text-[10px] text-[#57534E]">
          <span>ปัดซ้าย/ขวาที่ปุ่มด้านบนเพื่อสลับแล็บ</span>
          {!isMobile && (
            <button
              type="button"
              tabIndex={isMenuVisible ? 0 : -1}
              onClick={() => {
                setIsCompact(false);
                setIsDropdownOpen(false);
              }}
              className="font-semibold hover:underline"
              style={{ color: accentColor }}
            >
              ขยายเต็มแถบ
            </button>
          )}
        </div>
      </div>
    </header>
  );
});
