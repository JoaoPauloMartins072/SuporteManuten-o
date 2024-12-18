export interface QuizItem {
    id: number;
    pergunta: string;
    idPai: number | null;
}

export interface QuizApiResponse {
    items: QuizItem[];
    resultado: string;
}

export interface FormularioOrdemProps {
    orderServiceId: number;
}

export interface PerguntaImagem {
    idPergunta: number;
    imagem: File | Blob;
    imagemUri?: string;
}

export interface QuizResponse{
    orderServiceId:number;
    quizId:number;
    resposta: string;
    reprovacao: boolean;
    observacao: string;
    imagens: QuizResponseImage[];
  }
  
  export interface QuizResponseImage {
    id: string ;
    url: string;
    fileName: string;
  }
  