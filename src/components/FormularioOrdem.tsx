import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, ScrollView } from 'react-native';
import { fetchQuizData } from '../services/buscarOs';

interface QuizItem {
  id: number;
  pergunta: string;
  idPai: number | null;
}

interface ApiResponse {
  items: QuizItem[];
  resultado: string;
}

const FormularioOrdem: React.FC = () => {
  const [resultado, setResultado] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);

  useEffect(() => {
    const loadQuizData = async () => {
      try {
        const data: ApiResponse = await fetchQuizData();
        console.log(data);
        setResultado(data);
      } catch (err) {
        setError('Erro ao carregar dados do quiz');
      } finally {
        setLoading(false);
      }
    };

    loadQuizData();
  }, []);

  const handleSubmit = async () => {
    try {
      setSubmitSuccess(true);
      setSubmitError(null);
    } catch (err) {
      setSubmitError('Erro ao enviar o formulário');
      setSubmitSuccess(false);
    }
  };

  if (loading) return <Text>Carregando dados...</Text>;
  if (error) return <Text>{error}</Text>;

  // Função que divide a pergunta em subtítulo e instruções
  const processaPergunta = (pergunta: string) => {
    const splitChar = "1."; // Caracter para dividir a string
    const index = pergunta.indexOf(splitChar); // Encontrar o índice de "1."

    console.log('Pergunta original:', pergunta); // Log da pergunta original
    console.log('Índice de "1.":', index); // Log do índice encontrado

    if (index !== -1) {
      const perguntaParte1 = pergunta.substring(0, index).trim(); // Parte antes de "1."
      const perguntaParte2 = pergunta.substring(index).trim(); // Parte a partir de "1."

      console.log('Pergunta Parte 1:', perguntaParte1); // Log da parte 1
      console.log('Pergunta Parte 2:', perguntaParte2); // Log da parte 2

      // Agora vamos dividir a perguntaParte2 em partes, a cada número seguido de ponto

      const partesInstrucoes = perguntaParte2
        .split(/(?=\d+\.\s)/) // Divide a cada "n. "
        .map(parte => parte.trim())
        .filter(parte => parte.length > 0); // Remover strings vazias

      console.log('Partes Instruções:', partesInstrucoes); // Log das partes de instruções

      return {
        pergunta: perguntaParte1, // Atualiza a pergunta
        perguntaParte1,
        perguntaParte2: partesInstrucoes, // Retorna um array de partes
      };
    }

    console.log('Retornando item original'); // Log se "1." não for encontrado
    return { pergunta, perguntaParte1: pergunta, perguntaParte2: [] }; // Retorna item original se "1." não for encontrado
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        {resultado && resultado.items && (
          <View>
            {resultado.items
              .filter((item) => item.idPai === null)
              .sort((a, b) => a.id - b.id)
              .map((titulo) => (
                <View key={titulo.id} style={styles.itemContainer}>
                  {/* Título destacado */}
                  <Text style={styles.itemTitulo}>{titulo.pergunta}</Text>

                  {resultado.items
                    .filter((subItem) => subItem.idPai === titulo.id)
                    .sort((a, b) => a.id - b.id)
                    .map((subItem) => {
                      const { pergunta, perguntaParte1, perguntaParte2 } = processaPergunta(subItem.pergunta);
                      return (
                        <View key={subItem.id} style={styles.subItemContainer}>
                          {/* Subtítulo */}
                          <Text style={styles.subItemTexto}>{perguntaParte1}</Text>

                          {/* Instruções */}
                          {perguntaParte2.length > 0 && (
                            <View style={styles.instrucoesContainer}>
                              {perguntaParte2.map((instrucao, index) => (
                                <Text key={index} style={styles.instrucoesTexto}>
                                  {instrucao}
                                </Text>
                              ))}
                            </View>
                          )}
                        </View>
                      );
                    })}





                </View>
              ))}
          </View>
        )}

        <Button title="Enviar" onPress={handleSubmit} />

        {submitSuccess && <Text style={styles.success}>Formulário enviado com sucesso!</Text>}
        {submitError && <Text style={styles.error}>{submitError}</Text>}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  itemContainer: {
    marginBottom: 15,
  },
  itemTitulo: {
    fontWeight: 'bold',
    fontSize: 20,
    color: '#333',
  },
  subItemContainer: {
    marginLeft: 20,
    marginTop: 10,
  },
  subItemTexto: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  instrucoesContainer: {
    marginTop: 5,
  },
  instrucoesTitulo: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  instrucoesTexto: {
    fontSize: 14,
    color: '#333',
  },
  success: {
    color: 'green',
    marginTop: 10,
  },
  error: {
    color: 'red',
    marginTop: 10,
  },
});

export default FormularioOrdem;
