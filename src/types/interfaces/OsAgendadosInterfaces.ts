export interface OrdemDeServicoApiResponse {
    items: OrdemDeServico[]; // Array de ordens de serviço
}
export interface OrdemDeServico {
    id: number; // ID único da ordem de serviço
    clienteId: number; // ID do cliente associado
    documento?: string; // Documento relacionado à ordem
    numero?: string; // Número associado à ordem
    numeroOrdemServico?: number; // Número da ordem de serviço
    ascTelefone?: string; // Telefone da ASC (opcional)
    centroReparo?: string; // Nome do centro de reparo (opcional)
    numeroRevenda?: string; // Número da revenda (opcional)
    protocolo?: string; // Protocolo da ordem de serviço
    dataSolicitacao?: string; // Data em que a solicitação foi feita
    status?: string; // Status atual da ordem
    statusGarantia?: string; // Garantia associada (se existir)
    nomeCliente?: string; // Nome completo do cliente
    logradouro?: string; // Endereço do cliente
    complemento?: string; // Complemento do endereço (opcional)
    cep?: string; // CEP do endereço
    telefoneCelular?: string; // Telefone celular do cliente (opcional)
    telefoneComercial?: string; // Telefone comercial do cliente (opcional)
    bairro?: string; // Bairro do endereço
    cidade?: string; // Cidade do endereço
    uf?: string; // Estado (UF) do endereço
    capacidade?: number; // Capacidade associada ao serviço (opcional)
    condensadores?: number; // Número de condensadores (opcional)
    evaporadores?: number; // Número de evaporadores (opcional)
    dataAtendimento?: string; // Data de atendimento do serviço (opcional)
    dataCompra?: string; // Data da compra do produto (opcional)
    dataLote?: string; // Data do lote (opcional)
    tecnicoId?: string; // ID do técnico responsável
    instaladorNome?: string; // Nome do instalador (se disponível)
    modelo?: string; // Modelo do produto (opcional)
    numeroSerie?: string; // Número de série do produto (opcional)
    sintomaCliente?: string; // Sintoma relatado pelo cliente (opcional)
    acessorio?: string; // Acessório relacionado ao produto (opcional)
    defeitoConstatado?: string; // Defeito identificado pelo técnico (opcional)
    descricaoServico?: string; // Descrição do serviço realizado (opcional)
    tipoServico?: string; // Tipo de serviço realizado (opcional)
    observacoes?: string; // Observações adicionais sobre o serviço (opcional)
}
