# 🚀 Sistema Offline para Formulários

Este sistema permite que os técnicos preencham formulários mesmo sem conexão com a internet, salvando dados e imagens localmente para sincronização posterior.

## ✨ Funcionalidades

- **Armazenamento Offline**: Dados e imagens são salvos localmente usando SQLite e FileSystem
- **Sincronização Automática**: Dados são enviados automaticamente quando a conexão é restaurada
- **Detecção de Rede**: Monitora status da conexão em tempo real
- **Fila de Sincronização**: Gerencia dados pendentes de envio
- **Compressão de Imagens**: Otimiza espaço de armazenamento
- **Retry Inteligente**: Tenta sincronizar novamente em caso de falha

## 🏗️ Arquitetura

```
src/
├── services/
│   ├── offlineDatabase.ts      # Banco SQLite para dados offline
│   ├── syncService.ts          # Serviço de sincronização
│   └── offlineImageService.ts  # Gerenciamento de imagens offline
├── hooks/
│   └── useOfflineMode.ts       # Hook para gerenciar estado offline
├── components/
│   └── OfflineStatusBar.tsx    # Barra de status offline
└── config/
    └── offlineConfig.ts        # Configurações do sistema
```

## 📱 Como Funciona

### 1. **Modo Online**
- Formulários são enviados normalmente para o servidor
- Em caso de falha, dados são salvos offline automaticamente

### 2. **Modo Offline**
- Dados são salvos localmente no banco SQLite
- Imagens são armazenadas no sistema de arquivos
- Usuário recebe confirmação de salvamento offline

### 3. **Sincronização**
- Automática a cada 5 minutos quando online
- Manual através do botão "Sincronizar"
- Dados são enviados na ordem de criação

## 🚀 Instalação

### Dependências Necessárias

```bash
npm install expo-sqlite expo-file-system @react-native-community/netinfo expo-background-fetch expo-task-manager
```

### Configuração

1. **Importar o hook** no componente principal:
```typescript
import { useOfflineMode } from '../hooks/useOfflineMode';

const MyComponent = () => {
  const { isOnline, saveOffline, syncData } = useOfflineMode();
  // ... resto do código
};
```

2. **Adicionar a barra de status**:
```typescript
import OfflineStatusBar from '../components/OfflineStatusBar';

return (
  <View>
    <OfflineStatusBar />
    {/* resto dos componentes */}
  </View>
);
```

## 💾 Uso do Sistema

### Salvando Dados Offline

```typescript
const handleSubmit = async (data) => {
  try {
    if (!isOnline) {
      // Salvar offline
      const success = await saveOffline(
        orderServiceId,
        quizId,
        response,
        reprovacao,
        observacao,
        imagens
      );
      
      if (success) {
        // Dados salvos com sucesso
        Alert.alert('Salvo Offline', 'Dados serão sincronizados quando online.');
      }
    } else {
      // Enviar normalmente
      await submitToServer(data);
    }
  } catch (error) {
    // Fallback para offline
    await saveOffline(data);
  }
};
```

### Verificando Status

```typescript
const { isOnline, hasPendingItems, offlineStatus } = useOfflineMode();

// Verificar se está offline
if (!isOnline) {
  console.log('App está offline');
}

// Verificar se há dados pendentes
if (hasPendingItems) {
  console.log(`${offlineStatus.pendingItems} itens aguardando sincronização`);
}
```

## ⚙️ Configurações

### Personalizar Comportamento

Edite `src/config/offlineConfig.ts`:

```typescript
export const OFFLINE_CONFIG = {
  // Sincronização a cada 10 minutos
  AUTO_SYNC_INTERVAL: 10,
  
  // Verificar rede a cada 1 minuto
  NETWORK_CHECK_INTERVAL: 60,
  
  // Tamanho máximo de imagem: 5MB
  MAX_IMAGE_SIZE: 5,
  
  // Qualidade de compressão: 70%
  IMAGE_COMPRESSION_QUALITY: 0.7,
};
```

### Configurações de Sincronização

