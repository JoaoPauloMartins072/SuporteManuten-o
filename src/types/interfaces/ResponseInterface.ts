export interface Response {
    quizReportId: number;
    observacao: string | null;
    imagens?: { id: number }[];
    createdAt?: string;
    updatedAt?: string;
  }
  