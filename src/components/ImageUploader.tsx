import React, { useState } from 'react';
import { View, Button, Alert, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

interface ImageUploaderProps {
  onUpload: (uri: string) => void; // Adicione esta interface para a prop
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUpload }) => {
  const [imageUri, setImageUri] = useState<string | null>(null); // Para armazenar a URI da imagem

  // Função para abrir o seletor de imagem
  const selectImage = () => {
    Alert.alert(
      'Selecione uma opção',
      'Escolha uma opção para carregar a imagem',
      [
        {
          text: 'Câmera',
          onPress: () => openCamera(), // Abre a câmera
        },
        {
          text: 'Galeria',
          onPress: () => openGallery(), // Abre a galeria
        },
        {
          text: 'Cancelar',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  // Função para abrir a câmera
  const openCamera = () => {
    launchCamera(
      {
        mediaType: 'photo',
        quality: 1, // Qualidade da imagem
      },
      (response) => {
        if (response.didCancel) {
          console.log('Usuário cancelou a câmera');
        } else if (response.errorCode) {
          console.error('Erro na câmera: ', response.errorMessage);
        } else {
          if (response.assets && response.assets.length > 0) {
            setImageUri(response.assets[0].uri); // Atualiza o estado com a URI da imagem
            onUpload(response.assets[0].uri); // Passa a URI para o componente pai
          }
        }
      }
    );
  };

  // Função para abrir a galeria
  const openGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 1, // Qualidade da imagem
      },
      (response) => {
        if (response.didCancel) {
          console.log('Usuário cancelou a galeria');
        } else if (response.errorCode) {
          console.error('Erro ao abrir galeria: ', response.errorMessage);
        } else {
          if (response.assets && response.assets.length > 0) {
            setImageUri(response.assets[0].uri); // Atualiza o estado com a URI da imagem
            onUpload(response.assets[0].uri); // Passa a URI para o componente pai
          }
        }
      }
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={selectImage} style={styles.uploadButton}>
        <Button title="Selecionar Imagem" onPress={selectImage} />
      </TouchableOpacity>

      {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    alignItems: 'center',
  },
  uploadButton: {
    marginBottom: 10,
  },
  image: {
    width: 100,
    height: 100,
    marginTop: 10,
  },
});

export default ImageUploader;
