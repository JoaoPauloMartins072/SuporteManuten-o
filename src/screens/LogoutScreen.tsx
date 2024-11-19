import React from 'react';
import { useAuth } from '../context/AuthContext';

const LogoutScreen = ({ navigation }) => {
  const { logout } = useAuth();

  React.useEffect(() => {
    logout(); // Executa o logout
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }], // Redefine a pilha para que apenas a tela de login permaneça
    });
  }, [logout, navigation]);

  return null; // Não renderiza nada
};

export default LogoutScreen;
