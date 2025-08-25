// ===== HOOKS OFFLINE - EXPORTAÇÕES PRINCIPAIS =====

// Hook principal do sistema offline
export { useOfflineSystem } from './useOfflineSystem';

// Hooks especializados por tipo de formulário
export { 
  useFormularioOrdemOffline,
  useComissionamentoOffline,
  useProcedimentoOffline,
  useManualOfflineSystem
} from './useOfflineSystem';

// Hook de conectividade
export { 
  useConnectivity,
  useIsOnline,
  useConnectivityChange
} from './useConnectivity';

// Hook de armazenamento local
export { 
  useLocalStore,
  useFormStore,
  useAnswersStore,
  useAttachmentsStore,
  useGenericStore
} from './useLocalStore';

// Hook de sincronização do outbox
export { 
  useOutboxSync,
  useAutoOutboxSync,
  useManualOutboxSync,
  useFastOutboxSync,
  useConservativeOutboxSync
} from './useOutboxSync';

// ===== TIPOS E INTERFACES =====

// Tipos de conectividade
export type { 
  ConnectivityState,
  UseConnectivityConfig
} from './useConnectivity';

// Tipos de armazenamento local
export type { 
  UseLocalStoreConfig,
  LocalStoreState
} from './useLocalStore';

// Tipos de outbox
export type { 
  UseOutboxSyncConfig,
  OutboxState
} from './useOutboxSync';

// Tipos do sistema offline
export type { 
  OfflineSystemConfig,
  OfflineSystemState
} from './useOfflineSystem';

// ===== UTILITÁRIOS =====

// Funções de inicialização
export { 
  initializeDatabase,
  getDatabaseService,
  initializeSyncService,
  getSyncService
} from '../services';

// ===== EXPORTAÇÕES COMPLETAS =====

// Para uso direto: import { useOfflineSystem, useConnectivity } from '../hooks/offline';
// Para uso especializado: import { useFormularioOrdemOffline } from '../hooks/offline';
