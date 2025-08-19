import React, { createContext, useState, useContext } from 'react';
import { getAuthToken, removeAuthToken } from '../services/tokenService';
import { logout as logoutService } from '../services/authService';

// Interface para o contexto de autenticação
interface AuthContextType {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
}

// Criando o AuthContext
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provedor do AuthContext
export const AuthProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Função de login
  const login = () => {
    setIsAuthenticated(true);
  };

  // Função de logout
  const logout = async () => {
    setIsAuthenticated(false);
    await logoutService();
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook para acessar o AuthContext
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
