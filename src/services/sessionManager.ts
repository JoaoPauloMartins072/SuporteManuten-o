import AsyncStorage from '@react-native-async-storage/async-storage';
import { shouldLogSubCategory } from '../config/loggingConfig';

interface SessionConfig {
  maxIdleTime: number; // Tempo máximo de inatividade em minutos
  sessionTimeout: number; // Timeout da sessão em horas
  autoRefreshInterval: number; // Intervalo para refresh automático em minutos
}

class SessionManager {
  private readonly SESSION_CONFIG_KEY = 'session_config';
  private readonly LAST_ACTIVITY_KEY = 'last_activity';
  private readonly SESSION_START_KEY = 'session_start';
  private readonly REFRESH_COUNT_KEY = 'refresh_count';
  
  private defaultConfig: SessionConfig = {
    maxIdleTime: 30, // 30 minutos de inatividade
    sessionTimeout: 24, // 24 horas de sessão
    autoRefreshInterval: 15 // Refresh a cada 15 minutos
  };

  private log(message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    if (!shouldLogSubCategory('auth', 'session')) return;
    
    const timestamp = new Date().toISOString();
    const prefix = `[SessionManager] [${timestamp}]`;
    
    switch (type) {
      case 'success':
        console.log(`✅ ${prefix} ${message}`, data || '');
        break;
      case 'warning':
        console.warn(`⚠️ ${prefix} ${message}`, data || '');
        break;
      case 'error':
        console.error(`❌ ${prefix} ${message}`, data || '');
        break;
      default:
        console.log(`ℹ️ ${prefix} ${message}`, data || '');
    }
  }

