import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { fetchOrderDetails } from '../services/buscarOs';
import FormularioOrdem from '../components/FormularioOrdem';

interface OrdemDeServico {
  id: number;
  clienteId: number;
  protocolo: string;
  status: string;
  nomeCliente: string;
  endereco: string;
  complemento?: string;
  CEP: string;
  bairro: string;
  cidade: string;
  uf: string;
}

const DetalheOrdem: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { ordemId } = route.params as { ordemId: number };
  
  const [ordem, setOrdem] = useState<OrdemDeServico | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrderDetails = async () => {
      try {
        const ordemData = await fetchOrderDetails(ordemId);
        console.log('Ordem recebida:', ordemData);
        setOrdem(ordemData);
      } catch (err) {
        setError('Erro ao carregar detalhes da ordem');
      } finally {
        setLoading(false);
      }
    };
    loadOrderDetails();
  }, [ordemId]);

  // Define o título da tela dinamicamente
  React.useLayoutEffect(() => {
    if (ordem) {
      navigation.setOptions({ title: `Ordem de Serviço Numero:${ordem.id}` });
    }
  }, [navigation, ordem]);

  if (loading) return <Text>Carregando detalhes...</Text>;
  if (error) return <Text>{error}</Text>;

  return (
    <View style={styles.container}>
      {ordem ? (
        <>
          <Text style={styles.title}>Detalhes da Ordem</Text>
          <Text style={styles.text}>ID: {ordem.id}</Text>
          <Text style={styles.text}>Protocolo: {ordem.protocolo}</Text>
          <Text style={styles.text}>Status: {ordem.status}</Text>
          <Text style={styles.text}>Nome do Cliente: {ordem.nomeCliente}</Text>
          <Text style={styles.text}>Endereço: {ordem.endereco}</Text>
          <Text style={styles.text}>Cidade: {ordem.cidade}, {ordem.uf}</Text>

          
          <FormularioOrdem />
          
        </>
        
        
      ) : (
        <Text>Ordem não encontrada.</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  text: {
    fontSize: 16,
    marginBottom: 5,
  },
});

export default DetalheOrdem;
