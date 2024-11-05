import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import OsAgendados from './OsAgendados';
import DetalheOrdem from './DetalheOrdem';

const Stack = createStackNavigator();

const OsAgendadosStack: React.FC = () => {
  return (
      <Stack.Navigator>
        <Stack.Screen name="OsAgendados" component={OsAgendados} options={{ title: 'Ordens de Serviço' }} />
        <Stack.Screen name="DetalheOrdem" component={DetalheOrdem} options={{ title: 'Detalhes da Ordem' }} />
      </Stack.Navigator>
  );
};

export default OsAgendadosStack;
