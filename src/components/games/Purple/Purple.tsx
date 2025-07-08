import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import PurpleGameSummary from './PurpleGameSummary';
import PurpleRulesModal from './PurplesRulesModal';

interface BasePlayer {
  id: string;
  name: string;
}

interface PurpleProps {
  players: BasePlayer[];
  sipsToPass: number;
  onGameEnd: (summary: any) => void;
  onBack: () => void;
}

// Définition des cartes
const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS = ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'queen', 'king'];

const cardBack = require('../../../assets/cards/back_card.png');

// Couleurs du gradient Purple
const PURPLE_GRADIENT = ['#510557', '#000', '#e62200'] as const;
const PURPLE_GRADIENT_START = { x: 0.85, y: 0.85 };
const PURPLE_GRADIENT_END = { x: 0.15, y: 0.15 };

// Map statique des assets de cartes (comme dans PMU et Memory)
const CARD_ASSETS: Record<string, any> = {
  '2_of_clubs': require('../../../assets/cards/2_of_clubs.png'),
  '3_of_clubs': require('../../../assets/cards/3_of_clubs.png'),
  '4_of_clubs': require('../../../assets/cards/4_of_clubs.png'),
  '5_of_clubs': require('../../../assets/cards/5_of_clubs.png'),
  '6_of_clubs': require('../../../assets/cards/6_of_clubs.png'),
  '7_of_clubs': require('../../../assets/cards/7_of_clubs.png'),
  '8_of_clubs': require('../../../assets/cards/8_of_clubs.png'),
  '9_of_clubs': require('../../../assets/cards/9_of_clubs.png'),
  '10_of_clubs': require('../../../assets/cards/10_of_clubs.png'),
  'jack_of_clubs': require('../../../assets/cards/jack_of_clubs.png'),
  'queen_of_clubs': require('../../../assets/cards/queen_of_clubs.png'),
  'king_of_clubs': require('../../../assets/cards/king_of_clubs.png'),
  'ace_of_clubs': require('../../../assets/cards/ace_of_clubs.png'),
  '2_of_diamonds': require('../../../assets/cards/2_of_diamonds.png'),
  '3_of_diamonds': require('../../../assets/cards/3_of_diamonds.png'),
  '4_of_diamonds': require('../../../assets/cards/4_of_diamonds.png'),
  '5_of_diamonds': require('../../../assets/cards/5_of_diamonds.png'),
  '6_of_diamonds': require('../../../assets/cards/6_of_diamonds.png'),
  '7_of_diamonds': require('../../../assets/cards/7_of_diamonds.png'),
  '8_of_diamonds': require('../../../assets/cards/8_of_diamonds.png'),
  '9_of_diamonds': require('../../../assets/cards/9_of_diamonds.png'),
  '10_of_diamonds': require('../../../assets/cards/10_of_diamonds.png'),
  'jack_of_diamonds': require('../../../assets/cards/jack_of_diamonds.png'),
  'queen_of_diamonds': require('../../../assets/cards/queen_of_diamonds.png'),
  'king_of_diamonds': require('../../../assets/cards/king_of_diamonds.png'),
  'ace_of_diamonds': require('../../../assets/cards/ace_of_diamonds.png'),
  '2_of_spades': require('../../../assets/cards/2_of_spades.png'),
  '3_of_spades': require('../../../assets/cards/3_of_spades.png'),
  '4_of_spades': require('../../../assets/cards/4_of_spades.png'),
  '5_of_spades': require('../../../assets/cards/5_of_spades.png'),
  '6_of_spades': require('../../../assets/cards/6_of_spades.png'),
  '7_of_spades': require('../../../assets/cards/7_of_spades.png'),
  '8_of_spades': require('../../../assets/cards/8_of_spades.png'),
  '9_of_spades': require('../../../assets/cards/9_of_spades.png'),
  '10_of_spades': require('../../../assets/cards/10_of_spades.png'),
  'jack_of_spades': require('../../../assets/cards/jack_of_spades.png'),
  'queen_of_spades': require('../../../assets/cards/queen_of_spades.png'),
  'king_of_spades': require('../../../assets/cards/king_of_spades.png'),
  'ace_of_spades': require('../../../assets/cards/ace_of_spades.png'),
  '2_of_hearts': require('../../../assets/cards/2_of_hearts.png'),
  '3_of_hearts': require('../../../assets/cards/3_of_hearts.png'),
  '4_of_hearts': require('../../../assets/cards/4_of_hearts.png'),
  '5_of_hearts': require('../../../assets/cards/5_of_hearts.png'),
  '6_of_hearts': require('../../../assets/cards/6_of_hearts.png'),
  '7_of_hearts': require('../../../assets/cards/7_of_hearts.png'),
  '8_of_hearts': require('../../../assets/cards/8_of_hearts.png'),
  '9_of_hearts': require('../../../assets/cards/9_of_hearts.png'),
  '10_of_hearts': require('../../../assets/cards/10_of_hearts.png'),
  'jack_of_hearts': require('../../../assets/cards/jack_of_hearts.png'),
  'queen_of_hearts': require('../../../assets/cards/queen_of_hearts.png'),
  'king_of_hearts': require('../../../assets/cards/king_of_hearts.png'),
  'ace_of_hearts': require('../../../assets/cards/ace_of_hearts.png'),
};

