// Algoritmo de Sincronização para sistema offline-first
// Baseado na arquitetura recomendada pela IA

import { ConnectivityState } from '../../hooks/offline/useConnectivity';

// Tipos para o algoritmo de sync
export interface SyncTrigger {
  type: 'network_online' | 'app_foreground' | 'manual' | 'periodic' | 'background_fetch';
  timestamp: number;
  metadata?: any;
}

export interface SyncBatch {
  id: string;
  items: OutboxItem[];
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: number;
  started_at?: number;
  completed_at?: number;
  error_count: number;
  success_count: number;
}

export interface OutboxItem {
  id: number;
  request_id: string;
  kind: 'answer' | 'attachment';
  payload: any;
  file_path?: string;
  status: 'queued' | 'sending' | 'error' | 'synced';
  retry_count: number;
  last_error?: string;
  next_retry_at?: number;
  created_at: number;
  updated_at: number;
}

export interface SyncResult {
  success: boolean;
  synced_count: number;
  error_count: number;
  errors: Array<{ item_id: number; error: string }>;
  batch_id?: string;
  duration_ms: number;
}

// Configuração do algoritmo de sync
export interface SyncConfig {
  batch_size: number; // tamanho do lote (padrão: 15)
  max_retries: number; // máximo de tentativas (padrão: 5)
  retry_delay_base: number; // delay base para retry em ms (padrão: 1000)
  retry_delay_max: number; // delay máximo para retry em ms (padrão: 30000)
  sync_timeout: number; // timeout para operação de sync em ms (padrão: 30000)
  enable_jitter: boolean; // se deve adicionar jitter nos retries (padrão: true)
}

// Classe principal do algoritmo de sincronização
export class SyncAlgorithm {
  private config: SyncConfig;
  private isProcessing: boolean = false;
  private currentBatch: SyncBatch | null = null;

  constructor(config: Partial<SyncConfig> = {}) {
    this.config = {
      batch_size: 15,
      max_retries: 5,
      retry_delay_base: 1000,
      retry_delay_max: 30000,
      sync_timeout: 30000,
      enable_jitter: true,
      ...config
    };
  }

  // ===== TRIGGERS DE SINCRONIZAÇÃO =====

  /**
   * Verifica se deve sincronizar baseado no trigger
   */
  shouldSync(trigger: SyncTrigger, connectivity: ConnectivityState): boolean {
    // Sempre sincronizar se for manual
    if (trigger.type === 'manual') return true;

    // Só sincronizar se estiver online
    if (!connectivity.isOnline) return false;

    // Sincronizar quando voltar online
    if (trigger.type === 'network_online') return true;

    // Sincronizar quando app voltar ao foreground
    if (trigger.type === 'app_foreground') return true;

    // Sincronização periódica (a cada 5 minutos)
    if (trigger.type === 'periodic') {
      const lastSync = this.getLastSyncTime();
      const timeSinceLastSync = Date.now() - lastSync;
      return timeSinceLastSync > 5 * 60 * 1000; // 5 minutos
    }

    // Background fetch (iOS)
    if (trigger.type === 'background_fetch') return true;

    return false;
  }

  // ===== PROCESSAMENTO EM LOTES =====

