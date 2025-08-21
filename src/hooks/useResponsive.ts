import { useState, useEffect } from 'react';
import { Dimensions } from 'react-native';
import { isWeb } from '../utils/platformDetection';

/**
 * Hook para responsividade que funciona em mobile e web
 * Retorna breakpoints e dimensões da tela
 */
export const useResponsive = () => {
  const [dimensions, setDimensions] = useState({
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions({
        width: window.width,
        height: window.height,
      });
    });

    // No web, também escutar mudanças de resize
    if (isWeb() && typeof window !== 'undefined') {
      const handleResize = () => {
        setDimensions({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      };

      window.addEventListener('resize', handleResize);
      
      return () => {
        subscription?.remove();
        window.removeEventListener('resize', handleResize);
      };
    }

    return () => subscription?.remove();
  }, []);

  // Breakpoints responsivos
  const breakpoints = {
    xs: 480,
    sm: 768,
    md: 1024,
    lg: 1200,
    xl: 1600,
  };

  // Verificar breakpoints
  const isXs = dimensions.width < breakpoints.xs;
  const isSm = dimensions.width >= breakpoints.xs && dimensions.width < breakpoints.sm;
  const isMd = dimensions.width >= breakpoints.sm && dimensions.width < breakpoints.md;
  const isLg = dimensions.width >= breakpoints.md && dimensions.width < breakpoints.lg;
  const isXl = dimensions.width >= breakpoints.lg;

  // Orientação
  const isPortrait = dimensions.height > dimensions.width;
  const isLandscape = dimensions.width > dimensions.height;

  return {
    dimensions,
    breakpoints,
    isXs,
    isSm,
    isMd,
    isLg,
    isXl,
    isPortrait,
    isLandscape,
    // Métodos de conveniência
    isMobile: isXs || isSm,
    isTablet: isMd,
    isDesktop: isLg || isXl,
    // Para uso em estilos condicionais
    getResponsiveValue: <T>(mobile: T, tablet: T, desktop: T): T => {
      if (isXs || isSm) return mobile;
      if (isMd) return tablet;
      return desktop;
    },
  };
};

export default useResponsive;
