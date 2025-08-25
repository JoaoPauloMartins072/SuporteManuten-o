import { shouldLogSubCategory } from '../config/loggingConfig';

// Interface para status de conectividade
export interface ConnectivityStatus {
  isOnline: boolean;
  lastCheck: number;
  connectionType?: 'wifi' | 'cellular' | 'none';
  isConnected: boolean;
}

class ConnectivityService {
  private status: ConnectivityStatus = {
    isOnline: true, // Por padrão assume online
    lastCheck: Date.now(),
    isConnected: true
  };

  private listeners: Array<(status: ConnectivityStatus) => void> = [];
  private checkInterval: NodeJS.Timeout | null = null;

  // Sistema de logging detalhado
  private log(message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    if (!shouldLogSubCategory('api', 'requests')) return;
    
    // Log silencioso - sem console
  }

  constructor() {
    this.log('🔧 Serviço de conectividade inicializado', {
      initialStatus: this.status,
      timestamp: new Date().toISOString()
    });

    // Iniciar verificação periódica
    this.startPeriodicCheck();
  }

  // Verificar conectividade fazendo uma requisição de teste
  async checkConnectivity(): Promise<boolean> {
    try {
      this.log('🔍 Verificando conectividade', { timestamp: new Date().toISOString() });

      // Tentar fazer uma requisição para um endpoint de teste
      const testUrl = 'https://httpbin.org/status/200';
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 segundos de timeout

      const response = await fetch(testUrl, {
        method: 'HEAD',
        signal: controller.signal,
        mode: 'no-cors' // Para evitar problemas de CORS
      });

      clearTimeout(timeoutId);

      const isOnline = response.ok || response.status === 0; // status 0 para no-cors
      
      this.updateStatus({
        isOnline,
        lastCheck: Date.now(),
        isConnected: isOnline
      });

      this.log('✅ Verificação de conectividade concluída', {
        isOnline,
        timestamp: new Date().toISOString()
      }, 'success');

      return isOnline;
    } catch (error) {
      this.log('❌ Erro ao verificar conectividade', {
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');

      // Se falhou, assumir offline
      this.updateStatus({
        isOnline: false,
        lastCheck: Date.now(),
        isConnected: false
      });

      return false;
    }
  }

  // Verificar conectividade com timeout mais agressivo
  async checkConnectivityQuick(): Promise<boolean> {
    try {
      this.log('⚡ Verificação rápida de conectividade', { timestamp: new Date().toISOString() });

      // Para mobile, usar uma abordagem mais robusta
      const testUrls = [
        'https://www.google.com/favicon.ico',
        'https://httpbin.org/status/200',
        'https://www.cloudflare.com/favicon.ico'
      ];

      for (const testUrl of testUrls) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 segundos de timeout

          const response = await fetch(testUrl, {
            method: 'HEAD',
            signal: controller.signal,
            mode: 'no-cors'
          });

          clearTimeout(timeoutId);

          if (response.ok || response.status === 0) {
            this.updateStatus({
              isOnline: true,
              lastCheck: Date.now(),
              isConnected: true
            });

            this.log('✅ Verificação rápida concluída - ONLINE', {
              successfulUrl: testUrl,
              timestamp: new Date().toISOString()
            }, 'success');

            return true;
          }
        } catch (urlError) {
          // Tentar próxima URL
          continue;
        }
      }

      // Se todas as URLs falharam, está offline
      this.updateStatus({
        isOnline: false,
        lastCheck: Date.now(),
        isConnected: false
      });

      this.log('❌ Todas as URLs falharam - OFFLINE', {
        timestamp: new Date().toISOString()
      }, 'error');

      return false;

    } catch (error) {
      this.log('❌ Erro na verificação rápida de conectividade', {
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');

      this.updateStatus({
        isOnline: false,
        lastCheck: Date.now(),
        isConnected: false
      });

      return false;
    }
  }

  // Verificar se está online
  isOnline(): boolean {
    return this.status.isOnline;
  }

  // Verificar se está conectado
  isConnected(): boolean {
    return this.status.isConnected;
  }

  // Obter status atual
  getStatus(): ConnectivityStatus {
    return { ...this.status };
  }

  // Atualizar status
  private updateStatus(newStatus: Partial<ConnectivityStatus>): void {
    const oldStatus = { ...this.status };
    this.status = { ...this.status, ...newStatus };

    // Notificar listeners se o status mudou
    if (oldStatus.isOnline !== this.status.isOnline || oldStatus.isConnected !== this.status.isConnected) {
      this.log('🔄 Status de conectividade alterado', {
        oldStatus,
        newStatus: this.status,
        timestamp: new Date().toISOString()
      });

      this.notifyListeners();
    }
  }

  // Adicionar listener para mudanças de conectividade
  addListener(callback: (status: ConnectivityStatus) => void): () => void {
    this.listeners.push(callback);
    
    this.log('👂 Listener de conectividade adicionado', {
      totalListeners: this.listeners.length,
      timestamp: new Date().toISOString()
    });

    // Retornar função para remover o listener
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
        
        this.log('👂 Listener de conectividade removido', {
          totalListeners: this.listeners.length,
          timestamp: new Date().toISOString()
        });
      }
    };
  }

