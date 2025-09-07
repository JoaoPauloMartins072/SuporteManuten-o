// Serviço de cache simplificado para sincronização com backend
export class SimpleCacheService {
  private static instance: SimpleCacheService;
  private cache: Map<string, any> = new Map();
  private lastSync: Map<string, number> = new Map();

  static getInstance(): SimpleCacheService {
    if (!SimpleCacheService.instance) {
      SimpleCacheService.instance = new SimpleCacheService();
    }
    return SimpleCacheService.instance;
  }

  // Salvar dados no cache
  set(key: string, data: any): void {
    this.cache.set(key, data);
    this.lastSync.set(key, Date.now());
    console.log('💾 [SimpleCache] Dados salvos:', { key, dataSize: JSON.stringify(data).length });
  }

  // Obter dados do cache
  get(key: string): any | null {
    const data = this.cache.get(key);
    console.log('📱 [SimpleCache] Dados obtidos:', { key, hasData: !!data });
    return data || null;
  }

  // Verificar se os dados precisam ser sincronizados
  needsSync(key: string, maxAge: number = 5 * 60 * 1000): boolean {
    const lastSyncTime = this.lastSync.get(key) || 0;
    const now = Date.now();
    const needsSync = (now - lastSyncTime) > maxAge;
    
    console.log('🔄 [SimpleCache] Verificação de sincronização:', { 
      key, 
      lastSync: new Date(lastSyncTime).toISOString(),
      needsSync,
      ageMinutes: Math.floor((now - lastSyncTime) / 60000)
    });
    
    return needsSync;
  }

  // Limpar cache
  clear(key?: string): void {
    if (key) {
      this.cache.delete(key);
      this.lastSync.delete(key);
      console.log('🗑️ [SimpleCache] Cache limpo para chave:', key);
    } else {
      this.cache.clear();
      this.lastSync.clear();
      console.log('🗑️ [SimpleCache] Cache completamente limpo');
    }
  }

  // Obter estatísticas do cache
  getStats(): { size: number; keys: string[]; lastSync: Record<string, string> } {
    const keys = Array.from(this.cache.keys());
    const lastSync: Record<string, string> = {};
    
    keys.forEach(key => {
      const timestamp = this.lastSync.get(key) || 0;
      lastSync[key] = new Date(timestamp).toISOString();
    });

    return {
      size: this.cache.size,
      keys,
      lastSync
    };
  }
}

export default SimpleCacheService.getInstance();
