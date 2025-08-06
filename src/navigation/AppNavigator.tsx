// src/navigation/AppNavigator.tsx
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import OsAgendados from '../screens/OsAgendados';
import DetalheOrdem from '../screens/DetalheOrdem';
import LoginScreen from '../screens/LoginScreen';
import LogoutScreen from '../screens/LogoutScreen';
import { useAuth } from '../context/AuthContext';
import { DrawerParamList, RootStackParamList } from '../types/interfaces/NavigationTypes';

// Criação dos stacks e drawer
const Stack = createStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();

function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#ff820d',
        },
        headerTintColor: '#fff',
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="Ordem de Serviços Agendados"
        component={OsAgendados}
        options={{
          headerShown: false, // Oculta o header nesta tela específica
        }}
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

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      initialRouteName="Ordem de Serviços Agendados"
      screenOptions={{
        drawerStyle: {
          backgroundColor: '#ff820d',
        },
        drawerActiveTintColor: '#fff',
        drawerInactiveTintColor: '#172763',
        drawerActiveBackgroundColor: '#3f4a8e',
        headerStyle: {
          backgroundColor: '#ff820d',
        },
        headerTintColor: '#fff',
      }}
    >
      <Drawer.Screen
        name="Ordem de Serviços Agendados"
        component={MainStack}
        options={{ title: 'Ordem de Serviços Agendados' }}
      />
      <Drawer.Screen name="Profile" component={ProfileScreen} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
      <Drawer.Screen name="Sair" component={LogoutScreen} />
    </Drawer.Navigator>
  );
}


export default function AppNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="MainApp" component={DrawerNavigator} />
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}