  // Notificar todos os listeners
  private notifyListeners(): void {
    this.log('📢 Notificando listeners de conectividade', {
      totalListeners: this.listeners.length,
      status: this.status,
      timestamp: new Date().toISOString()
    });

    this.listeners.forEach(callback => {
      try {
        callback(this.status);
      } catch (error) {
        this.log('❌ Erro ao notificar listener', {
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date().toISOString()
        }, 'error');
      }
    });
  }

  // Iniciar verificação periódica
  startPeriodicCheck(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    // Verificar a cada 10 segundos para detectar mudanças rapidamente
    this.checkInterval = setInterval(async () => {
      try {
        const wasOnline = this.status.isOnline;
        const isNowOnline = await this.checkConnectivityQuick();
        
        // Se o status mudou, notificar listeners
        if (wasOnline !== isNowOnline) {
          this.log('🔄 Mudança de conectividade detectada', {
            wasOnline,
            isNowOnline,
            timestamp: new Date().toISOString()
          });
          
          this.notifyListeners();
        }
      } catch (error) {
        this.log('❌ Erro na verificação periódica', {
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date().toISOString()
        }, 'error');
      }
    }, 10000); // 10 segundos

    this.log('⏰ Verificação periódica iniciada', {
      interval: '10 segundos',
      timestamp: new Date().toISOString()
    });
  }

  // Parar verificação periódica
  stopPeriodicCheck(): void {
    if (this.checkInterval) {
      this.log('🛑 Parando verificação periódica de conectividade', {
        intervalId: this.checkInterval,
        timestamp: new Date().toISOString()
      });

      clearInterval(this.checkInterval);
      this.checkInterval = null;
      
      this.log('✅ Verificação periódica parada', { timestamp: new Date().toISOString() }, 'success');
    } else {
      this.log('ℹ️ Nenhuma verificação periódica ativa para parar', { timestamp: new Date().toISOString() });
    }
  }

  // Forçar verificação imediata
  async forceCheck(): Promise<boolean> {
    this.log('🚀 Forçando verificação de conectividade', { timestamp: new Date().toISOString() });
    return await this.checkConnectivity();
  }

  // Simular mudança de status (útil para testes)
  simulateStatusChange(isOnline: boolean): void {
    this.log('🧪 Simulando mudança de status de conectividade', {
      isOnline,
      timestamp: new Date().toISOString()
    });

    this.updateStatus({
      isOnline,
      lastCheck: Date.now(),
      isConnected: isOnline
    });
  }

  // Obter informações de debug
  getDebugInfo(): any {
    const debugInfo = {
      status: this.status,
      totalListeners: this.listeners.length,
      checkIntervalActive: !!this.checkInterval,
      timestamp: new Date().toISOString()
    };

    this.log('🔍 Informações de debug solicitadas', { debugInfo, timestamp: new Date().toISOString() });

    return debugInfo;
  }

  // Limpar recursos
  cleanup(): void {
    this.log('🧹 Limpando recursos do serviço de conectividade', { timestamp: new Date().toISOString() });

    this.stopPeriodicCheck();
    this.listeners = [];
    
    this.log('✅ Recursos limpos com sucesso', { timestamp: new Date().toISOString() }, 'success');
  }
}
// Instância global
export const connectivityService = new ConnectivityService();
export default connectivityService;

