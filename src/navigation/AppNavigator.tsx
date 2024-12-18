// src/navigation/AppNavigator.tsx
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import OsAgendados from '../screens/OsAgendados';
import DetalheOrdem from '../screens/DetalheOrdem';
import LoginScreen from '../screens/LoginScreen';
import { useAuth } from '../context/AuthContext';
import LogoutScreen from '../screens/LogoutScreen';
import { RootStackParamList } from '../types/interfaces/RootStackParamList';

const Stack = createStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#ff820d',
        },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen
        name="Ordem de Serviços Agendados"
        component={OsAgendados}
        options={{
          headerShown: false, // Oculta o header desta tela específica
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
      initialRouteName="Home"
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
      <Drawer.Screen
        name="Sair"
        component={LogoutScreen}
      />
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
