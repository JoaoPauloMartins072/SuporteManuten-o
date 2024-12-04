import React, { useEffect, useState } from 'react';
import { View, Text, Button, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import { TextInput } from 'react-native-gesture-handler';
import { ProcedimentoProps } from '../types/interfaces/ProcedimentoInterfaces';
import { enviarRespostasQuiz, fetchQuizResponsesProcedimento } from '../services/responseService';
import { fetchQuizImages } from '../services/quizService';

const Procedimento: React.FC<ProcedimentoProps> = ({ orderServiceId }) => {
    const [quizItems, setQuizItems] = useState([]);
    const [saveStatus, setSaveStatus] = useState({});
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [submittedItems, setSubmittedItems] = useState<number[]>([]); // Estado para controlar os itens enviados

    useEffect(() => {
        const loadQuizData = async () => {
            try {
                const data = await fetchQuizImages();
                setQuizItems(data.items);

                // Buscar respostas previamente enviadas
                const responses = await fetchQuizResponsesProcedimento(orderServiceId);
                console.log("Respostas do backend:", responses);


                if (responses) {
                    const formattedResponses = responses.reduce((acc, response) => {
                        acc[response.quizReportId] = {
                            comentario: response.observacao
                        };
                        return acc;
                    }, {});
                
                    setFormData(formattedResponses);
                    console.log("Estado formData atualizado:", formattedResponses);
                }
                
            } catch (error) {
                console.error('Erro ao buscar dados do quiz:', error);
            } finally {
                setLoading(false);
            }
        };

        loadQuizData();
    }, [orderServiceId]);



    const handleSectionSubmit = (parentId: number) => {
        const respostas = quizItems
            .filter(item => item.idPai === parentId)
            .map((item) => ({
                orderServiceId: orderServiceId,
                QuizReportId: item.id,
                observacao: formData[item.id]?.comentario || null,
                Arquivos: formData[item.id]?.imagem ?
                    (Array.isArray(formData[item.id].imagem) ? formData[item.id].imagem : [formData[item.id].imagem])
                    : [], // Garante que Arquivos é um array ou vazio
            }));

        console.log('Respostas a serem enviadas:', respostas);

        enviarRespostasQuiz(orderServiceId, respostas)
            .then(() => {
                console.log('Respostas enviadas com sucesso');
                setSubmittedItems((prev) => [...prev, parentId]); // Atualiza o estado para indicar que foi enviado
            })
            .catch((error) => {
                console.error('Erro ao enviar respostas:', error);
            });
    };

    const handleSave = (parentId: number) => {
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

        localStorage.setItem('formData', JSON.stringify(savedData));
        setFormData(savedData);
        setSaveStatus((prev) => ({ ...prev, [parentId]: true }));

        setTimeout(() => {
            setSaveStatus((prev) => ({ ...prev, [parentId]: false }));
        }, 2000);
    };

    const handleImageUpload = (itemId: number, imageFile: File | Blob) => {
        setFormData((prevState) => ({
            ...prevState,
            [itemId]: {
                ...prevState[itemId],
                imagem: [...(prevState[itemId]?.imagem || []), imageFile], // Adiciona a nova imagem ao array existente
            }
        }));
    };

    const renderItems = (parentId: number) => {
        const parentItems = quizItems.filter(item => item.idPai === parentId);
        if (parentItems.length === 0) return null;

        return parentItems.map((item) => (
            <View key={item.id} style={styles.item}>
                <Text style={styles.subtitle}>{item.pergunta}</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Digite a justificativa por não haver foto"
                    onChangeText={(text) => setFormData((prevState) => ({
                        ...prevState,
                        [item.id]: { ...prevState[item.id], comentario: text },
                    }))}
                    value={formData[item.id]?.comentario || ''} // Garante que o valor seja uma string, não undefined
                />

                <ImageUploader onUpload={(image) => handleImageUpload(item.id, image)} />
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
});

export default Procedimento;
