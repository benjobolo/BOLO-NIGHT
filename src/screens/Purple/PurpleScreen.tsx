import React, { useState } from 'react';
import { View, StyleSheet,Text } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import PurpleSelectionScreen from './PurplePlayerSelectionScreen';
import Purple from '../../components/games/Purple/Purple';


interface BasePlayer {
  id: string;
  name: string;
}



type Screen = 'selection' | 'game'|'summary';

interface PurpleScreenProps {
  navigation: NativeStackNavigationProp<any>;
}

const PurpleScreen: React.FC<PurpleScreenProps> = ({ navigation }) => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('selection');
  const [players, setPlayers] = useState<BasePlayer[]>([]);
  const [sipsToPass, setSipsToPass] = useState<number>(1);

  const handleStartGame = (selectedPlayers: BasePlayer[], sips: number) => {
    setPlayers(selectedPlayers);
    setSipsToPass(sips);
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
        <PurpleSelectionScreen
          onStartGame={handleStartGame}
          onBack={handleBack}
        />
      )}
      {currentScreen === 'game' && (
        <Purple
          players={players}
          sipsToPass={sipsToPass}
          onGameEnd={() => setCurrentScreen('selection')}
          onBack={() => setCurrentScreen('selection')}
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

export default PurpleScreen; 