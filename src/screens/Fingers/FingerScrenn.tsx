import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme/theme';
import FingerGame from '../../components/games/Fingers/Finger';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

interface FingerScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList>;
}

export default function FingerScreen({ navigation }: FingerScreenProps) {
  const [selectedFingersCount, setSelectedFingersCount] = useState(1);

  const incrementCount = () => {
    setSelectedFingersCount(prev => Math.min(prev + 1, 10));
  };

  const decrementCount = () => {
    setSelectedFingersCount(prev => Math.max(prev - 1, 1));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Doigts aléatoire</Text>
          <Text style={styles.subtitle}>Nombre de doigts</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity 
          style={styles.controlButton} 
          onPress={decrementCount}
        >
          <Ionicons name="remove" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        
        <View style={styles.countDisplay}>
          <Text style={styles.countText}>{selectedFingersCount}</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.controlButton} 
          onPress={incrementCount}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.gameContainer}>
        <FingerGame selectedFingersCount={selectedFingersCount} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.main,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: "#62635D",
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.text.primary,
    opacity: 0.9,
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: '#2a2a2a',
    marginHorizontal: theme.spacing.lg,
    borderRadius: 12,
    marginBottom: 20,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: theme.spacing.md,
  },
  countDisplay: {
    minWidth: 60,
    alignItems: 'center',
  },
  countText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  gameContainer: {
    flex: 1,
  },
}); 