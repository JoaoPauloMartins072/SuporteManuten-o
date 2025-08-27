/**
 * Sistema de Logging Centralizado para AllTec Mobile
 * Organiza todos os console.logs em categorias claras
 */

export enum LogLevel {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CACHE = 'CACHE',
  QUEUE = 'QUEUE',
  NETWORK = 'NETWORK',
  FORM = 'FORM',
  AUTH = 'AUTH'
}

export interface LogData {
  [key: string]: any;
}

export class AppLogger {
  /**
   * Log de processos principais (login, navegação, etc.)
   */
  static logProcess(process: string, action: string, data?: LogData) {
    console.log(`[${process}] ${action}`, data || '');
  }

  /**
   * Log de operações de cache
   */
  static logCache(operation: string, key: string, data?: LogData) {
    console.log(`[CACHE] ${operation}: ${key}`, data || '');
  }

  /**
   * Log de operações de fila/sincronização
   */
  static logQueue(operation: string, item: string, status: string, data?: LogData) {
    console.log(`[FILA] ${operation}: ${item} - ${status}`, data || '');
  }

  /**
   * Log de status de rede
   */
  static logNetwork(status: 'online' | 'offline', reason?: string, data?: LogData) {
    const message = `[REDE] ${status.toUpperCase()}${reason ? ` - ${reason}` : ''}`;
    console.log(message, data || '');
  }

  /**
   * Log de operações de formulário
   */
  static logForm(operation: string, formType: string, data?: LogData) {
    console.log(`[FORM] ${operation}: ${formType}`, data || '');
  }

  /**
   * Log de autenticação
   */
  static logAuth(action: string, data?: LogData) {
    console.log(`[AUTH] ${action}`, data || '');
  }

  /**
   * Log de sucesso
   */
  static logSuccess(process: string, action: string, data?: LogData) {
    console.log(`[SUCCESS] ${process}: ${action}`, data || '');
  }

  /**
   * Log de erro
   */
  static logError(process: string, error: string, data?: LogData) {
    console.error(`[ERROR] ${process}: ${error}`, data || '');
  }

  /**
   * Log de aviso
   */
  static logWarning(process: string, message: string, data?: LogData) {
    console.warn(`[WARNING] ${process}: ${message}`, data || '');
  }
}

// Funções de conveniência para uso rápido
export const logProcess = AppLogger.logProcess;
export const logCache = AppLogger.logCache;
export const logQueue = AppLogger.logQueue;
export const logNetwork = AppLogger.logNetwork;
export const logForm = AppLogger.logForm;
export const logAuth = AppLogger.logAuth;
export const logSuccess = AppLogger.logSuccess;
export const logError = AppLogger.logError;
export const logWarning = AppLogger.logWarning;
