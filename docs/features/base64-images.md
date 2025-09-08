# 📸 Sistema de Imagens Base64

## 📋 Visão Geral

Este sistema implementa o armazenamento e processamento de imagens em formato base64, permitindo que fotos sejam salvas diretamente no banco de dados e convertidas de volta para exibição na interface.

## 🏗️ Arquitetura

### **Fluxo de Dados:**
```
📱 Captura da Imagem
        ↓
🔄 Conversão para Base64
        ↓
💾 Armazenamento no Banco
        ↓
🔄 Conversão para URI
        ↓
🖼️ Exibição na Interface
```

## 🔧 Componentes Principais

### **1. ImageBase64Service**

Serviço principal para conversão de imagens:

```typescript
import { ImageBase64Service } from '../services/imageBase64Service';

// Converter URI para base64
const base64Data = await ImageBase64Service.convertUriToBase64(imageUri);

// Converter base64 para URI
const displayUri = ImageBase64Service.convertBase64ToUri(base64Data);

// Comprimir imagem
const compressedData = await ImageBase64Service.compressImage(imageUri);
```

### **2. useImageBase64 Hook**

Hook customizado para gerenciar imagens base64:

```typescript
import { useImageBase64 } from '../hooks/useImageBase64';

const MyComponent = () => {
  const {
    convertToBase64,
    convertToUri,
    createFormImageData,
    convertArrayToBase64,
    convertArrayToUris,
    converting,
    error: imageError
  } = useImageBase64();

  // Usar as funções do hook
};
```

## 📊 Estrutura de Dados

### **ImageBase64Data Interface**
```typescript
interface ImageBase64Data {
  id: string;
  fileName: string;
  base64: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  compressed?: boolean;
}
```

### **Exemplo de Dados:**
```typescript
const imageData: ImageBase64Data = {
  id: "img_1234567890",
  fileName: "photo_20240908_185500.jpg",
  base64: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
  mimeType: "image/jpeg",
  size: 245760,
  width: 1920,
  height: 1080,
  compressed: true
};
```

## 🎯 Funcionalidades

### **✅ Conversão de Imagens**
- **URI → Base64**: Converte URIs de imagem para base64
- **Base64 → URI**: Converte base64 de volta para URI
- **Compressão**: Reduz tamanho das imagens
- **Validação**: Valida tipos de arquivo suportados

### **✅ Suporte Multiplataforma**
- **Web**: Usa `fetch` + `FileReader`
- **Mobile**: Usa `expo-file-system`
- **Detecção Automática**: Escolhe método baseado na plataforma

### **✅ Gerenciamento de Estado**
- **Loading States**: Estados de carregamento
- **Error Handling**: Tratamento de erros
- **Progress Tracking**: Acompanhamento de progresso

## 🚀 Como Usar

### **1. Configuração Básica**

```typescript
import { useImageBase64 } from '../hooks/useImageBase64';

const MyComponent = () => {
  const {
    convertToBase64,
    convertToUri,
    converting,
    error: imageError
  } = useImageBase64();

  const handleImageUpload = async (imageUri: string) => {
    try {
      // Converter para base64
      const base64Data = await convertToBase64(imageUri);
      
      // Salvar no estado
      setImages(prev => [...prev, base64Data]);
      
      // Converter de volta para exibição
      const displayUri = convertToUri(base64Data);
      setDisplayImages(prev => [...prev, displayUri]);
      
    } catch (error) {
      console.error('Erro ao processar imagem:', error);
    }
  };

  return (
    <View>
      {converting && <Text>Processando imagem...</Text>}
      {imageError && <Text>Erro: {imageError}</Text>}
      {/* Interface do componente */}
    </View>
  );
};
```

### **2. Múltiplas Imagens**

```typescript
const handleMultipleImages = async (imageUris: string[]) => {
  try {
    // Converter array de URIs para base64
    const base64Array = await convertArrayToBase64(imageUris);
    
    // Salvar no estado
    setImagesBase64(prev => [...prev, ...base64Array]);
    
    // Converter de volta para exibição
    const displayUris = convertArrayToUris(base64Array);
    setDisplayImages(prev => [...prev, ...displayUris]);
    
  } catch (error) {
    console.error('Erro ao processar imagens:', error);
  }
};
```

### **3. Compressão de Imagens**

```typescript
const handleImageCompression = async (imageUri: string) => {
  try {
    // Comprimir imagem
    const compressedData = await ImageBase64Service.compressImage(imageUri, {
      quality: 0.8,
      maxWidth: 1920,
      maxHeight: 1080
    });
    
    // Usar dados comprimidos
    setCompressedImage(compressedData);
    
  } catch (error) {
    console.error('Erro ao comprimir imagem:', error);
  }
};
```

## 🔧 Configuração Avançada

