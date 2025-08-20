// Versão Antiga do Componente ImageUploader

import React, { useEffect, useState } from 'react';
import { 
  View, 
  Button, 
  Image, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  FlatList, 
  Alert, 
  Text 
} from 'react-native';
import Camera from './Camera';
import { ImageUploaderProps } from '../types/interfaces/ImageUploaderInterfaces';

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUpload, onDelete, imagensUris }) => {
  const [imageUris, setImageUris] = useState<string[]>(imagensUris || []);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  useEffect(() => {
    if (JSON.stringify(imageUris) !== JSON.stringify(imagensUris)) {
        setImageUris(imagensUris || []);
    }
}, [imagensUris]);


  const handlePhotoTaken = async (uri: string) => {
    if (!uri) {
        console.error("URI inválida capturada:", uri);
        return;
    }
    console.log("Imagem capturada:", uri); // Verifique se a URI está correta
    setImageUris((prev) => [...prev, uri]);
    onUpload(uri);
    setIsCameraOpen(false);
};



  const handlePhotoDeleted = (uri: string) => {
    setImageUris((prev) => prev.filter((item) => item !== uri))
    onDelete(uri);
  }

  const openCamera = () => setIsCameraOpen(true);
  const closeCamera = () => setIsCameraOpen(false);

  const deletePhoto = (uri: string) => {
    Alert.alert(
      'Excluir Foto',
      'Tem certeza que deseja excluir esta foto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', onPress: () => handlePhotoDeleted(uri) },
      ]
    );
  };

  const openExpandedImage = (uri: string) => {
    setExpandedImage(uri);
  };

  const closeExpandedImage = () => {
    setExpandedImage(null);
  };

  const renderImage = ({ item }: { item: string }) => {
    return (
      <View style={styles.imageContainer}>
        <TouchableOpacity onPress={() => openExpandedImage(item)}>
          <Image source={{ uri: item }} style={styles.image} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deletePhoto(item)} style={styles.deleteButton}>
          <Text style={styles.deleteText}>X</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={openCamera} style={styles.uploadButton}>
        <Text style={styles.uploadButtonText}>TIRAR FOTO</Text>
      </TouchableOpacity>

      <FlatList
        data={imageUris}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderImage}
        horizontal
      />

      {/* Modal da Câmera */}
      <Modal visible={isCameraOpen} animationType="slide">
        <Camera onPhotoTaken={handlePhotoTaken} closeCamera={closeCamera} />
      </Modal>

      {/* Modal para Imagem Expandida */}
      <Modal visible={!!expandedImage} transparent={true}>
        <View style={styles.expandedImageContainer}>
          <TouchableOpacity onPress={closeExpandedImage} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Fechar</Text>
          </TouchableOpacity>
          {expandedImage && (
            <Image source={{ uri: expandedImage }} style={styles.expandedImage} />
          )}
        </View>
      </Modal>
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
    backgroundColor: '#3f4a8e',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageContainer: {
    position: 'relative',
    marginRight: 10,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  deleteButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    color: 'white',
    fontWeight: 'bold',
  },
  expandedImageContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandedImage: {
    width: '90%',
    height: '70%',
    resizeMode: 'contain',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ImageUploader;
