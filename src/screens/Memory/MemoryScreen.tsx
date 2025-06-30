import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme/theme';
import MemoryGame from '../../components/games/Memory/Memory';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import MemoryRules from '../../components/games/Memory/MemoryRulesModal';
interface MemoryScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList>;
}

export default function MemoryScreen({ navigation }: MemoryScreenProps) {
  const [history, setHistory] = useState<number[][]>([]);
  const [showRules, setShowRules] = useState(false);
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
          <Text style={styles.title}>Memory</Text>
        </View>
        <TouchableOpacity onPress={() => setShowRules(true)} style={styles.rulesButton}>
          <Ionicons name="information-circle-outline" size={34} color="#FFFFFF" />
        </TouchableOpacity>
        </View>

      <View style={styles.gameContainer}>
        <MemoryGame/>
        </View>
        
        <MemoryRules visible={showRules} onClose={() => setShowRules(false)} />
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
    backgroundColor: "#C70505"
  },
  backButton: {
    padding: 8,
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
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
  rulesButton: {
    padding: 8,
  },
}); 