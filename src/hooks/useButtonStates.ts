import { useState, useCallback, useMemo } from 'react';

// Tipos para estados de botão
export interface ButtonState {
  isSubmitting: boolean;
  isSubmitted: boolean;
  isDisabled: boolean;
  text: string;
}

export interface ButtonStatesConfig {
  submittingText?: string;
  submittedText?: string;
  defaultText?: string;
  disableOnSubmit?: boolean;
  resetAfterDelay?: number; // em milissegundos
}

// Hook principal para gerenciar estados de botão
export const useButtonStates = (config: ButtonStatesConfig = {}) => {
  const {
    submittingText = 'Enviando...',
    submittedText = 'Enviado',
    defaultText = 'Enviar',
    disableOnSubmit = true,
    resetAfterDelay
  } = config;

  const [submittedItems, setSubmittedItems] = useState<Set<number>>(new Set());
  const [submittingItems, setSubmittingItems] = useState<Set<number>>(new Set());

  // Função para verificar se um item pode ser enviado
  const canSubmitItem = useCallback((itemId: number): boolean => {
    return !submittedItems.has(itemId) && !submittingItems.has(itemId);
  }, [submittedItems, submittingItems]);

  // Função para verificar se um item está sendo enviado
  const isSubmittingItem = useCallback((itemId: number): boolean => {
    return submittingItems.has(itemId);
  }, [submittingItems]);

  // Função para verificar se um item foi enviado
  const isSubmittedItem = useCallback((itemId: number): boolean => {
    return submittedItems.has(itemId);
  }, [submittedItems]);

  // Função para marcar item como enviando
  const markAsSubmitting = useCallback((itemId: number) => {
    setSubmittingItems(prev => new Set([...prev, itemId]));
  }, []);

  // Função para marcar item como enviado
  const markAsSubmitted = useCallback((itemId: number) => {
    setSubmittingItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
    
    setSubmittedItems(prev => new Set([...prev, itemId]));

    // Reset automático após delay se configurado
    if (resetAfterDelay) {
      setTimeout(() => {
        setSubmittedItems(prev => {
          const newSet = new Set(prev);
          newSet.delete(itemId);
          return newSet;
        });
      }, resetAfterDelay);
    }
  }, [resetAfterDelay]);

  // Função para marcar item como erro
  const markAsError = useCallback((itemId: number) => {
    setSubmittingItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  }, []);

  // Função para resetar estado de um item
  const resetItem = useCallback((itemId: number) => {
    setSubmittingItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
    
    setSubmittedItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  }, []);

  // Função para resetar todos os estados
  const resetAll = useCallback(() => {
    setSubmittedItems(new Set());
    setSubmittingItems(new Set());
  }, []);

  // Função para obter estado de um item
  const getItemState = useCallback((itemId: number): ButtonState => {
    const isSubmitting = isSubmittingItem(itemId);
    const isSubmitted = isSubmittedItem(itemId);
    const canSubmit = canSubmitItem(itemId);
    
    let text = defaultText;
    if (isSubmitting) {
      text = submittingText;
    } else if (isSubmitted) {
      text = submittedText;
    }

    return {
      isSubmitting,
      isSubmitted,
      isDisabled: !canSubmit || (disableOnSubmit && isSubmitted),
      text
    };
  }, [
    isSubmittingItem,
    isSubmittedItem,
    canSubmitItem,
    defaultText,
    submittingText,
    submittedText,
    disableOnSubmit
  ]);

  // Função para executar ação com estados automáticos
  const executeWithStates = useCallback(async (
    itemId: number,
    action: () => Promise<void>
  ) => {
    if (!canSubmitItem(itemId)) {
      return;
    }

    try {
      markAsSubmitting(itemId);
      await action();
      markAsSubmitted(itemId);
    } catch (error) {
      markAsError(itemId);
      throw error;
    }
  }, [canSubmitItem, markAsSubmitting, markAsSubmitted, markAsError]);

  // Valores computados
  const hasSubmittingItems = useMemo(() => submittingItems.size > 0, [submittingItems]);
  const hasSubmittedItems = useMemo(() => submittedItems.size > 0, [submittedItems]);
  const submittingCount = useMemo(() => submittingItems.size, [submittingItems]);
  const submittedCount = useMemo(() => submittedItems.size, [submittedItems]);

  return {
    // Estados individuais
    canSubmitItem,
    isSubmittingItem,
    isSubmittedItem,
    
    // Controle de estados
    markAsSubmitting,
    markAsSubmitted,
    markAsError,
    resetItem,
    resetAll,
    
    // Estado completo
    getItemState,
    executeWithStates,
    
    // Valores computados
    hasSubmittingItems,
    hasSubmittedItems,
    submittingCount,
    submittedCount,
    
    // Arrays para compatibilidade com código existente
    submittedItems: Array.from(submittedItems),
    submittingItems: Array.from(submittingItems)
  };
};

export default useButtonStates;