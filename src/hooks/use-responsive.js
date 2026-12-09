import { useWindowDimensions } from 'react-native';

import { getBreakpointState, scaleSize } from '@/utils/responsive';

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const state = getBreakpointState(width, height);

  return {
    ...state,
    scale: (size, factor) => scaleSize(size, state.width, factor),
  };
}
