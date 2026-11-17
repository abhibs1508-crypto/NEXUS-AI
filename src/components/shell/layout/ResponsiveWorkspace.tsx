'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface ResponsiveBreakpointContext {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  width: number;
}

const BreakpointContext = createContext<ResponsiveBreakpointContext>({
  isMobile: false,
  isTablet: false,
  isDesktop: true,
  width: 1440,
});

export const ResponsiveWorkspace: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [windowWidth, setWindowWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const value: ResponsiveBreakpointContext = {
    isMobile: windowWidth < 768,
    isTablet: windowWidth >= 768 && windowWidth < 1280,
    isDesktop: windowWidth >= 1280,
    width: windowWidth,
  };

  return <BreakpointContext.Provider value={value}>{children}</BreakpointContext.Provider>;
};

export const useResponsiveWorkspace = (): ResponsiveBreakpointContext => {
  return useContext(BreakpointContext);
};
