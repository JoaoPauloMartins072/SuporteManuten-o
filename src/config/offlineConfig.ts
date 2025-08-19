// Configurações do sistema offline
export const OFFLINE_CONFIG = {
  // Intervalo de sincronização automática (em minutos)
  AUTO_SYNC_INTERVAL: 5,
  
  // Intervalo para verificar status da rede (em segundos)
  NETWORK_CHECK_INTERVAL: 30,
  
  // Tamanho máximo para imagens offline (em MB)
  MAX_IMAGE_SIZE: 10,
  
  // Qualidade de compressão das imagens (0.1 a 1.0)
  IMAGE_COMPRESSION_QUALITY: 0.8,
  
  // Diretório base para armazenamento offline
  OFFLINE_STORAGE_DIR: 'offline_data/',
  
  // Nome do banco de dados SQLite
  DATABASE_NAME: 'offline_forms.db',
  
  // Tempo máximo para manter dados sincronizados (em dias)
  DATA_RETENTION_DAYS: 30,
  
  // Tentativas de sincronização antes de falhar
  MAX_SYNC_RETRIES: 3,
  
  // Delay entre tentativas de sincronização (em segundos)
  SYNC_RETRY_DELAY: 5,
  
  // Habilitar sincronização em background
  ENABLE_BACKGROUND_SYNC: true,
  
  // Habilitar notificações de status offline
  ENABLE_OFFLINE_NOTIFICATIONS: true,
  
  // Logs detalhados para debug
  ENABLE_DEBUG_LOGS: __DEV__,
};

// Configurações específicas para imagens
export const IMAGE_CONFIG = {
  // Formatos suportados
  SUPPORTED_FORMATS: ['jpg', 'jpeg', 'png', 'heic'],
  
  // Resolução máxima (largura x altura)
  MAX_RESOLUTION: { width: 1920, height: 1080 },
  
  // Tamanho mínimo para compressão (em KB)
  MIN_SIZE_FOR_COMPRESSION: 100,
  
  // Diretório para cache de imagens
  CACHE_DIR: 'image_cache/',
};

// Configurações de sincronização
export const SYNC_CONFIG = {
  // Prioridade dos dados para sincronização
  PRIORITY_ORDER: [
    'form_data',      // Dados do formulário
    'images',         // Imagens
    'metadata',       // Metadados
  ],
  
  // Condições para sincronização automática
  AUTO_SYNC_CONDITIONS: {
    // Sincronizar apenas quando conectado via WiFi
    WIFI_ONLY: false,
    
    // Sincronizar apenas quando bateria > 20%
    BATTERY_THRESHOLD: 20,
    
    // Sincronizar apenas quando app está em primeiro plano
    FOREGROUND_ONLY: false,
  },
  
  // Configurações de retry
  RETRY_CONFIG: {
    // Estratégia de retry (exponential, linear, fixed)
    STRATEGY: 'exponential',
    
    // Delay base para retry (em segundos)
    BASE_DELAY: 1,
    
    // Fator de multiplicação para retry exponencial
    MULTIPLIER: 2,
    
    // Delay máximo entre tentativas (em segundos)
    MAX_DELAY: 60,
  },
};

// Configurações de limpeza automática
export const CLEANUP_CONFIG = {
  // Habilitar limpeza automática
  ENABLE_AUTO_CLEANUP: true,
  
  // Intervalo de limpeza (em horas)
  CLEANUP_INTERVAL: 24,
  
  // Limpar dados sincronizados após X dias
  CLEANUP_SYNCED_AFTER_DAYS: 7,
  
  // Limpar imagens antigas após X dias
  CLEANUP_IMAGES_AFTER_DAYS: 30,
  
  // Manter pelo menos X MB livres
  MIN_FREE_SPACE_MB: 100,
};

export default OFFLINE_CONFIG;
