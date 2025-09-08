# Sistema de Logging Inteligente - React Native

## Visão Geral

Este sistema de logging foi desenvolvido para fornecer controle granular sobre os logs da aplicação, permitindo que desenvolvedores ativem/desativem logs específicos em tempo real, sem necessidade de recompilação.

## Características Principais

### 🎯 **Controle Granular**
- **Logs por Módulo**: Controle independente para cada área da aplicação
- **Subcategorias**: Controle fino dentro de cada módulo (ex: tokens, login, permissões)
- **Ambientes**: Configurações automáticas para dev, prod e test

### 🔧 **Configuração em Tempo Real**
- **Painel de Controle**: Interface visual para gerenciar logs
- **Mudanças Instantâneas**: Ativação/desativação sem reiniciar o app
- **Persistência**: Configurações mantidas durante a sessão

### 📊 **Logs Estruturados**
- **Timestamps**: Cada log inclui timestamp ISO
- **Emojis**: Identificação visual rápida do tipo de log
- **Objetos Formatados**: Dados estruturados com níveis de detalhe
- **Categorização**: Logs organizados por tipo (info, success, warning, error)

## Estrutura do Sistema

### 1. **Configuração Centralizada** (`src/config/loggingConfig.ts`)
```typescript
interface LoggingConfig {
  general: boolean;           // Logs gerais do sistema
  offline: {                  // Sistema offline
    database: boolean;
    images: boolean;
    sync: boolean;
    hook: boolean;
  };
  auth: {                     // Autenticação
    token: boolean;           // ← Desativado por padrão
    login: boolean;
    permissions: boolean;
  };
  api: {                      // API
    requests: boolean;
    responses: boolean;        // ← Desativado por padrão
    errors: boolean;
  };
  // ... outras categorias
}
```

### 2. **Gerenciador de Logs** (`LoggingManager`)
- **Singleton Pattern**: Instância única global
- **Detecção Automática**: Ambiente detectado automaticamente
- **Métodos de Controle**: Ativar/desativar categorias e subcategorias

### 3. **Painel de Controle** (`LoggingControlPanel`)
- **Interface Visual**: Modal com abas organizadas
- **Controles Intuitivos**: Switches para cada categoria
- **Configuração de Ambiente**: Botões para dev/prod/test
- **Reset**: Voltar à configuração padrão

## Como Usar

### Acesso ao Painel de Controle
1. **Via OfflineStatusBar**: Toque no botão 📊 (azul)
2. **Programaticamente**: Importe `loggingManager` e use seus métodos

### Controle de Logs Específicos

#### Desativar Logs de Token (Recomendado para Desenvolvimento)
```typescript
import { loggingManager } from '../config/loggingConfig';

// Desativar logs de token
loggingManager.toggleSubCategory('auth', 'token', false);

// Verificar se está ativo
const isTokenLoggingActive = loggingManager.isSubCategoryEnabled('auth', 'token');
```

### **🆕 AppLogger - Sistema de Logging Profissional**

#### **Uso Direto do AppLogger:**
```typescript
import { logForm, logSuccess, logError, logWarning, logCache } from '../utils/logging/logger';

// Logs de formulário
logForm('form_submitted', 'formulario_ordem', {
  formId: '123',
  timestamp: Date.now(),
  userId: 'user456'
});

// Logs de sucesso
logSuccess('FormularioOrdem', 'Formulário enviado com sucesso', {
  formId: '123',
  timestamp: Date.now()
});

// Logs de erro
logError('FormularioOrdem', 'Erro na validação', {
  error: error.message,
  field: 'email',
  timestamp: Date.now()
});

// Logs de cache
logCache('cache_hit', 'smart_cache', {
  key: 'user_profile',
  timestamp: Date.now()
});
```

#### Ativar/Desativar Módulos Completos
```typescript
// Desativar todos os logs de navegação
loggingManager.toggleCategory('navigation', false);

// Ativar logs de formulários
loggingManager.toggleCategory('forms', true);
```

#### Configuração por Ambiente
```typescript
// Configurar para desenvolvimento (logs verbosos)
loggingManager.setEnvironment('dev');

// Configurar para produção (apenas erros)
loggingManager.setEnvironment('prod');

// Configurar para testes (mínimo)
loggingManager.setEnvironment('test');
```

### Uso nos Serviços

#### Exemplo: Database Offline
```typescript
import { shouldLogSubCategory } from '../config/loggingConfig';

class OfflineDatabase {
  private log(message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    // Só loga se a categoria estiver ativa
    if (!shouldLogSubCategory('offline', 'database')) return;
    
    const timestamp = new Date().toISOString();
    const prefix = `[OfflineDatabase] [${timestamp}]`;
    
    // Log estruturado com emojis
    switch (type) {
      case 'success':
        console.log(`✅ ${prefix} ${message}`, data || '');
        break;
      case 'error':
        console.error(`❌ ${prefix} ${message}`, data || '');
        break;
      // ... outros tipos
    }
  }
}
```

