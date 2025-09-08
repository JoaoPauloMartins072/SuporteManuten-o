# 🗄️ Estrutura do Banco de Dados - Sistema AllTec Mobile

## 📋 Visão Geral

Este documento descreve a estrutura completa do banco de dados do sistema **Iba.Projeto.AllTec.Mobile.ReactNative**, incluindo tabelas, relacionamentos e filtros específicos para cada formulário.

---

## 🏗️ **Estrutura das Tabelas**

### **1. FORMULÁRIO DE ORDEM**
**Tabela:** `Quiz`
- **Função:** Armazena perguntas específicas do Formulário de Ordem
- **Estrutura:** Perguntas com validações e campos obrigatórios
- **Respostas:** `QuizResponse`
- **Imagens:** `QuizResponseImagens`

### **2. COMISSIONAMENTO + PROCEDIMENTOS**
**Tabela:** `QuizReports`
- **Função:** Armazena perguntas para ambos os formulários
- **Separação:** Através de filtros específicos por `IdPai` e `Id`

---

## 🔍 **Filtros e Separação de Dados**

### **COMISSIONAMENTO:**
**Filtro:** `IdPai: 1, 6` OU `Id: 1, 6`
- **Id 1:** "Documentações" (título)
- **Id 6:** "S-NET (Anexar o arquivo S-Net .ndvr)" (título)
- **IdPai 1:** Perguntas filhas de "Documentações"
- **IdPai 6:** Perguntas filhas de "S-NET"

**Perguntas incluídas:**
- Installation Report padrão (.pdf e .xlsx)
- Checklist padrão preenchido corretamente
- Documento Fotos
- Ordem de Serviço Assinada
- Test running
- Teste de funcionamento + teste de EEV(1hr)

### **PROCEDIMENTOS:**
**Filtro:** **TUDO EXCETO** `IdPai: 1, 6` e `Id: 1, 6`
- **Id 9:** "Procedimentos de startup" (título)
- **Id 14:** "Fotos de instalação Condensadora" (título)
- **Id 21:** "Fotos de instalação Evaporadoras" (título)
- **Id 26:** "Fotos da instalação em Geral" (título)

**Perguntas incluídas:**
- Foto do Vacuômetro com válvulas fechadas
- Foto geral do sistema utilizado para vácuo
- Foto Carga de Fluido refrigerante adicional com visor visível
- Ancoragem (fixação da condensadora)
- Terminais elétricos (comunicação e alimentação)
- Fotos gerais da unidade externa
- Isolamento utilizado
- Fechamento da tubulação na unidade condensadora
- Derivador(es) da unidade externa
- Local de instalação
- Terminais (alimentação e comunicação)
- Alçapão (quando aplicável)
- Dreno utilizado
- Tubulação Frigorígena
- Suporte das tubulações
- Derivador(es)
- Disjuntores (unidades interna e externa)

---

## 📊 **Estrutura das Tabelas de Resposta**

### **1. QuizResponse (Formulário de Ordem)**
```sql
- Id: Primary Key
- OrderServiceId: FK para Ordem de Serviço
- QuizId: FK para pergunta da tabela Quiz
- Response: Resposta selecionada
- Observacao: Comentário adicional
- CreatedAt: Data de criação
- UpdatedAt: Data de atualização
```

### **2. QuizReportResponse (Comissionamento + Procedimentos)**
```sql
- Id: Primary Key
- OrderServiceId: FK para Ordem de Serviço
- QuizReportId: FK para pergunta da tabela QuizReports
- Observacao: Comentário ou resposta
- Verificacao: Status de verificação
- CreatedAt: Data de criação
- UpdatedAt: Data de atualização
```

### **3. QuizResponseImagens (Formulário de Ordem)**
```sql
- Id: Primary Key
- QuizResponseId: FK para resposta
- ImagemUrl: URL da imagem
- OriginalFileName: Nome original do arquivo
- CreatedAt: Data de criação
```

### **4. QuizReportResponseImage (Procedimentos)**
```sql
- Id: Primary Key
- QuizResponseId: FK para resposta
- ImagemUrl: URL da imagem
- OriginalFileName: Nome original do arquivo
- CreatedAt: Data de criação
```

