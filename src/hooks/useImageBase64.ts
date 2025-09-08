import { useState, useCallback } from 'react';
import { ImageBase64Service, ImageBase64Data, AssinaturaBase64Data, ImageCompressionOptions } from '../services/imageBase64Service';
import { logProcess, logError, logSuccess } from '../utils/logging/logger';

export interface UseImageBase64Return {
  // Estados
  converting: boolean;
  compressing: boolean;
  error: string | null;
  
  // Funções de conversão
  convertToBase64: (uri: string) => Promise<string>;
  convertToUri: (base64: string) => string;
  convertArrayToBase64: (uris: string[], fileNamePrefix?: string) => Promise<ImageBase64Data[]>;
  convertArrayToUris: (images: ImageBase64Data[]) => string[];
  
  // Funções de compressão
  compressAndConvert: (uri: string, options?: Partial<ImageCompressionOptions>) => Promise<string>;
  
  // Funções de validação
  validateImage: (base64: string) => boolean;
  calculateSize: (base64: string) => number;
  
  // Funções específicas para formulários
  createFormImageData: (uri: string, fileName: string) => Promise<ImageBase64Data>;
  createAssinaturaData: (base64: string, clienteNome: string, clienteEmail: string) => AssinaturaBase64Data;
  
  // Funções de otimização
  optimizeBase64: (base64: string) => string;
  restoreBase64: (optimizedBase64: string, mimeType?: string) => string;
}

export const useImageBase64 = (): UseImageBase64Return => {
  const [converting, setConverting] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Converter URI para base64
  const convertToBase64 = useCallback(async (uri: string): Promise<string> => {
    try {
      setConverting(true);
      setError(null);
      
      logProcess('useImageBase64', 'Iniciando conversão URI para base64', { uri: uri.substring(0, 50) + '...' });
      
      const base64 = await ImageBase64Service.convertUriToBase64(uri);
      
      logSuccess('useImageBase64', 'Conversão concluída', { 
        size: base64.length,
        mimeType: base64.split(';')[0].split(':')[1]
      });
      
      return base64;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro na conversão', { uri, error: errorMessage });
      throw err;
    } finally {
      setConverting(false);
    }
  }, []);

  // Converter base64 para URI
  const convertToUri = useCallback((base64: string): string => {
    try {
      setError(null);
      return ImageBase64Service.convertBase64ToUri(base64);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro na conversão base64 para URI', { error: errorMessage });
      throw err;
    }
  }, []);

  // Converter array de URIs para base64
  const convertArrayToBase64 = useCallback(async (
    uris: string[], 
    fileNamePrefix: string = 'image'
  ): Promise<ImageBase64Data[]> => {
    try {
      setConverting(true);
      setError(null);
      
      logProcess('useImageBase64', 'Iniciando conversão de array', { count: uris.length });
      
      const images = await ImageBase64Service.convertUrisToBase64Array(uris, fileNamePrefix);
      
      logSuccess('useImageBase64', 'Conversão de array concluída', { 
        count: images.length,
        totalSize: images.reduce((sum, img) => sum + img.size, 0)
      });
      
      return images;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro na conversão de array', { error: errorMessage });
      throw err;
    } finally {
      setConverting(false);
    }
  }, []);

  // Converter array de ImageBase64Data para URIs
  const convertArrayToUris = useCallback((images: ImageBase64Data[]): string[] => {
    try {
      setError(null);
      return ImageBase64Service.convertBase64ArrayToUris(images);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro na conversão de array para URIs', { error: errorMessage });
      throw err;
    }
  }, []);

  // Comprimir e converter
  const compressAndConvert = useCallback(async (
    uri: string, 
    options: Partial<ImageCompressionOptions> = {}
  ): Promise<string> => {
    try {
      setCompressing(true);
      setError(null);
      
      logProcess('useImageBase64', 'Iniciando compressão e conversão', { 
        uri: uri.substring(0, 50) + '...',
        options 
      });
      
      const base64 = await ImageBase64Service.compressImage(uri, options);
      
      logSuccess('useImageBase64', 'Compressão e conversão concluída', { 
        size: base64.length 
      });
      
      return base64;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro na compressão', { uri, error: errorMessage });
      throw err;
    } finally {
      setCompressing(false);
    }
  }, []);

  // Validar imagem
  const validateImage = useCallback((base64: string): boolean => {
    try {
      setError(null);
      return ImageBase64Service.validateBase64(base64);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro na validação', { error: errorMessage });
      return false;
    }
  }, []);

  // Calcular tamanho
  const calculateSize = useCallback((base64: string): number => {
    try {
      setError(null);
      return ImageBase64Service.calculateBase64Size(base64);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro no cálculo de tamanho', { error: errorMessage });
      return 0;
    }
  }, []);

  // Criar dados de imagem para formulário
  const createFormImageData = useCallback(async (
    uri: string, 
    fileName: string
  ): Promise<ImageBase64Data> => {
    try {
      setConverting(true);
      setError(null);
      
      logProcess('useImageBase64', 'Criando dados de imagem para formulário', { fileName });
      
      const imageData = await ImageBase64Service.createImageBase64Data(uri, fileName);
      
      logSuccess('useImageBase64', 'Dados de imagem criados', { 
        id: imageData.id,
        fileName: imageData.fileName,
        size: imageData.size
      });
      
      return imageData;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro ao criar dados de imagem', { fileName, error: errorMessage });
      throw err;
    } finally {
      setConverting(false);
    }
  }, []);

  // Criar dados de assinatura
  const createAssinaturaData = useCallback((
    base64: string,
    clienteNome: string,
    clienteEmail: string
  ): AssinaturaBase64Data => {
    try {
      setError(null);
      
      logProcess('useImageBase64', 'Criando dados de assinatura', { 
        clienteNome,
        clienteEmail 
      });
      
      const assinaturaData = ImageBase64Service.createAssinaturaBase64Data(
        base64,
        clienteNome,
        clienteEmail
      );
      
      logSuccess('useImageBase64', 'Dados de assinatura criados', { 
        size: assinaturaData.size,
        mimeType: assinaturaData.mimeType
      });
      
      return assinaturaData;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro ao criar dados de assinatura', { error: errorMessage });
      throw err;
    }
  }, []);

  // Otimizar base64
  const optimizeBase64 = useCallback((base64: string): string => {
    try {
      setError(null);
      return ImageBase64Service.optimizeBase64(base64);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro na otimização', { error: errorMessage });
      return base64;
    }
  }, []);

  // Restaurar base64 otimizado
  const restoreBase64 = useCallback((
    optimizedBase64: string, 
    mimeType: string = 'image/jpeg'
  ): string => {
    try {
      setError(null);
      return ImageBase64Service.restoreBase64(optimizedBase64, mimeType);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      logError('useImageBase64', 'Erro na restauração', { error: errorMessage });
      return optimizedBase64;
    }
  }, []);

  return {
    // Estados
    converting,
    compressing,
    error,
    
    // Funções de conversão
    convertToBase64,
    convertToUri,
    convertArrayToBase64,
    convertArrayToUris,
    
    // Funções de compressão
    compressAndConvert,
    
    // Funções de validação
    validateImage,
    calculateSize,
    
    // Funções específicas para formulários
    createFormImageData,
    createAssinaturaData,
    
    // Funções de otimização
    optimizeBase64,
    restoreBase64,
  };
};
