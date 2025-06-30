import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface Player {
  id: number;
  name: string;
  drinks: number;
  culSec: number;
}

interface MayaGameSummaryProps {
  players: Player[];
  onBack: () => void;
  onNewGame: () => void;
}

const MayaGameSummary: React.FC<MayaGameSummaryProps> = ({
  players,
  onBack,
  onNewGame,
}) => {
  const theme = useTheme();

  // Trier les joueurs par nombre total de gorgées (cul sec + gorgées)
  const sortedPlayers = [...players].sort((a, b) => {
    const totalA = a.culSec * 10 + a.drinks;
    const totalB = b.culSec * 10 + b.drinks;
    return totalB - totalA;
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Résumé de la partie</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {sortedPlayers.map((player, index) => (
          <View key={player.id} style={styles.playerCard}>
            <View style={styles.playerHeader}>
              <Text style={styles.rank}>#{index + 1}</Text>
              <Text style={styles.playerName}>{player.name}</Text>
            </View>
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Cul sec</Text>
                <Text style={styles.statValue}>{player.culSec}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Gorgées</Text>
                <Text style={styles.statValue}>{player.drinks}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Total</Text>
                <Text style={styles.statValue}>
                  {player.culSec * 10 + player.drinks}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.button} onPress={onNewGame}>
          <Text style={styles.buttonText}>Nouvelle partie</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    paddingTop: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  playerCard: {
    backgroundColor: '#333333',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  playerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rank: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginRight: 12,
  },
  playerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#999999',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  footer: {
    padding: 16,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default MayaGameSummary; 