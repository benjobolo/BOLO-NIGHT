import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import GamesScreen from './src/screens/GamesScreen';
import MayaScreen from './src/screens/Maya/MayaScreen';
import ChooseNumberScreen from './src/screens/ChooseNumber/ChooseNumberScreen';
import QuizGameScreen from './src/screens/Quiz/QuizGameScreen';
import MemoryScreen from './src/screens/Memory/MemoryScreen';
import PMUScreen from './src/screens/PMU/PMUScreen';
import PurpleScreen from './src/screens/Purple/PurpleScreen';
import Settings from './src/screens/Settings/SettingsScreen';
import FingerScreen from './src/screens/Fingers/FingerScrenn';

import DiceScreen from './src/screens/DiceGame/DiceGameScreen';
import { usePreloadAssets } from './src/hooks/usePreloadAssets';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const Stack = createNativeStackNavigator();

const theme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: '#4CAF50',
    background: '#1a1a1a',
    card: '#2a2a2a',
    text: '#FFFFFF',
    border: '#333333',
    notification: '#4CAF50',
  },
};

export default function App() {
  const assetsLoaded = usePreloadAssets();
  if (!assetsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
        <Text>Chargement des assets...</Text>
      </View>
    );
  }
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <NavigationContainer theme={theme}>
      <SafeAreaProvider>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Games" component={GamesScreen} />
          <Stack.Screen name="Dice" component={DiceScreen} />
          <Stack.Screen name="Maya" component={MayaScreen} />
          <Stack.Screen name="ChooseNumber" component={ChooseNumberScreen} />
          <Stack.Screen name="Quiz" component={QuizGameScreen} />
          <Stack.Screen name="Memory" component={MemoryScreen} />
          <Stack.Screen name="PMU" component={PMUScreen} />
          <Stack.Screen name="Purple" component={PurpleScreen} />
          <Stack.Screen name="Settings" component={Settings} />
         <Stack.Screen name="Finger" component={FingerScreen} /> 

        </Stack.Navigator>
        <StatusBar style="light" />
      </SafeAreaProvider>
    </NavigationContainer>
    </GestureHandlerRootView>
  );
}
