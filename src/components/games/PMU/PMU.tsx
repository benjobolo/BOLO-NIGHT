import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated, Easing, Platform, Dimensions } from 'react-native';
import { PMUPlayer } from '../../../screens/PMU/PMUPlayerSelectionScreen';
import { Ionicons } from '@expo/vector-icons';

const THEME_COLOR = '#82423A';

const COLORS = [
  { label: 'Trèfle', value: 'clubs', symbol: '♣', color: '#000000', asset: require('../../../assets/cards/ace_of_clubs.png') },
  { label: 'Carreau', value: 'diamonds', symbol: '♦', color: '#ff4136', asset: require('../../../assets/cards/ace_of_diamonds.png') },
  { label: 'Pique', value: 'spades', symbol: '♠', color: '#000000', asset: require('../../../assets/cards/ace_of_spades.png') },
  { label: 'Cœur', value: 'hearts', symbol: '♥', color: '#ff0066', asset: require('../../../assets/cards/ace_of_hearts.png') },
];

const BACK_CARD = require('../../../assets/cards/back_card.png');
const PALIER_COUNT = 5;



const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;
console.log("Largeur : ", +SCREEN_WIDTH, "Hauteur : ", + SCREEN_HEIGHT);

const H_MARGIN = 26;

const CARD_WIDTH = SCREEN_WIDTH /8;

  const CARD_HEIGHT = SCREEN_HEIGHT >700 ?CARD_WIDTH*1.5 : SCREEN_HEIGHT/12




// Map statique des assets de cartes (hors as)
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
};

const ALL_CARDS = Object.keys(CARD_ASSETS);

interface PMUProps {
  players: PMUPlayer[];
  onFinish: (winningColor: string, history: string[]) => void;
  onBack: () => void;
}

type ProgressKey = 'clubs' | 'diamonds' | 'spades' | 'hearts';

type Progress = Record<ProgressKey, number>;

type Palier = {
  card: string; // ex: '9_of_diamonds'
  revealed: boolean;
};



