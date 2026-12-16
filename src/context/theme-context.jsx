import { useColorScheme as useNativeWindColorScheme } from 'nativewind';
import { createContext, useCallback, useContext, useState } from 'react';

import { paperDarkTheme, paperLightTheme } from '@/constants/paper-theme';

const ThemeContext = createContext(null);

const PALETTES = {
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

export function AppThemeProvider({ children }) {
  const { colorScheme, setColorScheme } = useNativeWindColorScheme();
  const [preference, setPreference] = useState('system');

  const resolvedScheme = colorScheme === 'dark' ? 'dark' : 'light';
  const isDark = resolvedScheme === 'dark';
  const colors = PALETTES[resolvedScheme];
  const paperTheme = isDark ? paperDarkTheme : paperLightTheme;

  const setThemeMode = useCallback(
    (mode) => {
      setPreference(mode);
      setColorScheme(mode);
    },
    [setColorScheme],
  );

  const toggleTheme = useCallback(() => {
    const next = isDark ? 'light' : 'dark';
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

export function useThemeControl() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeControl must be used within an AppThemeProvider');
  }
  return ctx;
}
