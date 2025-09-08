# 🔌 Endpoints da API

## 📋 Visão Geral

Este documento descreve todos os endpoints da API AllTec Mobile, incluindo parâmetros, respostas e exemplos de uso.

## 🏗️ Configuração Base

### **URL Base:**
```
https://alltec-api.ibasolutions.com.br/alltec/api
```

### **Autenticação:**
```
Authorization: Bearer <token>
Content-Type: application/json
```



### **Headers Padrão:**
```typescript
{
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'User-Agent': 'AllTec-Mobile/1.0.0'
}
```

## 🔐 Autenticação

### **POST /auth/login**
**Descrição**: Autentica usuário e retorna token de acesso

**Request:**
```typescript
{
  username: string;
  password: string;
}
```

**Response:**
```typescript
{
  token: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: number;
    username: string;
    name: string;
    email: string;
    role: string;
  };
}
```

**Exemplo:**
```typescript
const response = await api.post('/auth/login', {
  username: 'joao.silva',
  password: 'senha123'
});

const { token, user } = response.data;
```

### **POST /auth/refresh**
**Descrição**: Renova token de acesso

**Request:**
```typescript
{
  refreshToken: string;
}
```

**Response:**
```typescript
{
  token: string;
  expiresIn: number;
}
```

## 📋 Ordens de Serviço

### **GET /orderService**
**Descrição**: Lista todas as ordens de serviço

**Query Parameters:**
```typescript
{
  page?: number;        // Página (padrão: 1)
  limit?: number;       // Limite por página (padrão: 20)
  status?: string;      // Filtro por status
  technicianId?: number; // Filtro por técnico
  dateFrom?: string;    // Data início (ISO 8601)
  dateTo?: string;      // Data fim (ISO 8601)
}
```

**Response:**
```typescript
{
  data: OrdemDeServico[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

**Exemplo:**
```typescript
const response = await api.get('/orderService', {
  params: {
    page: 1,
    limit: 20,
    status: 'pending',
    technicianId: 123
  }
});

const { data: orders, pagination } = response.data;
```

### **GET /orderService/{id}**
**Descrição**: Busca detalhes de uma ordem de serviço

**Path Parameters:**
```typescript
{
  id: number; // ID da ordem de serviço
}
```

**Response:**
```typescript
{
  id: number;
  numeroOrdemServico: string;
  nomeCliente: string;
  endereco: string;
  telefone: string;
  email: string;
  status: string;
  data: string;
  protocolo: string;
  observacoes?: string;
  tecnico: {
    id: number;
    nome: string;
    telefone: string;
  };
  equipamentos: Equipamento[];
  servicos: Servico[];
}
```

**Exemplo:**
```typescript
const response = await api.get(`/orderService/${orderId}`);
const order = response.data;
```

## 📝 Formulários

### **GET /quiz/formulario**
**Descrição**: Busca perguntas do formulário de ordem

**Response:**
```typescript
{
  items: Array<{
    id: number;
    pergunta: string;
    tipo: string;
    obrigatorio: boolean;
    opcoes?: string[];
  }>;
  resultado: string;
}
```

**Exemplo:**
```typescript
const response = await api.get('/quiz/formulario');
const { items: questions } = response.data;
```

### **GET /quiz/procedimento**
**Descrição**: Busca perguntas dos procedimentos

**Response:**
```typescript
{
  items: Array<{
    id: number;
    idPai: number;
    pergunta: string;
    tipo: string;
    obrigatorio: boolean;
    opcoes?: string[];
  }>;
}
```

### **GET /quiz/comissionamento**
**Descrição**: Busca perguntas do comissionamento

**Response:**
```typescript
{
  items: Array<{
    id: number;
    pergunta: string;
    tipo: string;
    obrigatorio: boolean;
    opcoes?: string[];
  }>;
}
```

## 📤 Respostas

### **POST /quizResponse/create**
**Descrição**: Cria nova resposta de quiz

**Request (JSON):**
```typescript
{
  OrderServiceId: number;
  QuizId: number;
  Observacao: string;
  Reprovacao: boolean;
  Response: string;
  ImagensBase64?: Array<{
    id: string;
    fileName: string;
    base64: string;
    mimeType: string;
    size: number;
  }>;
}
```

**Request (FormData):**
```typescript
{
  OrderServiceId: number;
  QuizId: number;
  Observacao: string;
  Reprovacao: boolean;
  Response: string;
  Arquivos: File[]; // Arquivos de imagem
}
```

**Response:**
```typescript
{
  id: number;
  orderServiceId: number;
  quizId: number;
  observacao: string;
  reprovacao: boolean;
  response: string;
  createdAt: string;
  updatedAt: string;
}
```

**Exemplo (JSON):**
```typescript
const response = await api.post('/quizResponse/create', {
  OrderServiceId: 123,
  QuizId: 456,
  Observacao: 'Observação da resposta',
  Reprovacao: false,
  Response: 'OK',
  ImagensBase64: [
    {
      id: 'img_123',
      fileName: 'photo.jpg',
      base64: 'data:image/jpeg;base64,/9j/4AAQ...',
      mimeType: 'image/jpeg',
      size: 245760
    }
  ]
});
```

**Exemplo (FormData):**
```typescript
const formData = new FormData();
formData.append('OrderServiceId', '123');
formData.append('QuizId', '456');
formData.append('Observacao', 'Observação da resposta');
formData.append('Reprovacao', 'false');
formData.append('Response', 'OK');

