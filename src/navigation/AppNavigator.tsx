import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import GamesScreen from '../screens/GamesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MayaScreen from '../screens/Maya/MayaScreen';
import ChooseNumberScreen from '../screens/ChooseNumber/ChooseNumberScreen';
import QuizGameScreen from '../screens/Quiz/QuizGameScreen';
import MemoryScreen from '../screens/Memory/MemoryScreen';
import PMUScreen from '../screens/PMU/PMUScreen';
import PurpleScreen from '../screens/Purple/PurpleScreen';


import DiceScreen from '../screens/DiceGame/DiceGameScreen'

export type RootStackParamList = {
  Dice: undefined;
  Home: undefined;
  Games: undefined;
  Profile: undefined;
  Maya: undefined;
  ChooseNumber: undefined;
  Quiz: undefined;
  Memory: undefined;
  PMU:undefined;
  Purple:undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        
        <Stack.Screen name="Dice" component={DiceScreen} />
        <Stack.Screen name="Games" component={GamesScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Maya" component={MayaScreen} />
        <Stack.Screen name="ChooseNumber" component={ChooseNumberScreen} />
        <Stack.Screen name="Quiz" component={QuizGameScreen} />
        <Stack.Screen name="Memory" component={MemoryScreen} />
        <Stack.Screen name="PMU" component={PMUScreen} />
        <Stack.Screen name="Purple" component={PurpleScreen} />

      </Stack.Navigator>
    </NavigationContainer>
  );
} 