import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import ChooseNumberPlayerSelectionScreen from './ChooseNumberPlayerSelectionScreen';
import ChooseNumberGame from '../../components/games/ChooseNumber/ChooseNumberGame';

interface BasePlayer {
  id: string;
  name: string;
  number: number | null;
}

interface Player extends BasePlayer {
  number: number;
}

type Screen = 'selection' | 'game';

interface ChooseNumberScreenProps {
  navigation: NativeStackNavigationProp<any>;
}

const ChooseNumberScreen: React.FC<ChooseNumberScreenProps> = ({ navigation }) => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('selection');
  const [players, setPlayers] = useState<BasePlayer[]>([]);
  const [maxRolls, setMaxRolls] = useState(1);

  const handleStartGame = (selectedPlayers: BasePlayer[], rolls: number) => {
    // Filtrer les joueurs qui ont un nombre
    const playersWithNumbers = selectedPlayers.filter(p => p.number !== null) as Player[];
    setPlayers(playersWithNumbers);
    setMaxRolls(rolls);
    setCurrentScreen('game');
  };

  const handleBack = () => {
    if (currentScreen === 'selection') {
      navigation.goBack();
    } else if (currentScreen === 'game') {
      setCurrentScreen('selection');
    }
  };

  return (
    <View style={styles.container}>
      {currentScreen === 'selection' && (
        <ChooseNumberPlayerSelectionScreen
          onStartGame={handleStartGame}
          onBack={handleBack}
        />
      )}
      {currentScreen === 'game' && (
        <ChooseNumberGame
          players={players as Player[]}
          onBack={handleBack}
          maxRolls={maxRolls}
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

export default ChooseNumberScreen; 