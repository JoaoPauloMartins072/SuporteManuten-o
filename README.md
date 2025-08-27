# 🚀 Iba.Projeto.AllTec.Mobile.ReactNative

## 📱 Aplicação Mobile Offline-First para Ordens de Serviço

Sistema robusto de gerenciamento de Ordens de Serviço desenvolvido em React Native com arquitetura offline-first, permitindo que técnicos trabalhem sem interrupções mesmo em áreas com conectividade limitada.

## ✨ Características Principais

### 🔄 **Sistema Offline-First**
- **Cache inteligente** com SQLite local
- **Sincronização automática** quando online
- **Fila de operações** para dados pendentes
- **Detecção de conectividade** em tempo real

### 📊 **Sistema de Logging Inteligente**
- **Controle granular** de logs por módulo
- **Painel de controle** visual em tempo real
- **Configuração por ambiente** (dev/prod/test)
- **Logs estruturados** com timestamps e categorias

### 🎯 **Gestão de Formulários**
- **Formulários dinâmicos** baseados em tipos
- **Validação robusta** com feedback visual
- **Upload de imagens** com cache offline
- **Sincronização inteligente** de respostas

### 🔐 **Autenticação e Sessões**
- **Login offline** com cache de credenciais
- **Gerenciamento de tokens** automático
- **Sessões persistentes** entre reinicializações
- **Controle de permissões** granular

## 🏗️ Arquitetura

### **Estrutura de Pastas:**
```
src/
├── components/          # Componentes reutilizáveis
│   ├── common/         # Componentes comuns
│   ├── mobile/         # Componentes específicos mobile
│   └── web/            # Componentes específicos web
├── context/            # Contextos React (Auth, Cache, etc.)
├── hooks/              # Hooks customizados
│   └── offline/        # Hooks do sistema offline
├── services/           # Serviços de negócio
│   └── database/       # Serviços de banco de dados
├── screens/            # Telas da aplicação
├── types/              # Definições de tipos TypeScript
└── utils/              # Utilitários e helpers
```

### **Fluxo de Dados:**
```
UI Components → Hooks → Services → Database
     ↓              ↓         ↓        ↓
Cache Context ← Offline System ← Sync ← SQLite
```

## 🚀 Como Executar

### **Pré-requisitos:**
- Node.js 18+
- React Native CLI
- Expo CLI
- Android Studio / Xcode (para mobile)

### **Instalação:**
```bash
# Clonar o repositório
git clone [URL_DO_REPOSITORIO]

# Instalar dependências
npm install

# Executar no Android
npm run android

# Executar no iOS
npm run ios

# Executar no web
npm run web
```

### **Configuração:**
1. **Variáveis de ambiente** - Configure `.env` com suas credenciais
2. **Banco de dados** - SQLite será criado automaticamente
3. **Logs** - Use o painel de controle para configurar logs

## 📚 Documentação

### **📖 Guias Principais:**
- **[Sistema Offline](OFFLINE_SYSTEM_README.md)** - Arquitetura offline-first
- **[Sistema de Logging](LOGGING_SYSTEM_README.md)** - Controle de logs
- **[Gestão de Sessões](SESSION_MANAGEMENT_README.md)** - Autenticação e sessões
- **[Arquitetura](ARCHITECTURE.md)** - Visão geral da arquitetura
- **[Refatoração](REFACTORING_GUIDE.md)** - Guia das melhorias aplicadas

### **📝 Histórico de Mudanças:**
- **[CHANGELOG.md](CHANGELOG.md)** - Histórico completo de versões

## 🛠️ Tecnologias Utilizadas

### **Frontend:**
- **React Native** - Framework mobile
- **TypeScript** - Tipagem estática
- **Expo** - Plataforma de desenvolvimento

### **Backend Local:**
- **SQLite** - Banco de dados local
- **AsyncStorage** - Cache em memória
- **File System** - Armazenamento de arquivos

### **Estado e Cache:**
- **React Context** - Gerenciamento de estado global
- **Custom Hooks** - Lógica reutilizável
- **Offline Queue** - Fila de sincronização

### **Logging e Debug:**
- **AppLogger** - Sistema de logging inteligente
- **Debug Panel** - Painel de controle visual
- **Performance Monitoring** - Monitoramento de performance

## 🔧 Desenvolvimento

### **Padrões de Código:**
- **Clean Code** - Código limpo e legível
- **SOLID Principles** - Princípios de design
- **TypeScript Strict** - Tipagem rigorosa
- **ESLint + Prettier** - Formatação automática

### **Estrutura de Commits:**
```
feat: nova funcionalidade
fix: correção de bug
refactor: refatoração de código
docs: documentação
test: testes
style: formatação
```

### **Branches:**
- **main** - Código estável
- **develop** - Desenvolvimento
- **feature/** - Novas funcionalidades
- **hotfix/** - Correções urgentes

## 📱 Funcionalidades

### **Gestão de Ordens:**
- ✅ Listagem de ordens agendadas
- ✅ Detalhes completos da ordem
- ✅ Formulários dinâmicos
- ✅ Upload de imagens
- ✅ Validação de dados

### **Sistema Offline:**
- ✅ Cache local inteligente
- ✅ Sincronização automática
- ✅ Fila de operações
- ✅ Detecção de conectividade
- ✅ Recuperação de erros

### **Interface:**
- ✅ Design responsivo
- ✅ Componentes reutilizáveis
- ✅ Navegação intuitiva
- ✅ Feedback visual
- ✅ Acessibilidade

## 🤝 Contribuição

### **Como Contribuir:**
1. **Fork** o projeto
2. **Crie** uma branch para sua feature
3. **Commit** suas mudanças
4. **Push** para a branch
5. **Abra** um Pull Request

### **Diretrizes:**
- Siga os padrões de código estabelecidos
- Adicione testes para novas funcionalidades
- Atualize a documentação quando necessário
- Use commits semânticos

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE).

## 👥 Equipe

- **Desenvolvedores** - Equipe de desenvolvimento
- **Arquitetos** - Especialistas em arquitetura
- **QA** - Testadores e qualidade

## 📞 Suporte

- **Issues** - [GitHub Issues](URL_ISSUES)
- **Documentação** - [Wiki](URL_WIKI)
- **Email** - [suporte@empresa.com](mailto:suporte@empresa.com)

---

**⭐ Se este projeto foi útil, considere dar uma estrela!**
