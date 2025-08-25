// ===== SERVIÇOS - EXPORTAÇÕES PRINCIPAIS =====

// Serviço de banco de dados
export { 
  databaseService,
  initializeDatabase,
  getDatabaseService,
  DatabaseService
} from './database/databaseService';

// Serviço de sincronização
export { 
  syncService,
  initializeSyncService,
  getSyncService,
  SyncService
} from './syncService';

// Esquema do banco
export { 
  DATABASE_SCHEMA,
  DATABASE_INDEXES,
  FormRecord,
  AnswerRecord,
  AttachmentRecord,
  OutboxRecord,
  SyncStateRecord,
  SyncMetadataRecord
} from './database/schema';

// ===== TIPOS E INTERFACES =====

// Tipos do banco
export type { 
  FormRecord,
  AnswerRecord,
  AttachmentRecord,
  OutboxRecord,
  SyncStateRecord,
  SyncMetadataRecord
} from './database/schema';

// ===== EXPORTAÇÕES COMPLETAS =====

// Para uso direto: import { databaseService, syncService } from '../services';
// Para tipos: import type { FormRecord, AnswerRecord } from '../services';
