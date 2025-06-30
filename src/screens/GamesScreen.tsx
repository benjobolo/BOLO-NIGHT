import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';


interface GamesScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList>;
}

const mockGames = [
  {
    id: '1',
    title: 'Lancer de Dés',
    description: 'Un jeu de dés classique pour animer vos soirées',
    icon: 'dice',
    color: '#8F319B',
  },
  {
    id: '2',
    title: 'Maya',
    description: 'Un jeu de dés où le perdant boit !',
    icon: 'beer',
    color: '#4CAF50',
  },
  {
    id: '3',
    title: 'Choisis ton nombre',
    description: 'Un jeu de dés où chaque joueur a son nombre !',
    icon: 'game-controller',
    color: '#2196F3',
  },
  {
    id: '4',
    title: 'Quiz de Culture Générale',
    description: 'Réponds à des questions variées ou bois !',
    icon: 'help-circle',
    color: '#FF9800',
  },
  {
    id: '5',
    title: 'Memory',
    description: 'Jeux d\'alcool où il faut mémoriser des cartes',
    icon: 'game-controller',
    customIcon:true,
    color: '#C70505',
  },

  // Ajoutez d'autres jeux ici
];

export default function GamesScreen({ navigation }: GamesScreenProps) {
  const [showSettings, setShowSettings] = useState(false);

  const renderGameItem = ({ item }: { item: typeof mockGames[0] }) => (
    <TouchableOpacity
      style={styles.gameCard}
      onPress={() => {
        if (item.id === '1') {
          navigation.navigate('Dice');
        } else if (item.id === '2') {
          navigation.navigate('Maya');
        } else if (item.id === '3') {
          navigation.navigate('ChooseNumber');
        } else if (item.id === '4') {
          navigation.navigate('Quiz');
        }else if (item.id === '5'){
          navigation.navigate('Memory')
        }
      }}
    >
      <LinearGradient
        colors={[item.color, item.color] as const}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gameCardGradient}
      >
        <View style={styles.gameIcon}>
          {item.customIcon ?(
            <MaterialCommunityIcons name="cards-playing" size={32} color="black" />
          ) :(
          <Ionicons name={item.icon as any} size={32} color="#FFFFFF" />
          )}
        </View>
        <View style={styles.gameInfo}>
          <Text style={styles.gameTitle}>{item.title}</Text>
          <Text style={styles.gameDescription}>{item.description}</Text>
        </View>
        <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1A1B1E', '#2A2B2E']}
        style={styles.header}
      >
        <Text style={styles.title}>BOLO NIGHT</Text>
        <Text style={styles.subtitle}>Jeux de soirée</Text>
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => setShowSettings(true)}
        >
          <Ionicons name="settings-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </LinearGradient>

      <FlatList
        data={mockGames}
        renderItem={renderGameItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />

      <Modal
        visible={showSettings}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSettings(false)}
      >
        <View style={styles.settingsModal}>
          <View style={styles.settingsContent}>
            <LinearGradient
              colors={['#6C63FF', '#4A42E8'] as const}
              style={styles.settingsHeader}
            >
              <Text style={styles.settingsTitle}>Paramètres</Text>
              <TouchableOpacity onPress={() => setShowSettings(false)}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>
            <Text style={styles.settingsText}>
              Les paramètres seront disponibles dans une future mise à jour.
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    padding: 16,
    alignItems: 'center',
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
  settingsButton: {
    position: 'absolute',
    right: 16,
    top: 16,
    padding: 8,
  },
  list: {
    padding: 16,
  },
  gameCard: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gameCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  gameIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  gameInfo: {
    flex: 1,
  },
  gameTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  gameDescription: {
    fontSize: 14,
    color: '#CCCCCC',
  },
  settingsModal: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  settingsContent: {
    backgroundColor: '#2A2B2E',
    borderRadius: 20,
    width: '80%',
    overflow: 'hidden',
  },
  settingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  settingsText: {
    fontSize: 14,
    color: '#CCCCCC',
    textAlign: 'center',
    padding: 16,
  },
}); 