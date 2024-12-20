export type RootStackParamList = {
    'Ordem de Serviços Agendados': undefined;
    DetalheOrdem: { ordemId: number };  // Aqui especifica que DetalheOrdem tem o parâmetro 'ordemId'
    Login: undefined;
    MainApp: undefined;
};

export type OsAgendadosStackParamList = {
    OsAgendados: undefined;
    DetalheOrdem: { ordemId: number }; // Consistência no tipo
  };