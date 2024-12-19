import React from 'react';
import { useAuth } from '../context/AuthContext';

const LogoutScreen = ({ navigation }) => {
  const { logout } = useAuth();

  React.useEffect(() => {
    logout(); // Executa o logout
    
  }, [logout, navigation]);

  return null; // Não renderiza nada
};

export default LogoutScreen;