## Configurações Padrão

### 🚀 **Desenvolvimento** (`DEV_LOGGING_CONFIG`)
- **Tokens**: ✅ Ativado
- **API Responses**: ✅ Ativado  
- **Navegação**: ✅ Ativado
- **Nível de Detalhe**: Detailed
- **Timestamps**: ✅ Ativado
- **Emojis**: ✅ Ativado

### 🏭 **Produção** (`PROD_LOGGING_CONFIG`)
- **Tokens**: ❌ Desativado
- **API Responses**: ❌ Desativado
- **Navegação**: ❌ Desativado
- **Nível de Detalhe**: Minimal
- **Timestamps**: ❌ Desativado
- **Emojis**: ❌ Desativado
- **Apenas Erros**: ✅ Ativado

### 🧪 **Testes** (`TEST_LOGGING_CONFIG`)
- **Tokens**: ❌ Desativado
- **API Responses**: ❌ Desativado
- **Nível de Detalhe**: Minimal
- **Apenas Erros**: ✅ Ativado

## Casos de Uso Comuns

### 1. **Desenvolvimento de Formulários**
```typescript
// Ativar apenas logs relevantes
loggingManager.toggleCategory('forms', true);
loggingManager.toggleCategory('offline', true);
loggingManager.toggleSubCategory('auth', 'token', false);  // Não precisa de tokens
loggingManager.toggleCategory('navigation', false);         // Não precisa de navegação
```

### 2. **Debug de Sincronização**
```typescript
// Focar na sincronização
loggingManager.toggleCategory('sync', true);
loggingManager.toggleSubCategory('offline', 'sync', true);
loggingManager.toggleCategory('forms', false);              // Desativar outros
```

### 3. **Teste de Performance**
```typescript
// Configuração mínima
loggingManager.setEnvironment('test');
// ou manualmente
loggingManager.toggleCategory('general', false);
loggingManager.toggleCategory('offline', false);
loggingManager.toggleCategory('auth', false);
```

## Integração com Sistema Offline

O sistema de logging está integrado com o sistema offline:

- **OfflineStatusBar**: Botão 📊 para abrir painel de logs
- **useOfflineMode**: Hook com controle de debug
- **Serviços Offline**: Logs categorizados por módulo

## Benefícios

### 🎯 **Produtividade**
- **Debug Focado**: Ativar apenas logs relevantes para o trabalho atual
- **Sem Ruído**: Eliminar logs desnecessários (ex: tokens quando trabalhando em formulários)
- **Configuração Rápida**: Mudanças em tempo real sem recompilação

### 🔍 **Debugging Eficiente**
- **Logs Estruturados**: Informações organizadas e legíveis
- **Timestamps**: Rastreamento temporal preciso
- **Categorização**: Identificação rápida da origem dos logs

### 🚀 **Performance**
- **Logs Condicionais**: Só executam quando necessário
- **Configuração por Ambiente**: Otimizado para cada contexto
- **Controle Granular**: Evitar logs desnecessários em produção

## Próximos Passos

### 🔮 **Funcionalidades Futuras**
- **Persistência**: Salvar configurações entre sessões
- **Perfis**: Configurações pré-definidas para diferentes tipos de trabalho
- **Filtros Avançados**: Regex e condições complexas
- **Exportação**: Salvar logs em arquivo para análise

### 🛠️ **Melhorias Técnicas**
- **WebSocket**: Sincronização em tempo real entre dispositivos
- **API**: Endpoint para configuração remota
- **Métricas**: Estatísticas de uso dos logs
- **Integração**: Conectar com ferramentas de monitoramento

## Troubleshooting

### Problema: Logs não aparecem
**Solução**: Verificar se a categoria está ativa no painel de controle

### Problema: Muitos logs de token
**Solução**: Desativar `auth.token` no painel de controle

### Problema: Performance lenta
**Solução**: Usar configuração de produção ou desativar categorias desnecessárias

### Problema: Painel não abre
**Solução**: Verificar se o componente está importado corretamente

## Conclusão

Este sistema de logging fornece controle total sobre a verbosidade da aplicação, permitindo que desenvolvedores foquem apenas nas informações relevantes para seu trabalho atual. A integração com o sistema offline e a interface visual tornam o gerenciamento de logs intuitivo e eficiente.

**Dica**: Use o painel de controle para criar configurações específicas para cada tipo de trabalho (formulários, sincronização, autenticação, etc.) e maximize sua produtividade!
