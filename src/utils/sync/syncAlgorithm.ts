// Algoritmo de Sincronização Simplificado
// Versão simplificada para as necessidades atuais do projeto

export interface OutboxItem {
  id: number;
  type: 'quiz' | 'procedimento' | 'comissionamento' | 'assinatura';
  data: any;
  status: 'queued' | 'sending' | 'error' | 'synced';
  retryCount: number;
  lastError?: string;
  createdAt: number;
}

export interface SyncResult {
  success: boolean;
  syncedCount: number;
  errorCount: number;
  errors: Array<{ itemId: number; error: string }>;
  duration: number;
}

export interface SyncConfig {
  maxRetries: number;
  retryDelay: number;
  batchSize: number;
}

export class SimpleSyncAlgorithm {
  private config: SyncConfig;
  private isProcessing: boolean = false;

  constructor(config: Partial<SyncConfig> = {}) {
    this.config = {
      maxRetries: 3,
      retryDelay: 5000, // 5 segundos
      batchSize: 10,
      ...config
    };
  }

  async processOutbox(
    outboxItems: OutboxItem[],
    apiClient: any
  ): Promise<SyncResult> {
    if (this.isProcessing) {
      console.log('🔄 [SyncAlgorithm] Sincronização já em andamento');
      return {
        success: false,
        syncedCount: 0,
        errorCount: 0,
        errors: [{ itemId: 0, error: 'Sincronização já em andamento' }],
        duration: 0
      };
    }

    const startTime = Date.now();
    this.isProcessing = true;

    try {
      // Filtrar itens que podem ser processados
      const processableItems = outboxItems.filter(item => 
        item.status === 'queued' && 
        item.retryCount < this.config.maxRetries
      );

      if (processableItems.length === 0) {
        console.log('🔄 [SyncAlgorithm] Nenhum item para processar');
        return {
          success: true,
          syncedCount: 0,
          errorCount: 0,
          errors: [],
          duration: Date.now() - startTime
        };
      }

      console.log(`🔄 [SyncAlgorithm] Processando ${processableItems.length} itens`);

      let syncedCount = 0;
      let errorCount = 0;
      const errors: Array<{ itemId: number; error: string }> = [];

      // Processar em lotes
      const batches = this.createBatches(processableItems);
      
      for (const batch of batches) {
        const batchResult = await this.processBatch(batch, apiClient);
        syncedCount += batchResult.syncedCount;
        errorCount += batchResult.errorCount;
        errors.push(...batchResult.errors);
      }

      const result: SyncResult = {
        success: errorCount === 0,
        syncedCount,
        errorCount,
        errors,
        duration: Date.now() - startTime
      };

      console.log(`✅ [SyncAlgorithm] Sincronização concluída:`, result);
      return result;

    } finally {
      this.isProcessing = false;
    }
  }

  private createBatches(items: OutboxItem[]): OutboxItem[][] {
    const batches: OutboxItem[][] = [];
    
    for (let i = 0; i < items.length; i += this.config.batchSize) {
      batches.push(items.slice(i, i + this.config.batchSize));
    }
    
    return batches;
  }

  private async processBatch(
    batch: OutboxItem[],
    apiClient: any
  ): Promise<SyncResult> {
    let syncedCount = 0;
    let errorCount = 0;
    const errors: Array<{ itemId: number; error: string }> = [];

    for (const item of batch) {
      try {
        // Marcar como enviando
        item.status = 'sending';
        
        // Enviar dados baseado no tipo
        await this.sendItem(item, apiClient);
        
        // Marcar como sincronizado
        item.status = 'synced';
        syncedCount++;
        
        console.log(`✅ [SyncAlgorithm] Item ${item.id} sincronizado com sucesso`);
        
      } catch (error) {
        // Marcar como erro
        item.status = 'error';
        item.retryCount++;
        item.lastError = error instanceof Error ? error.message : 'Erro desconhecido';
        errorCount++;
        
        errors.push({
          itemId: item.id,
          error: item.lastError
        });
        
        console.error(`❌ [SyncAlgorithm] Erro ao sincronizar item ${item.id}:`, error);
      }
    }

    return {
      success: errorCount === 0,
      syncedCount,
      errorCount,
      errors,
      duration: 0
    };
  }

  private async sendItem(item: OutboxItem, apiClient: any): Promise<void> {
    switch (item.type) {
      case 'quiz':
        await apiClient.post('/quizResponse/create', item.data);
        break;
      case 'procedimento':
        await apiClient.post('/quizReportResponses/create', item.data);
        break;
      case 'comissionamento':
        await apiClient.post('/orderServiceResponse/create', item.data);
        break;
      case 'assinatura':
        await apiClient.post('/assinatura/create', item.data);
        break;
      default:
        throw new Error(`Tipo de item não suportado: ${item.type}`);
    }
  }

  // Método para criar item do outbox
  static createOutboxItem(
    type: OutboxItem['type'],
    data: any,
    id?: number
  ): OutboxItem {
    return {
      id: id || Date.now(),
      type,
      data,
      status: 'queued',
      retryCount: 0,
      createdAt: Date.now()
    };
  }
}