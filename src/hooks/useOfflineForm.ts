import { useState, useCallback, useEffect } from 'react';
import { useOfflineData } from './useOfflineData';
import { useConnectivity } from './offline/useConnectivity';
import { useOfflineMode } from './useOfflineMode';
import { logForm, logError, logSuccess } from '../utils/logging/logger';

// Tipos para formulário offline
export interface OfflineFormData {
  [key: number]: {
    text?: string;
    comentario?: string;
    imagens?: string[];
    createdAt?: string;
    updatedAt?: string;
  };
}

export interface OfflineFormConfig {
  orderServiceId: number;
  formType: 'formulario' | 'procedimento' | 'comissionamento';
  autoSave?: boolean;
  saveInterval?: number; // em milissegundos
}

// Hook principal para gerenciar formulários offline
export const useOfflineForm = (config: OfflineFormConfig) => {
  const {
    orderServiceId,
    formType,
    autoSave = true,
    saveInterval = 30000 // 30 segundos
  } = config;

  const [formData, setFormData] = useState<OfflineFormData>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Hooks de dependência
  const { isAvailable: hasOfflineData, data: offlineData } = useOfflineData(orderServiceId);
  const { isOnline } = useConnectivity();
  const { saveOffline } = useOfflineMode();

  // Carregar dados offline
  const loadOfflineData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      if (hasOfflineData && offlineData) {
        logForm('carregando_dados_offline', formType, { orderServiceId });
        
        let savedData: OfflineFormData = {};
        
        switch (formType) {
          case 'formulario':
            savedData = offlineData.savedResponses || {};
            break;
          case 'procedimento':
            savedData = offlineData.savedResponses || {};
            break;
          case 'comissionamento':
            savedData = offlineData.comissionamentoResponses || {};
            break;
        }

        setFormData(savedData);
        setLastSaved(new Date());
        logSuccess('Dados offline carregados', { formType, orderServiceId });
      } else {
        logForm('dados_offline_nao_encontrados', formType, { orderServiceId });
        setFormData({});
      }
    } catch (error) {
      logError('Erro ao carregar dados offline', { formType, orderServiceId, error });
    } finally {
      setIsLoading(false);
    }
  }, [hasOfflineData, offlineData, formType, orderServiceId]);

  // Salvar dados offline
  const saveOfflineData = useCallback(async (data: OfflineFormData) => {
    try {
      setIsSaving(true);
      
      // Preparar dados para salvamento
      const dataToSave = {
        orderServiceId,
        formType,
        data,
        timestamp: new Date().toISOString()
      };

      // Salvar usando o hook de modo offline
      await saveOffline(
        orderServiceId,
        0, // quizId (não usado para formulários offline)
        'OFFLINE_SAVE',
        false,
        '',
        [],
        dataToSave
      );

      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      
      logSuccess('Dados salvos offline', { formType, orderServiceId });
    } catch (error) {
      logError('Erro ao salvar dados offline', { formType, orderServiceId, error });
      throw error;
    } finally {
      setIsSaving(false);
    }
  }, [orderServiceId, formType, saveOffline]);

  // Atualizar dados do formulário
  const updateFormData = useCallback((itemId: number, data: Partial<OfflineFormData[number]>) => {
    setFormData(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        ...data,
        updatedAt: new Date().toISOString()
      }
    }));
    setHasUnsavedChanges(true);
  }, []);

  // Atualizar texto/comentário
  const updateText = useCallback((itemId: number, text: string) => {
    updateFormData(itemId, { text });
  }, [updateFormData]);

  // Atualizar comentário
  const updateComment = useCallback((itemId: number, comentario: string) => {
    updateFormData(itemId, { comentario });
  }, [updateFormData]);

  // Atualizar imagens
  const updateImages = useCallback((itemId: number, imagens: string[]) => {
    updateFormData(itemId, { imagens });
  }, [updateFormData]);

  // Adicionar imagem
  const addImage = useCallback((itemId: number, imageUri: string) => {
    setFormData(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        imagens: [...(prev[itemId]?.imagens || []), imageUri],
        updatedAt: new Date().toISOString()
      }
    }));
    setHasUnsavedChanges(true);
  }, []);

  // Remover imagem
  const removeImage = useCallback((itemId: number, imageUri: string) => {
    setFormData(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        imagens: (prev[itemId]?.imagens || []).filter(img => img !== imageUri),
        updatedAt: new Date().toISOString()
      }
    }));
    setHasUnsavedChanges(true);
  }, []);

  // Obter dados de um item
  const getItemData = useCallback((itemId: number) => {
    return formData[itemId] || {};
  }, [formData]);

  // Verificar se item tem dados
  const hasItemData = useCallback((itemId: number) => {
    const itemData = formData[itemId];
    return !!(itemData && (itemData.text || itemData.comentario || (itemData.imagens && itemData.imagens.length > 0)));
  }, [formData]);

  // Verificar se item é válido (tem texto OU imagens)
  const isItemValid = useCallback((itemId: number) => {
    const itemData = formData[itemId];
    if (!itemData) return false;
    
    const hasText = !!(itemData.text && itemData.text.trim() !== '');
    const hasComment = !!(itemData.comentario && itemData.comentario.trim() !== '');
    const hasImages = !!(itemData.imagens && itemData.imagens.length > 0);
    
    return hasText || hasComment || hasImages;
  }, [formData]);

  // Salvar manualmente
  const save = useCallback(async () => {
    if (hasUnsavedChanges) {
      await saveOfflineData(formData);
    }
  }, [hasUnsavedChanges, formData, saveOfflineData]);

  // Resetar formulário
  const reset = useCallback(() => {
    setFormData({});
    setHasUnsavedChanges(false);
    setLastSaved(null);
  }, []);

  // Carregar dados na inicialização
  useEffect(() => {
    loadOfflineData();
  }, [loadOfflineData]);

  // Auto-save
  useEffect(() => {
    if (!autoSave || !hasUnsavedChanges) return;

    const interval = setInterval(() => {
      if (hasUnsavedChanges) {
        saveOfflineData(formData);
      }
    }, saveInterval);

    return () => clearInterval(interval);
  }, [autoSave, hasUnsavedChanges, formData, saveOfflineData, saveInterval]);

  // Salvar antes de sair da tela
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (hasUnsavedChanges) {
        saveOfflineData(formData);
      }
    };

    // Adicionar listener para web
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [hasUnsavedChanges, formData, saveOfflineData]);

  return {
    // Estado
    formData,
    isLoading,
    isSaving,
    lastSaved,
    hasUnsavedChanges,
    hasOfflineData,
    isOnline,
    
    // Funções de atualização
    updateFormData,
    updateText,
    updateComment,
    updateImages,
    addImage,
    removeImage,
    
    // Funções de consulta
    getItemData,
    hasItemData,
    isItemValid,
    
    // Funções de controle
    save,
    reset,
    loadOfflineData
  };
};

// Hook específico para formulário de ordem
export const useFormularioOfflineForm = (orderServiceId: number) => {
  return useOfflineForm({
    orderServiceId,
    formType: 'formulario',
    autoSave: true,
    saveInterval: 30000
  });
};

// Hook específico para procedimento
export const useProcedimentoOfflineForm = (orderServiceId: number) => {
  return useOfflineForm({
    orderServiceId,
    formType: 'procedimento',
    autoSave: true,
    saveInterval: 30000
  });
};

// Hook específico para comissionamento
export const useComissionamentoOfflineForm = (orderServiceId: number) => {
  return useOfflineForm({
    orderServiceId,
    formType: 'comissionamento',
    autoSave: true,
    saveInterval: 30000
  });
};

export default useOfflineForm;
