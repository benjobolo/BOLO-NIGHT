import React, { useState, useRef, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Image,
  Animated,
  StyleSheet,
  Alert,
  Dimensions,
  Modal,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import MayaRulesModal from './MayaRulesModal';
import Dice_Viewer from '../Dice_Viewer';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BASE_DICE_SIZE = SCREEN_WIDTH * 0.25;
const DICE_SPACING = 10;



interface Player {
  id: number;
  name: string;
  drinks: number;
  culSec: number;
}

interface MayaGameProps {
  players: Player[];
  onBack: () => void;
  onGameEnd: (players: Player[]) => void;
}

interface DiceResult {
  value: number;
  isDouble: boolean;
  is21: boolean;
  drinks: number;
  displayValue: string;
  score: number;
  displayScore: string;
}

interface PlayerTurnResult {
  playerIndex: number;
  result: DiceResult;
}

interface TiebreakerDice {
  playerIndex: number;
  value: number;
}

interface RoundSummary {
  loser: Player;
  score: string;
  drinks: number;
  culSec: number;
}

const MayaGame: React.FC<MayaGameProps> = ({ players, onBack, onGameEnd }) => {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceValues, setDiceValues] = useState<number[]>([1, 1]);
  const [isRolling, setIsRolling] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [maxRolls, setMaxRolls] = useState(3);
  const [currentRolls, setCurrentRolls] = useState(0);
  const [showRules, setShowRules] = useState(false);
  const [playerResults, setPlayerResults] = useState<PlayerTurnResult[]>([]);
  const [isTiebreaker, setIsTiebreaker] = useState(false);
  const [tiedPlayers, setTiedPlayers] = useState<number[]>([]);
  const [showRoundSummary, setShowRoundSummary] = useState(false);
  const [roundSummary, setRoundSummary] = useState<RoundSummary | null>(null);
  const [totalDrinks, setTotalDrinks] = useState(0);
  const [totalCulSec, setTotalCulSec] = useState(0);
  const [lastRollResult, setLastRollResult] = useState<DiceResult | null>(null);
  const [playersPlayed, setPlayersPlayed] = useState<number[]>([]);
  const [isFirstPlayerOfRound, setIsFirstPlayerOfRound] = useState(true);
  const [waitingForConfirmation, setWaitingForConfirmation] = useState(false);
  const [tiebreakerDice, setTiebreakerDice] = useState<TiebreakerDice[]>([]);
  const [tiebreakerResults, setTiebreakerResults] = useState<TiebreakerDice[]>([]);
  const [isTiebreakerRolling, setIsTiebreakerRolling] = useState(false);
  const [showTiebreakerResults, setShowTiebreakerResults] = useState(false);
  const [initialRoundResults, setInitialRoundResults] = useState<PlayerTurnResult[]>([]);
  const [showEndGameConfirmation, setShowEndGameConfirmation] = useState(false);
  const [showGameSummary, setShowGameSummary] = useState(false);
  const [playerStats, setPlayerStats] = useState<{
    [key: string]: {
      totalDrinks: number;
      totalCulSec: number;
      defeats: number;
    }
  }>({});

  const spinValues = useRef<Animated.Value[]>([]);
  const flipValues = useRef<Animated.Value[]>([]);
  const animationRefs = useRef<(Animated.CompositeAnimation | null)[]>([]);
  const dice3DRef = useRef<any>(null);

  useEffect(() => {
    const numDice = isTiebreaker ? tiedPlayers.length : 2;
    spinValues.current = Array(numDice).fill(0).map(() => new Animated.Value(0));
    flipValues.current = Array(numDice).fill(0).map(() => new Animated.Value(0));
    animationRefs.current = Array(numDice).fill(null);
  }, [isTiebreaker, tiedPlayers.length]);

  useEffect(() => {
    const initialStats = players.reduce((acc, player) => ({
      ...acc,
      [player.id]: {
        totalDrinks: 0,
        totalCulSec: 0,
        defeats: 0
      }
    }), {});
    setPlayerStats(initialStats);
  }, []);

  useEffect(() => {
    return () => {
      // Nettoyer les animations lors du démontage
      animationRefs.current.forEach(anim => {
        if (anim) {
          anim.stop();
        }
      });
    };
  }, []);

  const calculateScore = (dice1: number, dice2: number): number => {
    if (dice1 === 2 && dice2 === 1 || dice1 === 1 && dice2 === 2) return 1000;
    if (dice1 === dice2) return 100 + dice1;
    return Math.max(dice1, dice2) * 10 + Math.min(dice1, dice2);
  };

  const calculateResult = (dice1: number, dice2: number): DiceResult => {
    const isDouble = dice1 === dice2;
    const is21 = dice1 === 2 && dice2 === 1 || dice1 === 1 && dice2 === 2;
    const score = calculateScore(dice1, dice2);
    let drinks = 0;
    let displayValue = '';
    let displayScore = '';
    if (is21) {
      drinks = 10;
      displayValue = '21 (CUL SEC !)';
      displayScore = '21';
    } else if (isDouble) {
      drinks = dice1;
      displayValue = `Double ${dice1}`;
      displayScore = `Double ${dice1}`;
    } else {
      displayValue = score.toString();
      displayScore = score.toString();
    }

    return { value: score, isDouble, is21, drinks, displayValue, score, displayScore };
  };

  const rollDice = () => {
    if (isRolling) return;
    if (currentRolls >= maxRolls) return;
    setIsRolling(true);
    setIsAnimating(true);

    const newValues = diceValues.map(() => Math.floor(Math.random() * 6) + 1);

    animationRefs.current.forEach(anim => {
      if (anim) {
        anim.stop();
      }
    });

    animationRefs.current = diceValues.map((_, index) => {
      spinValues.current[index].setValue(0);
      flipValues.current[index].setValue(0);

      const spinAnimation = Animated.sequence([
        Animated.timing(spinValues.current[index], {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(flipValues.current[index], {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(spinValues.current[index], {
          toValue: 2,
          duration: 500,
          useNativeDriver: true,
        }),
      ]);

      return spinAnimation;
    });

    Animated.parallel(animationRefs.current.filter((anim): anim is Animated.CompositeAnimation => anim !== null)).start(() => {
      setDiceValues(newValues);
      setIsRolling(false);
      setIsAnimating(false);
      setCurrentRolls(prev => prev + 1);

      const result = calculateResult(newValues[0], newValues[1]);
      setLastRollResult(result);
    });
  };

  const handleEndTurn = () => {
    if (currentRolls === 0) {
      Alert.alert('Lancer requis', 'Vous devez faire au moins un lancer.');
      return;
    }

    if (!lastRollResult) return;

    setPlayerResults(prev => {
      const existingResult = prev.findIndex(p => p.playerIndex === currentPlayerIndex);
      if (existingResult !== -1) {
        const newResults = [...prev];
        newResults[existingResult] = {
          playerIndex: currentPlayerIndex,
          result: lastRollResult
        };
        return newResults;
      }
      return [...prev, {
        playerIndex: currentPlayerIndex,
        result: lastRollResult
      }];
    });

    if (lastRollResult.is21) {
      setTotalCulSec(prev => prev + 1);
    } else if (lastRollResult.isDouble) {
      setTotalDrinks(prev => prev + lastRollResult.drinks);
    }

    if (isFirstPlayerOfRound) {
      setMaxRolls(currentRolls);
      setIsFirstPlayerOfRound(false);
    }

    setPlayersPlayed(prev => [...prev, currentPlayerIndex]);

    if (playersPlayed.length === players.length - 1) {
      setWaitingForConfirmation(true);
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
      setCurrentPlayerIndex(nextPlayerIndex);
      setCurrentRolls(0);
      setLastRollResult(null);
    }
  };

  const handleConfirmEndTurn = () => {
    if (!waitingForConfirmation) return;

    const results = [...playerResults];
    const minValue = Math.min(...results.map(r => r.result.score));
    const losers = results
      .filter(result => result.result.score === minValue)
      .map(result => result.playerIndex);

    if (losers.length > 1) {
      setIsTiebreaker(true);
      setTiedPlayers(losers);
      setCurrentPlayerIndex(losers[0]);
      setCurrentRolls(0);
      setMaxRolls(1);
      setInitialRoundResults(results);
      setPlayerResults([]);
      setPlayersPlayed([]);
      setIsFirstPlayerOfRound(true);
    } else {
      const loserIndex = losers[0];
      const totalDrinks = results.reduce((sum, result) => sum + result.result.drinks, 0);
      const culSec = Math.floor(totalDrinks / 10);
      const remainingDrinks = totalDrinks % 10;

      const updatedPlayers = [...players];
      updatedPlayers[loserIndex].drinks += remainingDrinks;
      updatedPlayers[loserIndex].culSec += culSec;

      setPlayerStats(prev => ({
        ...prev,
        [updatedPlayers[loserIndex].id]: {
          ...prev[updatedPlayers[loserIndex].id],
          totalDrinks: prev[updatedPlayers[loserIndex].id].totalDrinks + remainingDrinks,
          totalCulSec: prev[updatedPlayers[loserIndex].id].totalCulSec + culSec,
          defeats: prev[updatedPlayers[loserIndex].id].defeats + 1
        }
      }));

      setRoundSummary({
        loser: updatedPlayers[loserIndex],
        score: results.find(r => r.playerIndex === loserIndex)?.result.displayValue || '',
        drinks: remainingDrinks,
        culSec: culSec
      });
      setShowRoundSummary(true);
    }
    setWaitingForConfirmation(false);
  };

  const handleNewRound = () => {
    setShowRoundSummary(false);
    setRoundSummary(null);
    const loserIndex = players.findIndex(p => p.id === roundSummary?.loser.id);
    setCurrentPlayerIndex(loserIndex);
    setCurrentRolls(0);
    setMaxRolls(3);
    setPlayerResults([]);
    setInitialRoundResults([]);
    setIsTiebreaker(false);
    setTiedPlayers([]);
    setTotalDrinks(0);
    setTotalCulSec(0);
    setLastRollResult(null);
    setPlayersPlayed([]);
    setIsFirstPlayerOfRound(true);
  };

  const handleTiebreakerRoll = () => {
    if (isTiebreakerRolling) return;
    setIsTiebreakerRolling(true);
    setIsAnimating(true);
    setShowTiebreakerResults(false);

    const newTiebreakerResults = tiedPlayers.map(playerIndex => ({
      playerIndex,
      value: Math.floor(Math.random() * 6) + 1
    }));

    animationRefs.current.forEach(anim => {
      if (anim) {
        anim.stop();
      }
    });

    const animations = tiedPlayers.map((_, index) => {
      if (!spinValues.current[index] || !flipValues.current[index]) return null;

      spinValues.current[index].setValue(0);
      flipValues.current[index].setValue(0);

      const spinAnimation = Animated.sequence([
        Animated.timing(spinValues.current[index], {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(flipValues.current[index], {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(spinValues.current[index], {
          toValue: 2,
          duration: 500,
          useNativeDriver: true,
        }),
      ]);

      return spinAnimation;
    });

    Animated.parallel(animations.filter((anim): anim is Animated.CompositeAnimation => anim !== null)).start(() => {
      setTiebreakerResults(newTiebreakerResults);
      setIsTiebreakerRolling(false);
      setIsAnimating(false);
      setShowTiebreakerResults(true);
    });
  };

  const handleTiebreakerEnd = () => {
    const minValue = Math.min(...tiebreakerResults.map(r => r.value));
    const newTiedPlayers = tiebreakerResults
      .filter(r => r.value === minValue)
      .map(r => r.playerIndex);

    if (newTiedPlayers.length > 1) {
      setTiedPlayers(newTiedPlayers);
      setTiebreakerResults([]);
      setShowTiebreakerResults(false);
      setTimeout(() => {
        if (dice3DRef.current && dice3DRef.current.rollDice) {
          dice3DRef.current.rollDice();
        }
      }, 800);
    } else {
      const loserIndex = newTiedPlayers[0];
      const totalDrinks = initialRoundResults.reduce((sum, result) => sum + result.result.drinks, 0);
      const culSec = Math.floor(totalDrinks / 10);
      const remainingDrinks = totalDrinks % 10;

      const updatedPlayers = [...players];
      updatedPlayers[loserIndex].drinks += remainingDrinks;
      updatedPlayers[loserIndex].culSec += culSec;

      setPlayerStats(prev => ({
        ...prev,
        [updatedPlayers[loserIndex].id]: {
          ...prev[updatedPlayers[loserIndex].id],
          totalDrinks: prev[updatedPlayers[loserIndex].id].totalDrinks + remainingDrinks,
          totalCulSec: prev[updatedPlayers[loserIndex].id].totalCulSec + culSec,
          defeats: prev[updatedPlayers[loserIndex].id].defeats + 1
        }
      }));

      const minScore = Math.min(...initialRoundResults.map(r => r.result.score));
      const loserResult = initialRoundResults.find(r => r.playerIndex === loserIndex);

      setRoundSummary({
        loser: updatedPlayers[loserIndex],
        score: loserResult?.result.displayValue || '',
        drinks: remainingDrinks,
        culSec: culSec
      });
      setShowRoundSummary(true);
    }
  };

  const handleTiebreakerRollEnd = (faces?: number[]) => {
    setIsTiebreakerRolling(false);
    if (!faces) return;
    setTiebreakerResults(faces.map((value, idx) => ({ playerIndex: tiedPlayers[idx], value })));
    setShowTiebreakerResults(true);
  };

  const getDiceSize = () => {
    if (!isTiebreaker) return BASE_DICE_SIZE;
    
    const numDice = tiedPlayers.length;
    if (numDice <= 2) return BASE_DICE_SIZE;
    if (numDice <= 4) return BASE_DICE_SIZE * 0.8;
    return BASE_DICE_SIZE * 0.6;
  };

  const getDiceLayout = () => {
    const numDice = tiedPlayers.length;
    if (numDice <= 2) return 'row';
    if (numDice <= 4) return 'grid';
    return 'grid';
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

  const getCurrentPlayerResults = () => {
    const playerResult = playerResults.find(p => p.playerIndex === currentPlayerIndex);
    if (!playerResult) return null;
    return playerResult.result;
  };

  const getMinValueInfo = () => {
    if (playerResults.length === 0) return null;
    const minScore = Math.min(...playerResults.map(r => r.result.score));
    const minPlayers = playerResults
      .filter(r => r.result.score === minScore)
      .map(r => players[r.playerIndex].name);
    const minResult = playerResults.find(r => r.result.score === minScore)?.result;
    let minDisplay = minResult?.displayValue;
    if (minResult?.isDouble) {
      minDisplay = minResult.displayValue;
    }
    return { minScore, minPlayers, minDisplay };
  };

  const handleEndGame = () => {
    Alert.alert(
      'Fin de partie',
      'Voulez-vous vraiment terminer la partie ?',
      [
        { text: 'Non', style: 'cancel' },
        { text: 'Oui', style: 'destructive', onPress: () => setShowGameSummary(true) },
      ],
      { cancelable: true }
    );
  };

  const handleBackToHome = () => {
    onGameEnd(players);
  };

  const handleRoll3D = () => {
    if (isRolling) return;
    if (currentRolls >= maxRolls) return;
    setIsRolling(true);
    if (dice3DRef.current && dice3DRef.current.rollDice) {
      dice3DRef.current.rollDice();
    }
  };

  const handle3DRollEnd = (faces?: number[]) => {
    if (!faces) return;
    setDiceValues(faces);
    setIsRolling(false);
    setIsAnimating(false);
    setCurrentRolls(prev => prev < maxRolls ? prev + 1 : prev);
    const result = calculateResult(faces[0], faces[1]);
    setLastRollResult(result);
  };

  return (
    <SafeAreaView style={styles.container}>
      {showGameSummary ? (
        <View style={styles.gameSummaryFullScreen}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={onBack}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Récapitulatif de la partie</Text>
          </View>
          <ScrollView style={styles.gameSummaryScrollView}>
            {players.map((player, index) => (
              <View key={player.id}>
                <View style={styles.playerStatsContainer}>
                  <Text style={styles.playerName}>{player.name}</Text>
                  <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                      <Text style={styles.statValue}>{playerStats[player.id]?.totalDrinks || 0}</Text>
                      <Text style={styles.statLabel}>Gorgées</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={styles.statValue}>{playerStats[player.id]?.totalCulSec || 0}</Text>
                      <Text style={styles.statLabel}>Cul sec</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={styles.statValue}>{playerStats[player.id]?.defeats || 0}</Text>
                      <Text style={styles.statLabel}>Défaites</Text>
                    </View>
                  </View>
                </View>
                {index < players.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </ScrollView>
        </View>
      ) : (
        <>
          <View style={styles.header}>
            <TouchableOpacity style={[styles.backButton, isAnimating && styles.buttonDisabled]} onPress={onBack} disabled={isAnimating}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Maya</Text>
            <TouchableOpacity style={styles.rulesButton} onPress={() => setShowRules(true)}>
              <Ionicons name="information-circle-outline" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.gameInfo}>
            <Text style={styles.currentPlayer}>
              {isTiebreaker ? 'Égalité !' : `Tour de ${players[currentPlayerIndex].name}`}
            </Text>
            <Text style={styles.rollsInfo}>
              Lancers restants : {maxRolls - currentRolls}
            </Text>
          </View>

          <View style={styles.resultArea}>
            {lastRollResult && (
              <Text style={styles.resultText}>
                Résultat : {lastRollResult.displayValue}
              </Text>
            )}
            {getMinValueInfo() && (
              <Text style={styles.minValueText}>
                Minimum : {getMinValueInfo()?.minPlayers.join(', ')} ({getMinValueInfo()?.minDisplay})
              </Text>
            )}
          </View>

          <View style={styles.drinksInfo}>
            {totalCulSec > 0 && (
              <Text style={styles.culSecText}>
                Cul Sec en jeu : {totalCulSec}
              </Text>
            )}
            {totalDrinks > 0 && (
              <Text style={styles.drinksText}>
                Gorgées en jeu : {totalDrinks}
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={styles.diceArea}
            onPress={isTiebreaker ? handleTiebreakerRoll : handleRoll3D}
            disabled={isRolling || isTiebreakerRolling || (!isTiebreaker && currentRolls >= maxRolls)}
          >
            <View style={[
              styles.diceContainer,
              getDiceLayout() === 'grid' && styles.diceGridContainer
            ]}>
              {isTiebreaker ? (
                <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center', height: 380 }}>
                  <Dice_Viewer
                    ref={dice3DRef}
                    diceCount={tiedPlayers.length}
                    playerNames={tiedPlayers.map(i => players[i].name)}
                    color="#4CAF50"
                    onRoll={handleTiebreakerRollEnd}
                    onRollStart={() => setIsTiebreakerRolling(true)}
                    variant="maya"
                    canRoll={!isTiebreakerRolling}
                  />
                </View>
              ) : (
                <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center', height: 380 }}>
                  <Dice_Viewer
                    ref={dice3DRef}
                    diceCount={2}
                    color="#4CAF50"
                    onRoll={handle3DRollEnd}
                    onRollStart={() => setIsRolling(true)}
                    variant="maya"
                    canRoll={currentRolls < maxRolls && !isRolling}
                  />
                </View>
              )}
            </View>
          </TouchableOpacity>

          <View style={styles.controls}>
            {isTiebreaker && showTiebreakerResults ? (
              <TouchableOpacity
                style={[styles.button, isTiebreakerRolling && styles.buttonDisabled]}
                onPress={handleTiebreakerEnd}
                disabled={isTiebreakerRolling}
              >
                <Text style={styles.buttonText}>Fin du tour</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.button, (isRolling || isTiebreakerRolling || currentRolls === 0) && styles.buttonDisabled]}
                onPress={handleEndTurn}
                disabled={isRolling || isTiebreakerRolling || currentRolls === 0}
              >
                <Text style={styles.buttonText}>
                  {playersPlayed.length === players.length - 1 ? 'Terminer le tour' : 'Passer'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {waitingForConfirmation && (
            <TouchableOpacity style={styles.confirmationOverlay} onPress={handleConfirmEndTurn} activeOpacity={0.7}>
              <Text style={styles.confirmationText}>
                Appuyez n'importe où pour voir le récapitulatif
              </Text>
            </TouchableOpacity>
          )}

          {showRoundSummary && roundSummary && (
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Fin du tour</Text>
                <Text style={styles.modalText}>
                  {roundSummary.loser.name} a perdu avec un score de {roundSummary.score}
                </Text>
                <Text style={styles.modalText}>
                  Il doit boire {roundSummary.drinks} gorgée{roundSummary.drinks > 1 ? 's' : ''}
                  {roundSummary.culSec > 0 ? ` et ${roundSummary.culSec} cul sec` : ''}
                </Text>
                <View style={styles.modalButtonsColumn}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.newRoundButton]}
                    onPress={handleNewRound}
                  >
                    <Text style={styles.modalButtonText}>Nouveau tour</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.endGameButton]}
                    onPress={handleEndGame}
                  >
                    <Text style={styles.modalButtonText}>Fin de partie</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </>
      )}
      <MayaRulesModal visible={showRules} onClose={() => setShowRules(false)} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#2a2a2a',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 16,
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
  },
  rulesButton: {
    padding: 8,
  },
  gameInfo: {
    alignItems: 'center',
    marginVertical: 16,
  },
  currentPlayer: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  rollsInfo: {
    fontSize: 18,
    color: '#ffffff',
  },
  resultArea: {
    alignItems: 'center',
    marginBottom: 16,
  },
  resultText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 8,
  },
  minValueText: {
    fontSize: 16,
    color: '#ffffff',
  },
  drinksInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  drinksText: {
    fontSize: 18,
    color: '#ffffff',
    marginBottom: 4,
  },
  culSecText: {
    fontSize: 18,
    color: '#FF4444',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  diceArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  diceContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 32,
  },
  diceGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 16,
  },
  dice: {
    width: BASE_DICE_SIZE,
    height: BASE_DICE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  diceImage: {
    width: BASE_DICE_SIZE,
    height: BASE_DICE_SIZE,
  },
  controls: {
    padding: 16,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
  },
  modalTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  modalText: {
    color: '#ffffff',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalButtonsColumn: {
    width: '100%',
    marginTop: 24,
    gap: 0,
  },
  modalButton: {
    width: '100%',
    height: 70,
    paddingVertical: 0,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  newRoundButton: {
    backgroundColor: '#4CAF50',
  },
  endGameButton: {
    backgroundColor: '#f44336',
  },
  modalButtonText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  gameSummaryFullScreen: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  gameSummaryScrollView: {
    flex: 1,
  },
  playerStatsContainer: {
    padding: 20,
  },
  playerName: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
  },
  statItem: {
    alignItems: 'center',
    minWidth: 80,
  },
  statValue: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#aaaaaa',
    fontSize: 16,
    marginTop: 8,
  },
  separator: {
    height: 1,
    backgroundColor: '#333333',
    marginHorizontal: 20,
  },
  waitingForConfirmation: {
    opacity: 0.8,
  },
  confirmationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmationText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 20,
  },
  tiebreakerDiceContainer: {
    alignItems: 'center',
    marginHorizontal: 16,
  },
  tiebreakerDiceGridItem: {
    marginHorizontal: 8,
    marginVertical: 8,
  },
  statsText: {
    color: '#ffffff',
    fontSize: 16,
    marginVertical: 2,
  }
});

export default MayaGame; 