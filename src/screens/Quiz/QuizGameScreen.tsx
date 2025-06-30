import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import QuizPlayerSelectionScreen from './QuizPlayerSelectionScreen';
import QuizGame from '../../components/games/Quiz/QuizGame';
import QuizGameSummary from '../../components/games/Quiz/QuizGameSummary';

interface Player {
  id: string;
  name: string;
  drinks: number;
  score: number;
}

type Screen = 'selection' | 'game' | 'summary';

type QuizGameScreenPlayerSelectionProps = {
  onStartGame: (players: Player[], questionsPerPlayer: number) => void;
  onBack: () => void;
};

const QuizGameScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const [currentScreen, setCurrentScreen] = useState<Screen>('selection');
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<any[] | null>(null);
  const [questionsPerPlayer, setQuestionsPerPlayer] = useState<number>(5);

  const handleStartGame = (selectedPlayers: Player[] | any[], qpp: number) => {
    if (Array.isArray(selectedPlayers) && selectedPlayers.length > 0 && Array.isArray((selectedPlayers as any)[0]?.players)) {
      setTeams(selectedPlayers as any[]);
      setPlayers([]);
    } else {
      setPlayers(selectedPlayers as Player[]);
      setTeams(null);
    }
    setQuestionsPerPlayer(qpp);
    setCurrentScreen('game');
  };

  const handleGameEnd = (finalResult: any[]) => {
    if (finalResult && finalResult.length > 0 && typeof finalResult[0].players !== 'undefined') {
      setTeams(finalResult);
    } else {
      setPlayers(finalResult);
    }
    setCurrentScreen('summary');
  };

  const handleNewGame = () => {
    setCurrentScreen('game');
  };

  const handleBack = () => {
    setCurrentScreen('selection');
  };

    return (
    <View style={styles.container}>
      {currentScreen === 'selection' && (
        <QuizPlayerSelectionScreen
          onStartGame={handleStartGame}
          onBack={handleBack}
        />
      )}
      {currentScreen === 'game' && (
        <QuizGame
          players={teams ? [] : players}
          questionsPerPlayer={questionsPerPlayer}
          onBack={handleBack}
          onGameEnd={handleGameEnd}
          teams={teams || undefined}
        />
      )}
      {currentScreen === 'summary' && (
        <QuizGameSummary
          players={teams ? teams : players}
          onBack={handleBack}
          onNewGame={handleNewGame}
        />
      )}
          </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
});

export default QuizGameScreen; 