import React, { createContext, useState, useContext } from 'react';
import { AuthProviderProps } from '../types/interfaces/AuthContextInterfaces';


  
  const AuthContext = createContext({});

  export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState(null);
  
    return (
      <AuthContext.Provider value={{ user, setUser }}>
        {children}
      </AuthContext.Provider>
    );
  };
  
  // Hook para usar o AuthContext
  export const useAuth = () => useContext(AuthContext);