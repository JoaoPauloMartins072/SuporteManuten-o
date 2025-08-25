// Esquema SQLite para sistema offline-first
// Baseado na arquitetura recomendada pela IA

export const DATABASE_SCHEMA = {
  // Tabela de formulários (cache local dos dados do servidor)
  forms: `
    CREATE TABLE IF NOT EXISTS forms (
      id INTEGER PRIMARY KEY,
      order_service_id INTEGER NOT NULL,
      form_type TEXT NOT NULL CHECK (form_type IN ('formulario_ordem', 'comissionamento', 'procedimento')),
      data TEXT NOT NULL, -- JSON dos dados do formulário
      version TEXT NOT NULL,
      updated_at INTEGER NOT NULL, -- timestamp
      etag TEXT, -- para delta sync
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      UNIQUE(order_service_id, form_type)
    );
  `,

  // Tabela de respostas (dados modificados localmente)
  answers: `
    CREATE TABLE IF NOT EXISTS answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_service_id INTEGER NOT NULL,
      quiz_id INTEGER NOT NULL,
      form_type TEXT NOT NULL CHECK (form_type IN ('formulario_ordem', 'comissionamento', 'procedimento')),
      response TEXT NOT NULL, -- resposta selecionada
      reprovacao BOOLEAN NOT NULL DEFAULT 0,
      observacao TEXT,
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      UNIQUE(order_service_id, quiz_id, form_type)
    );
  `,

  // Tabela de anexos/imagens
  attachments: `
    CREATE TABLE IF NOT EXISTS attachments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      answer_id INTEGER NOT NULL,
      file_path TEXT NOT NULL, -- caminho local do arquivo
      file_name TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      uploaded_at INTEGER, -- null se não foi enviado
      server_url TEXT, -- URL no servidor após upload
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (answer_id) REFERENCES answers(id) ON DELETE CASCADE
    );
  `,

  // Tabela de outbox (operações pendentes de envio)
  outbox: `
    CREATE TABLE IF NOT EXISTS outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_id TEXT NOT NULL UNIQUE, -- UUID para idempotência
      kind TEXT NOT NULL CHECK (kind IN ('answer', 'attachment')),
      payload TEXT NOT NULL, -- JSON do payload
      file_path TEXT, -- caminho do arquivo se for attachment
      status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sending', 'error', 'synced')),
      retry_count INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      next_retry_at INTEGER, -- timestamp para próxima tentativa
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );
  `,

  // Tabela de estado de sincronização
  sync_state: `
    CREATE TABLE IF NOT EXISTS sync_state (
      id INTEGER PRIMARY KEY,
      resource_type TEXT NOT NULL UNIQUE, -- 'forms', 'answers', 'attachments'
      last_sync_at INTEGER NOT NULL DEFAULT 0,
      last_sync_version TEXT,
      pending_count INTEGER NOT NULL DEFAULT 0,
      error_count INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );
  `,

  // Tabela de metadados de sincronização
  sync_metadata: `
    CREATE TABLE IF NOT EXISTS sync_metadata (
      id INTEGER PRIMARY KEY,
      key TEXT NOT NULL UNIQUE,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    );
  `
};

// Índices para performance
export const DATABASE_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_forms_order_service ON forms(order_service_id);',
  'CREATE INDEX IF NOT EXISTS idx_forms_type ON forms(form_type);',
  'CREATE INDEX IF NOT EXISTS idx_forms_updated_at ON forms(updated_at);',
  'CREATE INDEX IF NOT EXISTS idx_answers_order_service ON answers(order_service_id);',
  'CREATE INDEX IF NOT EXISTS idx_answers_quiz ON answers(quiz_id);',
  'CREATE INDEX IF NOT EXISTS idx_answers_form_type ON answers(form_type);',
  'CREATE INDEX IF NOT EXISTS idx_outbox_status ON outbox(status);',
  'CREATE INDEX IF NOT EXISTS idx_outbox_next_retry ON outbox(next_retry_at);',
  'CREATE INDEX IF NOT EXISTS idx_outbox_kind ON outbox(kind);',
  'CREATE INDEX IF NOT EXISTS idx_attachments_answer ON attachments(answer_id);',
  'CREATE INDEX IF NOT EXISTS idx_attachments_uploaded ON attachments(uploaded_at);'
];

// Tipos TypeScript para as tabelas
export interface FormRecord {
  id: number;
  order_service_id: number;
  form_type: 'formulario_ordem' | 'comissionamento' | 'procedimento';
  data: string; // JSON string
  version: string;
  updated_at: number;
  etag?: string;
  created_at: number;
}

export interface AnswerRecord {
  id: number;
  order_service_id: number;
  quiz_id: number;
  form_type: 'formulario_ordem' | 'comissionamento' | 'procedimento';
  response: string;
  reprovacao: boolean;
  observacao?: string;
  created_at: number;
  updated_at: number;
}

export interface AttachmentRecord {
  id: number;
  answer_id: number;
  file_path: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  uploaded_at?: number;
  server_url?: string;
  created_at: number;
}

export interface OutboxRecord {
  id: number;
  request_id: string;
  kind: 'answer' | 'attachment';
  payload: string; // JSON string
  file_path?: string;
  status: 'queued' | 'sending' | 'error' | 'synced';
  retry_count: number;
  last_error?: string;
  next_retry_at?: number;
  created_at: number;
  updated_at: number;
}

export interface SyncStateRecord {
  id: number;
  resource_type: string;
  last_sync_at: number;
  last_sync_version?: string;
  pending_count: number;
  error_count: number;
  updated_at: number;
}

export interface SyncMetadataRecord {
  id: number;
  key: string;
  value: string;
  updated_at: number;
}
