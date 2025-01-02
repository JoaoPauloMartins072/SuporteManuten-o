// src/navigation/OsAgendadosStack.tsx
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import OsAgendados from '../screens/OsAgendados';
import DetalheOrdem from '../screens/DetalheOrdem';
import { OsAgendadosStackParamList } from '../types/interfaces/NavigationTypes.ts';

// Define o tipo das rotas no Stack


const Stack = createStackNavigator<OsAgendadosStackParamList>();

const OsAgendadosStack: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="OsAgendados"
        component={OsAgendados}
        options={{ title: 'Ordens de Serviço' }}
      />
      <Stack.Screen
        name="DetalheOrdem"
        component={DetalheOrdem}
        options={({ route }) => ({
          title: `Detalhes da Ordem ${route.params.ordemId}`,
        })}
      />
    </Stack.Navigator>
  );
};

export default OsAgendadosStack;
