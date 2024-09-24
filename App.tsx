import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import OsAgendados from './src/screens/OsAgendados';
import DetalheOrdem from './src/screens/DetalheOrdem';

type RootStackParamList = {
  'Ordem de Serviços Agendados': undefined;
  DetalheOrdem: { ordemId: number };  // Definindo o tipo de parâmetro esperado para a tela de detalhes
};

const Stack = createStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

function MainStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Ordem de Serviços Agendados" component={OsAgendados} />
      <Stack.Screen name="DetalheOrdem" component={DetalheOrdem} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Drawer.Navigator initialRouteName="Home">
        <Drawer.Screen name="Home" component={HomeScreen} />
        <Drawer.Screen name="Ordem de Serviços Agendados" component={MainStack} />
        <Drawer.Screen name="Profile" component={ProfileScreen} />
        <Drawer.Screen name="Settings" component={SettingsScreen} />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}