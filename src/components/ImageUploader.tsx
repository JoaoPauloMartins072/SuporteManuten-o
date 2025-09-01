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
  // REMOVIDO: const [imageUris, setImageUris] = useState<string[]>(imagensUris || []);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<string | null>(null);

  // NOVO: Log para debug das props
  useEffect(() => {
    console.log("=== DEBUG IMAGEUPLOADER PROPS ===");
    console.log("imagensUris recebidas:", imagensUris);
    console.log("onUpload:", typeof onUpload);
    console.log("onDelete:", typeof onDelete);
    console.log("=== FIM DEBUG IMAGEUPLOADER PROPS ===");
  }, [imagensUris, onUpload, onDelete]);

  // REMOVIDO: useEffect que sincronizava imageUris com imagensUris

  const handlePhotoTaken = async (uri: string) => {
    if (!uri) {
        console.error("URI inválida capturada:", uri);
        return;
    }
    console.log("Imagem capturada:", uri);
    // REMOVIDO: setImageUris((prev) => [...prev, uri]);
    onUpload(uri); // Chama diretamente o pai
    setIsCameraOpen(false);
};

  const handlePhotoDeleted = (uri: string) => {
    console.log("=== DEBUG IMAGEUPLOADER DELETE ===");
    console.log("Deletando imagem:", uri);
    console.log("imagensUris antes:", imagensUris);
    // REMOVIDO: setImageUris((prev) => prev.filter((item) => item !== uri))
    onDelete(uri); // Chama diretamente o pai
    console.log("=== FIM DEBUG IMAGEUPLOADER DELETE ===");
  }

  const openCamera = () => setIsCameraOpen(true);
  const closeCamera = () => setIsCameraOpen(false);

  const deletePhoto = (uri: string) => {
    console.log("=== DEBUG DELETE PHOTO ===");
    console.log("deletePhoto chamado para:", uri);
    console.log("URI recebida:", uri);
    console.log("Tipo da URI:", typeof uri);
    console.log("=== FIM DEBUG DELETE PHOTO ===");
    
    // Usar modal customizado em vez de Alert.alert
    setImageToDelete(uri);
    setDeleteModalVisible(true);
  };

  const confirmDelete = () => {
    if (imageToDelete) {
      console.log("Usuário confirmou a exclusão, chamando handlePhotoDeleted");
      handlePhotoDeleted(imageToDelete);
      setDeleteModalVisible(false);
      setImageToDelete(null);
    }
  };

  const cancelDelete = () => {
    console.log("Usuário cancelou a exclusão");
    setDeleteModalVisible(false);
    setImageToDelete(null);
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
        data={imagensUris}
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

      {/* Modal para Confirmação de Exclusão */}
      <Modal visible={deleteModalVisible} transparent={true} animationType="fade">
        <View style={styles.deleteModalContainer}>
          <View style={styles.deleteModalContent}>
            <Text style={styles.deleteModalTitle}>Excluir Foto</Text>
            <Text style={styles.deleteModalMessage}>Tem certeza que deseja excluir esta foto?</Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity onPress={cancelDelete} style={styles.deleteModalButtonCancel}>
                <Text style={styles.deleteModalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={confirmDelete} style={styles.deleteModalButtonConfirm}>
                <Text style={styles.deleteModalButtonText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  // Estilos para o modal de confirmação de exclusão
  deleteModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteModalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    margin: 20,
    minWidth: 300,
  },
  deleteModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  deleteModalMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  deleteModalButtonCancel: {
    backgroundColor: '#ccc',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    minWidth: 100,
  },
  deleteModalButtonConfirm: {
    backgroundColor: '#ff4444',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    minWidth: 100,
  },
  deleteModalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default ImageUploader;