  /**
   * Processa itens do outbox em lotes
   */
  async processOutbox(
    outboxItems: OutboxItem[],
    connectivity: ConnectivityState,
    apiClient: any,
    dbClient: any
  ): Promise<SyncResult> {
    if (this.isProcessing) {
      console.log('🔄 [SyncAlgorithm] Sincronização já em andamento');
      return {
        success: false,
        synced_count: 0,
        error_count: 0,
        errors: [{ item_id: 0, error: 'Sincronização já em andamento' }],
        duration_ms: 0
      };
    }

    if (!connectivity.isOnline) {
      console.log('🔌 [SyncAlgorithm] Sem conectividade, abortando sync');
      return {
        success: false,
        synced_count: 0,
        error_count: 0,
        errors: [{ item_id: 0, error: 'Sem conectividade' }],
        duration_ms: 0
      };
    }

    this.isProcessing = true;
    const startTime = Date.now();

    try {
      // Filtrar itens que podem ser processados
      const processableItems = outboxItems.filter(item => 
        item.status === 'queued' && 
        item.retry_count < this.config.max_retries &&
        (!item.next_retry_at || item.next_retry_at <= Date.now())
      );

      if (processableItems.length === 0) {
        console.log('🔄 [SyncAlgorithm] Nenhum item para processar');
        return {
          success: true,
          synced_count: 0,
          error_count: 0,
          errors: [],
          duration_ms: Date.now() - startTime
        };
      }

      // Dividir em lotes
      const batches = this.createBatches(processableItems);
      console.log(`🔄 [SyncAlgorithm] Processando ${processableItems.length} itens em ${batches.length} lotes`);

      let totalSynced = 0;
      let totalErrors = 0;
      const allErrors: Array<{ item_id: number; error: string }> = [];

      // Processar cada lote
      for (const batch of batches) {
        try {
          const batchResult = await this.processBatch(batch, apiClient, dbClient);
          totalSynced += batchResult.synced_count;
          totalErrors += batchResult.error_count;
          allErrors.push(...batchResult.errors);
        } catch (error) {
          console.error('❌ [SyncAlgorithm] Erro ao processar lote:', error);
          totalErrors += batch.items.length;
          allErrors.push(...batch.items.map(item => ({
            item_id: item.id,
            error: `Erro no lote: ${error.message}`
          })));
        }
      }

      const result: SyncResult = {
        success: totalErrors === 0,
        synced_count: totalSynced,
        error_count: totalErrors,
        errors: allErrors,
        duration_ms: Date.now() - startTime
      };

      console.log(`✅ [SyncAlgorithm] Sincronização concluída:`, result);
      return result;

    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Cria lotes de itens para processamento
   */
  private createBatches(items: OutboxItem[]): SyncBatch[] {
    const batches: SyncBatch[] = [];
    
    for (let i = 0; i < items.length; i += this.config.batch_size) {
      const batchItems = items.slice(i, i + this.config.batch_size);
      const batch: SyncBatch = {
        id: `batch_${Date.now()}_${i}`,
        items: batchItems,
        status: 'pending',
        created_at: Date.now(),
        error_count: 0,
        success_count: 0
      };
      batches.push(batch);
    }

    return batches;
  }

  /**
   * Processa um lote específico
   */
  private async processBatch(
    batch: SyncBatch,
    apiClient: any,
    dbClient: any
  ): Promise<{ synced_count: number; error_count: number; errors: Array<{ item_id: number; error: string }> }> {
    console.log(`🔄 [SyncAlgorithm] Processando lote ${batch.id} com ${batch.items.length} itens`);

    batch.status = 'processing';
    batch.started_at = Date.now();
    this.currentBatch = batch;

    let syncedCount = 0;
    let errorCount = 0;
    const errors: Array<{ item_id: number; error: string }> = [];

    try {
      // Processar cada item do lote
      for (const item of batch.items) {
        try {
          // Marcar como "enviando"
          await this.updateItemStatus(item.id, 'sending', dbClient);

          // Processar item baseado no tipo
          if (item.kind === 'attachment') {
            await this.processAttachment(item, apiClient, dbClient);
          } else {
            await this.processAnswer(item, apiClient, dbClient);
          }

          // Marcar como sincronizado
          await this.updateItemStatus(item.id, 'synced', dbClient);
          syncedCount++;

        } catch (error) {
          console.error(`❌ [SyncAlgorithm] Erro ao processar item ${item.id}:`, error);
          
          // Calcular próximo retry com backoff
          const nextRetry = this.calculateNextRetry(item.retry_count);
          
          // Atualizar status do item
          await this.updateItemError(item.id, error.message, nextRetry, dbClient);
          errorCount++;
          errors.push({ item_id: item.id, error: error.message });
        }
      }

      batch.status = 'completed';
      batch.completed_at = Date.now();
      batch.success_count = syncedCount;
      batch.error_count = errorCount;

    } catch (error) {
      batch.status = 'failed';
      batch.error_count = batch.items.length;
      console.error(`❌ [SyncAlgorithm] Lote ${batch.id} falhou:`, error);
    } finally {
      this.currentBatch = null;
    }

    return { synced_count: syncedCount, error_count: errorCount, errors };
  }

  // ===== PROCESSAMENTO DE ITENS =====

  /**
   * Processa uma resposta (answer)
   */
  private async processAnswer(item: OutboxItem, apiClient: any, dbClient: any): Promise<void> {
    console.log(`📝 [SyncAlgorithm] Processando resposta ${item.id}`);

    // Fazer requisição POST com idempotência
    const response = await apiClient.post('/answers', item.payload, {
      headers: {
        'Idempotency-Key': item.request_id,
        'Content-Type': 'application/json'
      },
      timeout: this.config.sync_timeout
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    console.log(`✅ [SyncAlgorithm] Resposta ${item.id} sincronizada com sucesso`);
  }

  /**
   * Processa um anexo (attachment)
   */
  private async processAttachment(item: OutboxItem, apiClient: any, dbClient: any): Promise<void> {
    console.log(`📎 [SyncAlgorithm] Processando anexo ${item.id}`);

    if (!item.file_path) {
      throw new Error('Caminho do arquivo não encontrado');
    }

    // 1. Fazer upload do arquivo primeiro
    const uploadResponse = await apiClient.uploadFile(item.file_path, {
      headers: {
        'Idempotency-Key': item.request_id
      },
      timeout: this.config.sync_timeout
    });

    if (!uploadResponse.ok) {
      throw new Error(`Upload falhou: HTTP ${uploadResponse.status}`);
    }

    const uploadResult = await uploadResponse.json();
    const fileUrl = uploadResult.url;

    // 2. Atualizar payload com a URL do arquivo
    const updatedPayload = {
      ...item.payload,
      attachmentUrl: fileUrl
    };

    // 3. Enviar dados atualizados
    const response = await apiClient.post('/answers', updatedPayload, {
      headers: {
        'Idempotency-Key': item.request_id,
        'Content-Type': 'application/json'
      },
      timeout: this.config.sync_timeout
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    console.log(`✅ [SyncAlgorithm] Anexo ${item.id} sincronizado com sucesso`);
  }

  // ===== UTILITÁRIOS =====

  /**
   * Calcula próximo retry com backoff exponencial e jitter
   */
  private calculateNextRetry(retryCount: number): number {
    const baseDelay = this.config.retry_delay_base;
    const maxDelay = this.config.retry_delay_max;
    
    // Backoff exponencial: baseDelay * 2^retryCount
    let delay = Math.min(baseDelay * Math.pow(2, retryCount), maxDelay);
    
    // Adicionar jitter se habilitado
    if (this.config.enable_jitter) {
      const jitter = delay * 0.1; // 10% de jitter
      delay += Math.random() * jitter - jitter / 2;
    }
    
    return Date.now() + delay;
  }

  /**
   * Atualiza status de um item
   */
  private async updateItemStatus(itemId: number, status: string, dbClient: any): Promise<void> {
    // Implementar atualização no banco local
    await dbClient.outbox.update(itemId, { 
      status, 
      updated_at: Date.now() 
    });
  }

  /**
   * Atualiza erro de um item
   */
  private async updateItemError(itemId: number, error: string, nextRetry: number, dbClient: any): Promise<void> {
    // Implementar atualização no banco local
    await dbClient.outbox.update(itemId, {
      status: 'error',
      last_error: error,
      next_retry_at: nextRetry,
      retry_count: dbClient.outbox.get(itemId).retry_count + 1,
      updated_at: Date.now()
    });
  }

  /**
   * Obtém timestamp da última sincronização
   */
  private getLastSyncTime(): number {
    // Implementar busca no banco local
    return 0; // Placeholder
  }

  /**
   * Obtém informações do lote atual
   */
  getCurrentBatch(): SyncBatch | null {
    return this.currentBatch;
  }

  /**
   * Verifica se está processando
   */
  isCurrentlyProcessing(): boolean {
    return this.isProcessing;
  }
}

// Instância global do algoritmo de sync
export const syncAlgorithm = new SyncAlgorithm();

// Funções utilitárias para uso direto
export const shouldSync = (trigger: SyncTrigger, connectivity: ConnectivityState): boolean => {
  return syncAlgorithm.shouldSync(trigger, connectivity);
};

export const processOutbox = (
  outboxItems: OutboxItem[],
  connectivity: ConnectivityState,
  apiClient: any,
  dbClient: any
): Promise<SyncResult> => {
  return syncAlgorithm.processOutbox(outboxItems, connectivity, apiClient, dbClient);
};
