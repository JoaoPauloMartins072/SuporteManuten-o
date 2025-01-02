import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import { TextInput } from 'react-native-gesture-handler';
import { ProcedimentoProps, QuizImageItem, Response, PerguntaImagem, FormattedResponse } from '../types/interfaces/ProcedimentoInterfaces';

import { enviarRespostasQuiz, fetchQuizResponsesProcedimento } from '../services/responseService';
import { fetchQuizImages, fetchQuizImageUrl } from '../services/quizService';






const Procedimento: React.FC<ProcedimentoProps> = ({ orderServiceId }) => {
    const [quizItems, setQuizItems] = useState<QuizImageItem[]>([]);
    const [saveStatus, setSaveStatus] = useState({});
    const [formData, setFormData] = useState<Record<number, { comentario?: string; imagens?: string[] }>>({});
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

                    const responses: Response[] = await fetchQuizResponsesProcedimento(orderServiceId);
                    const formattedResponses = responses.reduce<Record<number, { comentario?: string; imagens?: string[] }>>(
                        (acc, response) => {
                            acc[response.quizReportId] = {
                                comentario: response.observacao || undefined, // Transformar `null` em `undefined`
                                imagens: response.imagens?.map((img) => String(img.id)) || [],
                            };
                            return acc;
                        },
                        {}
                    );
                    
                      
                      setFormData(formattedResponses);
                      
                    const fetchImagePromises: Promise<PerguntaImagem>[] = [];
                      
                    // Pré-carregar URLs das imagens
                    for (const response of responses) {
                        if (response.imagens && response.imagens.length > 0) {
                          for (const image of response.imagens) {
                            fetchImagePromises.push(
                                fetchQuizImageUrl(String(image.id)).then((imagemUrl) => ({
                                    idPergunta: response.quizReportId,
                                    imagemUri: imagemUrl,
                                }))
                            );
                            
                          }
                        }
                      }
                      

                      setFormData(formattedResponses);
                    
                    // Aguarda todas as promessas concluírem
                    const perguntasImagensQuiz = await Promise.all(fetchImagePromises);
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
            console.log(parentId)
            console.log(perguntaImagens)
            const respostas = quizItems
                .filter(item => item.idPai === parentId)
                .map((item) => {
                    const perguntas = perguntaImagens.filter((pergunta) => pergunta.idPergunta === item.id);

                    const imagensUri = perguntas.filter((pergunta) => item.id == pergunta.idPergunta).map((pergunta) => pergunta.imagemUri);

                    return {
                        orderServiceId: orderServiceId,
                        quizReportId: item.id,
                        observacao: formData[item.id]?.comentario || null,
                        arquivos: imagensUri,
                    };
                });
            
            await enviarRespostasQuiz(orderServiceId, respostas);
            setSubmittedItems((prev) => [...prev, parentId]); // Atualiza o estado para indicar que foi enviado
        } catch (error) {
            console.error('Erro ao enviar respostas:', error);
        }
    };

    const handleImageUpload = (itemId: number, imagemUri: string) => {
        setPerguntaImagens((prevPerguntaImagens) => [
            ...prevPerguntaImagens,
            { idPergunta: itemId, imagemUri }
        ]);
    };

    const handleImageDelete = (itemId: number, imageUri: string) => {
        setPerguntaImagens((prevPerguntaImagens) => prevPerguntaImagens.filter((pergunta) => pergunta.imagemUri !== imageUri && pergunta.idPergunta == itemId));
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
                        </View>
                        {renderItems(parent.id)}
                        <View style={styles.submitButtonContainer}>
                            <Button
                                title={`Enviar`}
                                onPress={() => {
                                    console.log('Enviando respostas do quiz:', parent);
                                    handleSectionSubmit(parent.id)
                                }}
                                color={colors.primary}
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
