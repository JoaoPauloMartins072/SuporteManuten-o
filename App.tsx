import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { ErrorProvider } from './src/context/ErrorContext';
import { SessionManagerProvider } from './src/context/SessionManagerContext';

export default function App() {
  return (
    <ErrorProvider>
      <AuthProvider>
        <SessionManagerProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </SessionManagerProvider>
      </AuthProvider>
    </ErrorProvider>
  );
}
