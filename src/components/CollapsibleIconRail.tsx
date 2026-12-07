import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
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
  /** Optional immediate action callback (e.g., Zoom In/Out/Reset) without changing active panel */
  onAction?: () => void;
  /** Optional visual divider rendered before this item */
  dividerBefore?: boolean;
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

  const isOpen = activeItem !== null;
  const [renderedItem, setRenderedItem] = useState<IconRailItem | null>(activeItem);
  const [isContentEntering, setIsContentEntering] = useState(false);
  const [isRailExpanded, setIsRailExpanded] = useState(false);
  const prevActiveIdRef = useRef<string | null>(activeItem?.id ?? null);

  useLayoutEffect(() => {
    const nextId = activeItem?.id ?? null;
    const prevId = prevActiveIdRef.current;

    if (panelRef.current) {
      panelRef.current.inert = !isOpen;
    }

    if (activeItem) {
      setRenderedItem(activeItem);
    } else if (
      panelRef.current?.contains(document.activeElement) &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }

    if (prevId !== null && nextId !== null && prevId !== nextId) {
      setIsContentEntering(true);
      if (panelRef.current) {
        panelRef.current.scrollTop = 0;
      }
      let rafInner = 0;
      const rafOuter = window.requestAnimationFrame(() => {
        rafInner = window.requestAnimationFrame(() => {
          setIsContentEntering(false);
        });
      });
      prevActiveIdRef.current = nextId;
      return () => {
        window.cancelAnimationFrame(rafOuter);
        window.cancelAnimationFrame(rafInner);
      };
    }

    setIsContentEntering(false);
    prevActiveIdRef.current = nextId;
  }, [activeItem]);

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
      <aside
        ref={panelRef}
        aria-label={renderedItem?.label ?? 'แผงควบคุม'}
        {...(!isOpen ? ({ inert: '' } as React.HTMLAttributes<HTMLElement>) : {})}
        className={`fixed bottom-[68px] left-3 right-3 w-auto max-h-[62vh] overflow-y-auto z-30 rounded-2xl bg-white/95 backdrop-blur-xl border border-[#E2DFD5] shadow-xl flex flex-col origin-bottom md:absolute md:bottom-auto md:left-auto md:right-[76px] md:top-1/2 md:-translate-y-1/2 md:w-[340px] md:max-w-[calc(100vw-88px)] md:max-h-[82vh] md:origin-right transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
          isOpen
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto md:translate-x-0'
            : 'opacity-0 translate-y-8 scale-[0.98] pointer-events-none md:translate-x-6 md:scale-[0.97]'
        }`}
      >
        {renderedItem && (
          <>
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md border-b border-[#E2DFD5] px-4 py-3 flex items-center justify-between gap-2">
              <div
                className={`flex items-center gap-2 min-w-0 ${
                  isContentEntering
                    ? 'opacity-0 translate-x-1 transition-none'
                    : 'opacity-100 translate-x-0 transition-all duration-200 ease-out'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0 transition-colors duration-200"
                  style={{ backgroundColor: 'var(--accent-color)' }}
                />
                <h2 className="text-xs sm:text-sm font-bold text-[#1C1917] leading-snug truncate">
                  {renderedItem.label}
                </h2>
              </div>
              <button
                type="button"
                tabIndex={isOpen ? 0 : -1}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onChangePanel(null);
                }}
                aria-label="ปิดแผง"
                className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F3EE] transition-colors duration-200 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              className={`p-4 space-y-3.5 ${
                isContentEntering
                  ? 'opacity-0 translate-y-1.5 transition-none'
                  : 'opacity-100 translate-y-0 transition-all duration-200 ease-out'
              }`}
            >
              {renderPanelContent(renderedItem.id)}
            </div>
          </>
        )}
      </aside>

      <div
        ref={railRef}
        role="toolbar"
        aria-label="แถบเครื่องมือโมดูล"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-row items-center rounded-2xl bg-white/95 backdrop-blur-md border border-[#E2DFD5] shadow-lg p-1.5 pointer-events-auto transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:absolute md:bottom-auto md:left-auto md:translate-x-0 md:right-4 md:top-1/2 md:-translate-y-1/2 md:flex-col"
      >
        <div
          aria-hidden={!isRailExpanded}
          className={`grid transition-[grid-template-columns,grid-template-rows,opacity,transform,margin] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRailExpanded
              ? 'grid-cols-[1fr] md:grid-cols-1 md:grid-rows-[1fr] opacity-100 scale-100 pointer-events-auto mr-1.5 md:mr-0 md:mb-1.5'
              : 'grid-cols-[0fr] md:grid-cols-1 md:grid-rows-[0fr] opacity-0 scale-90 pointer-events-none overflow-hidden m-0'
          }`}
        >
          <div className="min-w-0 min-h-0 flex flex-row md:flex-col items-center gap-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            const isActionItem = typeof item.onAction === 'function';
            const isActive =
              !isActionItem &&
              (activePanelId === item.id ||
                (activePanelId === null && defaultActiveItemId === item.id));

            return (
              <React.Fragment key={item.id}>
                {item.dividerBefore && (
                  <div className="w-px h-6 bg-[#E2DFD5] mx-0.5 md:w-6 md:h-px md:mx-0 md:my-0.5 shrink-0" />
                )}
                <button
                  type="button"
                  tabIndex={isRailExpanded ? 0 : -1}
                  onClick={() => {
                    if (item.onAction) {
                      item.onAction();
                    } else if (item.opensPanel === false) {
                      onChangePanel(null);
                    } else {
                      onChangePanel(activePanelId === item.id ? null : item.id);
                    }
                  }}
                  aria-label={item.label}
                  aria-pressed={isActionItem ? undefined : isActive}
                  aria-expanded={
                    !isActionItem && item.opensPanel !== false
                      ? activePanelId === item.id
                      : undefined
                  }
                  className={`group relative w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 border active:scale-95 ${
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
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-[5px] left-1/2 -translate-x-1/2 h-[3px] w-5 rounded-full transition-all duration-200 md:bottom-auto md:left-auto md:translate-x-0 md:-right-[5px] md:top-1/2 md:-translate-y-1/2 md:w-[3px] md:h-5 ${
                      isActive
                        ? 'opacity-100 scale-x-100 md:scale-x-100 md:scale-y-100'
                        : 'opacity-0 scale-x-0 md:scale-x-100 md:scale-y-0'
                    }`}
                    style={{ backgroundColor: 'var(--accent-color)' }}
                  />
                  <Icon className="w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-105" />
                  {item.badge !== undefined && (
                    <span
                      className="absolute -top-1 -left-1 text-[9px] font-mono font-bold px-1 rounded-full text-white leading-tight shadow-sm transition-all duration-200"
                      style={{ backgroundColor: 'var(--accent-color)' }}
                    >
                      {item.badge}
                    </span>
                  )}
                  <span className="hidden md:block pointer-events-none absolute right-full mr-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg bg-[#1C1917] text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150">
                    {item.label}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
          <div className="w-px h-6 bg-[#E2DFD5] mx-0.5 md:w-6 md:h-px md:mx-0 md:my-0.5 shrink-0" />
          </div>
        </div>

        {/* Rounded-Square Toggle Button (Expand / Collapse Rail) */}
        <button
          type="button"
          onClick={() => {
            if (isRailExpanded) {
              setIsRailExpanded(false);
              onChangePanel(null);
            } else {
              setIsRailExpanded(true);
            }
          }}
          aria-label={isRailExpanded ? 'ซ่อนแถบเครื่องมือ' : 'แสดงแถบเครื่องมือ'}
          aria-expanded={isRailExpanded}
          className="group relative w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F3EE] transition-all duration-200 active:scale-95"
        >
          {isRailExpanded ? (
            <>
              <ChevronDown className="w-[18px] h-[18px] md:hidden" />
              <ChevronRight className="hidden md:block w-[18px] h-[18px]" />
            </>
          ) : (
            <SlidersHorizontal
              className="w-[18px] h-[18px] transition-colors duration-300"
              style={{ color: 'var(--accent-color)' }}
            />
          )}
          <span className="hidden md:block pointer-events-none absolute right-full mr-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg bg-[#1C1917] text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150">
            {isRailExpanded ? 'ซ่อนแถบเครื่องมือ' : 'แสดงแถบเครื่องมือ'}
          </span>
        </button>
      </div>
    </>
  );
};
