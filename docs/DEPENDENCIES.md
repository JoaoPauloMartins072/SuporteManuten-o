# Dependências Externas - AllTec Mobile

## 📦 Bibliotecas Principais

### React Native Core
- **react-native**: Framework principal
- **react**: Biblioteca base
- **@types/react**: Tipos TypeScript para React

### Navegação
- **@react-navigation/native**: Navegação principal
- **@react-navigation/stack**: Navegação em stack
- **@react-navigation/bottom-tabs**: Navegação por abas

### Estado e Context
- **@react-native-async-storage/async-storage**: Armazenamento local
- **react-native-context**: Gerenciamento de contexto

### Imagens e Câmera
- **expo-camera**: Captura de fotos
- **expo-image-picker**: Seleção de imagens
- **expo-file-system**: Manipulação de arquivos
- **react-native-image-crop-picker**: Edição de imagens

### Rede e API
- **axios**: Cliente HTTP
- **@react-native-community/netinfo**: Detecção de conectividade

### UI e Componentes
- **react-native-elements**: Componentes UI
- **react-native-vector-icons**: Ícones
- **react-native-paper**: Componentes Material Design
- **react-native-signature-pad**: Captura de assinaturas

### Utilitários
- **date-fns**: Manipulação de datas
- **uuid**: Geração de IDs únicos
- **mime**: Detecção de tipos MIME

---

## 🌐 APIs e Endpoints

### Autenticação
- **POST** `/auth/login` - Login do usuário
- **POST** `/auth/refresh` - Refresh do token
- **POST** `/auth/logout` - Logout do usuário

### Ordem de Serviço
- **GET** `/orderService/agendadas` - Lista de OS agendadas
- **GET** `/orderService/{id}` - Detalhes da OS
- **POST** `/orderService/finalizar` - Finalizar OS

### Quiz e Formulários
- **GET** `/quiz/questions` - Perguntas do quiz
- **POST** `/quizResponse/create` - Enviar resposta do quiz
- **GET** `/quizReportResponses/{orderServiceId}` - Respostas salvas

### Procedimentos
- **GET** `/procedimento/questions` - Perguntas de procedimento
- **POST** `/quizReportResponses/create` - Enviar procedimento

### Comissionamento
- **GET** `/comissionamento/questions` - Checklist de comissionamento
- **POST** `/orderServiceResponse/create` - Enviar comissionamento

### Imagens
- **POST** `/storage/upload` - Upload de imagem
- **GET** `/storage/image/{id}` - Download de imagem
- **POST** `/assinatura/create` - Upload de assinatura

---

## 🔧 Configurações de Ambiente

### URLs de API
```typescript
// Desenvolvimento Local
baseURL: 'https://localhost:7210/api'

// Desenvolvimento (Ngrok)
baseURL: 'https://{ngrok-url}.ngrok-free.app/api'

// Produção
baseURL: 'https://alltec-api.ibasolutions.com.br/alltec/api'
```

### Configurações de Timeout
```typescript
timeout: 60000 // 60 segundos
```

### Configurações de Imagem
```typescript
DEFAULT_COMPRESSION: {
  quality: 0.8,
  maxWidth: 1920,
  maxHeight: 1080,
  format: 'jpeg'
}
```

### Configurações de Cache
```typescript
CACHE_TTL: 3600000 // 1 hora
MAX_CACHE_SIZE: 100 * 1024 * 1024 // 100MB
```

---

## 🔐 Autenticação e Segurança

### Headers Obrigatórios
```typescript
headers: {
  'Authorization': 'Bearer {token}',
  'Content-Type': 'application/json'
}
```

### Para Upload de Arquivos
```typescript
headers: {
  'Authorization': 'Bearer {token}',
  'Content-Type': 'multipart/form-data'
}
```

### Gerenciamento de Token
- Token armazenado em AsyncStorage
- Refresh automático quando expira
- Logout automático se refresh falhar

---

## 📱 Configurações de Plataforma

### Android
- **Target SDK**: 33
- **Min SDK**: 21
- **Permissions**: CAMERA, WRITE_EXTERNAL_STORAGE, INTERNET

### iOS
- **Target**: iOS 11.0+
- **Permissions**: Camera, Photo Library

### Web
- **Compatibilidade**: Chrome, Firefox, Safari
- **Local Storage**: Para cache offline
- **File API**: Para upload de arquivos

