// Versão Antiga do Componente Procedimento

import React, { useEffect, useState } from 'react';
import { View, Text, Button, TextInput, StyleSheet } from 'react-native';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import { ProcedimentoProps, QuizImageItem, PerguntaImagem } from '../types/interfaces/ProcedimentoInterfaces';
import { Response } from '../types/interfaces/ResponseInterface';

import { enviarRespostasQuiz, fetchQuizResponsesProcedimento } from '../services/responseService';
import { fetchQuizImages, fetchQuizImageUrl } from '../services/quizService';

const Procedimento: React.FC<ProcedimentoProps> = ({ orderServiceId }) => {
    const [quizItems, setQuizItems] = useState<QuizImageItem[]>([]);
    const [formData, setFormData] = useState<Record<number, { comentario?: string; imagens?: string[] }>>({});
    const [loading, setLoading] = useState(true);
    const [submittedItems, setSubmittedItems] = useState<number[]>([]);
    const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]);

    useEffect(() => {
        const loadQuizData = async () => {
            try {
                console.log("Carregando itens do quiz...");
                const data = await fetchQuizImages();
                console.log("Itens do quiz carregados:", data);
                setQuizItems(data.items);

                // Buscar respostas previamente enviadas
                console.log("Buscando respostas previamente enviadas...");
                const responses: Response[] = await fetchQuizResponsesProcedimento(orderServiceId);
                console.log("Respostas recebidas da API:", responses);

                if (responses) {
                    const formattedResponses = responses.reduce<Record<number, { comentario?: string; imagens?: string[] }>>(
                        (acc, response: Response) => {
                            console.log("Processando resposta no reduce:", response);
                            acc[response.quizReportId] = {
                                comentario: response.observacao || undefined,
                                imagens: response.imagens?.map((img) => String(img.id)) || [],
                            };
                            return acc;
                        },
                        {}
                    );
                    
                    console.log("Respostas formatadas:", formattedResponses);
                    setFormData(formattedResponses);

                    // Pré-carregar URLs das imagens
                    console.log("Pré-carregando URLs das imagens...");
                    const fetchImagePromises: Promise<PerguntaImagem>[] = responses.flatMap((response: Response) =>
                        response.imagens?.map(async (image) => {
                            try {
                                console.log(`Buscando URL para a imagem ID: ${image.id}`);
                                const imagemUri = await fetchQuizImageUrl(String(image.id));
                                return { idPergunta: response.quizReportId, imagemUri };
                            } catch (error) {
                                console.error(`Erro ao carregar URL da imagem ${image.id}:`, error);
                                return { idPergunta: response.quizReportId, imagemUri: '' };
                            }
                        }) || []
                    );

                    const perguntasImagensQuiz = await Promise.all(fetchImagePromises);
                    console.log("URLs das imagens carregadas:", perguntasImagensQuiz);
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
            console.log("ID do Pai:", parentId);
            console.log("Imagens associadas antes do envio:", perguntaImagens);

            const respostas = quizItems
                .filter((item) => item.idPai === parentId)
                .map((item) => {
                    const imagensAssociadas = perguntaImagens.filter((p) => p.idPergunta === item.id);
                    const imagensUri = imagensAssociadas.map((p) => p.imagemUri);

                    console.log(`Item ${item.id} - Imagens associadas para envio:`, imagensUri);

                    return {
                        orderServiceId: orderServiceId,
                        quizReportId: item.id,
                        observacao: formData[item.id]?.comentario || null,
                        arquivos: imagensUri,
                    };
                });

            console.log("Respostas formatadas para envio:", respostas);

            await enviarRespostasQuiz(orderServiceId, respostas);
            setSubmittedItems((prev) => [...prev, parentId]);
        } catch (error) {
            console.error("Erro ao enviar respostas:", error);
        }
    };

    const handleImageUpload = (itemId: number, imagemUri: string) => {
        console.log("Upload de imagem:", { itemId, imagemUri });
        setPerguntaImagens((prev) => [
            ...prev.filter((img) => img.idPergunta !== itemId),
            { idPergunta: itemId, imagemUri },
        ]);
        console.log("Estado atualizado de perguntaImagens após upload:", perguntaImagens);
    };

    const handleImageDelete = (itemId: number, imageUri: string) => {
        console.log("Deletando imagem:", { itemId, imageUri });
        setPerguntaImagens((prevPerguntaImagens) =>
            prevPerguntaImagens.filter((pergunta) => pergunta.imagemUri !== imageUri && pergunta.idPergunta === itemId)
        );
        console.log("Estado atualizado de perguntaImagens após deleção:", perguntaImagens);
    };

    const renderItems = (parentId: number) => {
        const parentItems = quizItems.filter((item) => item.idPai === parentId);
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
                    value={formData[item.id]?.comentario || ''}
                />
               <ImageUploader
                    imagensUris={perguntaImagens
                        .filter((pergunta) => pergunta.idPergunta === item.id)
                        .map((pergunta) => pergunta.imagemUri)}
                    onUpload={(image) => handleImageUpload(item.id, image)}
                    onDelete={(image) => handleImageDelete(item.id, image)}
                />

            </View>
        ));
    };

    return (
        <View style={styles.itemContainer}>
            {quizItems
                .filter((item) => item.idPai === null && item.id !== 1 && item.id !== 6)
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
                                    handleSectionSubmit(parent.id);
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
