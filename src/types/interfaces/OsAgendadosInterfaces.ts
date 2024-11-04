export interface OrdemDeServicoApiResponse {
    items: OrdemDeServico[];
}

export interface OrdemDeServico {
    id: number;
    clienteId: number;
    protocolo: string;
    dataSolicitacao: string;
    status: string;
    nomeCliente: string;
    endereco: string;
    complemento?: string;
    CEP: string;
    bairro: string;
    cidade: string;
    uf: string;
    capacidade: number;
    condensadores: number;
    evaporadores: number;
    dataAtendimento: string;
    dataLote: string;
    tecnicoId: number;
    instaladorId: number;
}
