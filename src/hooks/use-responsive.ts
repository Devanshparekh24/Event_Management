import { useWindowDimensions } from 'react-native';

import {
  type BreakpointState,
  getBreakpointState,
  scaleSize,
} from '@/utils/responsive';

export interface ResponsiveState extends BreakpointState {
  scale: (size: number, factor?: number) => number;
}

export function useResponsive(): ResponsiveState {
  const { width, height } = useWindowDimensions();
  const state = getBreakpointState(width, height);

  return {
    ...state,
    scale: (size, factor) => scaleSize(size, state.width, factor),
  };
}
