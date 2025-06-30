import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import MayaPlayerSelectionScreen from './MayaPlayerSelectionScreen';
import MayaGame from '../../components/games/Maya/MayaGame';
import MayaGameSummary from '../../components/games/Maya/MayaGameSummary';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

interface BasePlayer {
  id: number;
  name: string;
}

interface Player extends BasePlayer {
  drinks: number;
  culSec: number;
}

type Screen = 'selection' | 'game' | 'summary';

interface MayaScreenProps {
  navigation: NativeStackNavigationProp<any>;
}

const MayaScreen: React.FC<MayaScreenProps> = ({ navigation }) => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('selection');
  const [players, setPlayers] = useState<Player[]>([]);

  const handleStartGame = (selectedPlayers: BasePlayer[]) => {
    const initialPlayers = selectedPlayers.map(player => ({
      ...player,
      drinks: 0,
      culSec: 0,
    }));
    setPlayers(initialPlayers);
    setCurrentScreen('game');
  };

  const handleGameEnd = (finalPlayers: Player[]) => {
    setPlayers(finalPlayers);
    setCurrentScreen('summary');
  };

  const handleNewGame = () => {
    setCurrentScreen('selection');
  };

  const handleBack = () => {
    if (currentScreen === 'selection') {
      navigation.goBack();
    } else if (currentScreen === 'game') {
      setCurrentScreen('selection');
    } else if (currentScreen === 'summary') {
      setCurrentScreen('game');
    }
  };

  return (
    <View style={styles.container}>
      {currentScreen === 'selection' && (
        <MayaPlayerSelectionScreen
          onStartGame={handleStartGame}
          onBack={handleBack}
        />
      )}
      {currentScreen === 'game' && (
        <MayaGame
          players={players}
          onBack={handleBack}
          onGameEnd={handleGameEnd}
        />
      )}
      {currentScreen === 'summary' && (
        <MayaGameSummary
          players={players}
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

export default MayaScreen; 