---

## 🔗 **Relacionamentos**

### **Hierarquia das Perguntas:**
```
QuizReports (Tabela Principal)
├── Id 1: "Documentações" (Comissionamento)
│   ├── Id 3: "Installation Report padrão" (IdPai: 1)
│   ├── Id 4: "Checklist padrão" (IdPai: 1)
│   ├── Id 5: "Documento Fotos" (IdPai: 1)
│   └── Id 2: "Ordem de Serviço Assinada" (IdPai: 1)
├── Id 6: "S-NET" (Comissionamento)
│   ├── Id 7: "Test running" (IdPai: 6)
│   └── Id 8: "Teste de funcionamento" (IdPai: 6)
├── Id 9: "Procedimentos de startup" (Procedimentos)
│   ├── Id 10: "Foto do Vacuômetro" (IdPai: 9)
│   ├── Id 11: "Foto geral do sistema" (IdPai: 9)
│   └── Id 13: "Foto Carga de Fluido" (IdPai: 9)
├── Id 14: "Fotos de instalação Condensadora" (Procedimentos)
│   ├── Id 15: "Ancoragem" (IdPai: 14)
│   ├── Id 16: "Terminais elétricos" (IdPai: 14)
│   └── ... (outras perguntas filhas)
├── Id 21: "Fotos de instalação Evaporadoras" (Procedimentos)
│   ├── Id 22: "Local de instalação" (IdPai: 21)
│   └── ... (outras perguntas filhas)
└── Id 26: "Fotos da instalação em Geral" (Procedimentos)
    ├── Id 27: "Tubulação Frigorígena" (IdPai: 26)
    └── ... (outras perguntas filhas)
```

---

## 🚀 **Implementação dos Filtros**

### **Função fetchProcedimentoQuestions():**
```typescript
// FILTRO: Excluir Comissionamento (IdPai: 1, 6 e Id: 1, 6)
const procedimentoItems = allQuizData.items?.filter(item => {
  const isComissionamento = 
    item.idPai === 1 || 
    item.idPai === 6 || 
    item.id === 1 || 
    item.id === 6;
  
  return !isComissionamento; // Retorna apenas o que NÃO é Comissionamento
}) || [];
```

### **Função fetchComissionamentoQuestions():**
```typescript
// FILTRO: Apenas Comissionamento (IdPai: 1, 6 e Id: 1, 6)
const comissionamentoItems = allQuizData.items?.filter(item => {
  const isComissionamento = 
    item.idPai === 1 || 
    item.idPai === 6 || 
    item.id === 1 || 
    item.id === 6;
  
  return isComissionamento; // Retorna apenas o que É Comissionamento
}) || [];
```

---

## 📝 **Notas Importantes**

### **1. Separação de Responsabilidades:**
- **Mesma tabela** (`QuizReports`) para Comissionamento e Procedimentos
- **Filtros específicos** para evitar mistura de dados
- **Funções separadas** para cada formulário

### **2. Escalabilidade:**
- **Filtro simples:** Se não é 1 ou 6, é Procedimento
- **Fácil manutenção:** Adicionar novos formulários sem alterar lógica existente
- **Organização clara:** Cada função tem responsabilidade específica

### **3. Compatibilidade:**
- **Função genérica** `fetchQuizImages()` mantida para compatibilidade
- **Migração gradual** para funções específicas
- **Sem quebra** de funcionalidades existentes

---

## 🔧 **Próximos Passos**

### **1. Implementação Completa:**
- ✅ Funções específicas criadas
- ✅ Procedimento.tsx atualizado
- ✅ Documentação atualizada

### **2. Testes:**
- [ ] Verificar se Procedimentos não mostra mais perguntas de Comissionamento
- [ ] Confirmar se sistema de fotos continua funcionando
- [ ] Validar se filtros estão funcionando corretamente

### **3. Futuras Melhorias:**
- [ ] Implementar `fetchFormularioOrdemQuestions()` para Formulário de Ordem
- [ ] Organizar outros serviços por formulário
- [ ] Implementar validações específicas por tipo de formulário