  // Inicializar sessão
  async initializeSession(): Promise<void> {
    try {
      this.log('🚀 Inicializando sessão', { timestamp: new Date().toISOString() });

      const now = Date.now();
      await AsyncStorage.multiSet([
        [this.SESSION_START_KEY, now.toString()],
        [this.LAST_ACTIVITY_KEY, now.toString()],
        [this.REFRESH_COUNT_KEY, '0']
      ]);

      this.log('✅ Sessão inicializada com sucesso', { 
        sessionStart: new Date(now).toISOString(),
        timestamp: new Date().toISOString()
      }, 'success');
    } catch (error) {
      this.log('❌ Erro ao inicializar sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      throw error;
    }
  }

  // Atualizar atividade do usuário
  async updateActivity(): Promise<void> {
    try {
      const now = Date.now();
      await AsyncStorage.setItem(this.LAST_ACTIVITY_KEY, now.toString());
      
      this.log('📱 Atividade do usuário atualizada', { 
        lastActivity: new Date(now).toISOString(),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      this.log('❌ Erro ao atualizar atividade', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
    }
  }

  // Verificar se a sessão ainda é válida
  async isSessionValid(): Promise<boolean> {
    try {
      const [sessionStart, lastActivity, configData] = await AsyncStorage.multiGet([
        this.SESSION_START_KEY,
        this.LAST_ACTIVITY_KEY,
        this.SESSION_CONFIG_KEY
      ]);

      if (!sessionStart[1] || !lastActivity[1]) {
        this.log('❌ Dados de sessão não encontrados', { timestamp: new Date().toISOString() });
        return false;
      }

      const config: SessionConfig = configData[1] ? JSON.parse(configData[1]) : this.defaultConfig;
      const now = Date.now();
      const sessionStartTime = parseInt(sessionStart[1]);
      const lastActivityTime = parseInt(lastActivity[1]);

      // Verificar timeout da sessão
      const sessionAge = now - sessionStartTime;
      const sessionTimeoutMs = config.sessionTimeout * 60 * 60 * 1000; // Converter horas para ms
      
      if (sessionAge > sessionTimeoutMs) {
        this.log('❌ Sessão expirada por timeout', { 
          sessionAge: Math.floor(sessionAge / (60 * 60 * 1000)),
          maxSessionTime: config.sessionTimeout,
          timestamp: new Date().toISOString()
        }, 'warning');
        return false;
      }

      // Verificar tempo de inatividade
      const idleTime = now - lastActivityTime;
      const maxIdleTimeMs = config.maxIdleTime * 60 * 1000; // Converter minutos para ms
      
      if (idleTime > maxIdleTimeMs) {
        this.log('❌ Sessão expirada por inatividade', { 
          idleTime: Math.floor(idleTime / (60 * 1000)),
          maxIdleTime: config.maxIdleTime,
          timestamp: new Date().toISOString()
        }, 'warning');
        return false;
      }

      this.log('✅ Sessão válida', { 
        sessionAge: Math.floor(sessionAge / (60 * 60 * 1000)),
        idleTime: Math.floor(idleTime / (60 * 1000)),
        timestamp: new Date().toISOString()
      }, 'success');

      return true;
    } catch (error) {
      this.log('❌ Erro ao verificar validade da sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      return false;
    }
  }

  // Estender sessão
  async extendSession(): Promise<void> {
    try {
      this.log('🔄 Estendendo sessão', { timestamp: new Date().toISOString() });

      const now = Date.now();
      const refreshCount = await this.getRefreshCount();
      
      // Atualizar tempo de início da sessão (efetivamente estendendo)
      await AsyncStorage.setItem(this.SESSION_START_KEY, now.toString());
      await AsyncStorage.setItem(this.LAST_ACTIVITY_KEY, now.toString());
      await AsyncStorage.setItem(this.REFRESH_COUNT_KEY, (refreshCount + 1).toString());

      this.log('✅ Sessão estendida com sucesso', { 
        newSessionStart: new Date(now).toISOString(),
        refreshCount: refreshCount + 1,
        timestamp: new Date().toISOString()
      }, 'success');
    } catch (error) {
      this.log('❌ Erro ao estender sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      throw error;
    }
  }

  // Configurar parâmetros da sessão
  async configureSession(config: Partial<SessionConfig>): Promise<void> {
    try {
      this.log('⚙️ Configurando parâmetros da sessão', { config, timestamp: new Date().toISOString() });

      const currentConfig = await this.getSessionConfig();
      const newConfig = { ...currentConfig, ...config };
      
      await AsyncStorage.setItem(this.SESSION_CONFIG_KEY, JSON.stringify(newConfig));

      this.log('✅ Configuração da sessão atualizada', { 
        newConfig,
        timestamp: new Date().toISOString()
      }, 'success');
    } catch (error) {
      this.log('❌ Erro ao configurar sessão', { 
        error: error instanceof Error ? error.message : String(error),
        config,
        timestamp: new Date().toISOString()
      }, 'error');
      throw error;
    }
  }

  // Obter configuração atual da sessão
  async getSessionConfig(): Promise<SessionConfig> {
    try {
      const configData = await AsyncStorage.getItem(this.SESSION_CONFIG_KEY);
      return configData ? JSON.parse(configData) : this.defaultConfig;
    } catch (error) {
      this.log('⚠️ Erro ao obter configuração, usando padrão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'warning');
      return this.defaultConfig;
    }
  }

  // Obter contador de refresh
  private async getRefreshCount(): Promise<number> {
    try {
      const count = await AsyncStorage.getItem(this.REFRESH_COUNT_KEY);
      return count ? parseInt(count) : 0;
    } catch (error) {
      return 0;
    }
  }

  // Obter informações da sessão
  async getSessionInfo(): Promise<any> {
    try {
      const [sessionStart, lastActivity, refreshCount, configData] = await AsyncStorage.multiGet([
        this.SESSION_START_KEY,
        this.LAST_ACTIVITY_KEY,
        this.REFRESH_COUNT_KEY,
        this.SESSION_CONFIG_KEY
      ]);

      const now = Date.now();
      const sessionStartTime = sessionStart[1] ? parseInt(sessionStart[1]) : 0;
      const lastActivityTime = lastActivity[1] ? parseInt(lastActivity[1]) : 0;
      const refreshCountNum = refreshCount[1] ? parseInt(refreshCount[1]) : 0;
      const config: SessionConfig = configData[1] ? JSON.parse(configData[1]) : this.defaultConfig;

      const sessionInfo = {
        sessionStart: sessionStartTime ? new Date(sessionStartTime).toISOString() : null,
        lastActivity: lastActivityTime ? new Date(lastActivityTime).toISOString() : null,
        sessionAge: sessionStartTime ? Math.floor((now - sessionStartTime) / (60 * 60 * 1000)) : 0,
        idleTime: lastActivityTime ? Math.floor((now - lastActivityTime) / (60 * 1000)) : 0,
        refreshCount: refreshCountNum,
        config,
        isSessionValid: await this.isSessionValid(),
        timestamp: new Date().toISOString()
      };

      this.log('🔍 Informações da sessão solicitadas', { sessionInfo, timestamp: new Date().toISOString() });

      return sessionInfo;
    } catch (error) {
      this.log('❌ Erro ao obter informações da sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      return null;
    }
  }

  // Limpar dados da sessão
  async clearSession(): Promise<void> {
    try {
      this.log('🗑️ Limpando dados da sessão', { timestamp: new Date().toISOString() });

      await AsyncStorage.multiRemove([
        this.SESSION_START_KEY,
        this.LAST_ACTIVITY_KEY,
        this.REFRESH_COUNT_KEY,
        this.SESSION_CONFIG_KEY
      ]);

      this.log('✅ Dados da sessão limpos com sucesso', { timestamp: new Date().toISOString() }, 'success');
    } catch (error) {
      this.log('❌ Erro ao limpar dados da sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      throw error;
    }
  }
}

// Instância global
export const sessionManager = new SessionManager();
export default sessionManager;
