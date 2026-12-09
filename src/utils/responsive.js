export const BREAKPOINTS = {
  smallPhone: 380,
  tablet: 768,
  desktop: 1024,
};

const BASE_WIDTH = 390;

export function getBreakpointState(width, height) {
  const safeWidth = width > 0 ? width : BASE_WIDTH;
  const safeHeight = height > 0 ? height : 844;

  const isSmallPhone = safeWidth < BREAKPOINTS.smallPhone;
  const isTablet = safeWidth >= BREAKPOINTS.tablet && safeWidth < BREAKPOINTS.desktop;
  const isDesktop = safeWidth >= BREAKPOINTS.desktop;
  const isWide = safeWidth >= BREAKPOINTS.tablet;
  const isPhone = !isWide;
  const isLandscape = safeWidth > safeHeight;

  const columns = isDesktop ? 3 : isTablet ? 2 : 1;
  const cardColumns = isWide ? 2 : 1;
  const kpiColumns = isWide ? 4 : 2;
  const horizontalPadding = isWide ? 24 : isSmallPhone ? 12 : 14;
  const contentMaxWidth = isDesktop ? 1040 : isTablet ? 860 : safeWidth;
  const formMaxWidth = isWide ? 560 : safeWidth;

  return {
    width: safeWidth,
    height: safeHeight,
    isSmallPhone,
    isPhone,
    isTablet,
    isDesktop,
    isWide,
    isLandscape,
    columns,
    cardColumns,
    kpiColumns,
    horizontalPadding,
    contentMaxWidth,
    formMaxWidth,
  };
}

export function scaleSize(size, width = BASE_WIDTH, factor = 0.35) {
  const ratio = Math.min(Math.max(width / BASE_WIDTH, 0.85), 1.3);
  return Math.round(size + (size * ratio - size) * factor);
}
