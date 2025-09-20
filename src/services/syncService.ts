import { databaseService } from './database/databaseService';
import { useConnectivity } from '../hooks/offline/useConnectivity';
import { syncAlgorithm, SyncTrigger, SyncResult } from '../utils/sync/syncAlgorithm';

// Serviço principal de sincronização
export class SyncService {
  private isInitialized: boolean = false;
  private isProcessing: boolean = false;
  private syncQueue: Array<() => Promise<void>> = [];
  private processingTimeout: NodeJS.Timeout | null = null;

  // Inicializar serviço
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      console.log('🔄 [SyncService] Inicializando serviço de sincronização...');
      
      // Inicializar banco
      await databaseService.initialize();
      
      this.isInitialized = true;
      console.log('✅ [SyncService] Serviço inicializado com sucesso');
      
    } catch (error) {
      console.error('❌ [SyncService] Erro ao inicializar:', error);
      throw error;
    }
  }

  // ===== SINCRONIZAÇÃO PRINCIPAL =====

  // Sincronizar tudo (formulários + respostas + anexos)
  async syncAll(trigger: SyncTrigger): Promise<SyncResult> {
    if (!this.isInitialized) {
      throw new Error('Serviço não inicializado');
    }

    if (this.isProcessing) {
      console.log('⏳ [SyncService] Sincronização já em andamento');
      return {
        success: false,
        synced_count: 0,
        error_count: 0,
        errors: [{ item_id: 0, error: 'Sincronização já em andamento' }],
        duration_ms: 0
      };
    }

    try {
      this.isProcessing = true;
      const startTime = Date.now();

      console.log(`🔄 [SyncService] Iniciando sincronização completa (trigger: ${trigger.type})`);

      // 1. Sincronizar formulários (pull do servidor)
      const formsResult = await this.syncForms(trigger);
      
      // 2. Sincronizar respostas (push para servidor)
      const answersResult = await this.syncAnswers(trigger);
      
      // 3. Sincronizar anexos (push para servidor)
      const attachmentsResult = await this.syncAttachments(trigger);

      // 4. Consolidar resultados
      const totalSynced = formsResult.synced_count + answersResult.synced_count + attachmentsResult.synced_count;
      const totalErrors = formsResult.error_count + answersResult.error_count + attachmentsResult.error_count;
      const allErrors = [
        ...formsResult.errors,
        ...answersResult.errors,
        ...answersResult.errors.map(e => ({ ...e, item_id: e.item_id + 1000 })), // Offset para anexos
        ...attachmentsResult.errors.map(e => ({ ...e, item_id: e.item_id + 2000 })) // Offset para anexos
      ];

      const result: SyncResult = {
        success: totalErrors === 0,
        synced_count: totalSynced,
        error_count: totalErrors,
        errors: allErrors,
        duration_ms: Date.now() - startTime
      };

      console.log(`✅ [SyncService] Sincronização completa concluída:`, result);
      return result;

    } finally {
      this.isProcessing = false;
    }
  }

  // Sincronizar formulários (pull do servidor)
  private async syncForms(trigger: SyncTrigger): Promise<SyncResult> {
    try {
      console.log('📋 [SyncService] Sincronizando formulários...');
      
      // Buscar formulários pendentes no outbox
      const pendingForms = await databaseService.getOutboxItems('queued');
      const formItems = pendingForms.filter(item => item.kind === 'answer'); // Usar 'answer' como tipo de formulário
      
      if (formItems.length === 0) {
        console.log('📋 [SyncService] Nenhum formulário pendente para sincronizar');
        return {
          success: true,
          synced_count: 0,
          error_count: 0,
          errors: [],
          duration_ms: 0
        };
      }

      // Simular sincronização de formulários
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Marcar como sincronizados
      for (const item of formItems) {
        await databaseService.updateOutboxItemStatus(item.id, 'synced');
      }
      
      console.log(`📋 [SyncService] ${formItems.length} formulários sincronizados`);
      
      return {
        success: true,
        synced_count: formItems.length,
        error_count: 0,
        errors: [],
        duration_ms: 300
      };
    } catch (error) {
      console.error('❌ [SyncService] Erro ao sincronizar formulários:', error);
      return {
        success: false,
        synced_count: 0,
        error_count: 1,
        errors: [{ item_id: 0, error: 'Erro ao sincronizar formulários' }],
        duration_ms: 0
      };
    }
  }

  // Sincronizar respostas (push para servidor)
  private async syncAnswers(trigger: SyncTrigger): Promise<SyncResult> {
    try {
      console.log('📝 [SyncService] Sincronizando respostas...');
      
      // Buscar respostas pendentes do outbox
      const pendingAnswers = await databaseService.getOutboxItems('queued');
      const answerItems = pendingAnswers.filter(item => item.kind === 'answer');
      
      if (answerItems.length === 0) {
        console.log('📝 [SyncService] Nenhuma resposta pendente para sincronizar');
        return {
          success: true,
          synced_count: 0,
          error_count: 0,
          errors: [],
          duration_ms: 0
        };
      }

      // Simular sincronização de respostas
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Marcar como sincronizadas
      for (const item of answerItems) {
        await databaseService.updateOutboxItemStatus(item.id, 'synced');
      }
      
      console.log(`📝 [SyncService] ${answerItems.length} respostas sincronizadas`);
      
      return {
        success: true,
        synced_count: answerItems.length,
        error_count: 0,
        errors: [],
        duration_ms: 500
      };
    } catch (error) {
      console.error('❌ [SyncService] Erro ao sincronizar respostas:', error);
      return {
        success: false,
        synced_count: 0,
        error_count: 1,
        errors: [{ item_id: 0, error: 'Erro ao sincronizar respostas' }],
        duration_ms: 0
      };
    }
  }

  // Sincronizar anexos (push para servidor)
  private async syncAttachments(trigger: SyncTrigger): Promise<SyncResult> {
    try {
      console.log('📎 [SyncService] Sincronizando anexos...');
      
      // Buscar anexos pendentes do outbox
      const pendingAttachments = await databaseService.getOutboxItems('queued');
      const attachmentItems = pendingAttachments.filter(item => item.kind === 'attachment');
      
      if (attachmentItems.length === 0) {
        console.log('📎 [SyncService] Nenhum anexo pendente para sincronizar');
        return {
          success: true,
          synced_count: 0,
          error_count: 0,
          errors: [],
          duration_ms: 0
        };
      }

      // Simular sincronização de anexos (mais lenta)
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Marcar como sincronizados
      for (const item of attachmentItems) {
        await databaseService.updateOutboxItemStatus(item.id, 'synced');
      }
      
      console.log(`📎 [SyncService] ${attachmentItems.length} anexos sincronizados`);
      
      return {
        success: true,
        synced_count: attachmentItems.length,
        error_count: 0,
        errors: [],
        duration_ms: 800
      };
    } catch (error) {
      console.error('❌ [SyncService] Erro ao sincronizar anexos:', error);
      return {
        success: false,
        synced_count: 0,
        error_count: 1,
        errors: [{ item_id: 0, error: 'Erro ao sincronizar anexos' }],
        duration_ms: 0
      };
    }
  }

  // ===== SINCRONIZAÇÃO ESPECÍFICA =====

  // Sincronizar apenas formulários
  async syncFormsOnly(): Promise<SyncResult> {
    return await this.syncForms({ type: 'manual', timestamp: Date.now() });
  }

  // Sincronizar apenas respostas
  async syncAnswersOnly(): Promise<SyncResult> {
    return await this.syncAnswers({ type: 'manual', timestamp: Date.now() });
  }

  // Sincronizar apenas anexos
  async syncAttachmentsOnly(): Promise<SyncResult> {
    return await this.syncAttachments({ type: 'manual', timestamp: Date.now() });
  }

  // ===== FILA DE SINCRONIZAÇÃO =====

  // Adicionar à fila de sincronização
  async queueSync(syncFunction: () => Promise<SyncResult>): Promise<void> {
    this.syncQueue.push(async () => {
      try {
        await syncFunction();
      } catch (error) {
        console.error('❌ [SyncService] Erro na fila de sincronização:', error);
      }
    });

    // Processar fila se não estiver processando
    if (!this.isProcessing) {
      this.processQueue();
    }
  }

  // Processar fila de sincronização
  private async processQueue(): Promise<void> {
    if (this.syncQueue.length === 0 || this.isProcessing) {
      return;
    }

    try {
      this.isProcessing = true;
      
      while (this.syncQueue.length > 0) {
        const syncFunction = this.syncQueue.shift();
        if (syncFunction) {
          await syncFunction();
        }
      }
    } finally {
      this.isProcessing = false;
    }
  }

  // ===== UTILITÁRIOS =====

  // Criar cliente API (mock para testes)
  private createApiClient() {
    return {
      post: async (url: string, data: any, options: any) => {
        // Simular delay de rede
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simular sucesso (90% das vezes)
        if (Math.random() > 0.1) {
          return { ok: true, status: 200 };
        } else {
          throw new Error('Erro simulado da API');
        }
      },
      uploadFile: async (filePath: string, options: any) => {
        // Simular upload
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        if (Math.random() > 0.1) {
          return { ok: true, status: 200, json: () => Promise.resolve({ url: `https://example.com/files/${Date.now()}` }) };
        } else {
          throw new Error('Erro simulado no upload');
        }
      }
    };
  }

  // Verificar se está processando
  isCurrentlyProcessing(): boolean {
    return this.isProcessing;
  }

  // Obter tamanho da fila
  getQueueSize(): number {
    return this.syncQueue.length;
  }

  // Limpar fila
  clearQueue(): void {
    this.syncQueue = [];
    console.log('🗑️ [SyncService] Fila de sincronização limpa');
  }

  // Obter estatísticas
  async getStats(): Promise<{ pending: number; errors: number; lastSync: number }> {
    try {
      const stats = await databaseService.getSyncStats();
      return {
        pending: stats.total_pending,
        errors: stats.total_errors,
        lastSync: stats.last_sync
      };
    } catch (error) {
      console.error('❌ [SyncService] Erro ao obter estatísticas:', error);
      return { pending: 0, errors: 0, lastSync: 0 };
    }
  }
}

// Instância global do serviço de sincronização
export const syncService = new SyncService();

// Funções utilitárias para uso direto
export const initializeSyncService = () => syncService.initialize();
export const getSyncService = () => syncService;

