export interface ProcedimentoProps {
  orderServiceId: number;
}

export interface QuizImagesResponse {
  items: QuizImageItem[];
  resultado: string;  // Campo genérico de resultado, se aplicável
}

export interface QuizImageItem {
  id: number;
  idPai: number | null;
  pergunta: string;
}


export interface ProcedimentoProps {
  orderServiceId: number;
}

export interface QuizImageItem {
  id: number;
  idPai: number | null;
  pergunta: string;
}

export interface Response {
  quizReportId: number;
  observacao: string | null;
  imagens?: { id: number }[];
}

export interface FormattedResponse {
  comentario?: string;
  imagens?: string[];
}

export interface PerguntaImagem {
  idPergunta: number;
  imagemUri: string;
}