const PMU: React.FC<PMUProps> = ({ players, onFinish, onBack }) => {
  // Deck de base (48 cartes, sans les as)
  const [deck, setDeck] = useState<string[]>([]);
  // 5 cartes paliers (face cachée, puis révélée)
  const [paliers, setPaliers] = useState<Palier[]>([]);
  // Position de chaque as (0 = départ, 5 = arrivée)
  const [progress, setProgress] = useState<Progress>({ clubs: 0, diamonds: 0, spades: 0, hearts: 0 });
  // Historique des tirages (pour le recap)
  const [history, setHistory] = useState<string[]>([]);
  // Dernière carte tirée
  const [lastDraw, setLastDraw] = useState<string | null>(null);
  // Palier courant (0 = le plus bas)
  const [currentPalier, setCurrentPalier] = useState(0);
  // Gagnant
  const [winner, setWinner] = useState<ProgressKey | null>(null);
  // Pour désactiver le bouton pendant le tirage
  const [isDrawing, setIsDrawing] = useState(false);
  // Ordre d'arrivée
  const [finishedOrder, setFinishedOrder] = useState<ProgressKey[]>([]);
  // Pour éviter d'appeler onFinish plusieurs fois
  const [hasFinished, setHasFinished] = useState(false);

  // Animation pour la carte tirée
  const lastDrawAnim = useRef(new Animated.Value(0)).current;
  // Animation pour la révélation des paliers (un tableau d'Animated.Value)
  const palierAnims = useRef(Array(PALIER_COUNT).fill(null).map(() => new Animated.Value(0))).current;
  // Animation de tirage de carte
  const drawAnim = useRef(new Animated.Value(0)).current;
  const [showDrawAnim, setShowDrawAnim] = useState(false);
  const [pendingDrawCard, setPendingDrawCard] = useState<string | null>(null);
  // Animation de flip de la carte tirée
  const flipAnim = useRef(new Animated.Value(0)).current;
  const [isFlipping, setIsFlipping] = useState(false);

  // Initialisation deck/paliers
  useEffect(() => {
    let baseDeck = [...ALL_CARDS];
    const palierCards: Palier[] = [];
    for (let i = 0; i < PALIER_COUNT; i++) {
      const idx = Math.floor(Math.random() * baseDeck.length);
      palierCards.push({ card: baseDeck[idx], revealed: false });
      baseDeck.splice(idx, 1);
    }
    setPaliers(palierCards);
    setDeck(baseDeck);
    setProgress({ clubs: 0, diamonds: 0, spades: 0, hearts: 0 });
    setHistory([]);
    setLastDraw(null);
    setCurrentPalier(0);
    setWinner(null);
    setFinishedOrder([]);
    lastDrawAnim.setValue(0);
    palierAnims.forEach(anim => anim.setValue(0));
    console.log("Début de partie : ")
    COLORS.forEach((color, colIdx) => {
      const prog = progress[color.value as ProgressKey];
      const row = 7 - prog;
    
    });
  }, []);

  // Tirer une carte de la pioche (deck)
  const draw = () => {
    if (winner || isDrawing || deck.length === 0) return;
    setIsDrawing(true);
    const idx = Math.floor(Math.random() * deck.length);
    const card = deck[idx];

    if (Platform.OS === 'ios') {
      // Pas d'animation sur iOS
      setLastDraw(card);
      setDeck(prev => prev.filter((_, i) => i !== idx));
      setHistory(prev => [...prev, card]);
      // Avancer l'as correspondant
      const suit = card.split('_of_')[1] as ProgressKey;
      setProgress(prev => {
        if (finishedOrder.includes(suit)) return prev;
        const next = { ...prev, [suit]: Math.min(prev[suit] + 1, 6) };
        if (next[suit] === 6 && !finishedOrder.includes(suit)) {
          setFinishedOrder(order => [...order, suit]);
        }
        return next;
      });
      setIsDrawing(false);
      return;
    }

    // Animation normale pour Android
    setPendingDrawCard(card); // On prépare la carte à animer
    setShowDrawAnim(true);
    drawAnim.setValue(0);
    flipAnim.setValue(0);
    Animated.timing(drawAnim, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
      easing: Easing.inOut(Easing.ease),
    }).start(() => {
      setShowDrawAnim(false);
      setIsFlipping(true);
      Animated.timing(flipAnim, {
        toValue: 180,
        duration: 180,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.ease),
      }).start(() => {
        setIsFlipping(false);
        setLastDraw(card);
        lastDrawAnim.setValue(0);
        Animated.timing(lastDrawAnim, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
          easing: Easing.out(Easing.ease),
        }).start();
        setDeck(prev => prev.filter((_, i) => i !== idx));
        setHistory(prev => [...prev, card]);
        // Avancer l'as correspondant
        const suit = card.split('_of_')[1] as ProgressKey;
        setProgress(prev => {
          if (finishedOrder.includes(suit)) return prev;
          const next = { ...prev, [suit]: Math.min(prev[suit] + 1, 6) };
          if (next[suit] === 6 && !finishedOrder.includes(suit)) {
            setFinishedOrder(order => [...order, suit]);
          }
          return next;
        });
        setIsDrawing(false);
      });
    });
  };

  // Révélation des paliers (fade-in)
  useEffect(() => {
    if (
      currentPalier < PALIER_COUNT &&
      COLORS.every(c => progress[c.value as ProgressKey] > currentPalier) &&
      !paliers[currentPalier].revealed
    ) {
      if (Platform.OS === 'ios') {
        // Pas d'animation sur iOS, on révèle instantanément
        setPaliers(prev => prev.map((p, i) => i === currentPalier ? { ...p, revealed: true } : p));
        const revealedCard = paliers[currentPalier].card;
        const suit = revealedCard.split('_of_')[1] as ProgressKey;
        setCurrentPalier(p => p + 1);
        setProgress(prev => ({ ...prev, [suit]: Math.max(prev[suit] - 1, 0) }));
        return;
      }
      setTimeout(() => {
        setPaliers(prev => prev.map((p, i) => i === currentPalier ? { ...p, revealed: true } : p));
        Animated.timing(palierAnims[currentPalier], {
          toValue: 180,
          duration: 180,
          useNativeDriver: true,
        }).start(() => {
          const revealedCard = paliers[currentPalier].card;
          const suit = revealedCard.split('_of_')[1] as ProgressKey;
          setCurrentPalier(p => p + 1);
          setProgress(prev => ({ ...prev, [suit]: Math.max(prev[suit] - 1, 0) }));
        });
      }, 400);
    }
  }, [progress, currentPalier, paliers]);

  // Appelle onFinish dans un useEffect pour éviter le warning React
  useEffect(() => {
    if (finishedOrder.length === 3 && !winner && !hasFinished) {
      setHasFinished(true);
      onFinish(finishedOrder.join(','), history);
    }
  }, [finishedOrder, winner, history, onFinish, hasFinished]);

  // Remettre hasFinished à false lors du reset/init du jeu
  useEffect(() => {
    setHasFinished(false);
  }, [players]);

  // Calcul des positions pour l'animation (pioche -> zone de révélation)
  // On suppose que la pioche est en bas à droite, la zone de révélation juste au-dessus
  const drawStartY = 8; // Décalage depuis la pioche (ajuster si besoin)
  const drawEndY = CARD_HEIGHT * 1.2; // Va vers la zone de révélation (en bas)
  const drawStartX = 0;
  const drawEndX = 0;
  const animatedStyle = {
    position: 'absolute' as const,
    left: drawStartX,
    top: drawStartY,
    transform: [
      {
        translateY: drawAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [drawStartY, drawEndY],
        }),
      },
      {
        translateX: drawAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [drawStartX, drawEndX],
        }),
      },
      { scale: drawAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) },
    ],
    zIndex: 100,
  };

  // Nouveau layout : grille 8x5 conforme au schéma
  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Course PMU</Text>
      </View>
      {/* Ligne du podium juste au-dessus de la ligne d'arrivée */}
      <View style={styles.pmuGridRow}>
        {[0,1,2,3,4].map(colIdx => {
          // Affiche l'as arrivé dans la colonne correspondante
          const suit = finishedOrder.find(s => COLORS[colIdx]?.value === s);
          if (colIdx < 4 && suit) {
            const color = COLORS[colIdx];
            const rank = finishedOrder.indexOf(suit) + 1;
            return (
              <View key={colIdx} style={styles.pmuCell}>
                <Image source={color.asset} style={styles.aceCard} resizeMode="contain" />
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 12 }}>{rank}e</Text>
              </View>
            );
          }
          // Colonne 5 ou pas d'as arrivé
          return <View key={colIdx} style={styles.pmuCell} />;
        })}
      </View>
      {/* Grille 8x5 conforme au schéma */}
      <View style={styles.pmuGrid} removeClippedSubviews={false}>
        {/* 8 lignes */}
        {[...Array(8)].map((_, rowIdx) => (
          <View key={rowIdx} style={styles.pmuGridRow}>
            {/* 5 colonnes */}
            {[...Array(5)].map((_, colIdx) => {
              // Ligne d'arrivée (ligne 1)
              if (rowIdx === 0) {
                return (
                  <View key={colIdx} style={styles.pmuCell}>
                    {colIdx < 4 && (
                      <View style={styles.arriveeLine} />
                    )}
                    {colIdx === 4 && (
                      <Text style={styles.arriveeText}>Arrivée</Text>
                    )}
                  </View>
                );
              }
              // Paliers (lignes 2 à 6, col 5)
              if (colIdx === 4 && rowIdx >= 1 && rowIdx <= 5) {
                const palierIdx = 5 - rowIdx; // palier 1 en ligne 6, palier 5 en ligne 2
                if (!paliers[palierIdx]) return <View key={colIdx} style={styles.palierCardCellGrid} />;
                return (
                  <View key={colIdx} style={styles.pmuCell}>
                    <View style={{ position: 'relative', width: CARD_WIDTH, height: CARD_HEIGHT }}>
                      {Platform.OS === 'ios' ? (
                        // Sur iOS, on affiche la face si revealed, sinon le dos
                        paliers[palierIdx].revealed ? (
                          <Image source={CARD_ASSETS[paliers[palierIdx].card]} style={styles.palierCard} resizeMode="contain" />
                        ) : (
                          <Image source={BACK_CARD} style={styles.palierCard} resizeMode="contain" />
                        )
                      ) : (
                        <>
                          {/* Dos */}
                          <Animated.View
                            style={{
                              position: 'absolute',
                              width: CARD_WIDTH,
                              height: CARD_HEIGHT,
                              opacity: palierAnims[palierIdx].interpolate({
                                inputRange: [0, 89, 90, 180],
                                outputRange: [1, 1, 0, 0],
                              }),
                              transform: [
                                {
                                  rotateY: palierAnims[palierIdx].interpolate({
                                    inputRange: [0, 180],
                                    outputRange: ['0deg', '180deg'],
                                  }),
                                },
                              ],
                            }}
                          >
                            <Image source={BACK_CARD} style={styles.palierCard} resizeMode="contain" />
                          </Animated.View>
                          {/* Face */}
                          <Animated.View
                            style={{
                              position: 'absolute',
                              width: CARD_WIDTH,
                              height: CARD_HEIGHT,
                              opacity: palierAnims[palierIdx].interpolate({
                                inputRange: [0, 89, 90, 180],
                                outputRange: [0, 0, 1, 1],
                              }),
                              transform: [
                                {
                                  rotateY: palierAnims[palierIdx].interpolate({
                                    inputRange: [0, 180],
                                    outputRange: ['180deg', '360deg'],
                                  }),
                                },
                              ],
                            }}
                          >
                            <Image source={CARD_ASSETS[paliers[palierIdx].card]} style={styles.palierCard} resizeMode="contain" />
                          </Animated.View>
                        </>
                      )}
                    </View>
                  </View>
                );
              }
              // As (lignes 2 à 7, col 1-4)
              if (colIdx < 4 && rowIdx >= 1 && rowIdx <= 6) {
                const color = COLORS[colIdx];
                if (finishedOrder.includes(color.value as ProgressKey)) return <View key={colIdx} style={styles.pmuCell} />;
                if (progress[color.value as ProgressKey] === 6 - rowIdx) {
                  return (
                    <View key={colIdx} style={styles.pmuCell}>
                      <Image source={color.asset} style={styles.aceCard} resizeMode="contain" />
                    </View>
                  );
                }
                return <View key={colIdx} style={styles.pmuCell} />;
              }
              // As sur la ligne de départ (ligne 7, rowIdx === 6, colIdx 0-3)
              if (colIdx < 4 && rowIdx === 6) {
                const color = COLORS[colIdx];
                if (progress[color.value as ProgressKey] === 0) {
                  return (
                    <View key={colIdx} style={styles.pmuCell}>
                      <Image source={color.asset} style={styles.aceCard} resizeMode="contain" />
                    </View>
                  );
                }
                return <View key={colIdx} style={styles.pmuCell} />;
              }
              // Pioche (ligne 7, col 5)
              if (rowIdx === 6 && colIdx === 4) {
                return (
                  <View key={colIdx} style={styles.pmuCell}>
                    <View style={styles.deckZone}>
                      {/* Effet stack de cartes */}
                      <View style={{ width: CARD_WIDTH, height: CARD_HEIGHT + 8, position: 'relative' }}>
                        {[...Array(8)].map((_, i) => (
                          <Image
                            key={i}
                            source={BACK_CARD}
                            style={[
                              styles.deckCard,
                              {
                                position: 'absolute',
                                top: i * 1.5,
                                left: 0,
                                zIndex: i,
                                width: CARD_WIDTH,
                                height: CARD_HEIGHT,
                                opacity: i < 7 ? 0.7 : 1,
                              },
                            ]}
                            resizeMode="contain"
                          />
                        ))}
                        {/* Animation de tirage de carte */}
                        {showDrawAnim && pendingDrawCard && (
                          <Animated.Image
                            source={BACK_CARD}
                            style={[styles.deckCard, animatedStyle]}
                            resizeMode="contain"
                          />
                        )}
                      </View>
                    </View>
                  </View>
                );
              }
              // Carte piochée (ligne 8, col 5)
              if (rowIdx === 7 && colIdx === 4) {
                return (
                  <View key={colIdx} style={styles.pmuCell}>
                    {/* Effet flip sur la carte tirée : n'affiche que si on est en train de flipper (pendingDrawCard) */}
                    {!showDrawAnim && isFlipping && pendingDrawCard && (
                      <View style={{ position: 'relative', width: CARD_WIDTH, height: CARD_HEIGHT }}>
                        {/* Dos */}
                        <Animated.View
                          style={{
                            position: 'absolute',
                            width: CARD_WIDTH,
                            height: CARD_HEIGHT,
                            opacity: flipAnim.interpolate({
                              inputRange: [0, 89, 90, 180],
                              outputRange: [1, 1, 0, 0],
                            }),
                            transform: [
                              {
                                rotateY: flipAnim.interpolate({
                                  inputRange: [0, 180],
                                  outputRange: ['0deg', '180deg'],
                                }),
                              },
                            ],
                          }}
                        >
                          <Image source={BACK_CARD} style={styles.lastDrawCard} resizeMode="contain" />
                        </Animated.View>
                        {/* Face */}
                        <Animated.View
                          style={{
                            position: 'absolute',
                            width: CARD_WIDTH,
                            height: CARD_HEIGHT,
                            opacity: flipAnim.interpolate({
                              inputRange: [0, 89, 90, 180],
                              outputRange: [0, 0, 1, 1],
                            }),
                            transform: [
                              {
                                rotateY: flipAnim.interpolate({
                                  inputRange: [0, 180],
                                  outputRange: ['180deg', '360deg'],
                                }),
                              },
                            ],
                          }}
                        >
                          <Image source={CARD_ASSETS[pendingDrawCard]} style={styles.lastDrawCard} resizeMode="contain" />
                        </Animated.View>
                      </View>
                    )}
                    {/* Affiche la carte tirée uniquement quand il n'y a plus d'animation en cours */}
                    {!showDrawAnim && !isFlipping && lastDraw && (
                      <Image source={CARD_ASSETS[lastDraw]} style={styles.lastDrawCard} resizeMode="contain" />
                    )}
                  </View>
                );
              }
              // Bouton "Tirer" dans la ligne 8, colonnes 1-3 (colIdx 1,2,3)
              if (rowIdx === 7 && colIdx >= 1 && colIdx <= 3) {
                // On ne rend le bouton qu'une seule fois (colIdx === 2, la colonne du milieu)
                if (colIdx === 2) {
                  return (
                    <View key={colIdx} style={[styles.pmuCell, { flex: 3, alignItems: 'center', justifyContent: 'center', height: 120 }]}> 
                      <TouchableOpacity
                        style={[
                          styles.drawButton,
                          (winner || isDrawing || deck.length === 0) && styles.disabledButton,
                          { width: '150%', justifyContent: 'center' }
                        ]}
                        onPress={draw}
                        disabled={!!winner || isDrawing || deck.length === 0}
                      >
                        <Text style={styles.drawButtonText}>
                          {winner ? 'Course terminée' : deck.length === 0 ? 'Pioche vide' : isDrawing ? '...' : 'Tirer'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                }
                // Les autres colonnes (1 et 3) sont vides pour laisser la place au bouton
                return <View key={colIdx} style={[styles.pmuCell, { flex: 1 }]} />;
              }
              // Labels sous les as (ligne 8, col 1-4)
              if (rowIdx === 7 && colIdx < 4) {
                return <View key={colIdx} style={styles.pmuCell} />;
              }
              // Cellule vide sinon
              return <View key={colIdx} style={styles.pmuCell} />;
            })}
          </View>
        ))}
      </View>
      {winner && (
        <Text style={styles.winnerText}>Gagnant : {COLORS.find(c => c.value === winner)?.label}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: THEME_COLOR,
    paddingTop: Platform.OS === 'android' ? 24 : 8,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginBottom: 0,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 22,
    flex: 1,
    textAlign: 'center',
    marginRight: 40,
  },
  pmuGrid: {
    flexDirection: 'column',
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
    flex: 1,
    marginBottom: 0,
    marginTop: 0,
    backgroundColor: 'THEME_COLOR',
    
  },
  pmuGridRow: {
    

    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: "THEME_COLOR"
  },
  pmuCell: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    marginVertical: 6,
  },
  arriveeLine: {
    width: CARD_WIDTH,
    height: 4,
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  arriveeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  drawButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 0,
    marginBottom: 5,
    width: 160,
    alignSelf: 'center',
  },
  drawButtonText: {
    color: THEME_COLOR,
    fontWeight: 'bold',
    fontSize: 18,
  },
  disabledButton: {
    opacity: 0.5,
  },
  winnerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 8,
  },
  aceCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: '#fff',
  },
  asLabel: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
  },
  deckCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 6,
    marginBottom: 0,
  },
  palierCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: '#fff',
  },
  lastDrawCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 6,
    marginTop: 0,
  },
  deckZone: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    position: 'relative',
  },
  palierCardCellGrid: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    marginVertical: 6,
  },
});

export default PMU;
