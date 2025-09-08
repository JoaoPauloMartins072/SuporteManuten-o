# Exemplo de Integração Base64 - FormularioOrdem

## 📋 Modificações Necessárias

### **1. Atualizar Interface QuizResponseImage**

```typescript
// src/types/interfaces/FormularioInterfaces.ts
export interface QuizResponseImage {
  id: string;
  url?: string; // Manter para compatibilidade
  fileName: string;
  base64?: string; // NOVO: Base64 da imagem
  mimeType?: string; // NOVO: Tipo MIME
  size?: number; // NOVO: Tamanho em bytes
  uploadedAt?: string; // NOVO: Data de upload
}
```

### **2. Modificar FormularioOrdem.tsx**

```typescript
// src/components/FormularioOrdem.tsx
import { useImageBase64 } from '../hooks/useImageBase64';
import { ImageBase64Data } from '../services/imageBase64Service';

const FormularioOrdem: React.FC<FormularioOrdemProps> = ({ orderServiceId }) => {
  // ... estados existentes ...
  
  // NOVO: Hook para gerenciar imagens base64
  const { 
    convertToBase64, 
    convertToUri, 
    createFormImageData,
    converting,
    error: imageError 
  } = useImageBase64();

  // NOVO: Estado para imagens base64
  const [formImagesBase64, setFormImagesBase64] = useState<Record<number, ImageBase64Data[]>>({});

  // MODIFICADO: Função para lidar com upload de imagem
  const handleImageUpload = async (itemId: number, imageUri: string) => {
    try {
      logProcess('FormularioOrdem', 'Iniciando upload de imagem', { itemId, imageUri: imageUri.substring(0, 50) + '...' });
      
      // Converter para base64
      const imageData = await createFormImageData(imageUri, `form_${itemId}_${Date.now()}.jpg`);
      
      // Atualizar estado local
      setFormImagesBase64(prev => ({
        ...prev,
        [itemId]: [...(prev[itemId] || []), imageData]
      }));
      
      // Atualizar formData com URI para exibição
      const displayUri = convertToUri(imageData.base64);
      setFormData(prev => ({
        ...prev,
        [itemId]: {
          ...prev[itemId],
          imagens: [...(prev[itemId]?.imagens || []), {
            id: imageData.id,
            url: displayUri,
            fileName: imageData.fileName
          }]
        }
      }));
      
      logSuccess('FormularioOrdem', 'Imagem convertida para base64', { 
        itemId, 
        imageId: imageData.id,
        size: imageData.size 
      });
      
    } catch (error) {
      logError('FormularioOrdem', 'Erro ao converter imagem', { itemId, error });
      Alert.alert('Erro', 'Falha ao processar imagem. Tente novamente.');
    }
  };

  // MODIFICADO: Função para lidar com remoção de imagem
  const handleImageDelete = (itemId: number, imageUri: string) => {
    // Remover do estado base64
    setFormImagesBase64(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || []).filter(img => convertToUri(img.base64) !== imageUri)
    }));
    
    // Remover do formData
    setFormData(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        imagens: (prev[itemId]?.imagens || []).filter(img => img.url !== imageUri)
      }
    }));
  };

  // NOVO: Função para preparar dados para envio
  const prepareDataForSubmission = (itemId: number) => {
    const formItem = formData[itemId];
    const base64Images = formImagesBase64[itemId] || [];
    
    return {
      ...formItem,
      imagens: base64Images.map(img => ({
        id: img.id,
        fileName: img.fileName,
        base64: img.base64,
        mimeType: img.mimeType,
        size: img.size,
        uploadedAt: img.uploadedAt
      }))
    };
  };

  // MODIFICADO: Função para enviar resposta
  const handleSubmit = async (itemId: number) => {
    try {
      const formItem = prepareDataForSubmission(itemId);
      
      // Preparar dados para API
      const responseData = {
        orderServiceId,
        quizId: itemId,
        resposta: formItem.text || '',
        reprovacao: false,
        observacao: formItem.text || '',
        imagens: formItem.imagens || []
      };
      
      // Enviar para API (modificar para aceitar base64)
      await submitQuizResponse(responseData);
      
      // Marcar como enviado
      setSubmittedItems(prev => [...prev, itemId]);
      
      logSuccess('FormularioOrdem', 'Resposta enviada com imagens base64', { itemId });
      
    } catch (error) {
      logError('FormularioOrdem', 'Erro ao enviar resposta', { itemId, error });
      Alert.alert('Erro', 'Falha ao enviar resposta. Tente novamente.');
    }
  };

  // NOVO: Função para carregar imagens salvas (modo offline)
  const loadSavedImages = async (savedResponses: any[]) => {
    const imagesMap: Record<number, ImageBase64Data[]> = {};
    
    for (const response of savedResponses) {
      if (response.imagens && response.imagens.length > 0) {
        const base64Images: ImageBase64Data[] = [];
        
        for (const image of response.imagens) {
          if (image.base64) {
            // Imagem já está em base64
            base64Images.push({
              id: image.id,
              fileName: image.fileName,
              base64: image.base64,
              mimeType: image.mimeType || 'image/jpeg',
              size: image.size || 0,
              uploadedAt: image.uploadedAt || new Date().toISOString()
            });
          } else if (image.url) {
            // Imagem está como URL, converter para base64
            try {
              const imageData = await createFormImageData(image.url, image.fileName);
              base64Images.push(imageData);
            } catch (error) {
              logError('FormularioOrdem', 'Erro ao converter URL para base64', { imageId: image.id, error });
            }
          }
        }
        
        if (base64Images.length > 0) {
          imagesMap[response.quizId] = base64Images;
        }
      }
    }
    
    setFormImagesBase64(imagesMap);
  };

  // MODIFICADO: useEffect para carregar dados offline
  useEffect(() => {
    if (hasOfflineData && offlineData) {
      // Carregar imagens salvas
      loadSavedImages(offlineData.savedResponses || []);
    }
  }, [hasOfflineData, offlineData]);

  // ... resto do componente ...
  
  return (
    <View style={styles.container}>
      {/* Indicador de conversão */}
      {converting && (
        <View style={styles.convertingIndicator}>
          <Text>Convertendo imagem...</Text>
        </View>
      )}
      
      {/* Indicador de erro */}
      {imageError && (
        <View style={styles.errorIndicator}>
          <Text style={styles.errorText}>Erro: {imageError}</Text>
        </View>
      )}
      
      {/* ... resto da UI ... */}
    </View>
  );
};
```

