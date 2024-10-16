import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import ImageUploader from '../components/ImageUploader';


const HomeScreen = () => {
  const handleImageUpload = () => {
    
  };
 
  return (
    <View style={styles.container}>
     {/* <ImageUploader onUpload={(imageUrl) => handleImageUpload()} /> */}
     
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 20,
  },
});

export default HomeScreen;
