import React, { useEffect, useState } from 'react';
import { View, Text, Button, TouchableOpacity, StyleSheet, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import { TextInput } from 'react-native-gesture-handler';
import { ProcedimentoProps } from '../types/interfaces/ProcedimentoInterfaces';
import { enviarRespostasQuiz, fetchQuizResponsesProcedimento } from '../services/responseService';
import { fetchQuizImages, fetchQuizImageUrl } from '../services/quizService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PerguntaImagem } from '../types/interfaces/FormularioInterfaces';


const Procedimento: React.FC<ProcedimentoProps> = ({ orderServiceId }) => {
    const [quizItems, setQuizItems] = useState([]);
    const [saveStatus, setSaveStatus] = useState({});
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [submittedItems, setSubmittedItems] = useState<number[]>([]); // Estado para controlar os itens enviados
    const [renderedImages, setRenderedImages] = useState<Record<number, string>>({}); // Armazena URLs das imagens
    const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]); // Estado para controlar os itens enviados

    useEffect(() => {
        const loadQuizData = async () => {
            try {
                const data = await fetchQuizImages();
                setQuizItems(data.items);

                // Buscar respostas previamente enviadas
                const responses = await fetchQuizResponsesProcedimento(orderServiceId);

                if (responses) {
                    const formattedResponses = responses.reduce((acc, response) => {
                        acc[response.quizReportId] = {
                            comentario: response.observacao,
                            imagens: response.imagens || []
                        };
                        return acc;
                    }, {});

                    const fetchImagePromises: Promise<PerguntaImagem>[] = [];
                      
                    // Pré-carregar URLs das imagens
                    for (const response of responses) {
                        if (response.imagens && response.imagens.length > 0) {
                            console.log(response.imagens)
                            for (const image of response.imagens) {
                            // Acumula as promessas de fetchImage
                            fetchImagePromises.push(
                                fetchQuizImageUrl(image.id).then((imagemUrl) => ({
                                idPergunta: response.quizReportId,
                                imagemUri: imagemUrl,
                                }))
                            );
                            }
                        }
                    }

                    // Pré-carregar URLs das imagens
                    for (const response of responses) {
                        if (response.imagens && response.imagens.length > 0) {
                            for (const image of response.imagens) {
                                try {
                                    const imageUrl = await fetchQuizImageUrl(image.id);
                                    setRenderedImages((prev) => ({ ...prev, [image.id]: imageUrl }));
                                } catch (error) {
                                    console.error(`Erro ao buscar imagem com ID ${image.id}:`, error);
                                }
                            }
                        }
                    }

                    setFormData(formattedResponses);
                    
                    // Aguarda todas as promessas concluírem
                    const perguntasImagensQuiz = await Promise.all(fetchImagePromises);
                    console.log(perguntasImagensQuiz)
                    setPerguntaImagens(perguntasImagensQuiz);
                }

            } catch (error) {
                console.error('Erro ao buscar dados do quiz:', error);
            } finally {
                setLoading(false);
            }
        };

        loadQuizData();
    }, [orderServiceId]);


    const handleSectionSubmit = async (parentId: number) => {
        try {
            const respostas = quizItems
                .filter(item => item.idPai === parentId)
                .map((item) => {
                    const imagens = formData[item.id]?.imagens || [];
                    const arquivosValidos = imagens.map((img) => {
                        if (img.file instanceof Blob || img.file instanceof File) {
                            return img.file; // Certifica-se de que são Blobs ou Files
                        } else {
                            console.warn(`Imagem inválida no item ${item.id}`);
                            throw new Error('Imagem enviada não é do tipo Blob ou File.');
                        }
                    });
    
                    return {
                        orderServiceId: orderServiceId,
                        QuizReportId: item.id,
                        observacao: formData[item.id]?.comentario || null,
                        Arquivos: arquivosValidos, // Inclui apenas arquivos válidos
                    };
                });
    
            // Verifica o conteúdo das respostas antes de enviar
    
            await enviarRespostasQuiz(orderServiceId, respostas);
            setSubmittedItems((prev) => [...prev, parentId]); // Atualiza o estado para indicar que foi enviado
        } catch (error) {
            console.error('Erro ao enviar respostas:', error);
        }
    };

    const handleSave = async (parentId: number) => {
        try {
          const savedData = {
            ...formData,
            ...quizItems
              .filter(item => item.idPai === parentId)
              .reduce((acc, item) => ({
                ...acc,
                [item.id]: {
                  comentario: formData[item.id]?.comentario || '',
                },
              }), {}),
          };
      
          await AsyncStorage.setItem('formData', JSON.stringify(savedData));
          setFormData(savedData);
          setSaveStatus((prev) => ({ ...prev, [parentId]: true }));
      
          setTimeout(() => {
            setSaveStatus((prev) => ({ ...prev, [parentId]: false }));
          }, 2000);
        } catch (error) {
          console.error('Erro ao salvar no AsyncStorage:', error);
        }
    };

    const handleImageUpload = (itemId: number, imagemUri: string) => {
        console.log('Imagem enviada:', imagemUri);
        console.log(perguntaImagens)

        setFormData((prevState) => ({
            ...prevState,
            [itemId]: {
                ...prevState[itemId],
                imagens: [
                    ...(prevState[itemId]?.imagens || []),
                    { id: Date.now().toString(), imagemUri },
                ],
            },
        }));

    };

    const handleImageDelete = (itemId: number, imageId: string) => {
        setFormData((prevState) => ({
            ...prevState,
            [itemId]: {
                ...prevState[itemId],
                imagens: (prevState[itemId]?.imagens || []).filter((img: { id: string; }) => img.id !== imageId),
            },
        }));
    };

    const renderItems = (parentId: number) => {
        const parentItems = quizItems.filter(item => item.idPai === parentId);
        if (parentItems.length === 0) return null;

        return parentItems.map((item) => (
            <View key={item.id} style={styles.item}>
                <Text style={styles.subtitle}>{item.pergunta} - {item.id}</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Digite a justificativa por não haver foto"
                    onChangeText={(text) => setFormData((prevState) => ({
                        ...prevState,
                        [item.id]: { ...prevState[item.id], comentario: text },
                    }))}
                    value={formData[item.id]?.comentario || ''} // Garante que o valor seja uma string, não undefined
                />

                {/* Renderizar Imagens Existentes */}
               
                {/* Image Uploader para novas imagens */}
                <ImageUploader
                    imagensUris={perguntaImagens.filter((pergunta) => pergunta.idPergunta === item.id).map((pergunta) => pergunta.imagemUri || '')}
                    onUpload={(image) => handleImageUpload(item.id, image)}
                    onDelete={(image) => handleImageDelete(item.id, image)}
                />
            </View>
        ));
    };

    return (
        <View style={styles.itemContainer}>
            {quizItems
                .filter(item => item.idPai === null && item.id !== 1 && item.id !== 6)
                .map((parent) => (
                    <View key={parent.id} style={styles.parentContainer}>
                        <View style={styles.titleContainer}>
                            <Text style={styles.title}>{parent.pergunta}</Text>
                            <TouchableOpacity onPress={() => handleSave(parent.id)}>
                                <Icon name="save" size={20} color={saveStatus[parent.id] ? colors.success : colors.secondary} />
                            </TouchableOpacity>
                        </View>
                        {renderItems(parent.id)}
                        <View style={styles.submitButtonContainer}>
                            <Button
                                title={`Enviar ${parent.pergunta}`}
                                onPress={() => handleSectionSubmit(parent.id)}
                                color={colors.primary}
                                disabled={submittedItems.includes(parent.id)} // Desativa o botão se já foi enviado
                            />
                            {submittedItems.includes(parent.id) && (
                                <View style={styles.enviado}>
                                    <Text style={styles.enviadoText}>Respostas enviadas com sucesso!</Text>
                                </View>
                            )}
                        </View>
                    </View>
                ))}
        </View>
    );
};

const styles = StyleSheet.create({
    itemContainer: {
        marginBottom: 20,
    },
    parentContainer: {
        marginBottom: 15,
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    titleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.secondary,
    },
    submitButtonContainer: {
        marginTop: 10,
    },
    item: {
        marginBottom: 15,
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        borderRadius: 5,
        marginBottom: 10,
    },
    enviado: {
        backgroundColor: '#d9ffd9',
        padding: 10,
        borderRadius: 5,
        marginTop: 10,
    },
    enviadoText: {
        color: '#4caf50',
        fontWeight: 'bold',
    },
    imageContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 10,
    },
    image: {
        width: 100,
        height: 100,
        marginRight: 10,
        marginBottom: 10,
        borderRadius: 5,
    },
});

export default Procedimento;
