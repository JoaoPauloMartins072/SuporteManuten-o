import React, { useState } from 'react';
import { View, Button, Image, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import Camera from './Camera';

interface ImageUploaderProps {
  onUpload: (uri: string) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUpload }) => {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const handlePhotoTaken = (uri: string) => {
    setImageUri(uri);
    onUpload(uri);
    setIsCameraOpen(false); // Fecha o modal após a captura
  };

  const openCamera = () => setIsCameraOpen(true);
  const closeCamera = () => setIsCameraOpen(false);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={openCamera} style={styles.uploadButton}>
        <Button title="Tirar Foto" onPress={openCamera} />
      </TouchableOpacity>

      {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}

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
  image: {
    width: 100,
    height: 100,
    marginTop: 10,
  },
});

export default ImageUploader;
