import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import OsAgendados from './src/screens/OsAgendados';
import DetalheOrdem from './src/screens/DetalheOrdem';
import Comissionamento from './src/components/Comissionamento';

type RootStackParamList = {
  'Ordem de Serviços Agendados': undefined;
  DetalheOrdem: { ordemId: number };
};

const Stack = createStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#ff820d', // Cor primária no header
        },
        headerTintColor: '#fff', // Cor do texto no header
      }}
    >
      <Stack.Screen 
        name="Ordem de Serviços Agendados" 
        component={OsAgendados} 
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
}

export default function App() {
  return (
    <NavigationContainer>
      <Drawer.Navigator
        initialRouteName="Home"
        screenOptions={{
          drawerStyle: {
            backgroundColor: '#ff820d', // Cor primária no drawer
          },
          drawerActiveTintColor: '#fff', // Cor dos itens ativos
          drawerInactiveTintColor: '#172763', // Cor dos itens inativos
          drawerActiveBackgroundColor: '#3f4a8e', // Cor de fundo do item ativo
          headerStyle: {
            backgroundColor: '#ff820d', // Cor primária no header de todas as telas
          },
          headerTintColor: '#fff', // Cor do texto do header
        }}
      >
        <Drawer.Screen 
          name="Home" 
          component={HomeScreen} 
        />
        <Drawer.Screen 
          name="Ordem de Serviços Agendados" 
          component={MainStack} 
        />
        <Drawer.Screen 
          name="Profile" 
          component={ProfileScreen} 
        />
        <Drawer.Screen 
          name="Settings" 
          component={SettingsScreen} 
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}
