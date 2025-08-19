import React, { createContext, useContext, ReactNode } from 'react';
import { useSessionManager } from '../hooks/useSessionManager';

interface SessionManagerContextType {
  updateActivity: () => Promise<void>;
  checkSessionValidity: () => Promise<boolean>;
  extendSession: () => Promise<void>;
  configureSession: (config: {
    maxIdleTime?: number;
    sessionTimeout?: number;
    autoRefreshInterval?: number;
  }) => Promise<void>;
  getSessionInfo: () => Promise<any>;
  clearSession: () => Promise<void>;
  initializeSession: () => Promise<void>;
}

const SessionManagerContext = createContext<SessionManagerContextType | undefined>(undefined);

interface SessionManagerProviderProps {
  children: ReactNode;
}

export const SessionManagerProvider: React.FC<SessionManagerProviderProps> = ({ children }) => {
  const sessionManager = useSessionManager();

  return (
    <SessionManagerContext.Provider value={sessionManager}>
      {children}
    </SessionManagerContext.Provider>
  );
};

export const useSessionManagerContext = () => {
  const context = useContext(SessionManagerContext);
  if (context === undefined) {
    throw new Error('useSessionManagerContext must be used within a SessionManagerProvider');
  }
  return context;
};
