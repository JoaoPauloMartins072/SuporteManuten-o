// VERSÃO TEMPORÁRIA - Sem dependências externas
// TODO: Implementar com expo-file-system após instalação

class OfflineImageService {
  private baseDir: string = 'offline_images/';
  private images: Map<string, string> = new Map(); // localPath -> originalUri
  private debugMode: boolean = true;

  constructor() {
    this.log('🔧 Serviço de imagens offline inicializado', {
      baseDir: this.baseDir,
      debugMode: this.debugMode,
      timestamp: new Date().toISOString()
    });
  }

  // Sistema de logging detalhado
  private log(message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    if (!this.debugMode) return;
    
    const timestamp = new Date().toISOString();
    const prefix = `[OfflineImageService] [${timestamp}]`;
    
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

  // Garantir que o diretório existe
  private async ensureDirectoryExists(): Promise<void> {
    try {
      this.log('📁 Verificando/criando diretório de imagens offline', {
        directory: this.baseDir,
        action: 'ensureDirectoryExists'
      });
      
      // Simular criação de diretório
      console.log('Diretório de imagens offline verificado (simulado)');
      
      this.log('✅ Diretório de imagens offline verificado com sucesso', {
        directory: this.baseDir,
        status: 'ready'
      });
    } catch (error) {
      this.log('❌ Falha ao verificar/criar diretório de imagens', {
        directory: this.baseDir,
        error: error,
        action: 'ensureDirectoryExists'
      }, 'error');
      throw error;
    }
  }

  // Salvar imagem offline
  async saveImageOffline(imageUri: string, orderServiceId: number, quizId: number): Promise<string> {
    try {
      this.log('📸 Iniciando salvamento de imagem offline', {
        imageUri,
        orderServiceId,
        quizId,
        action: 'saveImageOffline'
      });

      // Validar parâmetros
      if (!imageUri) {
        throw new Error('URI da imagem é obrigatório');
      }
      if (!orderServiceId || !quizId) {
        throw new Error('orderServiceId e quizId são obrigatórios');
      }

      // Gerar nome único para o arquivo
      const timestamp = Date.now();
      const fileName = `order_${orderServiceId}_quiz_${quizId}_${timestamp}.jpg`;
      const localPath = `${this.baseDir}${fileName}`;

      this.log('📝 Gerando nome do arquivo local', {
        fileName,
        localPath,
        timestamp
      });

      // Simular salvamento da imagem
      this.images.set(localPath, imageUri);
      
      this.log('💾 Imagem salva offline com sucesso (simulado)', {
        originalUri: imageUri,
        localPath,
        orderServiceId,
        quizId,
        totalImages: this.images.size
      }, 'success');

      return localPath;

    } catch (error) {
      this.log('❌ Falha ao salvar imagem offline', {
        imageUri,
        orderServiceId,
        quizId,
        error: error,
        action: 'saveImageOffline'
      }, 'error');
      throw new Error(`Falha ao salvar imagem offline: ${error}`);
    }
  }

  // Verificar se uma imagem existe localmente
  async imageExists(localPath: string): Promise<boolean> {
    try {
      this.log('🔍 Verificando existência da imagem local', {
        localPath,
        action: 'imageExists'
      });

      const exists = this.images.has(localPath);
      
      this.log('✅ Verificação de existência concluída', {
        localPath,
        exists,
        totalImages: this.images.size
      }, 'success');

      return exists;
    } catch (error) {
      this.log('❌ Erro ao verificar existência da imagem', {
        localPath,
        error: error,
        action: 'imageExists'
      }, 'error');
      return false;
    }
  }

  // Obter URI da imagem para exibição
  async getImageUri(localPath: string): Promise<string> {
    try {
      this.log('🖼️ Obtendo URI da imagem para exibição', {
        localPath,
        action: 'getImageUri'
      });

      const exists = await this.imageExists(localPath);
      if (!exists) {
        this.log('⚠️ Imagem não encontrada localmente', {
          localPath,
          availableImages: Array.from(this.images.keys())
        }, 'warning');
        throw new Error('Imagem não encontrada localmente');
      }

      // Retornar o URI original para simulação
      const originalUri = this.images.get(localPath) || localPath;
      
      this.log('✅ URI da imagem obtido com sucesso', {
        localPath,
        originalUri,
        action: 'getImageUri'
      }, 'success');

      return originalUri;
    } catch (error) {
      this.log('❌ Erro ao obter URI da imagem', {
        localPath,
        error: error,
        action: 'getImageUri'
      }, 'error');
      throw error;
    }
  }

  // Deletar imagem offline
  async deleteImageOffline(localPath: string): Promise<void> {
    try {
      this.log('🗑️ Iniciando exclusão de imagem offline', {
        localPath,
        action: 'deleteImageOffline'
      });

      const exists = await this.imageExists(localPath);
      if (exists) {
        this.images.delete(localPath);
        this.log('✅ Imagem deletada com sucesso (simulado)', {
          localPath,
          remainingImages: this.images.size,
          action: 'deleteImageOffline'
        }, 'success');
      } else {
        this.log('⚠️ Imagem não encontrada para exclusão', {
          localPath,
          action: 'deleteImageOffline'
        }, 'warning');
      }
    } catch (error) {
      this.log('❌ Erro ao deletar imagem offline', {
        localPath,
        error: error,
        action: 'deleteImageOffline'
      }, 'error');
      throw error;
    }
  }

  // Limpar todas as imagens offline
  async clearAllImages(): Promise<void> {
    try {
      this.log('🧹 Iniciando limpeza de todas as imagens offline', {
        totalImages: this.images.size,
        action: 'clearAllImages'
      });

      const previousCount = this.images.size;
      this.images.clear();
      
      this.log('✅ Todas as imagens offline foram limpas (simulado)', {
        previousCount,
        currentCount: this.images.size,
        action: 'clearAllImages'
      }, 'success');
    } catch (error) {
      this.log('❌ Erro ao limpar imagens offline', {
        error: error,
        action: 'clearAllImages'
      }, 'error');
      throw error;
    }
  }

  // Obter tamanho total das imagens offline
  async getTotalSize(): Promise<number> {
    try {
      this.log('📊 Calculando tamanho total das imagens offline', {
        totalImages: this.images.size,
        action: 'getTotalSize'
      });

      // Simular tamanho baseado no número de imagens
      const totalSize = this.images.size * 1024 * 1024; // 1MB por imagem
      
      this.log('✅ Tamanho total calculado com sucesso', {
        totalImages: this.images.size,
        totalSizeBytes: totalSize,
        totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
        action: 'getTotalSize'
      }, 'success');

      return totalSize;
    } catch (error) {
      this.log('❌ Erro ao calcular tamanho total', {
        error: error,
        action: 'getTotalSize'
      }, 'error');
      return 0;
    }
  }

  // Obter lista de todas as imagens offline
  async getAllImages(): Promise<string[]> {
    try {
      this.log('📋 Obtendo lista de todas as imagens offline', {
        totalImages: this.images.size,
        action: 'getAllImages'
      });

      const imageList = Array.from(this.images.keys());
      
      this.log('✅ Lista de imagens obtida com sucesso', {
        totalImages: imageList.length,
        imageList: imageList,
        action: 'getAllImages'
      }, 'success');

      return imageList;
    } catch (error) {
      this.log('❌ Erro ao listar imagens offline', {
        error: error,
        action: 'getAllImages'
      }, 'error');
      return [];
    }
  }

  // Verificar espaço disponível
  async checkAvailableSpace(): Promise<number> {
    try {
      this.log('💾 Verificando espaço disponível', {
        action: 'checkAvailableSpace'
      });

      // Simular 1GB disponível
      const availableSpace = 1024 * 1024 * 1024;
      
      this.log('✅ Espaço disponível verificado com sucesso', {
        availableSpaceBytes: availableSpace,
        availableSpaceGB: (availableSpace / (1024 * 1024 * 1024)).toFixed(2),
        action: 'checkAvailableSpace'
      }, 'success');

      return availableSpace;
    } catch (error) {
      this.log('❌ Erro ao verificar espaço disponível', {
        error: error,
        action: 'checkAvailableSpace'
      }, 'error');
      return 0;
    }
  }

  // Comprimir imagem (reduzir qualidade para economizar espaço)
  async compressImage(imageUri: string, quality: number = 0.8): Promise<string> {
    try {
      this.log('🗜️ Iniciando compressão de imagem', {
        imageUri,
        quality,
        action: 'compressImage'
      });

      // Para simplicidade, vamos apenas retornar o URI original
      const timestamp = Date.now();
      const fileName = `compressed_${timestamp}.jpg`;
      const localPath = `${this.baseDir}${fileName}`;

      // Simular compressão
      this.images.set(localPath, imageUri);
      
      this.log('✅ Imagem comprimida com sucesso (simulado)', {
        originalUri: imageUri,
        compressedPath: localPath,
        quality,
        totalImages: this.images.size,
        action: 'compressImage'
      }, 'success');
      
      return localPath;
    } catch (error) {
      this.log('❌ Erro ao comprimir imagem', {
        imageUri,
        quality,
        error: error,
        action: 'compressImage'
      }, 'error');
      throw error;
    }
  }

  // Método para debug - mostrar estado atual
  getDebugInfo() {
    this.log('🔍 Informações de debug do serviço', {
      totalImages: this.images.size,
      baseDir: this.baseDir,
      debugMode: this.debugMode,
      imageList: Array.from(this.images.entries()),
      timestamp: new Date().toISOString()
    });
  }
}

export const offlineImageService = new OfflineImageService();
export default offlineImageService;
