import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../../assets/theme';
import * as Animatable from 'react-native-animatable';
import { isLogged, loginService, meAsync, logout } from '../services/authService';
import { shouldLogSubCategory } from '../config/loggingConfig';

const { width, height } = Dimensions.get('window');

const LoginScreen = () => {
  const { login } = useAuth(); // Obtém o método login do contexto
  const [email, setEmail] = useState('joao.paulo@ibasolutions.com.br'); // Remover dados
  const [password, setPassword] = useState('Iba@2025'); // Remover dados
  const [isLoading, setIsLoading] = useState(false); // Carregamento do botão de login
  const [isCheckingLogin, setIsCheckingLogin] = useState(true); // Carregamento inicial da validação

  // Sistema de logging detalhado
  const log = (message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    if (!shouldLogSubCategory('auth', 'login')) return;
    
    const timestamp = new Date().toISOString();
    const prefix = `[LoginScreen] [${timestamp}]`;
    
    switch (type) {
      case 'success':
        console.log(`✅ ${prefix} ${message}`, data || '');
        break;
      case 'warning':
        console.warn(`⚠️ ${prefix} ${message}`, data || '');
        break;
      case 'error':
        console.error(`❌ ${prefix} ${message}`, data || '');
        break;
      default:
        console.log(`ℹ️ ${prefix} ${message}`, data || '');
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    setIsLoading(true);

    try {
      log('🚀 Iniciando processo de login', { 
        email,
        timestamp: new Date().toISOString()
      });

      const response = await loginService({ email, password }); // Chama o serviço de login
      
      log('✅ Login bem-sucedido', { 
        email,
        userId: response?.user?.id ?? null,
        timestamp: new Date().toISOString()
      }, 'success');

      login(); // Atualiza o estado de autenticação
    } catch (error: any) {
      log('❌ Erro no login', { 
        error: error.message,
        email,
        timestamp: new Date().toISOString()
      }, 'error');

      Alert.alert('Erro de Autenticação', 'Verifique suas credenciais e tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        log('🔍 Verificando status de login inicial', { timestamp: new Date().toISOString() });

        const logged = await isLogged();
        if (logged) {
          log('✅ Usuário já logado, verificando dados', { timestamp: new Date().toISOString() });
          
          const isMe = await meAsync();
          if (isMe) {
            log('✅ Dados do usuário válidos, fazendo login automático', { timestamp: new Date().toISOString() }, 'success');
            login();
          } else {
            log('❌ Dados do usuário inválidos, realizando logout', { timestamp: new Date().toISOString() });
            await logout();
            setIsCheckingLogin(false);
          }
        } else {
          log('ℹ️ Usuário não logado', { timestamp: new Date().toISOString() });
          setIsCheckingLogin(false);
        }
      } catch (error) {
        log('❌ Erro ao verificar status de login', { 
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date().toISOString()
        }, 'error');
        
        setIsCheckingLogin(false);
      }
    };

    checkLoginStatus();
  }, [login]);

  if (isCheckingLogin) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>Verificando sessão...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animatable.Text style={styles.title} animation="fadeIn" duration={1500}>
        Log in
      </Animatable.Text>

      <Animatable.View animation="fadeInUp" duration={1500} delay={500}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#ccc"
          keyboardType="email-address"
          onChangeText={setEmail}
          value={email}
        />
      </Animatable.View>

      <Animatable.View animation="fadeInUp" duration={1500} delay={1000}>
        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor="#ccc"
          secureTextEntry
          onChangeText={setPassword}
          value={password}
        />
      </Animatable.View>

      <Animatable.View animation="fadeInUp" duration={1500} delay={1500}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Entrando...' : 'Entrar'}
          </Text>
        </Pressable>
      </Animatable.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#fff',
  },
  title: {
    fontSize: 30,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 20,
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
  },
  input: {
    width: width * 0.8,
    height: height * 0.06,
    backgroundColor: colors.secondary,
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 16,
    color: '#fff',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  button: {
    width: width * 0.6,
    height: height * 0.06,
    backgroundColor: colors.secondary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  buttonPressed: {
    backgroundColor: '#ff820d',
  },
  buttonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default LoginScreen;
