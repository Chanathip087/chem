import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface IconRailItem {
  id: string;
  label: string; // Thai section label shown in hover tooltip & panel header
  icon: LucideIcon;
  /**
   * When false (e.g., Module 4's Graph View button), clicking closes any open
   * right slide-out panel (`onChangePanel(null)`) instead of opening a panel.
   * Defaults to true.
   */
  opensPanel?: boolean;
  /** Optional compact badge displayed on the rail icon (e.g., "3/10" for Quiz) */
  badge?: string | number;
}

export interface CollapsibleIconRailProps {
  items: IconRailItem[];
  activePanelId: string | null;
  onChangePanel: (panelId: string | null) => void;
  /**
   * Optional item ID highlighted when `activePanelId === null`
   * (e.g., `'graph'` in Module 4 when full Graph View is displayed).
   */
  defaultActiveItemId?: string;
  /** Renders the body content of the currently open slide-out panel */
  renderPanelContent: (panelId: string) => React.ReactNode;
}

export const CollapsibleIconRail: React.FC<CollapsibleIconRailProps> = ({
  items,
  activePanelId,
  onChangePanel,
  defaultActiveItemId,
  renderPanelContent,
}) => {
  const railRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const outsideStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const onChangePanelRef = useRef(onChangePanel);
  onChangePanelRef.current = onChangePanel;

  const activeItem =
    activePanelId !== null
      ? items.find((item) => item.id === activePanelId && item.opensPanel !== false) ?? null
      : null;

  useEffect(() => {
    if (activePanelId === null) {
      outsideStartRef.current = null;
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onChangePanelRef.current(null);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!(e.target instanceof Node)) return;
      if (panelRef.current?.contains(e.target) || railRef.current?.contains(e.target)) {
        outsideStartRef.current = null;
        return;
      }
      outsideStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        pointerId: e.pointerId,
      };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const start = outsideStartRef.current;
      if (!start || e.pointerId !== start.pointerId) return;
      outsideStartRef.current = null;
      if (!(e.target instanceof Node)) return;
      if (panelRef.current?.contains(e.target) || railRef.current?.contains(e.target)) {
        return;
      }
      const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (dist < 6) {
        onChangePanelRef.current(null);
      }
    };

    const handlePointerCancel = (e: PointerEvent) => {
      if (outsideStartRef.current?.pointerId === e.pointerId) {
        outsideStartRef.current = null;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);

    return () => {
      outsideStartRef.current = null;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [activePanelId]);

  return (
    <>
      {activeItem && (
        <aside
          ref={panelRef}
          aria-label={activeItem.label}
          className="absolute right-[76px] top-1/2 -translate-y-1/2 z-20 w-[340px] max-w-[calc(100vw-88px)] max-h-[min(82vh,calc(100%-24px))] overflow-y-auto rounded-2xl bg-white/95 backdrop-blur-xl border border-[#E2DFD5] shadow-xl flex flex-col pointer-events-auto"
        >
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md border-b border-[#E2DFD5] px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0 transition-colors duration-300"
                style={{ backgroundColor: 'var(--accent-color)' }}
              />
              <h2 className="text-xs sm:text-sm font-bold text-[#1C1917] leading-snug truncate">
                {activeItem.label}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onChangePanel(null)}
              aria-label="ปิดแผง"
              className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F3EE] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 space-y-3.5">{renderPanelContent(activeItem.id)}</div>
        </aside>
      )}

      <div
        ref={railRef}
        role="toolbar"
        aria-orientation="vertical"
        aria-label="แถบเครื่องมือโมดูล"
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 bg-white/95 backdrop-blur-md border border-[#E2DFD5] shadow-lg p-1.5 flex flex-col gap-1.5 rounded-2xl pointer-events-auto"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            activePanelId === item.id ||
            (activePanelId === null && defaultActiveItemId === item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.opensPanel === false) {
                  onChangePanel(null);
                } else {
                  onChangePanel(activePanelId === item.id ? null : item.id);
                }
              }}
              aria-label={item.label}
              aria-pressed={isActive}
              aria-expanded={item.opensPanel !== false ? activePanelId === item.id : undefined}
              className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 border ${
                isActive
                  ? 'shadow-sm'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F3EE]'
              }`}
              style={
                isActive
                  ? {
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-color)',
                      color: 'var(--accent-color)',
                    }
                  : undefined
              }
            >
              <Icon className="w-[18px] h-[18px]" />
              {item.badge !== undefined && (
                <span
                  className="absolute -top-1 -left-1 text-[9px] font-mono font-bold px-1 rounded-full text-white leading-tight shadow-sm transition-colors duration-300"
                  style={{ backgroundColor: 'var(--accent-color)' }}
                >
                  {item.badge}
                </span>
              )}
              <span className="pointer-events-none absolute right-full mr-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg bg-[#1C1917] text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
};
