import { useState, useEffect } from 'react';
import { getPlatformConfig, isSmallScreen } from '../utils/platformDetection';

/**
 * Hook para detectar e usar informações de plataforma
 * Retorna configurações em tempo real
 */
export const usePlatform = () => {
  const [platformConfig, setPlatformConfig] = useState(getPlatformConfig());
  const [isSmall, setIsSmall] = useState(isSmallScreen());

  useEffect(() => {
    // Atualizar configurações quando a tela mudar (web responsivo)
    const handleResize = () => {
      setPlatformConfig(getPlatformConfig());
      setIsSmall(isSmallScreen());
    };

    // Adicionar listener apenas no web
    if (platformConfig.isWeb && typeof window !== 'undefined') {
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [platformConfig.isWeb]);

  return {
    ...platformConfig,
    isSmall,
    // Métodos de conveniência
    shouldUseMobileUI: () => platformConfig.isMobile || isSmall,
    shouldUseWebUI: () => platformConfig.isWeb && !isSmall,
  };
};

export default usePlatform;
