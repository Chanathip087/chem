import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ModuleId } from '../chemistry/types';

export interface PhAccentPalette {
  color: string;
  soft: string;
  labelThai: string;
}

export const DEFAULT_TEAL_ACCENT: PhAccentPalette = {
  color: '#0D9488',
  soft: 'rgba(13, 148, 136, 0.10)',
  labelThai: 'Lab Teal (ค่าเริ่มต้น)',
};

export function getPhAccentPalette(pH: number): PhAccentPalette {
  if (pH < 3.5) {
    return {
      color: '#DC2626',
      soft: 'rgba(220, 38, 38, 0.10)',
      labelThai: 'กรดแก่ (pH < 3.5)',
    };
  }
  if (pH < 6.5) {
    return {
      color: '#EA580C',
      soft: 'rgba(234, 88, 12, 0.10)',
      labelThai: 'กรดอ่อน (3.5 ≤ pH < 6.5)',
    };
  }
  if (pH <= 7.5) {
    return {
      color: '#0D9488',
      soft: 'rgba(13, 148, 136, 0.10)',
      labelThai: 'เป็นกลาง (6.5 ≤ pH ≤ 7.5)',
    };
  }
  if (pH <= 10.5) {
    return {
      color: '#2563EB',
      soft: 'rgba(37, 99, 235, 0.10)',
      labelThai: 'เบสอ่อน (7.5 < pH ≤ 10.5)',
    };
  }
  return {
    color: '#7C3AED',
    soft: 'rgba(124, 58, 237, 0.10)',
    labelThai: 'เบสแก่ (pH > 10.5)',
  };
}

interface PhThemeContextValue {
  isPhReactive: boolean;
  setIsPhReactive: React.Dispatch<React.SetStateAction<boolean>>;
  livePh: number | null;
  setLivePh: (pH: number | null) => void;
  accentColor: string;
  accentSoft: string;
  accentLabelThai: string;
  isReactiveActive: boolean;
}

const PhThemeContext = createContext<PhThemeContextValue>({
  isPhReactive: true,
  setIsPhReactive: () => {},
  livePh: null,
  setLivePh: () => {},
  accentColor: DEFAULT_TEAL_ACCENT.color,
  accentSoft: DEFAULT_TEAL_ACCENT.soft,
  accentLabelThai: DEFAULT_TEAL_ACCENT.labelThai,
  isReactiveActive: false,
});

interface PhThemeProviderProps {
  activeModule: ModuleId;
  children: React.ReactNode;
}

export const PhThemeProvider: React.FC<PhThemeProviderProps> = ({
  activeModule,
  children,
}) => {
  const [isPhReactive, setIsPhReactive] = useState<boolean>(true);
  const isLabModule = activeModule === 'sandbox' || activeModule === 'titration';

  const livePhRef = useRef<number | null>(null);
  const isPhReactiveRef = useRef<boolean>(isPhReactive);
  const isLabModuleRef = useRef<boolean>(isLabModule);
  isPhReactiveRef.current = isPhReactive;
  isLabModuleRef.current = isLabModule;

  const [themeState, setThemeState] = useState<{
    palette: PhAccentPalette;
    isReactiveActive: boolean;
  }>({
    palette: DEFAULT_TEAL_ACCENT,
    isReactiveActive: false,
  });

  const applyPaletteFromRefs = useCallback(() => {
    const pH = livePhRef.current;
    const nextReactiveActive = isPhReactiveRef.current && isLabModuleRef.current && pH !== null;
    const nextPalette =
      nextReactiveActive && pH !== null ? getPhAccentPalette(pH) : DEFAULT_TEAL_ACCENT;

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--accent-color', nextPalette.color);
    rootStyle.setProperty('--accent-soft', nextPalette.soft);

    setThemeState((prev) => {
      if (
        prev.isReactiveActive === nextReactiveActive &&
        prev.palette.color === nextPalette.color &&
        prev.palette.soft === nextPalette.soft
      ) {
        return prev;
      }
      return { palette: nextPalette, isReactiveActive: nextReactiveActive };
    });
  }, []);

  const setLivePh = useCallback(
    (pH: number | null) => {
      livePhRef.current = pH;
      applyPaletteFromRefs();
    },
    [applyPaletteFromRefs]
  );

  useEffect(() => {
    applyPaletteFromRefs();
  }, [isPhReactive, isLabModule, applyPaletteFromRefs]);

  const value = useMemo<PhThemeContextValue>(
    () => ({
      isPhReactive,
      setIsPhReactive,
      livePh: livePhRef.current,
      setLivePh,
      accentColor: themeState.palette.color,
      accentSoft: themeState.palette.soft,
      accentLabelThai: themeState.palette.labelThai,
      isReactiveActive: themeState.isReactiveActive,
    }),
    [isPhReactive, setLivePh, themeState]
  );

  return <PhThemeContext.Provider value={value}>{children}</PhThemeContext.Provider>;
};

export function usePhTheme(): PhThemeContextValue {
  return useContext(PhThemeContext);
}
