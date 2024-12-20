export interface IQuizImageResponseGetByOrderServiceOutputDto{
    quizReportId: number;
    orderServiceId: number;
    observacao: string;
    verificacao: boolean;
    imagens: IQuizResponseImageGetOutputDto[];
}

export interface IQuizResponseImageGetOutputDto{
    id: string;
    fileName: string;
}