import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, Alert, Modal, Image } from 'react-native';
import { theme } from '../../../theme/theme';

// Types
interface Card {
  id: number;
  name: string;
  value: number; // 1-13 (As=1, Roi=13)
  suit: string; // hearts, diamonds, clubs, spades
  color: 'red' | 'black';
  image: any;
  isFlipped: boolean;
  isRevealed: boolean;
}

interface MemoryProps {
  onGameComplete?: (attempts: number) => void;
}

const { width: screenWidth } = Dimensions.get('window');

// Import des cartes
const cardImages = {
  '2_of_clubs': require('../../../assets/cards/2_of_clubs.png'),
  '2_of_diamonds': require('../../../assets/cards/2_of_diamonds.png'),
  '2_of_hearts': require('../../../assets/cards/2_of_hearts.png'),
  '2_of_spades': require('../../../assets/cards/2_of_spades.png'),
  '3_of_clubs': require('../../../assets/cards/3_of_clubs.png'),
  '3_of_diamonds': require('../../../assets/cards/3_of_diamonds.png'),
  '3_of_hearts': require('../../../assets/cards/3_of_hearts.png'),
  '3_of_spades': require('../../../assets/cards/3_of_spades.png'),
  '4_of_clubs': require('../../../assets/cards/4_of_clubs.png'),
  '4_of_diamonds': require('../../../assets/cards/4_of_diamonds.png'),
  '4_of_hearts': require('../../../assets/cards/4_of_hearts.png'),
  '4_of_spades': require('../../../assets/cards/4_of_spades.png'),
  '5_of_clubs': require('../../../assets/cards/5_of_clubs.png'),
  '5_of_diamonds': require('../../../assets/cards/5_of_diamonds.png'),
  '5_of_hearts': require('../../../assets/cards/5_of_hearts.png'),
  '5_of_spades': require('../../../assets/cards/5_of_spades.png'),
  '6_of_clubs': require('../../../assets/cards/6_of_clubs.png'),
  '6_of_diamonds': require('../../../assets/cards/6_of_diamonds.png'),
  '6_of_hearts': require('../../../assets/cards/6_of_hearts.png'),
  '6_of_spades': require('../../../assets/cards/6_of_spades.png'),
  '7_of_clubs': require('../../../assets/cards/7_of_clubs.png'),
  '7_of_diamonds': require('../../../assets/cards/7_of_diamonds.png'),
  '7_of_hearts': require('../../../assets/cards/7_of_hearts.png'),
  '7_of_spades': require('../../../assets/cards/7_of_spades.png'),
  '8_of_clubs': require('../../../assets/cards/8_of_clubs.png'),
  '8_of_diamonds': require('../../../assets/cards/8_of_diamonds.png'),
  '8_of_hearts': require('../../../assets/cards/8_of_hearts.png'),
  '8_of_spades': require('../../../assets/cards/8_of_spades.png'),
  '9_of_clubs': require('../../../assets/cards/9_of_clubs.png'),
  '9_of_diamonds': require('../../../assets/cards/9_of_diamonds.png'),
  '9_of_hearts': require('../../../assets/cards/9_of_hearts.png'),
  '9_of_spades': require('../../../assets/cards/9_of_spades.png'),
  '10_of_clubs': require('../../../assets/cards/10_of_clubs.png'),
  '10_of_diamonds': require('../../../assets/cards/10_of_diamonds.png'),
  '10_of_hearts': require('../../../assets/cards/10_of_hearts.png'),
  '10_of_spades': require('../../../assets/cards/10_of_spades.png'),
  'jack_of_clubs': require('../../../assets/cards/jack_of_clubs.png'),
  'jack_of_diamonds': require('../../../assets/cards/jack_of_diamonds.png'),
  'jack_of_hearts': require('../../../assets/cards/jack_of_hearts.png'),
  'jack_of_spades': require('../../../assets/cards/jack_of_spades.png'),
  'queen_of_clubs': require('../../../assets/cards/queen_of_clubs.png'),
  'queen_of_diamonds': require('../../../assets/cards/queen_of_diamonds.png'),
  'queen_of_hearts': require('../../../assets/cards/queen_of_hearts.png'),
  'queen_of_spades': require('../../../assets/cards/queen_of_spades.png'),
  'king_of_clubs': require('../../../assets/cards/king_of_clubs.png'),
  'king_of_diamonds': require('../../../assets/cards/king_of_diamonds.png'),
  'king_of_hearts': require('../../../assets/cards/king_of_hearts.png'),
  'king_of_spades': require('../../../assets/cards/king_of_spades.png'),
  'ace_of_clubs': require('../../../assets/cards/ace_of_clubs.png'),
  'ace_of_diamonds': require('../../../assets/cards/ace_of_diamonds.png'),
  'ace_of_hearts': require('../../../assets/cards/ace_of_hearts.png'),
  'ace_of_spades': require('../../../assets/cards/ace_of_spades.png'),
  'back_card': require('../../../assets/cards/back_card.png'),
};

