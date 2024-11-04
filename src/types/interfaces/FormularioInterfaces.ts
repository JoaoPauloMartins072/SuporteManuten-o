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

}

