import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Button } from 'react-native';
import { useAuth } from '../context/AuthContext';
import HomeScreen from '../screens/HomeScreen';
import OsAgendados from '../screens/OsAgendados';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Drawer = createDrawerNavigator();

function AppNavigator({ navigation }) {
  const { logout } = useAuth(); // Pega a função de logout do contexto

  const handleLogout = () => {
    logout(); // Limpar os dados de autenticação
    navigation.navigate('Login'); // Navegar para a tela de login após logout
  };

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
      <Drawer.Screen name="Home" component={HomeScreen} />
      <Drawer.Screen name="Ordem de Serviços Agendados" component={OsAgendados} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
      <Drawer.Screen name="Profile" component={ProfileScreen} />
      <Drawer.Screen
        name="Sair"
        component={() => null} // Não renderiza uma tela, apenas executa a função de logout
        options={{
          drawerLabel: () => <Button title="Sair" onPress={handleLogout} />, // Botão de sair no menu lateral
        }}
      />
    </Drawer.Navigator>
  );
}


export default AppNavigator;
