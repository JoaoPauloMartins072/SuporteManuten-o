# Implementação Base64 - Estrutura Real do Projeto

## 📊 **Estrutura Atual Identificada**

### **Tabelas do Banco:**
1. **`answers`** - Respostas dos formulários
2. **`attachments`** - Anexos/imagens (atualmente `file_path`)

### **Endpoints da API:**
1. **`/quizResponse/create`** - FormularioOrdem
2. **`/quizReportResponses/create`** - Respostas do quiz
3. **`/orderServiceResponse/create`** - Comissionamento

### **Sistema Atual:**
- Usa **FormData** com `multipart/form-data`
- Imagens salvas como **arquivos locais**
- **Não usa base64** atualmente

## 🎯 **Plano de Implementação Base64**

### **1. Modificar Schema do Banco**

```sql
-- Adicionar coluna para base64 na tabela attachments
ALTER TABLE attachments ADD COLUMN base64_data TEXT;

-- Estrutura JSON para base64:
-- {
--   "base64": "data:image/jpeg;base64,/9j/4AAQ...",
--   "mimeType": "image/jpeg",
--   "size": 12345,
--   "compressed": true
-- }
```

### **2. Modificar Serviços de API**

#### **A. quizResponseService.ts**
```typescript
export const submitQuizResponse = async (
  orderServiceId: number,
  quizId: number,
  observacao: string,
  reprovacao: boolean,
  responseValue: string,
  imagensBase64: ImageBase64Data[] // ← NOVO: Receber base64
): Promise<void> => {
  try {
    // Preparar dados para API
    const responseData = {
      OrderServiceId: orderServiceId,
      QuizId: quizId,
      Observacao: observacao,
      Reprovacao: reprovacao,
      Response: responseValue,
      Imagens: imagensBase64.map(img => ({
        id: img.id,
        fileName: img.fileName,
        base64: img.base64,
        mimeType: img.mimeType,
        size: img.size
      }))
    };

    // Enviar como JSON (não FormData)
    const apiResponse = await api.post('quizResponse/create', responseData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('Dados enviados com sucesso:', apiResponse.data);
  } catch (error) {
    console.error('Erro ao enviar dados:', error);
    throw new Error('Falha ao enviar os dados ao servidor');
  }
};
```

#### **B. responseService.ts**
```typescript
export const enviarRespostasQuiz = async (orderServiceId: number, respostas: any[]): Promise<void> => {
  try {
    for (const resposta of respostas) {
      const responseData = {
        OrderServiceId: orderServiceId,
        QuizReportId: resposta.quizReportId,
        Observacao: resposta.observacao || '',
        Imagens: resposta.imagensBase64 || [] // ← NOVO: Base64
      };

      const response = await api.post('/quizReportResponses/create', responseData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Dados enviados com sucesso:', response.data);
    }
  } catch (error) {
    console.error('Erro ao enviar respostas do quiz:', error);
    throw error;
  }
};
```

### **3. Modificar Componentes**

#### **A. FormularioOrdem.tsx**
```typescript
const FormularioOrdem: React.FC<FormularioOrdemProps> = ({ orderServiceId }) => {
  const { convertToBase64, createFormImageData } = useImageBase64();
  const [formImagesBase64, setFormImagesBase64] = useState<Record<number, ImageBase64Data[]>>({});

  // NOVO: Upload de imagem com base64
  const handleImageUpload = async (itemId: number, imageUri: string) => {
    try {
      // Converter para base64
      const imageData = await createFormImageData(imageUri, `form_${itemId}_${Date.now()}.jpg`);
      
      // Salvar no estado
      setFormImagesBase64(prev => ({
        ...prev,
        [itemId]: [...(prev[itemId] || []), imageData]
      }));
      
      // Atualizar UI com URI para exibição
      const displayUri = ImageBase64Service.convertBase64ToUri(imageData.base64);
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
      
    } catch (error) {
      console.error('Erro ao converter imagem:', error);
      Alert.alert('Erro', 'Falha ao processar imagem');
    }
  };

  // NOVO: Envio com base64
  const handleSubmit = async (itemId: number) => {
    try {
      const formItem = formData[itemId];
      const base64Images = formImagesBase64[itemId] || [];
      
      await submitQuizResponse(
        orderServiceId,
        itemId,
        formItem.text || '',
        false,
        formItem.text || '',
        base64Images // ← Enviar base64
      );
      
      setSubmittedItems(prev => [...prev, itemId]);
    } catch (error) {
      console.error('Erro ao enviar:', error);
      Alert.alert('Erro', 'Falha ao enviar resposta');
    }
  };

  // ... resto do componente
};
```

