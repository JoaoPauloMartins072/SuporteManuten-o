import { Platform } from 'react-native';

/**
 * Sistema de detecção de plataforma para React Native + Web
 * Funciona tanto no mobile quanto no web
 */

export const isMobile = (): boolean => {
  // React Native sempre retorna 'ios' ou 'android'
  // React Native Web retorna 'web'
  return Platform.OS === 'ios' || Platform.OS === 'android';
};

export const isWeb = (): boolean => {
  return Platform.OS === 'web';
};

export const isIOS = (): boolean => {
  return Platform.OS === 'ios';
};

export const isAndroid = (): boolean => {
  return Platform.OS === 'android';
};

/**
 * Detecção de tela pequena (mobile ou web responsivo)
 */
export const isSmallScreen = (): boolean => {
  if (isWeb()) {
    // No web, verificar largura da tela
    return typeof window !== 'undefined' && window.innerWidth < 768;
  }
  // No mobile, sempre considerar tela pequena
  return true;
};

/**
 * Detecção de dispositivo touch
 */
export const isTouchDevice = (): boolean => {
  if (isWeb()) {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }
  // React Native sempre é touch
  return true;
};

/**
 * Configurações específicas por plataforma
 */
export const getPlatformConfig = () => ({
  isMobile: isMobile(),
  isWeb: isWeb(),
  isIOS: isIOS(),
  isAndroid: isAndroid(),
  isSmallScreen: isSmallScreen(),
  isTouchDevice: isTouchDevice(),
  platform: Platform.OS,
});

export default getPlatformConfig;
