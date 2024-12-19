export interface IAgendamento {
    id: number;
    ordemServicoNumero: number;
    protocolo: string;
    nomeCliente: string;
    endereco: string;
    dataAgendamento: Date;
    status: string;
}
