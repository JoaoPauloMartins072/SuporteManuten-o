import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Dimensions, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../../assets/theme';
import * as Animatable from 'react-native-animatable';
import { loginService } from '../services/authService'; // Importa o serviço de login

const { width, height } = Dimensions.get('window');

const LoginScreen = () => {
  const { login } = useAuth(); // Obtém o método login do contexto
  const [email, setEmail] = useState('joao.paulo@ibasolutions.com.br'); //remover dados 
  const [password, setPassword] = useState('Iba@2025');  //remover dados 
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await loginService({ email, password }); // Chama o serviço de login
      // Aqui você pode armazenar o token, se necessário
      //console.log('Token recebido:', response.token);
      login(); // Atualiza o estado de autenticação
    } catch (error: any) {
      Alert.alert('Erro de Autenticação', error.message);
    } finally {
      setIsLoading(false);
    }
  };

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
