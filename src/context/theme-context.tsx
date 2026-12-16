import { useColorScheme as useNativeWindColorScheme } from 'nativewind';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from 'react';
import type { MD3Theme } from 'react-native-paper';

import { paperDarkTheme, paperLightTheme } from '@/constants/paper-theme';
import type { ThemePreference } from '@/types/models';

export interface ThemePalette {
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  headerBg: string;
  tabBarBg: string;
  tabBarBorder: string;
  tabActive: string;
  tabInactive: string;
  accent: string;
}

export interface ThemeContextValue {
  preference: ThemePreference;
  colorScheme: 'light' | 'dark';
  isDark: boolean;
  colors: ThemePalette;
  paperTheme: MD3Theme;
  setThemeMode: (mode: ThemePreference) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const PALETTES: Record<'light' | 'dark', ThemePalette> = {
  light: {
    mode: 'light',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceAlt: '#F1F5F9',
    border: '#E2E8F0',
    text: '#0F172A',
    textMuted: '#64748B',
    headerBg: '#1B365D',
    tabBarBg: '#FFFFFF',
    tabBarBorder: '#E2E8F0',
    tabActive: '#1B365D',
    tabInactive: '#94A3B8',
    accent: '#D97706',
  },
  dark: {
    mode: 'dark',
    background: '#020617',
    surface: '#0F172A',
    surfaceAlt: '#1E293B',
    border: '#1E293B',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    headerBg: '#0F213E',
    tabBarBg: '#0F172A',
    tabBarBorder: '#1E293B',
    tabActive: '#FBBF24',
    tabInactive: '#64748B',
    accent: '#FBBF24',
  },
};

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const { colorScheme, setColorScheme } = useNativeWindColorScheme();
  const [preference, setPreference] = useState<ThemePreference>('system');

  const resolvedScheme: 'light' | 'dark' =
    colorScheme === 'dark' ? 'dark' : 'light';
  const isDark = resolvedScheme === 'dark';
  const colors = PALETTES[resolvedScheme];
  const paperTheme = isDark ? paperDarkTheme : paperLightTheme;

  const setThemeMode = useCallback(
    (mode: ThemePreference) => {
      setPreference(mode);
      setColorScheme(mode);
    },
    [setColorScheme],
  );

  const toggleTheme = useCallback(() => {
    const next: 'light' | 'dark' = isDark ? 'light' : 'dark';
    setPreference(next);
    setColorScheme(next);
  }, [isDark, setColorScheme]);

  return (
    <ThemeContext.Provider
      value={{
        preference,
        colorScheme: resolvedScheme,
        isDark,
        colors,
        paperTheme,
        setThemeMode,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeControl(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeControl must be used within an AppThemeProvider');
  }
  return ctx;
}
