// Constantes centralizadas da aplicação
export const APP_CONSTANTS = {
  // Configurações de API
  API: {
    TIMEOUT: 30000, // 30 segundos
    RETRY_ATTEMPTS: 3,
    BASE_URL: 'https://alltec-api.ibasolutions.com.br/alltec/api',
  },

  // Configurações de cache
  CACHE: {
    DEFAULT_TTL: 300000, // 5 minutos
    MAX_SIZE: 100, // máximo de itens no cache
    OFFLINE_PREFIX: 'offline_',
  },

  // Configurações de imagens
  IMAGES: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    QUALITY: 0.8,
    COMPRESSION: 0.7,
    SUPPORTED_FORMATS: ['image/jpeg', 'image/png', 'image/webp'],
  },

  // Estados de formulário
  FORM_STATES: {
    IDLE: 'idle',
    LOADING: 'loading',
    SUBMITTING: 'submitting',
    SUCCESS: 'success',
    ERROR: 'error',
  },

  // Estados de botão
  BUTTON_STATES: {
    ENABLED: 'enabled',
    DISABLED: 'disabled',
    LOADING: 'loading',
    SUCCESS: 'success',
  },

  // Validações
  VALIDATION: {
    MIN_COMMENT_LENGTH: 1,
    MAX_COMMENT_LENGTH: 1000,
    REQUIRED_FIELD_MESSAGE: 'Este campo é obrigatório',
    PHOTO_OR_COMMENT_MESSAGE: 'Foto ou Comentário são obrigatórios',
  },

  // Mensagens de usuário
  MESSAGES: {
    LOADING: 'Carregando...',
    SAVING: 'Salvando...',
    SAVED: 'Salvo com sucesso!',
    ERROR: 'Erro inesperado',
    OFFLINE_SAVED: 'Dados salvos offline',
    SYNC_PENDING: 'Sincronização pendente',
  },

  // Configurações de UI
  UI: {
    ANIMATION_DURATION: 300,
    DEBOUNCE_DELAY: 500,
    TOAST_DURATION: 3000,
  },
} as const;

// Tipos derivados das constantes
export type FormState = typeof APP_CONSTANTS.FORM_STATES[keyof typeof APP_CONSTANTS.FORM_STATES];
export type ButtonState = typeof APP_CONSTANTS.BUTTON_STATES[keyof typeof APP_CONSTANTS.BUTTON_STATES];
export type ImageFormat = typeof APP_CONSTANTS.IMAGES.SUPPORTED_FORMATS[number];

export default APP_CONSTANTS;
