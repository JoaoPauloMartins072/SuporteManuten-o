/**
 * Utilitário para limpar todos os services ativos
 * Use este arquivo quando precisar parar completamente todos os services
 */

import { connectivityService } from '../services/connectivityService';
import { sessionManager } from '../services/sessionManager';

export const cleanupAllServices = async (): Promise<void> => {
  try {
    console.log('🧹 Iniciando limpeza de todos os services...');
    
    // Parar verificação periódica de conectividade
    connectivityService.stopPeriodicCheck();
    connectivityService.cleanup();
    
    // Limpar dados da sessão
    await sessionManager.clearSession();
    
    console.log('✅ Todos os services foram limpos com sucesso');
  } catch (error) {
    console.error('❌ Erro ao limpar services:', error);
  }
};

// Função para ser chamada quando o app for fechado
export const onAppClose = async (): Promise<void> => {
  await cleanupAllServices();
};

// Função para ser chamada quando o app for pausado (mobile)
export const onAppPause = async (): Promise<void> => {
  // Parar apenas verificações periódicas, manter dados da sessão
  connectivityService.stopPeriodicCheck();
};

// Função para ser chamada quando o app for retomado (mobile)
export const onAppResume = async (): Promise<void> => {
  // Reiniciar verificações periódicas
  connectivityService.startPeriodicCheck();
};
