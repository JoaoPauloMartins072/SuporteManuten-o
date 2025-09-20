import { getSQLiteConfig } from '../../config/sqliteWebConfig';
import { DATABASE_SCHEMA, DATABASE_INDEXES, FormRecord, AnswerRecord, AttachmentRecord, OutboxRecord, SyncStateRecord, SyncMetadataRecord } from './schema';
import { logProcess, logError, logSuccess } from '../../utils/logging/logger';

// Usar configuração compatível com web
const SQLite = getSQLiteConfig();

// Serviço de banco de dados SQLite
export class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;
  private isInitialized: boolean = false;

  // Inicializar banco
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      logProcess('DatabaseService', 'Inicializando banco SQLite');
      
      // Abrir/criar banco
      this.db = await SQLite.openDatabaseAsync('offline_sync.db');
      logProcess('DatabaseService', 'Banco SQLite aberto');
      
      // Criar tabelas
      await this.createTables();
      logProcess('DatabaseService', 'Tabelas criadas');
      
      // Criar índices
      await this.createIndexes();
      logProcess('DatabaseService', 'Índices criados');
      
      // Inicializar metadados
      await this.initializeMetadata();
      logProcess('DatabaseService', 'Metadados inicializados');
      
      this.isInitialized = true;
      logSuccess('DatabaseService', 'Banco inicializado com sucesso');
      
    } catch (error) {
      logError('DatabaseService', 'Erro ao inicializar banco', { error });
      throw error;
    }
  }

  // Criar tabelas
  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Banco não inicializado');

    const tables = Object.values(DATABASE_SCHEMA);
    
    for (const tableSQL of tables) {
      try {
        await this.db.execAsync(tableSQL);
      } catch (error) {
        logError('DatabaseService', 'Erro ao criar tabela', { error });
        throw error;
      }
    }
  }

  // Criar índices
  private async createIndexes(): Promise<void> {
    if (!this.db) throw new Error('Banco não inicializado');

    for (const indexSQL of DATABASE_INDEXES) {
      try {
        await this.db.execAsync(indexSQL);
      } catch (error) {
        logError('DatabaseService', 'Erro ao criar índice', { error });
        // Não falhar se índice já existir
      }
    }
  }

  // Inicializar metadados
  private async initializeMetadata(): Promise<void> {
    if (!this.db) throw new Error('Banco não inicializado');

    const resourceTypes = ['forms', 'answers', 'attachments'];
    
    for (const resourceType of resourceTypes) {
      await this.upsertSyncState({
        resource_type: resourceType,
        last_sync_at: 0,
        pending_count: 0,
        error_count: 0
      });
    }
  }

  // ===== OPERAÇÕES DE FORMULÁRIOS =====

  // Salvar/atualizar formulário
  async upsertForm(form: Omit<FormRecord, 'id' | 'created_at'>): Promise<number> {
    if (!this.db) throw new Error('Banco não inicializado');

    const { order_service_id, form_type, data, version, updated_at, etag } = form;
    
    try {
      // Verificar se já existe
      const existing = await this.db.getFirstAsync<FormRecord>(
        'SELECT * FROM forms WHERE order_service_id = ? AND form_type = ?',
        [order_service_id, form_type]
      );

      if (existing) {
        // Atualizar existente
        await this.db.runAsync(
          'UPDATE forms SET data = ?, version = ?, updated_at = ?, etag = ? WHERE id = ?',
          [data, version, updated_at, etag, existing.id]
        );
        return existing.id;
      } else {
        // Inserir novo
        const result = await this.db.runAsync(
          'INSERT INTO forms (order_service_id, form_type, data, version, updated_at, etag, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [order_service_id, form_type, data, version, updated_at, etag, Date.now()]
        );
        return result.lastInsertRowId;
      }
    } catch (error) {
      logError('DatabaseService', 'Erro ao upsert form', { error });
      throw error;
    }
  }

  // Buscar formulário
  async getForm(order_service_id: number, form_type: string): Promise<FormRecord | null> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      return await this.db.getFirstAsync<FormRecord>(
        'SELECT * FROM forms WHERE order_service_id = ? AND form_type = ?',
        [order_service_id, form_type]
      );
    } catch (error) {
      logError('DatabaseService', 'Erro ao buscar form', { error });
      return null;
    }
  }

  // Listar formulários por OS
  async getFormsByOrderService(order_service_id: number): Promise<FormRecord[]> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      return await this.db.getAllAsync<FormRecord>(
        'SELECT * FROM forms WHERE order_service_id = ? ORDER BY created_at DESC',
        [order_service_id]
      );
    } catch (error) {
      logError('DatabaseService', 'Erro ao buscar forms por OS', { error });
      return [];
    }
  }

  // ===== OPERAÇÕES DE RESPOSTAS =====

  // Salvar resposta
  async saveAnswer(answer: Omit<AnswerRecord, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    if (!this.db) throw new Error('Banco não inicializado');

    const { order_service_id, quiz_id, form_type, response, reprovacao, observacao } = answer;
    
    try {
      // Verificar se já existe
      const existing = await this.db.getFirstAsync<AnswerRecord>(
        'SELECT * FROM answers WHERE order_service_id = ? AND quiz_id = ? AND form_type = ?',
        [order_service_id, quiz_id, form_type]
      );

      if (existing) {
        // Atualizar existente
        await this.db.runAsync(
          'UPDATE answers SET response = ?, reprovacao = ?, observacao = ?, updated_at = ? WHERE id = ?',
          [response, reprovacao, observacao, Date.now(), existing.id]
        );
        return existing.id;
      } else {
        // Inserir novo
        const result = await this.db.runAsync(
          'INSERT INTO answers (order_service_id, quiz_id, form_type, response, reprovacao, observacao, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [order_service_id, quiz_id, form_type, response, reprovacao, observacao, Date.now(), Date.now()]
        );
        return result.lastInsertRowId;
      }
    } catch (error) {
      logError('DatabaseService', 'Erro ao salvar answer', { error });
      throw error;
    }
  }

  // Buscar respostas por OS
  async getAnswersByOrderService(order_service_id: number): Promise<AnswerRecord[]> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      return await this.db.getAllAsync<AnswerRecord>(
        'SELECT * FROM answers WHERE order_service_id = ? ORDER BY quiz_id ASC',
        [order_service_id]
      );
    } catch (error) {
      logError('DatabaseService', 'Erro ao buscar answers por OS', { error });
      return [];
    }
  }

  // ===== OPERAÇÕES DE ANEXOS =====

  // Salvar anexo
  async saveAttachment(attachment: Omit<AttachmentRecord, 'id' | 'created_at'>): Promise<number> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      const result = await this.db.runAsync(
        'INSERT INTO attachments (answer_id, file_path, file_name, file_size, mime_type, uploaded_at, server_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [attachment.answer_id, attachment.file_path, attachment.file_name, attachment.file_size, attachment.mime_type, attachment.uploaded_at, attachment.server_url, Date.now()]
      );
      return result.lastInsertRowId;
    } catch (error) {
      logError('DatabaseService', 'Erro ao salvar attachment', { error });
      throw error;
    }
  }

  // Marcar anexo como enviado
  async markAttachmentUploaded(attachmentId: number, serverUrl: string): Promise<void> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      await this.db.runAsync(
        'UPDATE attachments SET uploaded_at = ?, server_url = ? WHERE id = ?',
        [Date.now(), serverUrl, attachmentId]
      );
    } catch (error) {
      logError('DatabaseService', 'Erro ao marcar attachment como enviado', { error });
      throw error;
    }
  }

  // ===== OPERAÇÕES DE OUTBOX =====

  // Adicionar item ao outbox
  async addToOutbox(item: Omit<OutboxRecord, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      const result = await this.db.runAsync(
        'INSERT INTO outbox (request_id, kind, payload, file_path, status, retry_count, last_error, next_retry_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [item.request_id, item.kind, item.payload, item.file_path, item.status, item.retry_count, item.last_error, item.next_retry_at, Date.now(), Date.now()]
      );
      
      // Atualizar contador de pendentes
      await this.updatePendingCount(item.kind, 1);
      
      return result.lastInsertRowId;
    } catch (error) {
      logError('DatabaseService', 'Erro ao adicionar ao outbox', { error });
      throw error;
    }
  }

  // Buscar itens do outbox por status
  async getOutboxItems(status: OutboxRecord['status']): Promise<OutboxRecord[]> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      return await this.db.getAllAsync<OutboxRecord>(
        'SELECT * FROM outbox WHERE status = ? ORDER BY created_at ASC',
        [status]
      );
    } catch (error) {
      logError('DatabaseService', 'Erro ao buscar itens do outbox', { error });
      return [];
    }
  }

  // Atualizar status de item do outbox
  async updateOutboxItemStatus(itemId: number, status: OutboxRecord['status'], error?: string, nextRetry?: number): Promise<void> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      const updates: string[] = ['status = ?', 'updated_at = ?'];
      const values: any[] = [status, Date.now()];

      if (error) {
        updates.push('last_error = ?');
        values.push(error);
      }

      if (nextRetry) {
        updates.push('next_retry_at = ?');
        values.push(nextRetry);
      }

      if (status === 'error') {
        updates.push('retry_count = retry_count + 1');
      }

      values.push(itemId);

      await this.db.runAsync(
        `UPDATE outbox SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      // Atualizar contadores
      if (status === 'synced') {
        await this.updatePendingCount('answer', -1);
      }
    } catch (error) {
      logError('DatabaseService', 'Erro ao atualizar status do outbox', { error });
      throw error;
    }
  }

  // Limpar itens sincronizados
  async clearSyncedOutboxItems(): Promise<void> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      await this.db.runAsync('DELETE FROM outbox WHERE status = ?', ['synced']);
    } catch (error) {
      logError('DatabaseService', 'Erro ao limpar itens sincronizados', { error });
      throw error;
    }
  }

  // ===== OPERAÇÕES DE SINCRONIZAÇÃO =====

  // Atualizar estado de sincronização
  async upsertSyncState(syncState: Omit<SyncStateRecord, 'id' | 'updated_at'>): Promise<void> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      const existing = await this.db.getFirstAsync<SyncStateRecord>(
        'SELECT * FROM sync_state WHERE resource_type = ?',
        [syncState.resource_type]
      );

      if (existing) {
        await this.db.runAsync(
          'UPDATE sync_state SET last_sync_at = ?, last_sync_version = ?, pending_count = ?, error_count = ?, updated_at = ? WHERE id = ?',
          [syncState.last_sync_at, syncState.last_sync_version, syncState.pending_count, syncState.error_count, Date.now(), existing.id]
        );
      } else {
        await this.db.runAsync(
          'INSERT INTO sync_state (resource_type, last_sync_at, last_sync_version, pending_count, error_count, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
          [syncState.resource_type, syncState.last_sync_at, syncState.last_sync_version, syncState.pending_count, syncState.error_count, Date.now()]
        );
      }
    } catch (error) {
      logError('DatabaseService', 'Erro ao upsert sync state', { error });
      throw error;
    }
  }

  // Atualizar contador de pendentes
  private async updatePendingCount(kind: string, delta: number): Promise<void> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      const resourceType = kind === 'attachment' ? 'attachments' : 'answers';
      
      await this.db.runAsync(
        'UPDATE sync_state SET pending_count = pending_count + ?, updated_at = ? WHERE resource_type = ?',
        [delta, Date.now(), resourceType]
      );
    } catch (error) {
      logError('DatabaseService', 'Erro ao atualizar contador de pendentes', { error });
    }
  }

  // Obter estatísticas de sincronização
  async getSyncStats(): Promise<{ total_pending: number; total_errors: number; last_sync: number }> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      const result = await this.db.getFirstAsync<{ total_pending: number; total_errors: number; last_sync: number }>(
        'SELECT SUM(pending_count) as total_pending, SUM(error_count) as total_errors, MAX(last_sync_at) as last_sync FROM sync_state'
      );

      return {
        total_pending: result?.total_pending || 0,
        total_errors: result?.total_errors || 0,
        last_sync: result?.last_sync || 0
      };
    } catch (error) {
      logError('DatabaseService', 'Erro ao obter estatísticas', { error });
      return { total_pending: 0, total_errors: 0, last_sync: 0 };
    }
  }

  // ===== UTILITÁRIOS =====

  // Verificar se banco está inicializado
  isReady(): boolean {
    return this.isInitialized && this.db !== null;
  }

  // Fechar banco
  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
      this.isInitialized = false;
    }
  }

  // Limpar todos os dados (para testes)
  async clearAll(): Promise<void> {
    if (!this.db) throw new Error('Banco não inicializado');

    try {
      const tables = ['forms', 'answers', 'attachments', 'outbox', 'sync_state', 'sync_metadata'];
      
      for (const table of tables) {
        await this.db.runAsync(`DELETE FROM ${table}`);
      }
      
      logProcess('DatabaseService', 'Todos os dados foram limpos');
    } catch (error) {
      logError('DatabaseService', 'Erro ao limpar dados', { error });
      throw error;
    }
  }
}

// Instância global do serviço de banco
export const databaseService = new DatabaseService();

// Funções utilitárias para uso direto
export const initializeDatabase = () => databaseService.initialize();
export const getDatabaseService = () => databaseService;
