export interface OrdemDeServico {
    id: number;
    clienteId: number;
    protocolo: string;
    status: string;
    nomeCliente: string;
    endereco: string;
    complemento?: string;
    CEP: string;
    bairro: string;
    cidade: string;
    uf: string;
  }