# Sistema de Imagens Base64 - Plano de Implementação

## 📋 Visão Geral

Implementar um sistema completo para salvar imagens em base64 no banco de dados, incluindo:
- Imagens das respostas dos formulários (FormularioOrdem e Procedimento)
- Assinatura do cliente na OS
- Conversão de base64 para imagem e vice-versa
- Integração com sistema offline existente

## 🎯 Objetivos

1. **Salvar imagens em base64** no banco de dados
2. **Converter base64 para imagem** para exibição
3. **Integrar com sistema offline** existente
4. **Otimizar performance** com compressão
5. **Manter compatibilidade** com sistema atual

## 📊 Análise da Estrutura Atual

### **Componentes que Usam Imagens:**

#### 1. **FormularioOrdem**
- **Componente**: `ImageUploader`
- **Dados**: `QuizResponseImage[]`
- **Estrutura atual**:
  ```typescript
  interface QuizResponseImage {
    id: string;
    url: string;
    fileName: string;
  }
  ```

#### 2. **Procedimento**
- **Componente**: `ImageUploader`
- **Dados**: `PerguntaImagem[]`
- **Estrutura atual**:
  ```typescript
  interface PerguntaImagem {
    idPergunta: number;
    imagemUri: string;
  }
  ```

#### 3. **Assinatura**
- **Componente**: `CapturaAssinatura`
- **Dados**: `assinaturaBase64: string`
- **Estrutura atual**:
  ```typescript
  interface AssinaturaData {
    ordemServicoId: number;
    clienteNome: string;
    clienteEmail: string;
    assinaturaBase64: string;
    dataAssinatura: string;
    status: 'PENDENTE' | 'ASSINADO' | 'FINALIZADO';
  }
  ```

## 🗄️ Estrutura do Banco de Dados

### **Tabelas a Modificar:**

#### 1. **Tabela: `quiz_report_responses`**
```sql
-- Adicionar coluna para imagens em base64
ALTER TABLE quiz_report_responses 
ADD COLUMN imagens_base64 TEXT;

-- Estrutura sugerida para JSON:
-- {
--   "imagens": [
--     {
--       "id": "uuid",
--       "fileName": "nome_arquivo.jpg",
--       "base64": "data:image/jpeg;base64,/9j/4AAQ...",
--       "mimeType": "image/jpeg",
--       "size": 12345,
--       "uploadedAt": "2024-12-01T10:00:00Z"
--     }
--   ]
-- }
```

#### 2. **Tabela: `order_service` (OS)**
```sql
-- Adicionar coluna para assinatura em base64
ALTER TABLE order_service 
ADD COLUMN assinatura_base64 TEXT;

-- Estrutura sugerida para JSON:
-- {
--   "assinatura": {
--     "base64": "data:image/png;base64,iVBORw0KGgo...",
--     "mimeType": "image/png",
--     "size": 54321,
--     "capturedAt": "2024-12-01T10:00:00Z",
--     "clienteNome": "João Silva",
--     "clienteEmail": "joao@email.com"
--   }
-- }
```

#### 3. **Tabela: `procedimento_responses` (se existir)**
```sql
-- Adicionar coluna para imagens em base64
ALTER TABLE procedimento_responses 
ADD COLUMN imagens_base64 TEXT;

-- Mesma estrutura JSON das imagens
```

## 🔧 Implementação Técnica

### **1. Serviço de Conversão de Imagens**

#### **Arquivo**: `src/services/imageBase64Service.ts`
```typescript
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

export class ImageBase64Service {
  // Converter URI para base64
  static async convertUriToBase64(uri: string): Promise<string>
  
  // Converter base64 para URI
  static convertBase64ToUri(base64: string): string
  
  // Comprimir imagem antes de converter
  static async compressImage(uri: string, quality: number): Promise<string>
  
  // Validar base64
  static validateBase64(base64: string): boolean
  
  // Calcular tamanho do base64
  static calculateBase64Size(base64: string): number
}
```

### **2. Hook para Gerenciamento de Imagens**

#### **Arquivo**: `src/hooks/useImageBase64.ts`
```typescript
export const useImageBase64 = () => {
  // Estados
  const [converting, setConverting] = useState(false);
  const [compressing, setCompressing] = useState(false);
  
  // Funções
  const convertToBase64 = async (uri: string): Promise<string>
  const convertToUri = (base64: string): string
  const compressAndConvert = async (uri: string): Promise<string>
  const validateImage = (base64: string): boolean
  
  return {
    converting,
    compressing,
    convertToBase64,
    convertToUri,
    compressAndConvert,
    validateImage
  };
};
```

### **3. Modificações nos Componentes**

#### **A. FormularioOrdem**
- Modificar `handleImageUpload` para converter para base64
- Salvar base64 no banco em vez de URL
- Carregar base64 e converter para URI para exibição