### **3. Modificar quizResponseService.ts**

```typescript
// src/services/quizResponseService.ts
export const submitQuizResponse = async (response: QuizResponse): Promise<void> => {
  try {
    // Preparar dados para envio
    const responseData = {
      ...response,
      // Converter imagens para formato esperado pela API
      imagens: response.imagens?.map(img => ({
        id: img.id,
        fileName: img.fileName,
        base64: img.base64,
        mimeType: img.mimeType,
        size: img.size,
        uploadedAt: img.uploadedAt
      })) || []
    };
    
    // Enviar para API
    await api.post('/quizReportResponses/create', responseData);
    
    logSuccess('quizResponseService', 'Resposta enviada com imagens base64', { 
      orderServiceId: response.orderServiceId,
      quizId: response.quizId,
      imagesCount: response.imagens.length
    });
    
  } catch (error) {
    logError('quizResponseService', 'Erro ao enviar resposta', { error });
    throw error;
  }
};
```

### **4. Modificar offlineDownloadService.ts**

```typescript
// src/services/offlineDownloadService.ts
export const downloadOSComplete = async (orderServiceId: number): Promise<void> => {
  try {
    // ... código existente ...
    
    // NOVO: Baixar imagens e converter para base64
    const savedResponses = await fetchSavedResponses(orderServiceId);
    const responsesWithBase64 = await Promise.all(
      savedResponses.map(async (response) => {
        if (response.imagens && response.imagens.length > 0) {
          const imagesWithBase64 = await Promise.all(
            response.imagens.map(async (image) => {
              if (image.url && !image.base64) {
                // Converter URL para base64
                const base64 = await ImageBase64Service.convertUriToBase64(image.url);
                return {
                  ...image,
                  base64,
                  mimeType: ImageBase64Service.detectMimeTypeFromBase64(base64),
                  size: ImageBase64Service.calculateBase64Size(base64)
                };
              }
              return image;
            })
          );
          
          return {
            ...response,
            imagens: imagesWithBase64
          };
        }
        return response;
      })
    );
    
    // Salvar com imagens em base64
    const downloadedOSInfo: DownloadedOSInfo = {
      orderServiceId,
      orderDetails: orderDetails,
      quizData: quizData,
      savedResponses: responsesWithBase64,
      comissionamentoQuestions: comissionamentoQuestions,
      comissionamentoResponses: comissionamentoResponses,
      procedimentoQuestions: procedimentoQuestions,
      downloadedAt: new Date().toISOString(),
      version: '1.0'
    };
    
    await OfflineDownloadService.saveDownloadedOS(downloadedOSInfo);
    
  } catch (error) {
    logError('offlineDownloadService', 'Erro ao baixar OS completa', { orderServiceId, error });
    throw error;
  }
};
```

## 🎯 Benefícios da Implementação

### **1. Offline First**
- Imagens funcionam completamente offline
- Não dependem de URLs externas
- Sincronização automática quando online

### **2. Performance**
- Menos requisições HTTP
- Cache local eficiente
- Compressão automática

### **3. Confiabilidade**
- Dados sempre disponíveis
- Não há perda de imagens
- Backup automático

### **4. Escalabilidade**
- Suporte a muitas imagens
- Gerenciamento de memória
- Limpeza automática

## ⚠️ Considerações

### **1. Tamanho do Banco**
- Base64 aumenta tamanho em ~33%
- Implementar compressão agressiva
- Limpeza de imagens antigas

### **2. Performance**
- Conversão pode ser lenta
- Implementar workers se necessário
- Cache agressivo

### **3. Compatibilidade**
- Suporte a diferentes formatos
- Fallback para URLs antigas
- Migração gradual

## 🚀 Próximos Passos

1. **Implementar serviço base64** ✅
2. **Criar hook useImageBase64** ✅
3. **Modificar FormularioOrdem** (exemplo acima)
4. **Modificar Procedimento** (similar)
5. **Modificar Assinatura** (já usa base64)
6. **Atualizar serviços de API**
7. **Testes completos**
8. **Deploy gradual**

---

**Status**: 📋 Exemplo de Integração Completo  
**Próximo**: Implementar modificações reais nos componentes