```typescript
export const SYNC_CONFIG = {
  AUTO_SYNC_CONDITIONS: {
    // Sincronizar apenas via WiFi
    WIFI_ONLY: true,
    
    // Sincronizar apenas com bateria > 30%
    BATTERY_THRESHOLD: 30,
  },
  
  RETRY_CONFIG: {
    // 5 tentativas antes de falhar
    MAX_SYNC_RETRIES: 5,
    
    // Delay de 10 segundos entre tentativas
    SYNC_RETRY_DELAY: 10,
  },
};
```

## 🔧 Manutenção

### Limpeza Automática

O sistema limpa automaticamente:
- Dados sincronizados após 7 dias
- Imagens antigas após 30 dias
- Mantém pelo menos 100MB livres

### Logs de Debug

```typescript
// Habilitar logs detalhados (apenas em desenvolvimento)
ENABLE_DEBUG_LOGS: __DEV__,
```

## 📊 Monitoramento

### Status em Tempo Real

```typescript
const { offlineStatus } = useOfflineMode();

console.log('Status da rede:', offlineStatus.isOnline);
console.log('Sincronizando:', offlineStatus.isSyncing);
console.log('Itens pendentes:', offlineStatus.pendingItems);
console.log('Última sincronização:', offlineStatus.lastSync);
```

### Eventos de Rede

```typescript
// O sistema detecta automaticamente:
// - Perda de conexão
// - Restauração de conexão
// - Mudança de tipo de rede (WiFi/Celular)
```

## 🚨 Tratamento de Erros

### Falhas de Sincronização

- **Retry automático** com delay exponencial
- **Fallback offline** em caso de falha persistente
- **Notificações** para o usuário sobre status

### Falhas de Armazenamento

- **Verificação de espaço** disponível
- **Compressão automática** de imagens grandes
- **Limpeza inteligente** de dados antigos

## 🧪 Testes

### Simular Modo Offline

1. **Desativar WiFi/Celular** no dispositivo
2. **Preencher formulário** - deve salvar offline
3. **Reativar conexão** - deve sincronizar automaticamente
4. **Verificar dados** no servidor

### Testar Sincronização

1. **Preencher formulário offline**
2. **Forçar sincronização** manual
3. **Verificar logs** de sincronização
4. **Confirmar envio** no servidor

## 📈 Performance

### Otimizações Implementadas

- **Lazy loading** de imagens
- **Compressão inteligente** baseada no tamanho
- **Sincronização em lote** para múltiplos itens
- **Cache de metadados** para consultas rápidas

### Métricas de Monitoramento

- Tempo de sincronização
- Taxa de sucesso
- Uso de armazenamento
- Performance da rede

## 🔒 Segurança

### Dados Locais

- **Criptografia** de dados sensíveis (opcional)
- **Isolamento** por usuário/aplicação
- **Limpeza automática** de dados antigos

### Sincronização

- **Validação** de dados antes do envio
- **Autenticação** em cada requisição
- **Rate limiting** para evitar spam

## 🆘 Suporte

### Problemas Comuns

1. **Dados não sincronizam**
   - Verificar conexão com internet
   - Verificar logs de erro
   - Forçar sincronização manual

2. **Imagens não carregam**
   - Verificar permissões de arquivo
   - Verificar espaço disponível
   - Limpar cache de imagens

3. **Performance lenta**
   - Reduzir qualidade de compressão
   - Aumentar intervalo de sincronização
   - Limpar dados antigos

### Logs Úteis

```typescript
// Verificar status do banco
console.log('Database status:', await offlineDatabase.hasOfflineData());

// Verificar imagens offline
console.log('Images:', await offlineImageService.getAllImages());

// Verificar status de sincronização
console.log('Sync status:', syncService.getSyncStatus());
```

## 🎯 Próximos Passos

### Melhorias Futuras

- [ ] **Sincronização em background** para iOS
- [ ] **Compressão avançada** de imagens
- [ ] **Sincronização seletiva** por prioridade
- [ ] **Backup automático** para nuvem
- [ ] **Analytics** de uso offline
- [ ] **Notificações push** de status

### Integração com Outros Sistemas

- [ ] **Firebase** para sincronização em tempo real
- [ ] **AWS S3** para armazenamento de imagens
- [ ] **Azure** para backup automático
- [ ] **Google Drive** para sincronização manual

---

**Desenvolvido com ❤️ para AllTec Mobile**