### **Configuração de Compressão**
```typescript
const compressionConfig = {
  quality: 0.8,        // Qualidade (0.1 - 1.0)
  maxWidth: 1920,      // Largura máxima
  maxHeight: 1080,     // Altura máxima
  format: 'jpeg'       // Formato de saída
};
```

### **Configuração de Validação**
```typescript
const validationConfig = {
  maxSize: 10 * 1024 * 1024,  // 10MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxDimensions: { width: 4000, height: 4000 }
};
```

## 📱 Implementação nos Componentes

### **FormularioOrdem**
```typescript
// Estado para imagens base64
const [formImagesBase64, setFormImagesBase64] = useState<Record<number, ImageBase64Data[]>>({});

// Upload de imagem
const handleImageUpload = async (itemId: number, imagemUri: string) => {
  try {
    const imageData = await convertToBase64(imagemUri);
    
    setFormImagesBase64(prev => ({
      ...prev,
      [itemId]: [...(prev[itemId] || []), imageData]
    }));
    
    // Converter de volta para exibição
    const displayUri = convertToUri(imageData);
    setPerguntaImagens(prev => [...prev, { idPergunta: itemId, imagemUri: displayUri }]);
    
  } catch (error) {
    console.error('Erro ao processar imagem:', error);
  }
};
```

### **Procedimento**
```typescript
// Estado para imagens base64
const [procedimentoImagesBase64, setProcedimentoImagesBase64] = useState<Record<number, ImageBase64Data[]>>({});

// Upload de imagem
const handleImageUpload = async (itemId: number, imagemUri: string) => {
  try {
    const imageData = await convertToBase64(imagemUri);
    
    setProcedimentoImagesBase64(prev => ({
      ...prev,
      [itemId]: [...(prev[itemId] || []), imageData]
    }));
    
    // Atualizar estado de exibição
    const displayUri = convertToUri(imageData);
    setPerguntaImagens(prev => [...prev, { idPergunta: itemId, imagemUri: displayUri }]);
    
  } catch (error) {
    console.error('Erro ao processar imagem:', error);
  }
};
```

### **Assinatura**
```typescript
// Estado para assinatura base64
const [assinaturaData, setAssinaturaData] = useState<AssinaturaBase64Data | null>(null);

// Processar assinatura
const handleAssinaturaChange = (base64Signature: string) => {
  try {
    const assinaturaData: AssinaturaBase64Data = {
      id: `assinatura_${Date.now()}`,
      fileName: `assinatura_${new Date().toISOString().split('T')[0]}.png`,
      base64: base64Signature,
      mimeType: 'image/png',
      size: base64Signature.length,
      width: 800,
      height: 400,
      compressed: false
    };
    
    setAssinaturaData(assinaturaData);
    
  } catch (error) {
    console.error('Erro ao processar assinatura:', error);
  }
};
```

## 🔄 Integração com API

### **Envio de Imagens Base64**
```typescript
// Preparar dados para envio
const prepareResponseData = (subItemId: number) => {
  const base64Images = formImagesBase64[subItemId] || [];
  
  return {
    orderServiceId: orderServiceId,
    quizId: subItemId,
    response: 'OK',
    observacao: formData[subItemId]?.text || '',
    imagensBase64: base64Images  // Incluir imagens base64
  };
};

// Enviar para API
const response = await submitQuizResponse(
  orderServiceId,
  quizId,
  observacao,
  false,
  'OK',
  [], // arquivosUri vazio
  base64Images // imagensBase64
);
```

## 📈 Performance

### **Otimizações Implementadas**
- **Compressão**: Reduz tamanho das imagens
- **Lazy Loading**: Carrega imagens sob demanda
- **Cache**: Armazena conversões em cache
- **Batch Processing**: Processa múltiplas imagens em lote

### **Métricas de Performance**
- **Tempo de Conversão**: < 2 segundos por imagem
- **Tamanho Comprimido**: 60-80% menor que original
- **Uso de Memória**: Otimizado com cleanup automático

## 🚨 Troubleshooting

### **Problemas Comuns**

#### **1. Erro de Conversão**
```typescript
// Verificar se a URI é válida
if (!imageUri || !imageUri.startsWith('file://')) {
  throw new Error('URI de imagem inválida');
}
```

#### **2. Imagem muito grande**
```typescript
// Comprimir antes de converter
const compressedUri = await ImageBase64Service.compressImage(imageUri);
const base64Data = await convertToBase64(compressedUri);
```

#### **3. Erro de plataforma**
```typescript
// Verificar se está na plataforma correta
import { Platform } from 'react-native';

if (Platform.OS === 'web') {
  // Usar FileReader
} else {
  // Usar expo-file-system
}
```

## 🔮 Roadmap

### **Próximas Funcionalidades**
- **Watermark**: Adicionar marca d'água nas imagens
- **OCR**: Reconhecimento de texto em imagens
- **Filtros**: Aplicar filtros nas imagens
- **Batch Upload**: Upload em lote otimizado

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0