#### **B. Procedimento.tsx**
```typescript
const Procedimento: React.FC<ProcedimentoProps> = ({ orderServiceId }) => {
  const { convertToBase64, createFormImageData } = useImageBase64();
  const [procedimentoImagesBase64, setProcedimentoImagesBase64] = useState<Record<number, ImageBase64Data[]>>({});

  // NOVO: Upload de imagem com base64
  const handleImageUpload = async (itemId: number, imageUri: string) => {
    try {
      const imageData = await createFormImageData(imageUri, `proc_${itemId}_${Date.now()}.jpg`);
      
      setProcedimentoImagesBase64(prev => ({
        ...prev,
        [itemId]: [...(prev[itemId] || []), imageData]
      }));
      
      // Atualizar UI
      const displayUri = ImageBase64Service.convertBase64ToUri(imageData.base64);
      setPerguntaImagens(prev => [
        ...prev,
        { idPergunta: itemId, imagemUri: displayUri }
      ]);
      
    } catch (error) {
      console.error('Erro ao converter imagem:', error);
    }
  };

  // ... resto do componente
};
```

### **4. Modificar Sistema Offline**

#### **A. offlineDownloadService.ts**
```typescript
export const downloadOSComplete = async (orderServiceId: number): Promise<void> => {
  try {
    // ... código existente ...
    
    // NOVO: Converter imagens para base64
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
    
    // Salvar com base64
    const downloadedOSInfo: DownloadedOSInfo = {
      orderServiceId,
      orderDetails,
      quizData,
      savedResponses: responsesWithBase64, // ← Com base64
      comissionamentoQuestions,
      comissionamentoResponses,
      procedimentoQuestions,
      downloadedAt: new Date().toISOString(),
      version: '1.0'
    };
    
    await OfflineDownloadService.saveDownloadedOS(downloadedOSInfo);
    
  } catch (error) {
    console.error('Erro ao baixar OS:', error);
    throw error;
  }
};
```

## 🔄 **Fluxo Completo Base64**

### **1. Upload de Imagem:**
```
Usuário tira foto → ImageUploader → 
Converter para base64 → Comprimir → 
Salvar no estado local → Exibir na UI
```

### **2. Envio para API:**
```
Preparar dados → Incluir base64 → 
Enviar como JSON → Salvar no banco
```

### **3. Carregamento Offline:**
```
Buscar do banco → Extrair base64 → 
Converter para URI → Exibir na UI
```

### **4. Sincronização:**
```
Salvar base64 no cache → 
Sincronizar quando online → 
Manter dados offline
```

## ✅ **Benefícios da Implementação**

1. **Offline First**: Imagens funcionam completamente offline
2. **Performance**: Menos requisições HTTP, cache eficiente
3. **Confiabilidade**: Dados sempre disponíveis
4. **Escalabilidade**: Suporte a muitas imagens
5. **Compatibilidade**: Funciona com sistema atual

## 🚀 **Próximos Passos**

1. **Implementar ImageBase64Service** ✅
2. **Criar useImageBase64 hook** ✅
3. **Modificar FormularioOrdem** (próximo)
4. **Modificar Procedimento** (próximo)
5. **Atualizar serviços de API** (próximo)
6. **Testar sistema completo** (próximo)

---

**Status**: 📋 Plano Atualizado com Estrutura Real  
**Próximo**: Implementar modificações nos componentes