// Adicionar arquivos
images.forEach((image, index) => {
  formData.append('Arquivos', {
    uri: image.uri,
    type: image.mimeType,
    name: image.fileName
  } as any);
});

const response = await api.post('/quizResponse/create', formData, {
  headers: {
    'Content-Type': 'multipart/form-data'
  }
});
```

### **GET /quizResponse/searchOrderService**
**Descrição**: Busca respostas por ordem de serviço

**Query Parameters:**
```typescript
{
  orderServiceId: number; // ID da ordem de serviço
}
```

**Response:**
```typescript
Array<{
  id: number;
  orderServiceId: number;
  quizId: number;
  observacao: string;
  reprovacao: boolean;
  response: string;
  createdAt: string;
  updatedAt: string;
  imagens: Array<{
    id: number;
    uri: string;
    mimeType: string;
    fileSize: number;
  }>;
}>
```

**Exemplo:**
```typescript
const response = await api.get('/quizResponse/searchOrderService', {
  params: { orderServiceId: 123 }
});

const responses = response.data;
```

## 🖼️ Imagens

### **GET /quiz/image/{id}**
**Descrição**: Busca URL de imagem por ID

**Path Parameters:**
```typescript
{
  id: string; // ID da imagem
}
```

**Response:**
```typescript
{
  id: string;
  url: string;
  mimeType: string;
  fileSize: number;
  width: number;
  height: number;
}
```

**Exemplo:**
```typescript
const response = await api.get(`/quiz/image/${imageId}`);
const { url } = response.data;
```

### **POST /quiz/image/upload**
**Descrição**: Upload de imagem

**Request (FormData):**
```typescript
{
  file: File; // Arquivo de imagem
  orderServiceId: number;
  quizId: number;
}
```

**Response:**
```typescript
{
  id: string;
  url: string;
  mimeType: string;
  fileSize: number;
  width: number;
  height: number;
}
```

## 👤 Usuário

### **GET /user/profile**
**Descrição**: Busca perfil do usuário logado

**Response:**
```typescript
{
  id: number;
  username: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}
