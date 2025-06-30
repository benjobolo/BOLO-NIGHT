import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, PanResponder } from 'react-native';
import DiceViewer from '../Dice_Viewer'
import Dice3DViewer from '../Dice3DViewer';



// Importer les images des dés
const diceImages = [
  require('../../../assets/dice/dice1.png'),
  require('../../../assets/dice/dice2.png'),
  require('../../../assets/dice/dice3.png'),
  require('../../../assets/dice/dice4.png'),
  require('../../../assets/dice/dice5.png'),
  require('../../../assets/dice/dice6.png'),
];
import { theme } from '../../../theme/theme';

interface DiceGameProps {
  onRoll?: (values: number[]) => void;
  onAnimationStateChange?: (isAnimating: boolean) => void;
}

export default function DiceGame({ onRoll, onAnimationStateChange }: DiceGameProps) {
  const [diceValues, setDiceValues] = useState<number[]>([1, 1]);
  const [isRolling, setIsRolling] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const spinValues = useRef<Animated.Value[]>([]);
  const diceCountRef = useRef(2);
  const [diceCount, setDiceCount] = useState(2);
  const [diceViewSize, setDiceViewSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    spinValues.current = Array(diceCountRef.current).fill(0).map(() => new Animated.Value(0));
    return () => {
      // Nettoyer les animations lors du démontage
      spinValues.current.forEach(value => {
        value.stopAnimation();
      });
    };
  }, []);

  useEffect(() => {
    onAnimationStateChange?.(isAnimating);
  }, [isAnimating, onAnimationStateChange]);

  const rollDice = () => {
    if (isRolling) return;
    setIsRolling(true);
    setIsAnimating(true);
   // console.log('DIMENSIONS AU LANCER :', diceViewSize.width, diceViewSize.height);
    const newValues = Array(diceCountRef.current).fill(0).map(() => Math.floor(Math.random() * 6) + 1);
    const animations = spinValues.current.map(value => {
      value.setValue(0);
      return Animated.timing(value, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      });
    });

    Animated.parallel(animations).start(() => {
      setDiceValues(newValues);
      setIsRolling(false);
      setIsAnimating(false);
      if (onRoll) {
        onRoll(newValues);
      }
    });
  };

  const stopAllAnimations = () => {
    spinValues.current.forEach(anim => anim.stopAnimation());
  };

  const addDice = () => {
    if (diceCountRef.current < 4) {
      stopAllAnimations();
      setIsRolling(false);
      const newCount = diceCountRef.current + 1;
      diceCountRef.current = newCount;
      setDiceValues(Array(newCount).fill(1));
      spinValues.current = Array(newCount).fill(0).map(() => new Animated.Value(0));
    }
  };

  const removeDice = () => {
    if (diceCountRef.current > 1) {
      stopAllAnimations();
      setIsRolling(false);
      const newCount = diceCountRef.current - 1;
      diceCountRef.current = newCount;
      setDiceValues(Array(newCount).fill(1));
      spinValues.current = Array(newCount).fill(0).map(() => new Animated.Value(0));
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        if (!isRolling) {
          rollDice();
        }
      },
    })
  ).current;

  return (
    <View style={styles.container}>
      {/* Dés 3D (1 à 4 dés) */}
      <View style={{  width: '100%', justifyContent: 'center', alignItems: 'center', height:612 }}
        onLayout={e => {
          const { width, height } = e.nativeEvent.layout;
          setDiceViewSize({ width, height });
         // console.log('DIMENSIONS INITIALES DES DÉS :', width, height);
        }}
      >
        <DiceViewer
          color="#8F319B"
          diceCount={diceCount}
          onRoll={() => setIsRolling(false)}
          onRollStart={() => setIsRolling(true)}
          
        />
      </View>
      {/* Contrôles en bas de l'écran */}
      <View style={styles.controlsContainer}>
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.controlButton, (diceCount <= 1 || isRolling) && styles.controlButtonDisabled]}
            onPress={() => setDiceCount(c => Math.max(1, c - 1))}
            disabled={diceCount <= 1 || isRolling}
          >
            <Text style={{ color: theme.colors.text.primary, fontSize: 28, fontWeight: 'bold' }}>-</Text>
          </TouchableOpacity>
          <Text style={styles.diceCount}>{diceCount}</Text>
          <TouchableOpacity
            style={[styles.controlButton, (diceCount >= 4 || isRolling) && styles.controlButtonDisabled]}
            onPress={() => setDiceCount(c => Math.min(4, c + 1))}
            disabled={diceCount >= 4 || isRolling}
          >
            <Text style={{ color: theme.colors.text.primary, fontSize: 28, fontWeight: 'bold' }}>+</Text>
          </TouchableOpacity>
        </View>
        <Text style={{ color: theme.colors.text.secondary, marginTop: 8, fontSize: 13 }}>De 1 à 4 dés</Text>
      </View>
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
  centeredDiceContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  
  },
  twoDiceContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    
  },
  threeDiceContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
   
  },
  threeDiceRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
   
  },
  threeDiceRowBottom: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  fourDiceContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  fourDiceRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    
  },
  dice: {
    //padding: theme.spacing.md,
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 32,
    left: 0,
    right: 0,
    alignItems: 'center',
    
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.sm,
    marginBottom: 0,
    ...theme.shadows.medium,
  },
  controlButton: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: '#8F319B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonDisabled: {
    opacity: 0.5,
  },
  diceCount: {
    ...theme.typography.h2,
    color: theme.colors.text.primary,
    marginHorizontal: theme.spacing.lg,
  },
}); 