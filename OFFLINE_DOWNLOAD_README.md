# Sistema de Download Offline - Documentação

## Visão Geral

O sistema de download offline permite que os técnicos baixem ordens de serviço (OS) completas para uso em áreas sem conexão com a internet. Quando uma OS é baixada, todos os dados necessários são salvos localmente no dispositivo.

## Funcionalidades Implementadas

### ✅ Download Completo de OS
- **Detalhes da OS**: Informações básicas da ordem de serviço
- **Formulários e Perguntas**: Todas as perguntas do quiz/formulário
- **Respostas Salvas**: Respostas já preenchidas (se existirem)
- **Dados de Comissionamento**: Informações de comissionamento
- **Perguntas de Procedimento**: Perguntas específicas de procedimentos

### ✅ Interface Visual
- **Botões de Status**: Indicam se a OS foi baixada, está baixando, ou teve erro
- **Feedback Visual**: Cores diferentes para cada status
- **Estatísticas**: Resumo de downloads realizados
- **Informações de Tamanho**: Mostra o tamanho dos dados baixados

### ✅ Gerenciamento de Downloads
- **Lista de Downloads**: Mantém controle de todas as OSs baixadas
- **Verificação de Status**: Verifica se uma OS já foi baixada
- **Remoção**: Permite remover downloads antigos
- **Limpeza**: Opção para limpar todos os downloads

## Como Usar

### 1. Baixar uma OS
1. Na tela de "OS Agendadas", localize a OS desejada
2. Clique no botão "📥 Baixar"
3. Confirme o download no diálogo
4. Aguarde a conclusão do download
5. O botão mudará para "✅ Baixada" quando concluído

### 2. Verificar Status
- **📥 Baixar**: OS não foi baixada ainda
- **⏳ Baixando...**: Download em andamento
- **✅ Baixada**: OS baixada com sucesso
- **⚠️ Parcial**: Download parcial (alguns dados podem estar faltando)
- **❌ Erro**: Erro durante o download

### 3. Usar Offline
- OSs baixadas ficam disponíveis mesmo sem internet
- Todos os formulários e dados são acessíveis offline
- O sistema detecta automaticamente quando usar dados offline

## Arquivos Criados/Modificados

### Novos Arquivos
- `src/services/offlineDownloadService.ts` - Serviço principal de download
- `src/hooks/useOfflineDownload.ts` - Hook para gerenciar downloads
- `src/components/OfflineDownloadInfo.tsx` - Componente de informações

### Arquivos Modificados
- `src/screens/OsAgendados.tsx` - Interface de download integrada

## Estrutura de Dados

### DownloadedOSInfo
```typescript
interface DownloadedOSInfo {
  ordemServicoId: number;
  ordemServicoNumero: number;
  protocolo: string;
  nomeCliente: string;
  downloadedAt: string;
  dataSize: number;
  status: 'downloaded' | 'partial' | 'error';
}
```

### CompleteOSData
```typescript
interface CompleteOSData {
  orderDetails: OrdemDeServico;
  quizData: any;
  procedimentoQuestions: any;
  comissionamentoQuestions: any;
  savedResponses: any;
  comissionamentoResponses: any;
  downloadedAt: string;
  version: string;
}
```

## Armazenamento

### Chaves de Armazenamento
- `downloaded_os_list` - Lista de OSs baixadas
- `os_complete_data_{id}` - Dados completos de cada OS
- `download_status_{id}` - Status de download

### Localização
- **Mobile**: AsyncStorage (armazenamento local do dispositivo)
- **Web**: localStorage (armazenamento do navegador)

## Logs e Monitoramento

O sistema inclui logs detalhados para monitoramento:
- `logProcess` - Processos em andamento
- `logSuccess` - Operações bem-sucedidas
- `logError` - Erros encontrados
- `logWarning` - Avisos importantes

## Tratamento de Erros

### Tipos de Erro
1. **Erro de Conexão**: Falha ao conectar com a API
2. **Erro de Dados**: Dados corrompidos ou inválidos
3. **Erro de Armazenamento**: Falha ao salvar localmente
4. **Erro Parcial**: Alguns dados não puderam ser baixados

### Recuperação
- Sistema tenta carregar dados offline quando online falha
- Downloads parciais são marcados como "partial"
- Usuário pode tentar baixar novamente em caso de erro

## Performance

### Otimizações
- Downloads são executados em paralelo quando possível
- Dados são comprimidos antes do armazenamento
- Verificação de duplicatas antes de baixar
- Limpeza automática de dados antigos

### Limites
- Tamanho máximo por OS: ~10MB (configurável)
- Número máximo de OSs: 50 (configurável)
- Tempo limite de download: 30 segundos

## Segurança

### Dados Sensíveis
- Dados são armazenados localmente no dispositivo
- Não há transmissão de dados sensíveis
- Criptografia local pode ser implementada futuramente

### Validação
- Verificação de integridade dos dados baixados
- Validação de tipos e estruturas
- Sanitização de dados antes do armazenamento

## Próximos Passos

### Melhorias Planejadas
1. **Sincronização Automática**: Sincronizar dados quando voltar online
2. **Compressão**: Comprimir dados para economizar espaço
3. **Criptografia**: Criptografar dados sensíveis
4. **Backup**: Sistema de backup dos downloads
5. **Notificações**: Notificar sobre downloads concluídos

### Funcionalidades Adicionais
1. **Download em Lote**: Baixar múltiplas OSs de uma vez
2. **Agendamento**: Agendar downloads para horários específicos
3. **Priorização**: Definir prioridades para downloads
4. **Relatórios**: Relatórios de uso offline

## Troubleshooting

### Problemas Comuns

#### Download não inicia
- Verificar conexão com internet
- Verificar se a OS existe
- Tentar novamente após alguns segundos

#### Download parcial
- Verificar conexão estável
- Alguns dados podem não estar disponíveis
- Tentar baixar novamente

#### Erro de armazenamento
- Verificar espaço disponível no dispositivo
- Limpar downloads antigos
- Reiniciar o aplicativo

#### Dados não aparecem offline
- Verificar se a OS foi baixada completamente
- Verificar logs para erros
- Tentar baixar novamente

### Logs de Debug
Para debug, verificar os logs no console:
- `📥 [Download]` - Início de downloads
- `✅ [Download]` - Downloads concluídos
- `❌ [Download]` - Erros de download
- `📱 [Download]` - Dados carregados offline

## Suporte

Para suporte técnico ou dúvidas sobre o sistema de download offline, consulte:
1. Logs do sistema
2. Documentação da API
3. Equipe de desenvolvimento

---

**Versão**: 1.0  
**Data**: Dezembro 2024  
**Autor**: Sistema AllTec Mobile