---

## 🗄️ Banco de Dados Local

### SQLite (Mobile)
- Armazenamento de dados offline
- Cache de respostas
- Fila de sincronização

### Local Storage (Web)
- Armazenamento de dados offline
- Cache de imagens
- Configurações do usuário

---

## 📊 Monitoramento e Logs

### Níveis de Log
- **DEBUG**: Informações detalhadas
- **INFO**: Informações gerais
- **WARN**: Avisos
- **ERROR**: Erros críticos

### Serviços de Log
- **Console**: Para desenvolvimento
- **Remote Logging**: Para produção (futuro)

---

## 🔄 Sincronização

### Estratégia de Sincronização
- **Pull**: Buscar dados do servidor
- **Push**: Enviar dados para o servidor
- **Conflict Resolution**: Priorizar dados do servidor

### Fila de Sincronização
- **FIFO**: First In, First Out
- **Retry**: Tentativas automáticas
- **Exponential Backoff**: Intervalo crescente entre tentativas

---

## 🖼️ Processamento de Imagens

### Formatos Suportados
- **JPEG**: Para fotos
- **PNG**: Para assinaturas e imagens com transparência
- **WebP**: Para otimização (futuro)

### Compressão
- **Qualidade**: 0.8 (80%)
- **Resolução**: Máximo 1920x1080
- **Formato**: JPEG para fotos, PNG para assinaturas

### Conversão
- **URI → Base64**: Para processamento interno
- **Base64 → Blob**: Para envio ao servidor
- **Blob → URL**: Para exibição

---

## 📡 Conectividade

### Detecção de Rede
- **WiFi**: Conexão rápida
- **Cellular**: Conexão móvel
- **Offline**: Sem conexão

### Estratégias Offline
- **Cache First**: Usar cache quando offline
- **Network First**: Tentar rede primeiro
- **Stale While Revalidate**: Usar cache e atualizar em background

---

## 🔧 Ferramentas de Desenvolvimento

### Debug
- **React Native Debugger**: Debug de componentes
- **Flipper**: Debug de rede e estado
- **Chrome DevTools**: Debug de JavaScript

### Testes
- **Jest**: Testes unitários
- **Detox**: Testes E2E (futuro)

### Build
- **Metro**: Bundler do React Native
- **EAS Build**: Build para produção
- **Fastlane**: Automação de deploy

---

## 📋 Checklist de Dependências

### Antes de Atualizar
- [ ] Verificar breaking changes
- [ ] Testar em ambiente de desenvolvimento
- [ ] Verificar compatibilidade com outras libs
- [ ] Atualizar tipos TypeScript se necessário
- [ ] Testar funcionalidades críticas

### Antes de Adicionar Nova Dependência
- [ ] Verificar se é necessária
- [ ] Verificar tamanho do bundle
- [ ] Verificar licença
- [ ] Verificar manutenção ativa
- [ ] Verificar compatibilidade com React Native
- [ ] Testar funcionalidade completa

### Antes de Remover Dependência
- [ ] Verificar se não é usada em outro lugar
- [ ] Remover imports
- [ ] Remover configurações
- [ ] Testar funcionalidades afetadas
- [ ] Atualizar documentação

---

## 🚨 Dependências Críticas

### ⚠️ NÃO ATUALIZAR SEM CUIDADO
1. **react-native**: Versão base do framework
2. **axios**: Cliente HTTP principal
3. **@react-native-async-storage/async-storage**: Armazenamento local
4. **expo-camera**: Captura de imagens
5. **react-native-signature-pad**: Assinaturas

### ✅ SEMPRE TESTAR APÓS ATUALIZAÇÃO
1. Autenticação e login
2. Captura e envio de imagens
3. Modo offline
4. Sincronização de dados
5. Assinaturas
6. Download de OS

---

## 📚 Documentação de Referência

### Oficial
- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)

### Comunidade
- [React Native Community](https://github.com/react-native-community)
- [Expo Community](https://forums.expo.dev/)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/react-native)

### Específicas do Projeto
- `docs/BUSINESS_RULES.md` - Regras de negócio
- `docs/CRITICAL_FLOWS.md` - Fluxos críticos
- `docs/LOGGING_RULES.md` - Regras de logging
