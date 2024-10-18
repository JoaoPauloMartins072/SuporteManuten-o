import React, { useEffect, useState } from 'react';
import { View, Text, Button, TextInput, Switch, StyleSheet, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker'; // Importe o Picker
import { fetchQuizData } from '../services/buscarOs';
import { colors } from '../../assets/theme';
import { submitQuizResponse } from '../services/quizResponseService'; // Importe a função
import ImageUploader from './ImageUploader'; // Importe o seu componente ImageUploader

interface QuizItem {
  id: number;
  pergunta: string;
  idPai: number | null;
}

interface ApiResponse {
  items: QuizItem[];
  resultado: string;
}

interface FormularioOrdemProps {
  orderServiceId: number;
}

interface PerguntaImagem {
  idPergunta: number;
  imageUrl: string;
}

const FormularioOrdem: React.FC<FormularioOrdemProps> = ({ orderServiceId }) => {
  const [resultado, setResultado] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<number, { text: string; selected: string; approved: boolean; imageUrl?: string }>>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]); // Estado para controlar os itens enviados
  const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]); // Estado para controlar os itens enviados

  useEffect(() => {
    const loadQuizData = async () => {
      try {
        const data: ApiResponse = await fetchQuizData();
        setResultado(data);
      } catch (err) {
        setError('Erro ao carregar dados do quiz');
      } finally {
        setLoading(false);
      }
    };

    loadQuizData();
  }, []);

  const handleSwitchChange = (id: number, value: boolean) => {
    setFormData((prevData) => ({
      ...prevData,
      [id]: { ...prevData[id], approved: value },
    }));
  };

  const handleTextChange = (id: number, value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      [id]: { ...prevData[id], text: value },
    }));
  };

  const handleSelectChange = (id: number, value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      [id]: { ...prevData[id], selected: value },
    }));
  };

  const handleImageUpload = (id: number, imageUrl: string) => {
    setPerguntaImagens((prevPerguntaImagens) => [...prevPerguntaImagens, { idPergunta: id, imageUrl: imageUrl }]);
    console.log(perguntaImagens);
  };

  const handleSubmit = async (subItemId: number) => {
    const itemToSubmit = resultado?.items.find((item) => item.id === subItemId);
    
    const perguntas = perguntaImagens.filter((pergunta) => pergunta.idPergunta === subItemId);

    for(let pergunta in perguntas) {
      console.log(pergunta);
    }
    // console.log("itemToSubmit", itemToSubmit)
    // if (itemToSubmit) {
    //   const resposta = {
    //     orderServiceId: orderServiceId,               // ID da ordem de serviço
    //     quizId: itemToSubmit.id,                      // ID do quiz
    //     response: formData[itemToSubmit.id]?.selected || 'N/OK', // Resposta do formulário
    //     reprovacao: formData[itemToSubmit.id]?.approved || false, // Se foi reprovado
    //     //imagemUrl: 'https://grupoabr.com.br/wp-content/uploads/2020/11/tubos-metalon.jpg', // URL para teste não apagar este comentario 
    //     imagemUrl: formData[itemToSubmit.id]?.imageUrl || 'sem imagem', // URL da imagem do uploader
    //     observacao: formData[itemToSubmit.id]?.text || '', // Observações
    //   };
  
    //   try {
    //     // Envia os dados para o endpoint via quizResponseService
    //     await submitQuizResponse(resposta);
  
    //     console.log('Dados enviados com sucesso:', JSON.stringify(resposta, null, 2));
  
    //     // Adiciona o ID do item enviado no estado de enviados
    //     setSubmittedItems((prevSubmittedItems) => [...prevSubmittedItems, subItemId]);
  
    //     // Exibir mensagem de sucesso ou algum feedback para o usuário, se necessário
    //   } catch (error) {
    //     console.error('Erro ao enviar dados:', error);
    //     // Exibir uma mensagem de erro para o usuário, se necessário
    //   }
    // }
  };

  if (loading) return <Text>Carregando dados...</Text>;
  if (error) return <Text>{error}</Text>;

  return (
    <View style={styles.container}>
      {resultado && resultado.items && (
        <View>
          {resultado.items
            .filter((item) => item.idPai === null)
            .sort((a, b) => a.id - b.id)
            .map((titulo) => (
              <View key={titulo.id} style={styles.itemContainer}>
                <Text style={styles.itemTitulo}>{titulo.pergunta}</Text>

                {resultado.items
                  .filter((subItem) => subItem.idPai === titulo.id)
                  .sort((a, b) => a.id - b.id)
                  .map((subItem) => (
                    <View key={subItem.id} style={styles.subItemContainer}>
                      <Text style={styles.subItemTexto}>{subItem.pergunta}</Text>

                      {/* Select (Drop-down) */}
                      <Text style={styles.label}>Selecione uma opção:</Text>
                      <Picker
                        selectedValue={formData[subItem.id]?.selected || ''}
                        onValueChange={(value) => handleSelectChange(subItem.id, value)}
                        style={styles.input}
                      >
                        <Picker.Item label="N/OK" value="N/OK" />
                        <Picker.Item label="OK" value="OK" />
                        <Picker.Item label="N/A" value="N/A" />
                      </Picker>

                      {/* Text Area */}
                      <Text style={styles.label}>Comentário:</Text>
                      <TextInput
                        style={styles.textArea}
                        multiline
                        placeholder="Digite um comentário"
                        value={formData[subItem.id]?.text || ''}
                        onChangeText={(value) => handleTextChange(subItem.id, value)}
                      />

                      {/* Image Uploader */}
                      <ImageUploader onUpload={(imageUrl) => handleImageUpload(subItem.id, imageUrl)} />

                      {/* Switch */}
                      <View style={styles.switchContainer}>
                        <Text style={styles.switchLabel}>Reprovado:</Text>
                        <Switch
                          trackColor={{ false: '#ccc', true: colors.primary }}
                          thumbColor={formData[subItem.id]?.approved ? colors.secondary : '#f4f3f4'}
                          value={formData[subItem.id]?.approved || false}
                          onValueChange={(value) => handleSwitchChange(subItem.id, value)}
                        />
                      </View>

                      {/* Botão de Enviar */}
                      <Button
                        title="Enviar"
                        onPress={() => handleSubmit(subItem.id)}
                        color={colors.primary}
                        disabled={submittedItems.includes(subItem.id)} // Desativa o botão se já foi enviado
                      />

                      {/* Mensagem de sucesso ao enviar */}
                      {submittedItems.includes(subItem.id) && (
                        <View style={styles.enviado}>
                          <Text style={styles.enviadoText}>Item enviado com sucesso!</Text>
                        </View>
                      )}
                    </View>
                  ))}
              </View>
            ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
    paddingTop: 0,
  },
  itemContainer: {
    marginBottom: 20,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemTitulo: {
    fontWeight: 'bold',
    fontSize: 20,
    color: colors.secondary, 
    marginBottom: 10,
  },
  subItemContainer: {
    marginLeft: 10,
    marginTop: 10,
  },
  subItemTexto: {
    fontSize: 16,
    color: colors.secondary, 
    fontWeight: 'bold',
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    height: 80,
    marginBottom: 10,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  switchLabel: {
    fontSize: 16,
    color: '#333',
    marginRight: 10,
  },
  enviado: {
    backgroundColor: '#d9ffd9', // Fundo verde claro para itens enviados
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
  },
  enviadoText: {
    color: '#4caf50', // Texto verde para sucesso
    fontWeight: 'bold',
  },
});

export default FormularioOrdem;
