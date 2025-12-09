import React, { useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedGestureHandler,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

export default function FingerGame() {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [isActive, setIsActive] = useState(false);

  const gestureHandler = useAnimatedGestureHandler({
    onStart: (event, context: any) => {
      // Positionner le cercle exactement où le doigt touche
      translateX.value = event.x - 30; // 30 = rayon du cercle
      translateY.value = event.y - 30;
      context.startX = translateX.value;
      context.startY = translateY.value;
      runOnJS(setIsActive)(true);
    },
    onActive: (event, context) => {
      translateX.value = context.startX + event.translationX;
      translateY.value = context.startY + event.translationY;
    },
    onEnd: () => {
      runOnJS(setIsActive)(false);
    },
  });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: withSpring(isActive ? 1.2 : 1) },
      ],
    };
  });

  return (
    <View style={styles.container}>
      <PanGestureHandler onGestureEvent={gestureHandler}>
        <Animated.View style={styles.touchArea}>
          {isActive && <Animated.View style={[styles.circle, animatedStyle]} />}
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  touchArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  circle: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF6B6B',
  },
});
