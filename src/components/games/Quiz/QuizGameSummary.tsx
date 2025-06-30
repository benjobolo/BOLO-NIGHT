import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface Player {
  id: string;
  name: string;
  drinks: number;
  score: number;
}

interface Team {
  id: string;
  name: string;
  color: string;
  players: Player[];
  score?: number;
}

interface QuizGameSummaryProps {
  players: Player[] | Team[];
  onBack: () => void;
  onNewGame: () => void;
}

const QuizGameSummary: React.FC<QuizGameSummaryProps> = ({ players, onBack, onNewGame }) => {
  const isTeamMode = Array.isArray(players) && players.length > 0 && typeof (players[0] as any).players !== 'undefined';

  let sortedList: any[] = [];
  let maxScore = 0;
  let winners: any[] = [];
  let ranks: number[] = [];
  if (isTeamMode) {
    // Classement des équipes
    sortedList = [...(players as Team[])].sort((a, b) => {
      const scoreDiff = (b.score || 0) - (a.score || 0);
      if (scoreDiff !== 0) return scoreDiff;
      return a.name.localeCompare(b.name);
    });
    maxScore = sortedList[0]?.score || 0;
    winners = sortedList.filter(t => (t.score || 0) === maxScore);
    // Calcul des rangs ex-aequo
    let lastScore: number | null = null;
    let displayRank = 0;
    ranks = sortedList.map((t, i) => {
      const score = t.score || 0;
      if (score !== lastScore) {
        displayRank = i + 1;
        lastScore = score;
      }
      return displayRank;
    });
  } else {
    // Classement des joueurs
    sortedList = [...(players as Player[])].sort((a, b) => {
      const scoreDiff = (b.score || 0) - (a.score || 0);
      if (scoreDiff !== 0) return scoreDiff;
      return a.name.localeCompare(b.name);
    });
    maxScore = sortedList[0]?.score || 0;
    winners = sortedList.filter(p => (p.score || 0) === maxScore);
    // Calcul des rangs ex-aequo
    let lastScore: number | null = null;
    let displayRank = 0;
    ranks = sortedList.map((p, i) => {
      const score = p.score || 0;
      if (score !== lastScore) {
        displayRank = i + 1;
        lastScore = score;
      }
      return displayRank;
    });
  }

  const handleBack = () => {
    onBack();
  };

  return (
    <SafeAreaView style={styles.container}>
            <LinearGradient
        colors={['#23272f', '#23272f']}
        style={styles.header}
      >
       
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Quiz de Culture Générale</Text>


      </LinearGradient>
      <Text style={styles.title}>Fin du Quiz !</Text>
      <Text style={styles.subtitle}>Scores finaux :</Text>
      <FlatList
        data={sortedList}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => (
          isTeamMode ? (
            <View style={[
              styles.scoreRow,
              (item.score === maxScore)
                ? { backgroundColor: item.color, borderLeftWidth: 8, borderLeftColor: item.color }
                : { borderLeftWidth: 8, borderLeftColor: item.color }
            ]}>
              <Text style={[styles.scoreRank, (item.score === maxScore) && styles.winnerRank]}>#{ranks[index]}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.scoreName, (item.score === maxScore) && styles.winnerName]}>{item.name}</Text>
                <Text style={{ color: '#fff', fontStyle: 'italic', fontSize: 13 }}>{item.players.map((p: Player) => p.name).join(', ')}</Text>
              </View>
              <Text style={[styles.scoreValue, (item.score === maxScore) && styles.winnerValue]}>{item.score || 0} pt{(item.score || 0) > 1 ? 's' : ''}</Text>
            </View>
          ) : (
            <View style={[styles.scoreRow, (item.score === maxScore) && styles.winnerRow]}>
              <Text style={[styles.scoreRank, (item.score === maxScore) && styles.winnerRank]}>#{ranks[index]}</Text>
              <Text style={[styles.scoreName, (item.score === maxScore) && styles.winnerName]}>{item.name}</Text>
              <Text style={[styles.scoreValue, (item.score === maxScore) && styles.winnerValue]}>{item.score || 0} pt{(item.score || 0) > 1 ? 's' : ''}</Text>
            </View>
          )
        )}
      />
      {winners.length === 1 ? (
        isTeamMode ? (
          <Text style={styles.winnerText}>
            🏆 <Text style={{ color: '#fff' }}>Gagnante : </Text>
            <Text style={{ color: winners[0].color }}>{winners[0].name}</Text>
            {winners[0].players.length > 0 && (
              <Text style={{ fontStyle: 'italic', color: '#fff', fontSize: 15 }}> ({winners[0].players.map((p: Player) => p.name).join(', ')})</Text>
            )}
            🏆
          </Text>
        ) : (
          <Text style={styles.winnerText}>
            🏆 Gagnant : {winners[0].name} 🏆
          </Text>
        )
      ) : (
        isTeamMode ? (
          <Text style={styles.winnerText}>
            🏆 <Text style={{ color: '#fff' }}>Gagnantes : </Text>
            {winners.map((w, i) => (
              <Text key={w.id} style={{ color: w.color }}>
                {w.name}
                {winners.length > 1 && i < winners.length - 1 ? ', ' : ''}
              </Text>
            ))}
            🏆
          </Text>
        ) : (
          <Text style={styles.winnerText}>
            🏆 Gagnants : {winners.map(w => w.name).join(', ')} 🏆
          </Text>
        )
      )}
      <TouchableOpacity style={styles.startButton} onPress={onNewGame}>
        <Text style={styles.startButtonText}>Rejouer</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',

  },
  header: {
    padding: 16,
    alignItems: 'center',
    marginBottom: 30
  },
  headerBack: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FF9800',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  backButton: {
    padding: 8,
    position: 'absolute',
    left: 16,
    top: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#23272f',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  winnerRow: {
    backgroundColor: '#FF9800',
  },
  scoreRank: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    width: 32,
  },
  winnerRank: {
    color: '#fff',
  },
  scoreName: {
    color: '#fff',
    fontSize: 18,
    flex: 1,
  },
  winnerName: {
    color: '#fff',
    fontWeight: 'bold',
  },
  scoreValue: {
    color: '#FF9800',
    fontWeight: 'bold',
    fontSize: 18,
    width: 48,
    textAlign: 'right',
  },
  winnerValue: {
    color: '#fff',
  },
  winnerText: {
    color: '#FF9800',
    fontWeight: 'bold',
    fontSize: 20,
    textAlign: 'center',
    marginVertical: 16,
  },
  startButton: {
    backgroundColor: 'grey',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
});

export default QuizGameSummary; 