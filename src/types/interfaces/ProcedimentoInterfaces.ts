export interface ProcedimentoProps {
  orderServiceId: number;
}

export interface QuizImagesResponse {
  items: QuizImageItem[];
  resultado: string;  // Campo genérico de resultado, se aplicável
}

export interface QuizImageItem {
  id: number;
  url: string;          // URL da imagem
  descricao: string;     // Descrição da imagem
  obrigatorio: boolean;  // Se a imagem é obrigatória
}

//Referente ao Quiz Response

