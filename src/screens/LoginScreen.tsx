import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Dimensions } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../../assets/theme';
import * as Animatable from 'react-native-animatable'; // Biblioteca para animações

// Obter o tamanho da tela
const { width, height } = Dimensions.get('window');

const LoginScreen = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    // Apenas um login simulado; chame `login()` para definir o estado como autenticado
    login();
  };

  return (
    <View style={styles.container}>
      <Animatable.Text 
        style={styles.title} 
        animation="fadeIn" 
        duration={1500} // Tempo da animação
      >
        Log in
      </Animatable.Text>
      
      <Animatable.View 
        animation="fadeInUp" 
        duration={1500} 
        delay={500} // Adiciona um pequeno atraso entre as animações
      >
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#ccc"
          keyboardType="email-address"
          onChangeText={setEmail}
        />
      </Animatable.View>
      
      <Animatable.View 
        animation="fadeInUp" 
        duration={1500} 
        delay={1000} // Atraso maior para o campo de senha
      >
        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor="#ccc"
          secureTextEntry
          onChangeText={setPassword}
        />
      </Animatable.View>
      
      <Animatable.View 
        animation="fadeInUp" 
        duration={1500} 
        delay={1500} // Atraso para o botão
      >
        <Pressable 
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed
          ]}
          onPress={handleLogin}
        >
          <Text style={styles.buttonText}>Entrar</Text>
        </Pressable>
      </Animatable.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 30, // Aumentei o tamanho da fonte para chamar mais atenção
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 20,
    textShadowColor: '#000',  // Cor da sombra
    textShadowOffset: { width: 2, height: 2 }, // Deslocamento da sombra
    textShadowRadius: 10,  // Espalhamento da sombra
  },
  input: {
    width: width * 0.8,  // 80% da largura da tela
    height: height * 0.06,  // Ajusta a altura do campo de entrada de forma proporcional à altura da tela
    backgroundColor: colors.secondary,
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 16,
    color: '#fff',
    marginBottom: 15,
    shadowColor: '#000', // Cor da sombra
    shadowOffset: { width: 0, height: 2 }, // Deslocamento da sombra
    shadowOpacity: 0.3, // Opacidade da sombra
    shadowRadius: 4, // Raio da sombra
  },
  button: {
    width: width * 0.6,  // 60% da largura da tela
    height: height * 0.06,  // 6% da altura da tela
    backgroundColor: colors.secondary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#000', // Sombra para o botão
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  buttonPressed: {
    backgroundColor: '#ff820d', // Cor alternativa para o estado pressionado
  },
  buttonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default LoginScreen;
