export interface OrdemDeServicoApiResponse {
    items: OrdemDeServico[]; // Array de ordens de serviço
}

export interface OrdemDeServico {
    id: number; // ID único da ordem de serviço
    ordemServicoId: number; // ID relacionado ao serviço (ex.: 29)
    ordemServicoNumero: string; // Número da ordem de serviço
    clienteId: number; // ID do cliente associado
    clienteNome: string; // Nome do cliente
    protocolo: string; // Protocolo da ordem de serviço
    dataSolicitacao: string; // Data em que a solicitação foi feita
    status: string; // Status atual da ordem (ex.: Pendente)
    statusGarantia?: string; // Garantia associada (se existir)
    nomeCliente: string; // Nome completo do cliente
    logradouro: string; // Endereço do cliente
    complemento?: string; // Complemento do endereço (opcional)
    cep: string; // CEP do endereço
    bairro: string; // Bairro do endereço
    cidade: string; // Cidade do endereço
    uf: string; // Estado (UF) do endereço
    telefoneCelular?: string; // Telefone celular do cliente (opcional)
    telefoneComercial?: string; // Telefone comercial do cliente (opcional)
    capacidade?: number; // Capacidade associada ao serviço
    condensadores?: number; // Número de condensadores (opcional)
    evaporadores?: number; // Número de evaporadores (opcional)
    dataAtendimento: string; // Data de atendimento do serviço
    dataCompra?: string; // Data da compra do produto (opcional)
    dataLote?: string; // Data do lote (opcional)
    tecnicoId: string; // ID do técnico responsável
    instaladorNome?: string; // Nome do instalador (se disponível)
    modelo?: string; // Modelo do produto
    numeroSerie?: string; // Número de série do produto
    sintomaCliente?: string; // Sintoma relatado pelo cliente
    acessorio?: string; // Acessório relacionado ao produto
    defeitoConstatado?: string; // Defeito identificado pelo técnico
    descricaoServico?: string; // Descrição do serviço realizado
    tipoServico?: string; // Tipo de serviço realizado
    observacoes?: string; // Observações adicionais sobre o serviço
}
