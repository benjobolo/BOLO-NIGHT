import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Image,
  ImageSourcePropType,
  TouchableWithoutFeedback,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import Dice_Viewer, { DiceViewerHandle } from '../Dice_Viewer';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Player {
  id: string;
  name: string;
  number: number;
}

interface ChooseNumberGameProps {
  players: Player[];
  onBack: () => void;
  maxRolls: number;
}

type DiceImageMap = { [key in 1 | 2 | 3 | 4 | 5 | 6]: ImageSourcePropType };

const diceImages: DiceImageMap = {
  1: require('../../../assets/dice/ChooseDice/ChooseDice1.png'),
  2: require('../../../assets/dice/ChooseDice/ChooseDice2.png'),
  3: require('../../../assets/dice/ChooseDice/ChooseDice3.png'),
  4: require('../../../assets/dice/ChooseDice/ChooseDice4.png'),
  5: require('../../../assets/dice/ChooseDice/ChooseDice5.png'),
  6: require('../../../assets/dice/ChooseDice/ChooseDice6.png'),
};

interface DiceResult {
  value: number;
  displayValue: string;
  score: number;
  message?: string;
}

const ChooseNumberGame: React.FC<ChooseNumberGameProps> = ({
  players,
  onBack,
  maxRolls,
}) => {
  const navigation = useNavigation<NavigationProp>();
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [dice1, setDice1] = useState(1);
  const [dice2, setDice2] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [scores, setScores] = useState<Record<string, DiceResult>>({});
  const [hasRolled, setHasRolled] = useState(false);
  const [currentRoll, setCurrentRoll] = useState(0);

  const spinValues = useRef<Animated.Value[]>([]);
  const flipValues = useRef<Animated.Value[]>([]);
  const animationRefs = useRef<(Animated.CompositeAnimation | null)[]>([]);
  const diceViewerRef = useRef<DiceViewerHandle>(null);

  useEffect(() => {
    spinValues.current = Array(2).fill(0).map(() => new Animated.Value(0));
    flipValues.current = Array(2).fill(0).map(() => new Animated.Value(0));
    animationRefs.current = Array(2).fill(null);

    return () => {
      animationRefs.current.forEach(anim => {
        if (anim) {
          anim.stop();
        }
      });
    };
  }, []);

  const calculateResult = (dice1: number, dice2: number): DiceResult => {
    let displayValue: string;
    let value: number;
    let message: string | undefined;

    const currentPlayer = players[currentPlayerIndex];
    const rolledNumber = dice1 > dice2 ? dice1 * 10 + dice2 : dice2 * 10 + dice1;
    value = rolledNumber;

    if (dice1 === dice2) {
      displayValue = `Double ${dice1}`;
      value = dice1 * 10 + dice1;
      message = `Vous distribuez ${dice1} gorgées`;
    } else if (rolledNumber === currentPlayer.number) {
      displayValue = value.toString();
      message = 'TOUT LES AUTRES JOUEURS BOIVENT 5 GORGEES';
    } else {
      const targetPlayer = players.find(p => p.number === rolledNumber);
      if (targetPlayer) {
        displayValue = value.toString();
        message = `Nombre de ${targetPlayer.name}, tu bois 3 gorgées`;
      } else {
        displayValue = value.toString();
      }
    }

    return { value, displayValue, score: value, message };
  };

  const rollDice = () => {
    if (isRolling) return;
    if (hasRolled && currentRoll >= maxRolls) return;

    setIsRolling(true);
    setIsAnimating(true);

    const newDice1 = Math.floor(Math.random() * 6) + 1;
    const newDice2 = Math.floor(Math.random() * 6) + 1;

    animationRefs.current.forEach(anim => {
      if (anim) {
        anim.stop();
      }
    });

    spinValues.current.forEach(value => value.setValue(0));
    flipValues.current.forEach(value => value.setValue(0));

    animationRefs.current = [0, 1].map(index => {
      const spinAnimation = Animated.sequence([
        Animated.timing(spinValues.current[index], {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
          easing: Easing.linear,
        }),
        Animated.timing(flipValues.current[index], {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
          easing: Easing.linear,
        }),
        Animated.timing(spinValues.current[index], {
          toValue: 2,
          duration: 200,
          useNativeDriver: true,
          easing: Easing.linear,
        }),
      ]);

      return spinAnimation;
    });

    requestAnimationFrame(() => {
      Animated.parallel(animationRefs.current.filter((anim): anim is Animated.CompositeAnimation => anim !== null)).start(() => {
        setDice1(newDice1);
        setDice2(newDice2);
        setIsRolling(false);
        setIsAnimating(false);
        setHasRolled(true);
        setCurrentRoll(prev => prev + 1);

        const result = calculateResult(newDice1, newDice2);
        setScores(prevScores => ({
          ...prevScores,
          [players[currentPlayerIndex].id]: result
        }));
      });
    });
  };

  const nextPlayer = () => {
    if (!hasRolled) {
      Alert.alert('Lancer requis', 'Vous devez lancer les dés avant de passer au joueur suivant');
      return;
    }
    setScores(prevScores => {
      const newScores = { ...prevScores };
      delete newScores[players[currentPlayerIndex].id];
      return newScores;
    });
    setCurrentPlayerIndex((currentPlayerIndex + 1) % players.length);
    setHasRolled(false);
    setCurrentRoll(0);
  };

  const getDiceStyle = (index: number) => [
    styles.dice,
    {
      transform: [
        {
          rotate: spinValues.current[index]?.interpolate({
            inputRange: [0, 1, 2],
            outputRange: ['0deg', '360deg', '720deg'],
          }) || '0deg',
        },
        {
          scale: flipValues.current[index]?.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [1, 0.8, 1],
          }) || 1,
        },
      ],
    },
  ];

  // Ajout d'une fonction pour gérer l'appui principal en mode 1 lancer
  const handleMainPress = () => {
    if (maxRolls === 1) {
      if (!hasRolled) {
        diceViewerRef.current?.rollDice();
      } else {
        nextPlayer();
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#2196F3', '#1976D2']}
        style={styles.header}
      >
        <TouchableOpacity 
          style={[styles.backButton, isAnimating && styles.buttonDisabled]} 
          onPress={onBack}
          disabled={isAnimating}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Choisis ton nombre</Text>
      </LinearGradient>

      {/* Affichage du joueur courant et de son nombre, bien visible */}
      <View style={styles.currentPlayerInfoContainer}>
        <Text style={styles.currentPlayerInfoText}>
          {players[currentPlayerIndex].name}  •  Nombre choisi : {players[currentPlayerIndex].number}
        </Text>
      </View>

      <TouchableWithoutFeedback onPress={handleMainPress}>
        <View style={styles.content}>
          {scores[players[currentPlayerIndex].id]?.message && (
            <View style={[styles.messageContainer, { marginTop: 8, marginBottom: 8 }]}> 
              <Text style={styles.messageText}>
                {scores[players[currentPlayerIndex].id].message}
              </Text>
            </View>
          )}

          <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center', height: 380, marginBottom: 16 }}>
            <Dice_Viewer
              ref={diceViewerRef}
              diceCount={2}
              color="#2196F3"
              onRoll={(faces) => {
                if (!faces) return;
                setDice1(faces[0]);
                setDice2(faces[1]);
                setIsRolling(false);
                setIsAnimating(false);
                setHasRolled(true);
                setCurrentRoll(prev => prev + 1);
                const result = calculateResult(faces[0], faces[1]);
                setScores(prevScores => ({
                  ...prevScores,
                  [players[currentPlayerIndex].id]: result
                }));
              }}
              onRollStart={() => {
                setIsRolling(true);
                setIsAnimating(true);
              }}
              variant="chooseNumber"
              canRoll={!isRolling && (!hasRolled || currentRoll < maxRolls)}
              disableInternalTouch={maxRolls === 1}
            />
          </View>

          <View style={{ marginBottom: 16, alignItems: 'center', width: '100%' }}>
            <Text style={styles.rollsText}>
              Lancer effectué {currentRoll}/{maxRolls}
            </Text>
          </View>

          <View style={{ marginBottom: 32, alignItems: 'center', width: '100%' }}>
            {scores[players[currentPlayerIndex].id] && (
              <Text style={styles.resultText}>
                Score : {scores[players[currentPlayerIndex].id].displayValue}
              </Text>
            )}
          </View>

          {/* Affichage du bouton ou de la phrase en italique selon le mode */}
          {maxRolls === 1 ? (
            <View style={styles.italicInfoContainer}>
              <Text style={styles.italicInfoText}>
                {!hasRolled ? 'Appuyer pour lancer' : 'Appuyer pour passer au joueur suivant'}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.nextButton}
              onPress={nextPlayer}
            >
              <Text style={styles.nextButtonText}>Joueur suivant</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableWithoutFeedback>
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
  },
  backButton: {
    position: 'absolute',
    left: 16,
    top: 16,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#CCCCCC',
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  diceContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 32,
  },
  dice: {
    width: 100,
    height: 100,
    marginHorizontal: 16,
  },
  diceImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  rollsInfo: {
    backgroundColor: '#2A2B2E',
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
    width: '100%',
    alignItems: 'center',
  },
  rollsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  resultArea: {
    alignItems: 'center',
    marginBottom: 32,
  },
  resultText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  nextButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 16,
    width: '100%',
    alignItems: 'center',
    position: 'absolute',
    bottom: 32,
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  messageContainer: {
    backgroundColor: '#2A2B2E',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
    width: '100%',
    alignItems: 'center',
  },
  messageText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
  },
  currentPlayerInfoContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(33,150,243,0.10)',
  },
  currentPlayerInfoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
    textAlign: 'center',
  },
  italicInfoContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  italicInfoText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#CCCCCC',
    textAlign: 'center',
  },
});

export default ChooseNumberGame; 