// Configuration des cartes
const cardConfig = [
  { name: 'ace_of_clubs', value: 1, suit: 'clubs', color: 'black' },
  { name: 'ace_of_diamonds', value: 1, suit: 'diamonds', color: 'red' },
  { name: 'ace_of_hearts', value: 1, suit: 'hearts', color: 'red' },
  { name: 'ace_of_spades', value: 1, suit: 'spades', color: 'black' },
  { name: '2_of_clubs', value: 2, suit: 'clubs', color: 'black' },
  { name: '2_of_diamonds', value: 2, suit: 'diamonds', color: 'red' },
  { name: '2_of_hearts', value: 2, suit: 'hearts', color: 'red' },
  { name: '2_of_spades', value: 2, suit: 'spades', color: 'black' },
  { name: '3_of_clubs', value: 3, suit: 'clubs', color: 'black' },
  { name: '3_of_diamonds', value: 3, suit: 'diamonds', color: 'red' },
  { name: '3_of_hearts', value: 3, suit: 'hearts', color: 'red' },
  { name: '3_of_spades', value: 3, suit: 'spades', color: 'black' },
  { name: '4_of_clubs', value: 4, suit: 'clubs', color: 'black' },
  { name: '4_of_diamonds', value: 4, suit: 'diamonds', color: 'red' },
  { name: '4_of_hearts', value: 4, suit: 'hearts', color: 'red' },
  { name: '4_of_spades', value: 4, suit: 'spades', color: 'black' },
  { name: '5_of_clubs', value: 5, suit: 'clubs', color: 'black' },
  { name: '5_of_diamonds', value: 5, suit: 'diamonds', color: 'red' },
  { name: '5_of_hearts', value: 5, suit: 'hearts', color: 'red' },
  { name: '5_of_spades', value: 5, suit: 'spades', color: 'black' },
  { name: '6_of_clubs', value: 6, suit: 'clubs', color: 'black' },
  { name: '6_of_diamonds', value: 6, suit: 'diamonds', color: 'red' },
  { name: '6_of_hearts', value: 6, suit: 'hearts', color: 'red' },
  { name: '6_of_spades', value: 6, suit: 'spades', color: 'black' },
  { name: '7_of_clubs', value: 7, suit: 'clubs', color: 'black' },
  { name: '7_of_diamonds', value: 7, suit: 'diamonds', color: 'red' },
  { name: '7_of_hearts', value: 7, suit: 'hearts', color: 'red' },
  { name: '7_of_spades', value: 7, suit: 'spades', color: 'black' },
  { name: '8_of_clubs', value: 8, suit: 'clubs', color: 'black' },
  { name: '8_of_diamonds', value: 8, suit: 'diamonds', color: 'red' },
  { name: '8_of_hearts', value: 8, suit: 'hearts', color: 'red' },
  { name: '8_of_spades', value: 8, suit: 'spades', color: 'black' },
  { name: '9_of_clubs', value: 9, suit: 'clubs', color: 'black' },
  { name: '9_of_diamonds', value: 9, suit: 'diamonds', color: 'red' },
  { name: '9_of_hearts', value: 9, suit: 'hearts', color: 'red' },
  { name: '9_of_spades', value: 9, suit: 'spades', color: 'black' },
  { name: '10_of_clubs', value: 10, suit: 'clubs', color: 'black' },
  { name: '10_of_diamonds', value: 10, suit: 'diamonds', color: 'red' },
  { name: '10_of_hearts', value: 10, suit: 'hearts', color: 'red' },
  { name: '10_of_spades', value: 10, suit: 'spades', color: 'black' },
  { name: 'jack_of_clubs', value: 11, suit: 'clubs', color: 'black' },
  { name: 'jack_of_diamonds', value: 11, suit: 'diamonds', color: 'red' },
  { name: 'jack_of_hearts', value: 11, suit: 'hearts', color: 'red' },
  { name: 'jack_of_spades', value: 11, suit: 'spades', color: 'black' },
  { name: 'queen_of_clubs', value: 12, suit: 'clubs', color: 'black' },
  { name: 'queen_of_diamonds', value: 12, suit: 'diamonds', color: 'red' },
  { name: 'queen_of_hearts', value: 12, suit: 'hearts', color: 'red' },
  { name: 'queen_of_spades', value: 12, suit: 'spades', color: 'black' },
  { name: 'king_of_clubs', value: 13, suit: 'clubs', color: 'black' },
  { name: 'king_of_diamonds', value: 13, suit: 'diamonds', color: 'red' },
  { name: 'king_of_hearts', value: 13, suit: 'hearts', color: 'red' },
  { name: 'king_of_spades', value: 13, suit: 'spades', color: 'black' },
];

