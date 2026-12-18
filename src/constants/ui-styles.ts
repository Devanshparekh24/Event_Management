export const UI_SURFACE = {
  subtleBox:
    'p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700',
  subtleBoxLg:
    'p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700',
  formLabel:
    'text-[11px] font-bold text-slate-700 dark:text-slate-300 tracking-tight',
  formError: 'text-[10.5px] font-semibold text-rose-600 dark:text-rose-400',
} as const;

export function getNeutralRipple(isDark: boolean): string {
  return isDark ? 'rgba(255,255,255,0.14)' : 'rgba(27,54,93,0.12)';
}

export const DANGER_RIPPLE = 'rgba(225,29,72,0.16)';
export const AMBER_RIPPLE = 'rgba(15, 33, 62, 0.16)';
