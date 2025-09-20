import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';

// Configuração específica para web que contorna problemas do expo-sqlite
export const getSQLiteConfig = () => {
  if (Platform.OS === 'web') {
    // Para web, usar uma implementação mock ou alternativa
    return {
      openDatabaseAsync: async (name: string) => {
        console.warn('SQLite não suportado no web, usando mock');
        return {
          execAsync: async () => ({ changes: 0, lastInsertRowId: 0 }),
          closeAsync: async () => {},
          getAllAsync: async () => [],
          getFirstAsync: async () => null,
          runAsync: async () => ({ changes: 0, lastInsertRowId: 0 }),
        } as any;
      }
    };
  }
  
  return SQLite;
};

// Hook para usar SQLite de forma compatível com web
export const useSQLite = () => {
  const SQLiteModule = getSQLiteConfig();
  
  return {
    openDatabaseAsync: SQLiteModule.openDatabaseAsync,
    isSupported: Platform.OS !== 'web'
  };
};
