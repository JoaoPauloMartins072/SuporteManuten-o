import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import { logProcess, logError, logSuccess } from '../utils/logging/logger';

// Verificar se estamos no ambiente web
const isWeb = Platform.OS === 'web';

export interface ImageBase64Data {
  id: string;
  fileName: string;
  base64: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface AssinaturaBase64Data {
  base64: string;
  mimeType: string;
  size: number;
  capturedAt: string;
  clienteNome: string;
  clienteEmail: string;
}

export interface ImageCompressionOptions {
  quality: number; // 0.1 a 1.0
  maxWidth: number;
  maxHeight: number;
  format: 'jpeg' | 'png' | 'webp';
}

export class ImageBase64Service {
  private static readonly DEFAULT_COMPRESSION: ImageCompressionOptions = {
    quality: 0.8,
    maxWidth: 1920,
    maxHeight: 1080,
    format: 'jpeg'
  };

  /**
   * Converte URI de imagem para base64
   */
  static async convertUriToBase64(uri: string): Promise<string> {
    try {
      logProcess('ImageBase64Service', 'Convertendo URI para base64', { uri: uri.substring(0, 50) + '...', isWeb });
      
      // Se já é uma data URI, retornar diretamente
      if (uri.startsWith('data:')) {
        logSuccess('ImageBase64Service', 'URI já é data URI', { uri: uri.substring(0, 50) + '...' });
        return uri;
      }
      
      if (isWeb) {
        // Para web, usar fetch para converter
        const response = await fetch(uri);
        const blob = await response.blob();
        
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            logSuccess('ImageBase64Service', 'Conversão web concluída', { 
              size: result.length 
            });
            resolve(result);
          };
          reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
          reader.readAsDataURL(blob);
        });
      } else {
        // Para mobile, usar expo-file-system
        const base64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        
        // Determinar MIME type baseado na extensão
        const mimeType = this.getMimeTypeFromUri(uri);
        const dataUri = `data:${mimeType};base64,${base64}`;
        
        logSuccess('ImageBase64Service', 'Conversão mobile concluída', { 
          mimeType,
          size: base64.length 
        });
        
        return dataUri;
      }
    } catch (error) {
      logError('ImageBase64Service', 'Erro ao converter URI para base64', { uri, error, isWeb });
      throw new Error('Falha ao converter imagem para base64');
    }
  }

  /**
   * Converte base64 para URI (para exibição)
   */
  static convertBase64ToUri(base64: string): string {
    try {
      // Se já é uma data URI, retornar diretamente
      if (base64.startsWith('data:')) {
        return base64;
      }
      
      // Se é base64 puro, adicionar prefixo data URI
      const mimeType = this.detectMimeTypeFromBase64(base64);
      return `data:${mimeType};base64,${base64}`;
    } catch (error) {
      logError('ImageBase64Service', 'Erro ao converter base64 para URI', { error });
      throw new Error('Falha ao converter base64 para URI');
    }
  }

  /**
   * Comprime imagem antes de converter para base64
   */
  static async compressImage(
    uri: string, 
    options: Partial<ImageCompressionOptions> = {}
  ): Promise<string> {
    try {
      const compressionOptions = { ...this.DEFAULT_COMPRESSION, ...options };
      
      logProcess('ImageBase64Service', 'Comprimindo imagem', { 
        uri: uri.substring(0, 50) + '...',
        options: compressionOptions,
        isWeb
      });

      // Se já é uma data URI, retornar diretamente (já está "comprimida")
      if (uri.startsWith('data:')) {
        logSuccess('ImageBase64Service', 'URI já é data URI, retornando diretamente', { 
          size: uri.length
        });
        return uri;
      }

      // Para web e mobile, converter diretamente
      // TODO: Implementar compressão real com expo-image-manipulator no mobile
      const base64 = await this.convertUriToBase64(uri);
      
      logSuccess('ImageBase64Service', 'Compressão concluída', { 
        originalSize: base64.length,
        compressedSize: base64.length, // TODO: Implementar compressão real
        isWeb
      });
      
      return base64;
    } catch (error) {
      logError('ImageBase64Service', 'Erro ao comprimir imagem', { uri, error, isWeb });
      throw new Error('Falha ao comprimir imagem');
    }
  }

  /**
   * Valida se string é base64 válido
   */
  static validateBase64(base64: string): boolean {
    try {
      // Remover prefixo data URI se existir
      const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, '');
      
      // Verificar se é base64 válido
      const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
      return base64Regex.test(cleanBase64);
    } catch {
      return false;
    }
  }

  /**
   * Calcula tamanho aproximado do base64 em bytes
   */
  static calculateBase64Size(base64: string): number {
    try {
      const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, '');
      return Math.round((cleanBase64.length * 3) / 4);
    } catch {
      return 0;
    }
  }

  /**
   * Cria objeto ImageBase64Data completo
   */
  static async createImageBase64Data(
    uri: string, 
    fileName: string,
    options: Partial<ImageCompressionOptions> = {}
  ): Promise<ImageBase64Data> {
    try {
      const base64 = await this.compressImage(uri, options);
      const mimeType = this.getMimeTypeFromUri(uri);
      const size = this.calculateBase64Size(base64);
      
      return {
        id: this.generateId(),
        fileName,
        base64,
        mimeType,
        size,
        uploadedAt: new Date().toISOString()
      };
    } catch (error) {
      logError('ImageBase64Service', 'Erro ao criar ImageBase64Data', { uri, fileName, error });
      throw error;
    }
  }

  /**
   * Cria objeto AssinaturaBase64Data
   */
  static createAssinaturaBase64Data(
    base64: string,
    clienteNome: string,
    clienteEmail: string
  ): AssinaturaBase64Data {
    const mimeType = this.detectMimeTypeFromBase64(base64);
    const size = this.calculateBase64Size(base64);
    
    return {
      base64,
      mimeType,
      size,
      capturedAt: new Date().toISOString(),
      clienteNome,
      clienteEmail
    };
  }

  /**
   * Converte array de URIs para array de ImageBase64Data
   */
  static async convertUrisToBase64Array(
    uris: string[],
    fileNamePrefix: string = 'image'
  ): Promise<ImageBase64Data[]> {
    try {
      logProcess('ImageBase64Service', 'Convertendo array de URIs', { count: uris.length });
      
      const promises = uris.map(async (uri, index) => {
        const fileName = `${fileNamePrefix}_${index + 1}.jpg`;
        return this.createImageBase64Data(uri, fileName);
      });
      
      const results = await Promise.all(promises);
      
      logSuccess('ImageBase64Service', 'Conversão de array concluída', { 
        count: results.length,
        totalSize: results.reduce((sum, img) => sum + img.size, 0)
      });
      
      return results;
    } catch (error) {
      logError('ImageBase64Service', 'Erro ao converter array de URIs', { error });
      throw error;
    }
  }

  /**
   * Converte array de ImageBase64Data para URIs
   */
  static convertBase64ArrayToUris(images: ImageBase64Data[]): string[] {
    return images.map(img => this.convertBase64ToUri(img.base64));
  }

  /**
   * Gera ID único para imagem
   */
  private static generateId(): string {
    return `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Determina MIME type baseado na URI
   */
  private static getMimeTypeFromUri(uri: string): string {
    const extension = uri.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'gif':
        return 'image/gif';
      case 'webp':
        return 'image/webp';
      default:
        return 'image/jpeg'; // Default
    }
  }

  /**
   * Detecta MIME type baseado no base64
   */
  private static detectMimeTypeFromBase64(base64: string): string {
    if (base64.startsWith('data:')) {
      const match = base64.match(/^data:([^;]+);base64,/);
      return match ? match[1] : 'image/jpeg';
    }
    
    // Tentar detectar pelo header do base64
    const header = base64.substring(0, 10);
    if (header.startsWith('/9j/')) return 'image/jpeg';
    if (header.startsWith('iVBORw0KGgo')) return 'image/png';
    if (header.startsWith('R0lGOD')) return 'image/gif';
    
    return 'image/jpeg'; // Default
  }

  /**
   * Otimiza base64 removendo metadados desnecessários
   */
  static optimizeBase64(base64: string): string {
    try {
      // Remover prefixo data URI se existir
      const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, '');
      
      // Remover padding desnecessário
      const optimized = cleanBase64.replace(/=+$/, '');
      
      return optimized;
    } catch {
      return base64;
    }
  }

  /**
   * Restaura base64 otimizado para data URI
   */
  static restoreBase64(optimizedBase64: string, mimeType: string = 'image/jpeg'): string {
    try {
      // Adicionar padding se necessário
      const padding = '='.repeat((4 - optimizedBase64.length % 4) % 4);
      const base64 = optimizedBase64 + padding;
      
      return `data:${mimeType};base64,${base64}`;
    } catch {
      return optimizedBase64;
    }
  }
}
