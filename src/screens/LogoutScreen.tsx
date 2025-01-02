import React from 'react';
import { useAuth } from '../context/AuthContext';
import { NavigationProp } from '@react-navigation/native';

const LogoutScreen: React.FC<{ navigation: NavigationProp<any> }> = ({ navigation }) => {

  const { logout } = useAuth();

  React.useEffect(() => {
    logout(); // Executa o logout
    
  }, [logout, navigation]);

  return null; // Não renderiza nada
};

export default LogoutScreen;
