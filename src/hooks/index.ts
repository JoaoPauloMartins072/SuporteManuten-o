// Hooks existentes
export { default as useAuth } from './useAuth';
export { default as useOfflineMode } from './useOfflineMode';
export { default as usePlatform } from './usePlatform';
export { default as useResponsive } from './useResponsive';
export { default as useSessionManager } from './useSessionManager';
export { default as useSmartCache } from './useSmartCache';
export { default as useOfflineData } from './useOfflineData';
export { default as useOfflineDownload } from './useOfflineDownload';
export { default as useImageBase64 } from './useImageBase64';

// Novos hooks compartilhados
export { default as useFormValidation } from './useFormValidation';
export { default as useButtonStates } from './useButtonStates';
export { default as useOfflineForm } from './useOfflineForm';

// Hooks específicos
export { useOSFormValidation, useSignatureValidation, useComissionamentoValidation } from './useFormValidation';
export { useOSFormButtonStates, useProcedimentoButtonStates, useComissionamentoButtonStates, useSectionButtonStates } from './useButtonStates';
export { useFormularioOfflineForm, useProcedimentoOfflineForm, useComissionamentoOfflineForm } from './useOfflineForm';

// Hooks offline
export { default as useConnectivity } from './offline/useConnectivity';
export { default as useOutboxSync } from './offline/useOutboxSync';

// Tipos exportados
export type { ValidationRule, ValidationRules, ValidationError, ValidationState, FormValidationConfig } from './useFormValidation';
export type { ButtonState, ButtonStatesConfig } from './useButtonStates';
export type { OfflineFormData, OfflineFormConfig } from './useOfflineForm';
