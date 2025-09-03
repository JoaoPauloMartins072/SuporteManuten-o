import React, { useEffect } from 'react';
import { AuthProvider } from './src/context/AuthContext';
import { CacheSyncProvider } from './src/context/CacheSyncContext';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AppNavigator from './src/navigation/AppNavigator';
import { ErrorProvider } from './src/context/ErrorContext';
import { SessionManagerProvider } from './src/context/SessionManagerContext';
import { initializeSyncService } from './src/services/syncService';

export default function App() {
  useEffect(() => {
    // Inicializar serviços essenciais
    initializeSyncService();
    console.log('🚀 [APP] Serviços inicializados');
  }, []);

  return (
    <ErrorProvider>
      <AuthProvider>
        <SessionManagerProvider>
          <CacheSyncProvider>
            <NavigationContainer>
              <AppNavigator />
            </NavigationContainer>
          </CacheSyncProvider>
        </SessionManagerProvider>
      </AuthProvider>
    </ErrorProvider>
  );
}
