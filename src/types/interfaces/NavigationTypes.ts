// src/types/NavigationTypes.ts
export type RootStackParamList = {
    'Ordem de Serviços Agendados': undefined;
    DetalheOrdem: { ordemId: number };
    Login: undefined;
    MainApp: undefined;
  };
  
  export type DrawerParamList = {
    'Ordem de Serviços Agendados': undefined;
    Profile: undefined;
    Settings: undefined;
    Sair: undefined;
  };
  
  export type OsAgendadosStackParamList = {
    OsAgendados: undefined;
    DetalheOrdem: { ordemId: number };
  };
  