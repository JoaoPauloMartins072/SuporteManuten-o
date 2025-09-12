import AsyncStorage from "@react-native-async-storage/async-storage";

export const getAuthToken = async () => {
    const token = await AsyncStorage.getItem('token');
    return token;
}

export const setAuthToken = async (token: string) => {
    await AsyncStorage.setItem('token', token);
}

export const removeAuthToken = async () => {
    await AsyncStorage.removeItem('token');
}

// Funções movidas do api.ts para quebrar o require cycle
export const getToken = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    return token;
  } catch (error) {
    console.error('Erro ao obter token do AsyncStorage:', error);
    return null;
  }
};

export const removeToken = async () => {
  try {
    await AsyncStorage.removeItem('token');
  } catch (error) {
    console.error('Erro ao remover token do AsyncStorage:', error);
  }
};