#### **B. Procedimento**
- Modificar `handleImageUpload` para converter para base64
- Salvar base64 no banco em vez de URI
- Carregar base64 e converter para URI para exibição

#### **C. Assinatura**
- Já usa base64, apenas ajustar para salvar no banco
- Modificar `handleFinalizarOS` para salvar na tabela OS

### **4. Modificações nos Serviços**

#### **A. quizResponseService.ts**
```typescript
// Modificar para salvar base64
export const submitQuizResponse = async (
  orderServiceId: number, 
  responses: QuizResponse[]
): Promise<void> {
  // Converter imagens para base64 antes de enviar
  const responsesWithBase64 = await Promise.all(
    responses.map(async (response) => ({
      ...response,
      imagens: await convertImagesToBase64(response.imagens)
    }))
  );
  
  // Enviar para API
  await api.post('/quizReportResponses/create', responsesWithBase64);
}
```

#### **B. responseService.ts**
```typescript
// Modificar para salvar base64
export const enviarRespostasQuiz = async (
  orderServiceId: number, 
  respostas: any[]
): Promise<void> {
  // Converter imagens para base64
  const formData = new FormData();
  // ... resto da implementação
}
```

## 📱 Interface do Usuário

### **1. Indicadores de Conversão**
- Loading durante conversão para base64
- Progress bar para compressão
- Indicador de tamanho da imagem

### **2. Validações**
- Tamanho máximo da imagem
- Tipos de arquivo permitidos
- Qualidade mínima da imagem

### **3. Feedback Visual**
- Preview da imagem antes de salvar
- Indicador de compressão aplicada
- Status de upload/salvamento

## 🔄 Fluxo de Dados

### **1. Upload de Imagem**
```
Usuário tira foto → ImageUploader → 
Converter para base64 → Comprimir se necessário → 
Salvar no estado local → Enviar para API → 
Salvar no banco como JSON
```

### **2. Carregamento de Imagem**
```
Carregar do banco → Extrair base64 do JSON → 
Converter para URI → Exibir no componente
```

### **3. Modo Offline**
```
Salvar base64 no cache local → 
Carregar do cache quando offline → 
Converter para URI para exibição
```

## ⚡ Otimizações

### **1. Compressão de Imagens**
- Reduzir qualidade para 80% por padrão
- Redimensionar para máximo 1920x1080
- Usar WebP quando possível

### **2. Cache Inteligente**
- Cache de URIs convertidas
- Limpeza automática de cache antigo
- Compressão de cache

### **3. Lazy Loading**
- Carregar imagens apenas quando necessário
- Placeholder durante carregamento
- Cache de imagens carregadas

## 🧪 Testes

### **1. Testes Unitários**
- Conversão URI ↔ Base64
- Validação de base64
- Compressão de imagens
- Cálculo de tamanho

### **2. Testes de Integração**
- Upload completo de formulário
- Salvamento no banco
- Carregamento offline
- Sincronização

### **3. Testes de Performance**
- Tempo de conversão
- Tamanho dos dados
- Uso de memória
- Responsividade da UI

## 📋 Cronograma de Implementação

### **Fase 1: Base (1-2 dias)**
1. Criar `ImageBase64Service`
2. Criar `useImageBase64` hook
3. Testes unitários básicos

### **Fase 2: Integração (2-3 dias)**
1. Modificar `FormularioOrdem`
2. Modificar `Procedimento`
3. Modificar `Assinatura`
4. Testes de integração

### **Fase 3: Otimização (1-2 dias)**
1. Implementar compressão
2. Cache inteligente
3. Lazy loading
4. Testes de performance

### **Fase 4: Testes Finais (1 dia)**
1. Testes completos
2. Testes offline
3. Ajustes finais
4. Documentação

## 🚀 Benefícios

### **1. Offline First**
- Imagens funcionam offline
- Sincronização automática
- Cache local eficiente

### **2. Performance**
- Menos requisições HTTP
- Cache inteligente
- Compressão automática

### **3. Confiabilidade**
- Dados sempre disponíveis
- Backup automático
- Sincronização robusta

### **4. Escalabilidade**
- Suporte a muitas imagens
- Gerenciamento de memória
- Limpeza automática

## ⚠️ Considerações

### **1. Tamanho do Banco**
- Base64 aumenta tamanho em ~33%
- Implementar limpeza de imagens antigas
- Compressão agressiva se necessário

### **2. Performance**
- Conversão pode ser lenta
- Implementar workers se necessário
- Cache agressivo

### **3. Compatibilidade**
- Suporte a diferentes formatos
- Fallback para URLs antigas
- Migração gradual

## 📝 Próximos Passos

1. **Aprovar plano** com a equipe
2. **Criar branch** para desenvolvimento
3. **Implementar Fase 1** (Base)
4. **Testar** conversões básicas
5. **Continuar** com fases seguintes

---

**Data**: Dezembro 2024  
**Versão**: 1.0  
**Status**: 📋 Plano Completo
