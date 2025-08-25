import { useState, useEffect, useCallback, useRef } from 'react';
import { databaseService, FormRecord, AnswerRecord, AttachmentRecord } from '../../services/database/databaseService';

// Configuração do hook
export interface UseLocalStoreConfig {
  enableCache: boolean; // se deve usar cache em memória
  cacheTTL: number; // tempo de vida do cache em ms
  autoSync: boolean; // se deve sincronizar automaticamente
}

// Estados do hook
export interface LocalStoreState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: number;
  isDirty: boolean; // se foi modificado localmente
}

// Hook principal para armazenamento local
export function useLocalStore<T>(
  key: string,
  config: Partial<UseLocalStoreConfig> = {}
) {
  const {
    enableCache = true,
    cacheTTL = 5 * 60 * 1000, // 5 minutos
    autoSync = false
  } = config;

  // Estados
  const [state, setState] = useState<LocalStoreState<T>>({
    data: null,
    isLoading: false,
    error: null,
    lastUpdated: 0,
    isDirty: false
  });

  // Cache em memória
  const memoryCache = useRef<Map<string, { data: T; timestamp: number }>>(new Map());
  
  // Refs para controle
  const isMounted = useRef(true);
  const syncTimeoutRef = useRef<NodeJS.Timeout>();

  // ===== FUNÇÕES PRINCIPAIS =====

  // Carregar dados (Cache First + SQLite)
  const loadData = useCallback(async (forceRefresh = false): Promise<T | null> => {
    if (!isMounted.current) return null;

    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      // 1. Tentar cache em memória primeiro (se habilitado)
      if (enableCache && !forceRefresh) {
        const cached = memoryCache.current.get(key);
        if (cached && Date.now() - cached.timestamp < cacheTTL) {
          console.log(`💾 [useLocalStore] Dados carregados do cache: ${key}`);
          setState(prev => ({
            ...prev,
            data: cached.data,
            isLoading: false,
            lastUpdated: cached.timestamp
          }));
          return cached.data;
        }
      }

      // 2. Carregar do SQLite
      console.log(`🗄️ [useLocalStore] Carregando do SQLite: ${key}`);
      const sqliteData = await loadFromSQLite(key);
      
      if (sqliteData) {
        // Atualizar cache em memória
        if (enableCache) {
          memoryCache.current.set(key, {
            data: sqliteData,
            timestamp: Date.now()
          });
        }

        setState(prev => ({
          ...prev,
          data: sqliteData,
          isLoading: false,
          lastUpdated: Date.now(),
          isDirty: false
        }));

        return sqliteData;
      }

      // 3. Dados não encontrados
      setState(prev => ({
        ...prev,
        data: null,
        isLoading: false,
        lastUpdated: 0
      }));

      return null;

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error(`❌ [useLocalStore] Erro ao carregar dados: ${errorMsg}`);
      
      setState(prev => ({
        ...prev,
        error: errorMsg,
        isLoading: false
      }));

      return null;
    }
  }, [key, enableCache, cacheTTL]);

  // Salvar dados localmente
  const saveData = useCallback(async (data: T, markDirty = true): Promise<boolean> => {
    if (!isMounted.current) return false;

    try {
      console.log(`💾 [useLocalStore] Salvando dados: ${key}`);

      // 1. Salvar no SQLite
      const success = await saveToSQLite(key, data);
      
      if (!success) {
        throw new Error('Falha ao salvar no SQLite');
      }

      // 2. Atualizar cache em memória
      if (enableCache) {
        memoryCache.current.set(key, {
          data,
          timestamp: Date.now()
        });
      }

      // 3. Atualizar estado
      setState(prev => ({
        ...prev,
        data,
        lastUpdated: Date.now(),
        isDirty: markDirty ? true : prev.isDirty,
        error: null
      }));

      console.log(`✅ [useLocalStore] Dados salvos com sucesso: ${key}`);
      return true;

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error(`❌ [useLocalStore] Erro ao salvar dados: ${errorMsg}`);
      
      setState(prev => ({
        ...prev,
        error: errorMsg
      }));

      return false;
    }
  }, [key, enableCache]);

  // Atualizar dados (merge)
  const updateData = useCallback(async (updates: Partial<T>): Promise<boolean> => {
    if (!state.data) {
      console.warn(`⚠️ [useLocalStore] Nenhum dado para atualizar: ${key}`);
      return false;
    }

    const updatedData = { ...state.data, ...updates };
    return await saveData(updatedData, true);
  }, [key, state.data, saveData]);

  // Limpar dados
  const clearData = useCallback(async (): Promise<void> => {
    try {
      // Limpar do SQLite
      await clearFromSQLite(key);
      
      // Limpar cache em memória
      memoryCache.current.delete(key);
      
      // Limpar estado
      setState({
        data: null,
        isLoading: false,
        error: null,
        lastUpdated: 0,
        isDirty: false
      });

      console.log(`🗑️ [useLocalStore] Dados limpos: ${key}`);
    } catch (error) {
      console.error(`❌ [useLocalStore] Erro ao limpar dados: ${error}`);
    }
  }, [key]);

  // Marcar como sincronizado
  const markSynced = useCallback(async (): Promise<void> => {
    setState(prev => ({ ...prev, isDirty: false }));
    console.log(`✅ [useLocalStore] Dados marcados como sincronizados: ${key}`);
  }, [key]);

  // ===== FUNÇÕES AUXILIARES =====

  // Carregar do SQLite baseado no tipo de chave
  const loadFromSQLite = async (key: string): Promise<T | null> => {
    try {
      // Parsear chave para determinar tipo de dados
      const [type, orderServiceId, formType] = key.split(':');
      
      switch (type) {
        case 'form':
          const form = await databaseService.getForm(Number(orderServiceId), formType);
          return form ? JSON.parse(form.data) as T : null;
          
        case 'answers':
          const answers = await databaseService.getAnswersByOrderService(Number(orderServiceId));
          return answers as T;
          
        case 'attachments':
          // Implementar busca de anexos se necessário
          return null;
          
        default:
          console.warn(`⚠️ [useLocalStore] Tipo de chave desconhecido: ${type}`);
          return null;
      }
    } catch (error) {
      console.error(`❌ [useLocalStore] Erro ao carregar do SQLite: ${error}`);
      return null;
    }
  };

  // Salvar no SQLite baseado no tipo de dados
  const saveToSQLite = async (key: string, data: T): Promise<boolean> => {
    try {
      const [type, orderServiceId, formType] = key.split(':');
      
      switch (type) {
        case 'form':
          await databaseService.upsertForm({
            order_service_id: Number(orderServiceId),
            form_type: formType as any,
            data: JSON.stringify(data),
            version: '1.0.0',
            updated_at: Date.now(),
            etag: `etag_${Date.now()}`
          });
          break;
          
        case 'answers':
          // Para respostas, salvar cada uma individualmente
          if (Array.isArray(data)) {
            for (const answer of data as AnswerRecord[]) {
              await databaseService.saveAnswer(answer);
            }
          }
          break;
          
        default:
          console.warn(`⚠️ [useLocalStore] Tipo de chave não suportado para salvamento: ${type}`);
          return false;
      }
      
      return true;
    } catch (error) {
      console.error(`❌ [useLocalStore] Erro ao salvar no SQLite: ${error}`);
      return false;
    }
  };

  // Limpar do SQLite
  const clearFromSQLite = async (key: string): Promise<void> => {
    try {
      const [type, orderServiceId, formType] = key.split(':');
      
      // Implementar limpeza específica por tipo se necessário
      console.log(`🗑️ [useLocalStore] Limpando dados do SQLite: ${key}`);
    } catch (error) {
      console.error(`❌ [useLocalStore] Erro ao limpar do SQLite: ${error}`);
    }
  };

  // ===== INICIALIZAÇÃO =====

  useEffect(() => {
    isMounted.current = true;

    // Inicializar banco se necessário
    if (!databaseService.isReady()) {
      databaseService.initialize().then(() => {
        loadData();
      });
    } else {
      loadData();
    }

    // Sincronização automática se habilitada
    if (autoSync) {
      syncTimeoutRef.current = setInterval(() => {
        if (state.isDirty) {
          console.log(`🔄 [useLocalStore] Sincronização automática: ${key}`);
          // Aqui você implementaria a lógica de sincronização
        }
      }, 30000); // A cada 30 segundos
    }

    return () => {
      isMounted.current = false;
      
      if (syncTimeoutRef.current) {
        clearInterval(syncTimeoutRef.current);
      }
    };
  }, [key, autoSync, state.isDirty, loadData]);

  // ===== RETORNO DO HOOK =====

  return {
    // Estados
    ...state,
    
    // Funções
    loadData,
    saveData,
    updateData,
    clearData,
    markSynced,
    
    // Utilitários
    refresh: () => loadData(true),
    hasData: !!state.data,
    isStale: Date.now() - state.lastUpdated > cacheTTL
  };
}

// ===== HOOKS ESPECIALIZADOS =====

// Hook para formulários
export function useFormStore(orderServiceId: number, formType: string) {
  const key = `form:${orderServiceId}:${formType}`;
  return useLocalStore(key, { enableCache: true, cacheTTL: 10 * 60 * 1000 }); // 10 min para formulários
}

// Hook para respostas
export function useAnswersStore(orderServiceId: number) {
  const key = `answers:${orderServiceId}`;
  return useLocalStore<AnswerRecord[]>(key, { enableCache: true, cacheTTL: 5 * 60 * 1000 }); // 5 min para respostas
}

// Hook para anexos
export function useAttachmentsStore(orderServiceId: number) {
  const key = `attachments:${orderServiceId}`;
  return useLocalStore<AttachmentRecord[]>(key, { enableCache: false }); // Sem cache para anexos
}

// Hook para dados genéricos
export function useGenericStore<T>(key: string, config?: Partial<UseLocalStoreConfig>) {
  return useLocalStore<T>(key, config);
}
