import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme/theme';
import DiceGame from '../../components/games/Dice/DiceGame';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

interface DiceGameScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList>;
}

export default function DiceGameScreen({ navigation }: DiceGameScreenProps) {
  const [history, setHistory] = useState<number[][]>([]);

  const handleRoll = (values: number[]) => {
    setHistory((prevHistory) => [values, ...prevHistory].slice(0, 10));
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
          <Text style={styles.title}>Lancer de Dés</Text>
          <Text style={styles.subtitle}>Un jeu de dés classique</Text>
        </View>
        </View>

      <View style={styles.gameContainer}>
        <DiceGame onRoll={handleRoll} />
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
    backgroundColor: theme.colors.primary,
    marginBottom: 30,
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
  gameContainer: {
    flex: 1,
  },
}); 