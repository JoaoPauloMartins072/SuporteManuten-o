// VERSÃO TEMPORÁRIA - Sem dependências externas
// TODO: Implementar com expo-sqlite após instalação

// Interface para os dados do formulário offline
export interface OfflineFormData {
  id?: number;
  orderServiceId: number;
  quizId: number;
  response: string;
  reprovacao: boolean;
  observacao: string;
  imagens: string[];
  timestamp: number;
  synced: boolean;
}

// Interface para as imagens offline
export interface OfflineImage {
  id?: number;
  formDataId: number;
  localPath: string;
  originalUri: string;
  timestamp: number;
}

class OfflineDatabase {
  private data: OfflineFormData[] = [];
  private images: OfflineImage[] = [];
  private nextId = 1;
  private debugMode: boolean = true;

  // Sistema de logging detalhado
  private log(message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    if (!this.debugMode) return;
    
    const timestamp = new Date().toISOString();
    const prefix = `[OfflineDatabase] [${timestamp}]`;
    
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

  async initDatabase(): Promise<void> {
    try {
      this.log('🔧 Iniciando inicialização da database offline', {
        action: 'initDatabase',
        timestamp: new Date().toISOString()
      });

      // Simular inicialização
      console.log('Database temporária inicializada com sucesso');
      
      this.log('✅ Database offline inicializada com sucesso', {
        action: 'initDatabase',
        status: 'ready',
        totalForms: this.data.length,
        totalImages: this.images.length
      }, 'success');
    } catch (error) {
      this.log('❌ Falha ao inicializar database offline', {
        error: error,
        action: 'initDatabase'
      }, 'error');
      throw error;
    }
  }

  // Salvar dados do formulário offline
  async saveFormData(formData: Omit<OfflineFormData, 'id' | 'timestamp' | 'synced'>): Promise<number> {
    try {
      this.log('📝 Iniciando salvamento de dados do formulário offline', {
        formData,
        action: 'saveFormData'
      });

      // Validar dados obrigatórios
      if (!formData.orderServiceId || !formData.quizId || !formData.response) {
        throw new Error('Dados obrigatórios não fornecidos');
      }

      const timestamp = Date.now();
      const newData: OfflineFormData = {
        ...formData,
        id: this.nextId++,
        timestamp,
        synced: false
      };
      
      this.data.push(newData);
      
      this.log('✅ Dados do formulário salvos offline com sucesso', {
        savedData: newData,
        totalForms: this.data.length,
        action: 'saveFormData'
      }, 'success');
      
      return newData.id!;
    } catch (error) {
      this.log('❌ Falha ao salvar dados do formulário offline', {
        formData,
        error: error,
        action: 'saveFormData'
      }, 'error');
      throw error;
    }
  }

  // Salvar imagem offline
  async saveImage(imageData: Omit<OfflineImage, 'id' | 'timestamp'>): Promise<number> {
    try {
      this.log('🖼️ Iniciando salvamento de imagem no banco offline', {
        imageData,
        action: 'saveImage'
      });

      // Validar dados obrigatórios
      if (!imageData.formDataId || !imageData.localPath) {
        throw new Error('Dados obrigatórios da imagem não fornecidos');
      }

      const timestamp = Date.now();
      const newImage: OfflineImage = {
        ...imageData,
        id: this.nextId++,
        timestamp
      };
      
      this.images.push(newImage);
      
      this.log('✅ Imagem salva no banco offline com sucesso', {
        savedImage: newImage,
        totalImages: this.images.length,
        action: 'saveImage'
      }, 'success');
      
      return newImage.id!;
    } catch (error) {
      this.log('❌ Falha ao salvar imagem no banco offline', {
        imageData,
        error: error,
        action: 'saveImage'
      }, 'error');
      throw error;
    }
  }

  // Buscar todos os dados offline não sincronizados
  async getUnsyncedData(): Promise<OfflineFormData[]> {
    try {
      this.log('🔍 Buscando dados offline não sincronizados', {
        action: 'getUnsyncedData',
        totalForms: this.data.length
      });

      const unsyncedData = this.data.filter(item => !item.synced);
      
      this.log('✅ Dados não sincronizados obtidos com sucesso', {
        totalForms: this.data.length,
        unsyncedCount: unsyncedData.length,
        unsyncedData: unsyncedData,
        action: 'getUnsyncedData'
      }, 'success');

      return unsyncedData;
    } catch (error) {
      this.log('❌ Falha ao buscar dados não sincronizados', {
        error: error,
        action: 'getUnsyncedData'
      }, 'error');
      throw error;
    }
  }

  // Buscar imagens de um formulário específico
  async getImagesByFormDataId(formDataId: number): Promise<OfflineImage[]> {
    try {
      this.log('🖼️ Buscando imagens por formDataId', {
        formDataId,
        action: 'getImagesByFormDataId',
        totalImages: this.images.length
      });

      const formImages = this.images.filter(img => img.formDataId === formDataId);
      
      this.log('✅ Imagens do formulário obtidas com sucesso', {
        formDataId,
        totalImages: this.images.length,
        formImagesCount: formImages.length,
        formImages: formImages,
        action: 'getImagesByFormDataId'
      }, 'success');

      return formImages;
    } catch (error) {
      this.log('❌ Falha ao buscar imagens do formulário', {
        formDataId,
        error: error,
        action: 'getImagesByFormDataId'
      }, 'error');
      throw error;
    }
  }

  // Marcar dados como sincronizados
  async markAsSynced(formDataId: number): Promise<void> {
    try {
      this.log('✅ Marcando dados como sincronizados', {
        formDataId,
        action: 'markAsSynced'
      });

      const item = this.data.find(d => d.id === formDataId);
      if (item) {
        const wasSynced = item.synced;
        item.synced = true;
        
        this.log('✅ Dados marcados como sincronizados com sucesso', {
          formDataId,
          wasSynced,
          nowSynced: item.synced,
          action: 'markAsSynced'
        }, 'success');
      } else {
        this.log('⚠️ Formulário não encontrado para marcar como sincronizado', {
          formDataId,
          availableIds: this.data.map(d => d.id),
          action: 'markAsSynced'
        }, 'warning');
      }
    } catch (error) {
      this.log('❌ Falha ao marcar dados como sincronizados', {
        formDataId,
        error: error,
        action: 'markAsSynced'
      }, 'error');
      throw error;
    }
  }

  // Deletar dados sincronizados (limpeza)
  async deleteSyncedData(): Promise<void> {
    try {
      this.log('🧹 Iniciando limpeza de dados sincronizados', {
        totalForms: this.data.length,
        syncedForms: this.data.filter(d => d.synced).length,
        action: 'deleteSyncedData'
      });

      const previousFormCount = this.data.length;
      const previousImageCount = this.images.length;

      // Primeiro deletar imagens associadas
      const syncedFormIds = this.data.filter(d => d.synced).map(d => d.id);
      this.images = this.images.filter(img => !syncedFormIds.includes(img.formDataId));

      // Depois deletar formulários sincronizados
      this.data = this.data.filter(item => !item.synced);
      
      this.log('✅ Dados sincronizados removidos com sucesso', {
        previousFormCount,
        currentFormCount: this.data.length,
        formsRemoved: previousFormCount - this.data.length,
        previousImageCount,
        currentImageCount: this.images.length,
        imagesRemoved: previousImageCount - this.images.length,
        action: 'deleteSyncedData'
      }, 'success');
    } catch (error) {
      this.log('❌ Falha ao deletar dados sincronizados', {
        error: error,
        action: 'deleteSyncedData'
      }, 'error');
      throw error;
    }
  }

  // Verificar se há dados offline
  async hasOfflineData(): Promise<boolean> {
    try {
      this.log('🔍 Verificando se há dados offline', {
        action: 'hasOfflineData',
        totalForms: this.data.length
      });

      const hasData = this.data.some(item => !item.synced);
      
      this.log('✅ Verificação de dados offline concluída', {
        hasOfflineData: hasData,
        totalForms: this.data.length,
        unsyncedForms: this.data.filter(d => !d.synced).length,
        action: 'hasOfflineData'
      }, 'success');

      return hasData;
    } catch (error) {
      this.log('❌ Falha ao verificar dados offline', {
        error: error,
        action: 'hasOfflineData'
      }, 'error');
      return false;
    }
  }

  // Fechar conexão com o banco
  async closeDatabase(): Promise<void> {
    try {
      this.log('🔒 Fechando conexão com database offline', {
        action: 'closeDatabase',
        totalForms: this.data.length,
        totalImages: this.images.length
      });

      // Simular fechamento
      console.log('Database temporária fechada');
      
      this.log('✅ Database offline fechada com sucesso', {
        action: 'closeDatabase',
        status: 'closed'
      }, 'success');
    } catch (error) {
      this.log('❌ Falha ao fechar database offline', {
        error: error,
        action: 'closeDatabase'
      }, 'error');
    }
  }

  // Método para debug - mostrar estado atual
  getDebugInfo() {
    this.log('🔍 Informações de debug da database', {
      totalForms: this.data.length,
      totalImages: this.images.length,
      syncedForms: this.data.filter(d => d.synced).length,
      unsyncedForms: this.data.filter(d => !d.synced).length,
      nextId: this.nextId,
      debugMode: this.debugMode,
      forms: this.data,
      images: this.images,
      timestamp: new Date().toISOString()
    });
  }

  // Método para limpar todos os dados (útil para testes)
  async clearAllData(): Promise<void> {
    try {
      this.log('🧹 Iniciando limpeza completa de todos os dados', {
        action: 'clearAllData',
        totalForms: this.data.length,
        totalImages: this.images.length
      });

      const previousFormCount = this.data.length;
      const previousImageCount = this.images.length;

      this.data = [];
      this.images = [];
      this.nextId = 1;

      this.log('✅ Todos os dados foram limpos com sucesso', {
        previousFormCount,
        previousImageCount,
        currentFormCount: this.data.length,
        currentImageCount: this.images.length,
        nextId: this.nextId,
        action: 'clearAllData'
      }, 'success');
    } catch (error) {
      this.log('❌ Falha ao limpar todos os dados', {
        error: error,
        action: 'clearAllData'
      }, 'error');
      throw error;
    }
  }
}

export const offlineDatabase = new OfflineDatabase();
export default offlineDatabase;