const Purple: React.FC<PurpleProps> = ({ players, sipsToPass, onGameEnd, onBack }) => {
  // State du jeu
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(0);
  const [accumulatedSips, setAccumulatedSips] = useState(0);
  const [deck, setDeck] = useState<string[]>([]);
  const [drawnCards, setDrawnCards] = useState<string[]>([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [playerStats, setPlayerStats] = useState<{[key: string]: number}>({});
  const [fadeAnim] = useState(new Animated.Value(0));
  const [message, setMessage] = useState<string>('');
  const [showMessage, setShowMessage] = useState(false);
  const [currentChoice, setCurrentChoice] = useState<'black' | 'red' | 'purple' | null>(null);
  const [pendingDrawCards, setPendingDrawCards] = useState<string[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isSequentialAnimation, setIsSequentialAnimation] = useState(false);
  const [animatingCard, setAnimatingCard] = useState<string | null>(null);
  const [pileOpacity] = useState(new Animated.Value(1));
  const [lastPassSips, setLastPassSips] = useState(0);
  const [playerErrors, setPlayerErrors] = useState<{[key: string]: number}>({});
  const [currentScreen, setCurrentScreen] = useState<'game' | 'summary'>('game');
  const [hasStarted, setHasStarted] = useState(false);
  const [roundCount, setRoundCount] = useState(1);
  const [playerDraws, setPlayerDraws] = useState<{[key: string]: number}>({});
  const [showRulesModal, setShowRulesModal] = useState(false);
  
  // Animations
  const flipAnim = useRef(new Animated.Value(0)).current;
  const moveAnim = useRef(new Animated.Value(0)).current;
  const exitAnim = useRef(new Animated.Value(0)).current;
  const [isFlipping, setIsFlipping] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Initialiser le paquet au montage
  useEffect(() => {
    initializeDeck();
    // Initialiser les stats des joueurs
    const stats: {[key: string]: number} = {};
    const errors: {[key: string]: number} = {};
    const draws: {[key: string]: number} = {};
    players.forEach(player => {
      stats[player.id] = 0;
      errors[player.id] = 0;
      draws[player.id] = 0;
    });
    setPlayerStats(stats);
    setPlayerErrors(errors);
    setPlayerDraws(draws);
  }, []);

  // Animation d'apparition
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  


  const initializeDeck = () => {
    const newDeck: string[] = [];
    SUITS.forEach(suit => {
      RANKS.forEach(rank => {
        newDeck.push(`${rank}_of_${suit}`);
      });
    });
    // Mélanger le paquet
    for (let i = newDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
    }
    setDeck(newDeck);
  };

  const isRedCard = (cardName: string): boolean => {
    return cardName.includes('hearts') || cardName.includes('diamonds');
  };

  const showTemporaryMessage = (msg: string) => {
    setMessage(msg);
    setShowMessage(true);
    setTimeout(() => setShowMessage(false), 2000);
  };
  const showFixMessage = (msg: string) => {
    setMessage(msg);
    setShowMessage(true);
    
    
  };

  const animatePileExit = async () => {
    
    exitAnim.setValue(0);
    await new Promise<void>((resolve) => {
      Animated.timing(exitAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start(() => resolve());
    });
    
    
    
    exitAnim.setValue(0);

    pileOpacity.setValue(0);
    
    setDrawnCards([]);
    await new Promise(res => setTimeout(res, 1));
    pileOpacity.setValue(1);
  };

  const animateNextCard = async (cards: string[], choice: 'black' | 'red' | 'purple') => {
    if (currentCardIndex >= cards.length) {
      // Animation terminée, vérifier le résultat
      // deckAfterDraw = deck après avoir tiré toutes les cartes de cards
      const deckAfterDraw = deck.slice(cards.length);
      await checkResult(cards, choice, deckAfterDraw);
      return;
    }

    const card = cards[currentCardIndex];
    
    // Animation de déplacement
    setIsMoving(true);
    moveAnim.setValue(0);
    Animated.timing(moveAnim, {
      toValue: 10,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      setIsMoving(false);
      
      // Animation de flip
      setIsFlipping(true);
      flipAnim.setValue(0);
      Animated.timing(flipAnim, {
        toValue: 180,
        duration: 180,
        useNativeDriver: true,
      }).start(() => {
        setIsFlipping(false);
        
        // Ajouter la carte aux cartes affichées (pour recouvrement)
        setDrawnCards(prev => [...prev, card]);
        
        // Passer à la carte suivante
        setCurrentCardIndex(prev => prev + 1);
        
        // Si c'est Purple et qu'il y a une deuxième carte, continuer l'animation
        if (choice === 'purple' && currentCardIndex < cards.length - 1) {
          setTimeout(() => animateNextCard(cards, choice), 200);
        } else {
          // Animation terminée
          // deckAfterDraw = deck après avoir tiré toutes les cartes de cards
          const deckAfterDraw = deck.slice(currentCardIndex + 1);
          setTimeout(() => checkResult(cards, choice, deckAfterDraw), 200);
        }
      });
    });
  };

  const animateSingleCard = async (card: string, shouldAddToPile: boolean = true) => {
    setAnimatingCard(card);
    moveAnim.setValue(-160); // part du deck (ajuste selon layout)
    flipAnim.setValue(0);
    setIsMoving(true);
    await new Promise<void>((resolve) => {
      Animated.timing(moveAnim, {
        toValue: 0, // arrive au centre
        duration: 350,
        useNativeDriver: true,
      }).start(() => {
        setIsMoving(false);
        resolve();
      });
    });
    setIsFlipping(true);
    await new Promise<void>((resolve) => {
      Animated.timing(flipAnim, {
        toValue: 180,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        setIsFlipping(false);
        resolve();
      });
    });
    
    setAnimatingCard(null);
    setDrawnCards(prev => [...prev, card]);
  };

  const checkResult = async (drawn: string[], choice: 'black' | 'red' | 'purple', deckAfterDraw: string[]) => {
    let isCorrect = false;
    if (choice === 'black') isCorrect = !isRedCard(drawn[0]);
    else if (choice === 'red') isCorrect = isRedCard(drawn[0]);
    else if (choice === 'purple') isCorrect = isRedCard(drawn[0]) !== isRedCard(drawn[1]);
    if (isCorrect) {
      const sipsToAdd = choice === 'purple' ? 2 : 1;
      const newAccumulated = accumulatedSips + sipsToAdd;
      setAccumulatedSips(newAccumulated);
      setIsProcessing(false);
      setCurrentChoice(null);
      // Si le deck est vide après ce tirage, attendre 1.5s puis afficher le résumé
      if (deckAfterDraw.length === 0) {
        setTimeout(() => {
          setCurrentScreen('summary');
        }, 800);
      }
    } else {
      const totalSips = accumulatedSips + (choice === 'purple' ? 2 : 1);
      const currentPlayer = players[currentPlayerIdx];
      setPlayerStats(prev => ({ ...prev, [currentPlayer.id]: prev[currentPlayer.id] + totalSips }));
      setPlayerErrors(prev => ({ ...prev, [currentPlayer.id]: (prev[currentPlayer.id] || 0) + 1 }));
      showFixMessage(`${currentPlayer.name} boit ${totalSips} gorgées !`);
      setAccumulatedSips(0);
      setLastPassSips(0);
      await animatePileExit();
      setIsProcessing(false);
      setCurrentChoice(null);
      // Si le deck est vide après l'échec, afficher le résumé (après l'animation)
      if (deckAfterDraw.length === 0) {
        setTimeout(() => {
          setCurrentScreen('summary');
        }, 500);
      }
    }
  };

  const handleChoice = async (choice: 'black' | 'red' | 'purple') => {
    if (isProcessing || isGameOver) return;
    setHasStarted(true);
    setIsProcessing(true);
    setCurrentChoice(choice);
    setShowMessage(false);
    const cardsToDraw = choice === 'purple' ? 2 : 1;
    

    // Tirer les cartes
    const drawn = deck.slice(0, cardsToDraw);
    const newDeck = deck.slice(cardsToDraw);
    
    // Incrémenter le nombre de cartes tirées pour le joueur courant
    const currentPlayer = players[currentPlayerIdx];
    setPlayerDraws(prev => ({ ...prev, [currentPlayer.id]: (prev[currentPlayer.id] || 0) + cardsToDraw }));

    setDeck(newDeck);
    setPendingDrawCards(drawn);
    setCurrentCardIndex(0);
    setIsSequentialAnimation(choice === 'purple');

    // Pour Purple, faire deux animations séquentielles simples
    if (choice === 'purple') {
      // Première carte
      await animateSingleCard(drawn[0], false);
      // Deuxième carte
      await new Promise(res => setTimeout(res, 0.1));
      await animateSingleCard(drawn[1], true);
      // Vérifier le résultat
      
      await checkResult(drawn, choice, newDeck);
    } else {
      // Animation simple pour Noir/Rouge
      await animateSingleCard(drawn[0], true);
      await new Promise(res => setTimeout(res, 120));
      await checkResult(drawn, choice, newDeck);
    }
    
  };

  const passToNextPlayer = () => {
    
    setCurrentPlayerIdx(prev => (prev + 1) % players.length);
    setIsProcessing(false);
    setMessage('');
    setLastPassSips(accumulatedSips);
    setRoundCount(prev => prev + 1);
  };


  const checkEndGame = () => {
    
      
        if (deck.length === 1 && currentScreen === 'game') {
          setCurrentScreen('summary');
        }
     
    


  };



  // Fonction pour recommencer la partie
  const handleRestart = () => {
    setCurrentScreen('game');
    setHasStarted(false);
    setRoundCount(1);
    initializeDeck();
    setDrawnCards([]);
    setIsProcessing(false);
    setCurrentPlayerIdx(0);
    setAccumulatedSips(0);
    setLastPassSips(0);
    setCurrentChoice(null);
    setMessage('');
    setShowMessage(false);
    // Reset stats et erreurs
    const stats: {[key: string]: number} = {};
    const errors: {[key: string]: number} = {};
    const draws: {[key: string]: number} = {};
    players.forEach(player => {
      stats[player.id] = 0;
      errors[player.id] = 0;
      draws[player.id] = 0;
    });
    setPlayerStats(stats);
    setPlayerErrors(errors);
    setPlayerDraws(draws);
  };

  // Fonction pour revenir au menu joueurs depuis le résumé
  const handleBackToMenu = () => {
    setCurrentScreen('game');
    onBack();
  };

  if (currentScreen === 'summary') {
    return (
      <PurpleGameSummary summary={{
        players: players.map(player => ({
          ...player,
          sipsDrunk: playerStats[player.id] || 0,
          errors: playerErrors[player.id] || 0,
          draws: playerDraws[player.id] || 0,
        })),
        totalRounds: roundCount
      }} onRestart={handleRestart} onBack={handleBackToMenu} />
    );
  }



  const currentPlayer = players[currentPlayerIdx];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#1a1a1a' }}>
      {/* Header avec gradient identique à PurplePlayerSelectionScreen */}
      <LinearGradient
        colors={PURPLE_GRADIENT}
        start={PURPLE_GRADIENT_START}
        end={PURPLE_GRADIENT_END}
        style={styles.header}
      >
        <TouchableOpacity style={styles.headerBackButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Purple</Text>
        <Text style={styles.subtitle}>{currentPlayer.name}</Text>
        <TouchableOpacity style={styles.headerInfoButton} onPress={() => setShowRulesModal(true)}>
          <Ionicons name="information-circle-outline" size={36} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* Infos du joueur */}
        <View style={styles.playerInfo}>
          <Text style={styles.sips}>Gorgées accumulées : {accumulatedSips}</Text>
          <Text style={styles.deckCount}>Cartes restantes : {deck.length}</Text>
        </View>

        {/* Zone des cartes */}
        <View style={styles.cardsSection}>
          {/* Paquet (effet de stack à gauche) - FIXE */}
          <View style={styles.deckContainer}>
            {deck.length > 0 && (
              <View style={styles.deckStack}>
                {[...Array(Math.min(8, deck.length))].map((_, i) => (
                  <Image
                    key={i}
                    source={cardBack}
                    style={[
                      styles.deckCard,
                      {
                        position: 'absolute',
                        left: i * 2,
                        top: 0,
                        zIndex: 0,
                        opacity: i < 7 ? 0.7 : 1,
                      },
                    ]}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Zone des cartes tirées */}
          <View style={styles.centerCardZone}>
            <Animated.View
              style={[
                styles.centerCardZone,
                {
                  transform: [
                    {
                      translateX: exitAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 200],
                      }),
                    },
                  ],
                  opacity: pileOpacity,
                },
              ]}
            >
              {drawnCards.map((card, idx) => (
                <Image
                  key={idx}
                  source={CARD_ASSETS[card]}
                  style={[styles.drawnCard, { zIndex: idx }]}
                />
              ))}
              {animatingCard && (
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: 100,
                    height: 143,
                    zIndex: 100,
                    transform: [
                      { translateX: moveAnim },
                      { perspective: 800 },
                    ],
                  }}
                >
                  {/* Dos de la carte (avant flip) */}
                  <Animated.View
                    style={{
                      position: 'absolute',
                      width: 100,
                      height: 143,
                      opacity: flipAnim.interpolate({ inputRange: [0, 89, 90, 180], outputRange: [1, 1, 0, 0] }),
                      transform: [
                        { rotateY: flipAnim.interpolate({ inputRange: [0, 180], outputRange: ['0deg', '180deg'] }) },
                      ],
                    }}
                  >
                    <Image source={cardBack} style={styles.drawnCard} />
                  </Animated.View>
                  {/* Face de la carte (après flip) */}
                  <Animated.View
                    style={{
                      position: 'absolute',
                      width: 100,
                      height: 143,
                      opacity: flipAnim.interpolate({ inputRange: [0, 89, 90, 180], outputRange: [0, 0, 1, 1] }),
                      transform: [
                        { rotateY: flipAnim.interpolate({ inputRange: [0, 180], outputRange: ['180deg', '360deg'] }) },
                      ],
                    }}
                  >
                    <Image source={CARD_ASSETS[animatingCard]} style={styles.drawnCard} />
                  </Animated.View>
                </Animated.View>
              )}
            </Animated.View>
          </View>
        </View>

        {/* Boutons de choix réorganisés */}
        <View style={styles.choicesSection}>
          <View style={styles.choicesRow}>
            <TouchableOpacity 
              style={[styles.choiceBtn, styles.blackBtn, isProcessing && styles.disabledBtn]} 
              onPress={() => handleChoice('black')}
              disabled={isProcessing}
            >
              <Text style={styles.choiceText}>Noir</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.choiceBtn, styles.purpleBtn, (isProcessing || deck.length === 1) && styles.disabledBtn]} 
              onPress={() => handleChoice('purple')}
              disabled={isProcessing || deck.length === 1}
            >
              <Text style={styles.choiceText}>Purple</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.choiceBtn, styles.redBtn, isProcessing && styles.disabledBtn]} 
              onPress={() => handleChoice('red')}
              disabled={isProcessing}
            >
              <Text style={styles.choiceText}>Rouge</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Message temporaire - SOUS LES BOUTONS */}
        {showMessage && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        )}

        {/* Bouton passer au joueur suivant */}
        {accumulatedSips - lastPassSips >= sipsToPass && !isProcessing && (
          <TouchableOpacity style={styles.passBtn} onPress={passToNextPlayer}>
            <Text style={styles.passText}>Passer au joueur suivant</Text>
          </TouchableOpacity>
        )}
      </Animated.View>
      <PurpleRulesModal visible={showRulesModal} onClose={() => setShowRulesModal(false)} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    padding: 16,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  headerBackButton: {
    position: 'absolute',
    left: 16,
    top: 16,
  },
  headerInfoButton: {
    position: 'absolute',
    right: 16,
    top: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#CCCCCC',
    marginTop: 4,
    textAlign: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 16,
  },
  playerInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  sips: {
    color: '#e62200',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  deckCount: {
    color: '#aaa',
    fontSize: 16,
  },
  messageContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  messageText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cardsSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 48,
    minHeight: 200,
  },
  deckContainer: {
    marginRight: 40,
    marginLeft: 20,
    position: 'absolute',
    left: 20,
  },
  deckStack: {
    width: 116,
    height: 140,
    position: 'relative',
  },
  deckCard: {
    width: 100,
    height: 140,
    borderRadius: 12,
  },
  centerCardZone: {
    position: 'relative',
    width: 100,
    height: 143,
    marginLeft: 50,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawnCard: {
    width: 100,
    height: 143,
    borderRadius: 5,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  choicesSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  choicesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  choiceBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginHorizontal: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  blackBtn: {
    backgroundColor: '#000',
  },
  redBtn: {
    backgroundColor: '#e62200',
  },
  purpleBtn: {
    backgroundColor: '#510557',
  },
  disabledBtn: {
    opacity: 0.5,
  },
  choiceText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  passBtn: {
    backgroundColor: '#e62200',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    alignSelf: 'center',
  },
  passText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  gameOverText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 100,
  },
});

export default Purple;
