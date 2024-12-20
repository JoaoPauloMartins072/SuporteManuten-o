import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Modal } from 'react-native';
import ImageUploader from '../components/ImageUploader';
import { useError } from '../context/ErrorContext';

const ProfileScreen = () => {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isUploaderVisible, setIsUploaderVisible] = useState(false);

  const handlePhotoUpload = (imageBlob: Blob) => {
    const imageUri = URL.createObjectURL(imageBlob);
    setProfileImage(imageUri);
    setIsUploaderVisible(false);
  };

  const openUploader = () => {
    setIsUploaderVisible(true);
  };

  const closeUploader = () => {
    setIsUploaderVisible(false);
  };
  const { showError } = useError();

  useEffect(() => {
    // Carregar imagem de perfil do usuário
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={openUploader}>
          <Image
            source={
              profileImage
                ? { uri: profileImage }
                : { uri: 'https://via.placeholder.com/150' } // Imagem padrão
            }
            style={styles.profileImage}
          />
        </TouchableOpacity>
        <Text style={styles.name}>João Paulo</Text>
        <Text style={styles.role}>Tecnico</Text>
      </View>

      <View style={styles.infoBox}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Data de Adesão</Text>
          <Text style={styles.infoValue}>1 Julho 2024</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Ordem de Serviço Ativo</Text>
          <Text style={styles.infoValue}>7</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Ordem de Serviço Finalizadas</Text>
          <Text style={styles.infoValue}>15</Text>
        </View>
      </View>

      {/* Modal do ImageUploader para selecionar/capturar nova imagem de perfil */}
      <Modal visible={isUploaderVisible} animationType="slide">
        <ImageUploader onUpload={handlePhotoUpload} />
        <TouchableOpacity onPress={closeUploader} style={styles.closeUploaderButton}>
          <Text style={styles.closeUploaderButtonText}>Fechar</Text>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E0F7FA',
    alignItems: 'center',
    paddingTop: 50,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  role: {
    fontSize: 16,
    color: '#777',
  },
  infoBox: {
    width: '90%',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoItem: {
    width: '100%',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 16,
    color: '#777',
  },
  infoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeUploaderButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
  },
  closeUploaderButtonText: {
    color: 'red',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ProfileScreen;