```

### **PUT /user/profile**
**Descrição**: Atualiza perfil do usuário

**Request:**
```typescript
{
  name?: string;
  email?: string;
  phone?: string;
}
```

**Response:**
```typescript
{
  id: number;
  username: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  updatedAt: string;
}
```

## 🔄 Sincronização

### **POST /sync/upload**
**Descrição**: Upload de dados offline

**Request:**
```typescript
{
  orderServiceId: number;
  data: {
    forms: any[];
    responses: any[];
    images: any[];
  };
  timestamp: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  syncedCount: number;
  errorCount: number;
  errors: Array<{
    itemId: number;
    error: string;
  }>;
}
```

### **GET /sync/download**
**Descrição**: Download de dados atualizados

**Query Parameters:**
```typescript
{
  lastSync?: string; // Timestamp da última sincronização
}
```

**Response:**
```typescript
{
  forms: any[];
  responses: any[];
  images: any[];
  timestamp: string;
}
```

## 📊 Relatórios

### **GET /reports/orders**
**Descrição**: Relatório de ordens de serviço

**Query Parameters:**
```typescript
{
  dateFrom: string;
  dateTo: string;
  technicianId?: number;
  status?: string;
  format?: 'json' | 'pdf' | 'excel';
}
```

**Response:**
```typescript
{
  data: Array<{
    id: number;
    numeroOrdemServico: string;
    nomeCliente: string;
    status: string;
    data: string;
    tecnico: string;
    valor: number;
  }>;
  summary: {
    total: number;
    completed: number;
    pending: number;
    cancelled: number;
    totalValue: number;
  };
}
```

## 🚨 Códigos de Erro

### **HTTP Status Codes:**
- **200**: Sucesso
- **201**: Criado com sucesso
- **400**: Bad Request - Dados inválidos
- **401**: Unauthorized - Token inválido
- **403**: Forbidden - Sem permissão
- **404**: Not Found - Recurso não encontrado
- **422**: Unprocessable Entity - Erro de validação
- **500**: Internal Server Error - Erro interno

### **Códigos de Erro Específicos:**
```typescript
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados de validação inválidos",
    "details": {
      "field": "email",
      "message": "Email inválido"
    }
  }
}
```

## 🔧 Configuração

### **Timeout:**
```typescript
const api = axios.create({
  timeout: 30000, // 30 segundos
});
```

### **Retry:**
```typescript
const retryConfig = {
  retries: 3,
  retryDelay: 1000,
  retryCondition: (error) => {
    return error.response?.status >= 500;
  }
};
```

### **Interceptors:**
```typescript
// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirecionar para login
      clearToken();
      redirectToLogin();
    }
    return Promise.reject(error);
  }
);
```

## 📱 Exemplos de Uso

### **Fluxo Completo de Resposta:**
```typescript
// 1. Buscar perguntas
const questionsResponse = await api.get('/quiz/formulario');
const questions = questionsResponse.data.items;

// 2. Preparar resposta
const responseData = {
  OrderServiceId: 123,
  QuizId: 456,
  Observacao: 'Observação da resposta',
  Reprovacao: false,
  Response: 'OK',
  ImagensBase64: [
    {
      id: 'img_123',
      fileName: 'photo.jpg',
      base64: 'data:image/jpeg;base64,/9j/4AAQ...',
      mimeType: 'image/jpeg',
      size: 245760
    }
  ]
};

// 3. Enviar resposta
const response = await api.post('/quizResponse/create', responseData);

// 4. Verificar sucesso
if (response.status === 201) {
  console.log('Resposta enviada com sucesso!');
}
```

### **Upload de Imagem:**
```typescript
const uploadImage = async (imageUri: string, orderServiceId: number, quizId: number) => {
  const formData = new FormData();
  
  formData.append('file', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'photo.jpg'
  } as any);
  
  formData.append('orderServiceId', orderServiceId.toString());
  formData.append('quizId', quizId.toString());
  
  const response = await api.post('/quiz/image/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  
  return response.data;
};
```

---

**Última atualização**: 08/09/2025
**Versão**: 1.0.0
