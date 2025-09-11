import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { colors } from '../../assets/theme';
import { fetchProcedureImages, fetchProcedureImageByUrl, ProcedureImage } from '../services/procedureImageService';

interface ProcedureImageGalleryProps {
  orderServiceId: number;
  quizReportId: number;
  onImagePress?: (imageUrl: string) => void;
}

const ProcedureImageGallery: React.FC<ProcedureImageGalleryProps> = ({
  orderServiceId,
  quizReportId,
  onImagePress,
}) => {
  const [images, setImages] = useState<ProcedureImage[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadImages();
  }, [orderServiceId, quizReportId]);

  const loadImages = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🖼️ [ProcedureImageGallery] Carregando imagens:', {
        orderServiceId,
        quizReportId
      });
      
      // Buscar imagens do procedimento
      const procedureImages = await fetchProcedureImages(orderServiceId);
      console.log('🖼️ [ProcedureImageGallery] Imagens encontradas:', procedureImages.length);
      
      // Filtrar imagens específicas deste quizReportId
      const filteredImages = procedureImages.filter(
        img => img.quizReportResponseId === quizReportId
      );
      
      console.log('🖼️ [ProcedureImageGallery] Imagens filtradas para quizReportId', quizReportId, ':', filteredImages.length);
      
      setImages(filteredImages);
      
      // Carregar URLs das imagens
      const urls: string[] = [];
      for (const image of filteredImages) {
        try {
          console.log('🖼️ [ProcedureImageGallery] Carregando imagem:', {
            id: image.id,
            imagemUrl: image.imagemUrl,
            quizReportResponseId: image.quizReportResponseId
          });
          
          const url = await fetchProcedureImageByUrl(image.imagemUrl);
          console.log('🖼️ [ProcedureImageGallery] URL gerada:', url.substring(0, 50) + '...');
          urls.push(url);
        } catch (error) {
          console.error('❌ [ProcedureImageGallery] Erro ao carregar imagem:', image.id, error);
        }
      }
      
      console.log('🖼️ [ProcedureImageGallery] URLs finais carregadas:', urls.length);
      setImageUrls(urls);
    } catch (error) {
      console.error('❌ [ProcedureImageGallery] Erro ao carregar imagens do procedimento:', error);
      setError('Erro ao carregar imagens');
    } finally {
      setLoading(false);
    }
  };

  const handleImagePress = (imageUrl: string) => {
    if (onImagePress) {
      onImagePress(imageUrl);
    } else {
      setExpandedImage(imageUrl);
    }
  };

  const closeExpandedImage = () => {
    setExpandedImage(null);
  };

  const renderImage = ({ item, index }: { item: string; index: number }) => {
    return (
      <TouchableOpacity
        style={styles.imageContainer}
        onPress={() => handleImagePress(item)}
      >
        <Image source={{ uri: item }} style={styles.image} />
        <View style={styles.imageOverlay}>
          <Text style={styles.imageNumber}>{index + 1}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando imagens...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={loadImages} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (imageUrls.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Nenhuma imagem encontrada</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Imagens do Procedimento ({imageUrls.length})</Text>
      
      <FlatList
        data={imageUrls}
        keyExtractor={(item, index) => `${quizReportId}_${index}`}
        renderItem={renderImage}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.imageList}
      />

      {/* Modal para Imagem Expandida */}
      <Modal visible={!!expandedImage} transparent={true} animationType="fade">
        <View style={styles.expandedImageContainer}>
          <TouchableOpacity onPress={closeExpandedImage} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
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
    marginVertical: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary,
    marginBottom: 10,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginLeft: 10,
    color: colors.secondary,
  },
  errorContainer: {
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#ff4444',
    textAlign: 'center',
    marginBottom: 10,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 5,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    color: '#666',
    fontStyle: 'italic',
  },
  imageList: {
    paddingHorizontal: 5,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 10,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
  },
  imageOverlay: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageNumber: {
    color: 'white',
    fontSize: 12,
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
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default ProcedureImageGallery;
