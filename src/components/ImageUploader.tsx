import React, { useState } from 'react';
import { View, Button, Image, StyleSheet, Modal, TouchableOpacity, FlatList, Alert, Text } from 'react-native';
import Camera from './Camera';

interface ImageUploaderProps {
  onUpload: (uri: string) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUpload }) => {
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const handlePhotoTaken = (uri: string) => {
    setImageUris((prev) => [...prev, uri]); // Adiciona a nova foto à lista
    onUpload(uri);
    setIsCameraOpen(false); // Fecha o modal após capturar a foto
  };

  const openCamera = () => setIsCameraOpen(true);
  const closeCamera = () => setIsCameraOpen(false);

  const deletePhoto = (uri: string) => {
    Alert.alert(
      'Excluir Foto',
      'Tem certeza que deseja excluir esta foto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', onPress: () => setImageUris((prev) => prev.filter((item) => item !== uri)) },
      ]
    );
  };

  const renderImage = ({ item }: { item: string }) => (
    <View style={styles.imageContainer}>
      <Image source={{ uri: item }} style={styles.image} />
      <TouchableOpacity onPress={() => deletePhoto(item)} style={styles.deleteButton}>
        <Text style={styles.deleteText}>X</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={openCamera} style={styles.uploadButton}>
        <Button title="Tirar Foto" onPress={openCamera} />
      </TouchableOpacity>

      <FlatList
        data={imageUris}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderImage}
        horizontal
      />

      <Modal visible={isCameraOpen} animationType="slide">
        <Camera onPhotoTaken={handlePhotoTaken} closeCamera={closeCamera} />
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
});

export default ImageUploader;
