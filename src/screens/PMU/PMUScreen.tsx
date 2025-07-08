import React, { useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import PMUPlayerSelectionScreen, { PMUPlayer } from './PMUPlayerSelectionScreen';
import PMU from '../../components/games/PMU/PMU';
import PMUGameSummary from '../../components/games/PMU/PMUGameSummary';

type Screen = 'selection' | 'game' | 'summary';

interface PMUScreenProps {
  navigation: NativeStackNavigationProp<any>;
}

const PMUScreen: React.FC<PMUScreenProps> = ({ navigation }) => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('selection');
  const [players, setPlayers] = useState<PMUPlayer[]>([]);
  const [winningColor, setWinningColor] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryOrder, setSummaryOrder] = useState<string[]>([]);
  const [gameKey, setGameKey] = useState(0);

  const handleBack = () => {
    if (currentScreen === 'selection') {
      navigation.goBack();
    } else if (currentScreen === 'game') {
      setCurrentScreen('selection');
    } else if (currentScreen === 'summary') {
      setCurrentScreen('game');
    }
  };

  const handleStartGame = (selectedPlayers: PMUPlayer[]) => {
    setPlayers(selectedPlayers);
    setCurrentScreen('game');
  };

  const handleFinish = (order: string, drawHistory: string[]) => {
    setWinningColor(order.split(',')[0]);
    setHistory(drawHistory);
    setSummaryOrder(order.split(','));
    setShowSummary(true);
  };

  return (
    <View style={styles.container}>
      {currentScreen === 'selection' && (
        <PMUPlayerSelectionScreen onStartGame={handleStartGame} onBack={handleBack} />
      )}
      {currentScreen === 'game' && (
        <PMU key={gameKey} players={players} onFinish={handleFinish} onBack={handleBack}/>
      )}
      {currentScreen === 'summary' && (
        <Text>Recap</Text>
      )}
      {/* Modal de résumé PMU */}
      <PMUGameSummary
        visible={showSummary}
        onClose={() => {
          setShowSummary(false);
          setCurrentScreen('selection');
        }}
        onReplay={() => {
          setShowSummary(false);
          setGameKey(prev => prev + 1);
          setCurrentScreen('game');
        }}
        finishedOrder={summaryOrder}
        players={players}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
});

export default PMUScreen; 