export default function Memory({ onGameComplete }: MemoryProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [showError, setShowError] = useState<boolean>(false);
  const [aceValue, setAceValue] = useState<'high' | 'low' | null>(null);
  const [lastRevealedCard, setLastRevealedCard] = useState<Card | null>(null);
  const [showVictoryModal, setShowVictoryModal] = useState<boolean>(false);
  const [revealedCards, setRevealedCards] = useState<Card[]>([]);
  const [isPoteau, setIsPoteau] = useState<boolean>(false);


  const flipAnimations = useRef<{ [key: number]: Animated.Value }>({});

  // Initialiser le jeu
  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    // Sélectionner 10 cartes aléatoires uniques
    const shuffledConfig = [...cardConfig].sort(() => Math.random() - 0.5);
    const selectedCards = shuffledConfig.slice(0, 10).map((config, index) => ({
      id: index,
      name: config.name,
      value: config.value,
      suit: config.suit,
      color: config.color as 'red' | 'black',
      image: cardImages[config.name as keyof typeof cardImages],
      isFlipped: false,
      isRevealed: false,
    }));

    setCards(selectedCards);
    setCurrentCardIndex(0);
    setAttempts(0);
    setGameStarted(true);
    setShowError(false);
    setAceValue(null);
    setLastRevealedCard(null);
    setShowVictoryModal(false);
    setRevealedCards([]);
    setIsPoteau(false);

    // Initialiser les animations
    selectedCards.forEach(card => {
      flipAnimations.current[card.id] = new Animated.Value(0);
    });
  };

  const flipCard = (cardId: number) => {
    const card = cards[cardId];
    if (!card || card.isFlipped) return;

    // Animation de retournement
    Animated.spring(flipAnimations.current[cardId], {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();

    setCards(prevCards =>
      prevCards.map(c =>
        c.id === cardId ? { ...c, isFlipped: true } : c
      )
    );
  };

  const handleFirstCardGuess = (color: 'red' | 'black') => {
    const currentCard = cards[currentCardIndex];
    if (!currentCard) return;

    flipCard(currentCard.id);

    if (currentCard.color === color) {
      // Bonne réponse
      setLastRevealedCard(currentCard);
      setRevealedCards(prev => [...prev, currentCard]);
      setCurrentCardIndex(prev => prev + 1);
      
      // Gérer l'As (première carte) - on ne peut pas se faire avoir ici
      // On attend la prochaine carte pour définir la valeur de l'As
    } else {
      // Mauvaise réponse
      handleError();
    }
  };

  const handleCardGuess = (guess: '+' | '-' | 'poteau') => {
    const currentCard = cards[currentCardIndex];
    const previousCard = lastRevealedCard;
    
    if (!currentCard || !previousCard) return;

    flipCard(currentCard.id);

    // Vérifier si c'est un As (pas la première carte)
    if (currentCard.value === 1 && aceValue === null) {
      // Le joueur perd automatiquement quand un As sort
      // On définit la valeur de l'As selon la prédiction du joueur
      setAceValue(guess === '-' ? 'high' : 'low');
      handleError(guess, currentCard, previousCard);
      return;
    }

    // Vérifier si la carte précédente était un As (première carte)
    if (previousCard.value === 1 && aceValue === null) {
      // L'As était la première carte
      if (guess === 'poteau') {
        // Si le joueur clique sur poteau, on vérifie vraiment l'égalité
        // sans définir la valeur de l'As
        const isCorrect = checkGuess(guess, currentCard, previousCard);
        if (isCorrect) {
          // Bonne réponse - poteau réussi
          setLastRevealedCard(currentCard);
          setRevealedCards(prev => [...prev, currentCard]);
          setCurrentCardIndex(prev => prev + 1);
          
          // Vérifier la victoire
          if (currentCardIndex + 1 >= cards.length) {
            handleVictory();
          }
        } else {
          // Mauvaise réponse - pas de poteau
          handleError(guess, currentCard, previousCard);
        }
        return;
      } else {
        // Le joueur a cliqué sur + ou -, on définit la valeur de l'As
        setAceValue(guess === '-' ? 'low' : 'high');
        // Le joueur perd automatiquement la première fois qu'on définit l'As
        handleError(guess, currentCard, previousCard);
        return;
      }
    }

    const isCorrect = checkGuess(guess, currentCard, previousCard);
    
    if (isCorrect) {
      // Bonne réponse
      setLastRevealedCard(currentCard);
      setRevealedCards(prev => [...prev, currentCard]);
      setCurrentCardIndex(prev => prev + 1);

      // Vérifier la victoire
      if (currentCardIndex + 1 >= cards.length) {
        handleVictory();
      }
    } else {
      // Mauvaise réponse
      handleError(guess, currentCard, previousCard);
    }
  };

  const checkGuess = (guess: '+' | '-' | 'poteau', currentCard: Card, previousCard: Card): boolean => {
    const currentValue = getCardValue(currentCard);
    const previousValue = getCardValue(previousCard);

    if (guess === 'poteau') {
      return currentValue === previousValue;
    }

    if (currentValue === previousValue) {
      // Poteau non prévu
      return false;
    }

    if (guess === '+') {
      return currentValue > previousValue;
    } else {
      return currentValue < previousValue;
    }
  };

  const getCardValue = (card: Card): number => {
    if (card.value === 1) {
      // As
      if (aceValue === null) {
        // Première fois qu'un As sort, il se fait "baiser"
        return aceValue === 'high' ? 14 : 0;
      }
      return aceValue === 'high' ? 14 : 0;
    }
    return card.value;
  };

  const handleError = (guess?: '+' | '-' | 'poteau', currentCard?: Card, previousCard?: Card) => {
    setAttempts(prev => prev + 1);
    
    // Vérifier si c'est un poteau (égalité non prévue ou poteau raté)
    let isPoteauError = false;
    if (guess && currentCard && previousCard) {
      const currentValue = getCardValue(currentCard);
      const previousValue = getCardValue(previousCard);
      
      if (guess === 'poteau' && currentValue !== previousValue) {
        // Joueur a dit poteau mais pas d'égalité
        isPoteauError = true;
      } else if ((guess === '+' || guess === '-') && currentValue === previousValue) {
        // Joueur a dit + ou - mais c'était un poteau
        isPoteauError = true;
      }
    }
    
    setIsPoteau(isPoteauError);
    setShowError(true);
  };

  const handleRetry = () => {
    // Remettre toutes les cartes face cachée
    setCards(prevCards =>
      prevCards.map(card => ({
        ...card,
        isFlipped: false,
        isRevealed: false,
      }))
    );
    
    // Réinitialiser les animations
    cards.forEach(card => {
      flipAnimations.current[card.id] = new Animated.Value(0);
    });
    
    setCurrentCardIndex(0);
    setLastRevealedCard(null);
    setShowError(false);
    setRevealedCards([]);
    setIsPoteau(false);
  };

  const handleVictory = () => {
    onGameComplete?.(attempts);
    setShowVictoryModal(true);
  };

  const getCardStyle = (card: Card) => {
    // Supprimer l'animation de rotation qui retourne les cartes
    return {};
  };

  const getCardImage = (card: Card) => {
    if (card.isFlipped) {
      return card.image;
    }
    return cardImages.back_card;
  };

  const getDrinkMessage = () => {
    if (showError) {
      if (isPoteau) {
        return "CUL SEC !";
      }
      return `TU BOIS ${currentCardIndex + 1} GORGÉES !`;
    }
    return `${currentCardIndex + 1} gorgées en jeu`;
  };

  const getAceStatusText = () => {
    if (aceValue === null) return null;
    return aceValue === 'high' ? "L'As est le plus grand" : "L'As est le plus petit";
  };

  return (
    <View style={styles.container}>
      {/* Header avec statistiques */}
      <View style={styles.header}>
        <View style={styles.statContainer}>
          <Text style={styles.statLabel}>Essais</Text>
          <Text style={styles.statValue}>{attempts}</Text>
        </View>
        <View style={styles.statContainer}>
          <Text style={styles.statLabel}>Carte</Text>
          <Text style={styles.statValue}>{currentCardIndex + 1}/10</Text>
        </View>
        <View style={styles.statContainer}>
          <Text style={[
            styles.drinkMessage,
            showError && styles.errorMessage,
            isPoteau && styles.poteauMessage
          ]}>
            {getDrinkMessage()}
          </Text>
        </View>
      </View>

      {/* Status de l'As */}
      {getAceStatusText() && (
        <View style={styles.aceStatusContainer}>
          <Text style={styles.aceStatusText}>{getAceStatusText()}</Text>
        </View>
      )}

      {/* Grille de cartes 2x5 */}
      <View style={styles.gridContainer}>
        {/* Première ligne de 5 cartes */}
        <View style={styles.gridRow}>
          {cards.slice(0, 5).map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.card,
                card.isRevealed && styles.revealedCard,
              ]}
              activeOpacity={0.8}
            >
              <Animated.Image
                source={getCardImage(card)}
                style={[
                  styles.cardImage,
                  getCardStyle(card),
                ]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          ))}
        </View>
        {/* Deuxième ligne de 5 cartes */}
        <View style={styles.gridRow}>
          {cards.slice(5, 10).map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.card,
                card.isRevealed && styles.revealedCard,
              ]}
              activeOpacity={0.8}
            >
              <Animated.Image
                source={getCardImage(card)}
                style={[
                  styles.cardImage,
                  getCardStyle(card),
                ]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Boutons de jeu */}
      {!showError && (
        <View style={styles.buttonContainer}>
          {currentCardIndex === 0 ? (
            // Première carte : rouge ou noir
            <View style={styles.firstCardButtons}>
              <TouchableOpacity 
                style={[styles.button, styles.redButton]} 
                onPress={() => handleFirstCardGuess('red')}
              >
                <Text style={styles.buttonText}>ROUGE</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, styles.blackButton]} 
                onPress={() => handleFirstCardGuess('black')}
              >
                <Text style={styles.buttonText}>NOIR</Text>
              </TouchableOpacity>
            </View>
          ) : (
            // Cartes suivantes : +, -, poteau
            <View style={styles.gameButtons}>
              <View style={styles.topRow}>
                <TouchableOpacity 
                  style={[styles.button, styles.plusButton]} 
                  onPress={() => handleCardGuess('+')}
                >
                  <Text style={styles.buttonText}>+</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.button, styles.minusButton]} 
                  onPress={() => handleCardGuess('-')}
                >
                  <Text style={styles.buttonText}>-</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity 
                style={[styles.button, styles.poteauButton]} 
                onPress={() => handleCardGuess('poteau')}
              >
                <Text style={styles.buttonText}>POTEAU</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Bouton retourner après erreur */}
      {showError && (
        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryButtonText}>Retourner</Text>
        </TouchableOpacity>
      )}

      {/* Bouton Nouvelle partie */}
      <TouchableOpacity style={styles.newGameButton} onPress={initializeGame}>
        <Text style={styles.newGameButtonText}>Nouvelle partie</Text>
      </TouchableOpacity>

      {/* Modal de victoire */}
      <Modal
        visible={showVictoryModal}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.victoryTitle}>🎉 Victoire ! 🎉</Text>
            <Text style={styles.victoryText}>
              Félicitations ! Vous avez gagné en {attempts} essais !
            </Text>
            
            {/* Affichage des cartes révélées en 2x5 */}
            <View style={styles.revealedCardsContainer}>
              <Text style={styles.revealedCardsTitle}>Cartes de la partie :</Text>
              <View style={styles.revealedCardsGrid}>
                {revealedCards.map((card, index) => (
                  <View key={index} style={styles.revealedCardItem}>
                    <Image source={card.image} style={styles.revealedCardImage} resizeMode="contain" />
                    <Text style={styles.revealedCardText}>{index + 1}</Text>
                  </View>
                ))}
              </View>
            </View>

            <TouchableOpacity 
              style={styles.victoryButton} 
              onPress={() => {
                setShowVictoryModal(false);
                initializeGame();
              }}
            >
              <Text style={styles.victoryButtonText}>Nouvelle partie</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background.main,
    paddingBottom: 110,
    paddingTop: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statContainer: {
    alignItems: 'center',
  },
  statLabel: {
    ...theme.typography.caption,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  statValue: {
    ...theme.typography.h3,
    color: theme.colors.text.primary,
    fontWeight: 'bold',
  },
  drinkMessage: {
    ...theme.typography.body,
    color: theme.colors.text.primary,
    fontWeight: 'bold',
  },
  errorMessage: {
    color: theme.colors.secondary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  poteauMessage: {
    color: theme.colors.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  gridContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    width: '100%',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  card: {
    width: (screenWidth - 80) / 5,
    height: ((screenWidth - 80) / 5) * 1.4,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: theme.colors.background.card,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  revealedCard: {
    opacity: 0.7,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  buttonContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  firstCardButtons: {
    flexDirection: 'row',
    gap: 40,
  },
  gameButtons: {
    alignItems: 'center',
  },
  topRow: {
    flexDirection: 'row',
    gap: 40,
    marginBottom: 20,
  },
  button: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: theme.borderRadius.sm,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  redButton: {
    backgroundColor: '#FF4444',
    width: 130,
  },
  blackButton: {
    backgroundColor: '#333333',
    width: 130,
  },
  plusButton: {
    backgroundColor: '#C70505',
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  minusButton: {
    backgroundColor: '#C70505',
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  poteauButton: {
    backgroundColor: '#9C27B0',
    minWidth: 120,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    
    
  },
  retryButton: {
    backgroundColor: theme.colors.secondary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.sm,
    marginTop: 20,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  newGameButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: theme.borderRadius.md,
    marginTop: 40,
    position: 'absolute',
    bottom: 40,
  },
  newGameButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.colors.background.modal,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    margin: theme.spacing.lg,
    alignItems: 'center',
    maxWidth: screenWidth - 40,
  },
  victoryTitle: {
    ...theme.typography.h1,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  victoryText: {
    ...theme.typography.body,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  revealedCardsContainer: {
    marginBottom: theme.spacing.lg,
    alignItems: 'center',
  },
  revealedCardsTitle: {
    ...theme.typography.h3,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  revealedCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    width: 50 * 5 + 32,
    height: 70 * 2 + 16,
  },
  revealedCardItem: {
    alignItems: 'center',
    width: 50,
    height: 70,
  },
  revealedCardImage: {
    width: 50,
    height: 70,
    borderRadius: 4,
  },
  revealedCardText: {
    ...theme.typography.caption,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  victoryButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: theme.borderRadius.md,
  },
  victoryButtonText: {
    ...theme.typography.h3,
    color: theme.colors.text.primary,
    fontWeight: 'bold',
  },
  aceStatusContainer: {
    marginBottom: theme.spacing.lg,
    alignItems: 'center',
  },
  aceStatusText: {
    ...theme.typography.body,
    color: theme.colors.text.primary,
    fontWeight: 'bold',
  },
}); 