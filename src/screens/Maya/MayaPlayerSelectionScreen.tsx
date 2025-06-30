import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
  Animated,
} from 'react-native';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MayaRulesModal from '../../components/games/Maya/MayaRulesModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';


interface Player {
  id: number;
  name: string;
}

interface MayaPlayerSelectionScreenProps {
  onStartGame: (players: Player[]) => void;
  onBack: () => void;
}

const STORAGE_KEY = '@maya_players';

type PlayerListItemProps = {
  item: Player;
  drag: () => void;
  isActive: boolean;
  onRemove: (id: number) => void;
};

const PlayerListItem = React.memo(function PlayerListItem({ item, drag, isActive, onRemove }: PlayerListItemProps) {
  return (
    <TouchableOpacity
      onLongPress={drag}
      delayLongPress={100}
      activeOpacity={0.8}
      style={{ flex: 1 }}
    >
      <View style={[
        styles.playerCard,
        isActive && { backgroundColor: '#444', elevation: 4 }
      ]}>
        <View style={styles.playerInfo}>
          <Text style={styles.playerName}>{item.name}</Text>
        </View>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => onRemove(item.id)}
        >
          <Ionicons name="trash" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
});

const MayaPlayerSelectionScreen: React.FC<MayaPlayerSelectionScreenProps> = ({
  onStartGame,
  onBack,
}) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    loadPlayers();
  }, []);

  useEffect(() => {
    if (players.length > 0) {
      savePlayers(players);
    }
  }, [players]);

  const loadPlayers = async () => {
    try {
      const savedPlayers = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedPlayers) {
        setPlayers(JSON.parse(savedPlayers));
      }
    } catch (error) {
      console.error('Error loading players:', error);
    }
  };

  const savePlayers = async (updatedPlayers: Player[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPlayers));
    } catch (error) {
      console.error('Error saving players:', error);
    }
  };

  const handleAddPlayer = () => {
    if (newPlayerName.trim() === '') {
      Alert.alert('Erreur', 'Veuillez entrer un nom de joueur');
      return;
    }

    if (players.length >= 8) {
      Alert.alert('Erreur', 'Maximum 8 joueurs');
      return;
    }

    const newPlayer: Player = {
      id: Date.now(),
      name: newPlayerName.trim(),
    };

    const updatedPlayers = [...players, newPlayer];
    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);
    setNewPlayerName('');
  };

  const handleRemovePlayer = (id: number) => {
    const updatedPlayers = players.filter(player => player.id !== id);
    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);
  };

  const handleStartGame = () => {
    if (players.length < 2) {
      Alert.alert('Erreur', 'Minimum 2 joueurs requis');
      return;
    }
    onStartGame(players);
  };

  const handleBack = () => {
    onBack();
  };
 
  return (
    <SafeAreaView style={styles.container}>
     
      <LinearGradient
        colors={['#4CAF50', '#388E3C']}
        style={styles.header}
      >
         <MayaRulesModal visible={showRules} onClose={() => setShowRules(false)} />
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Maya</Text>
        <Text style={styles.subtitle}>Sélection des joueurs</Text>
        <TouchableOpacity onPress={() => setShowRules(true)} style={styles.rulesButton}>
          <Ionicons name="information-circle-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nom du joueur"
            placeholderTextColor="#666666"
            value={newPlayerName}
            onChangeText={setNewPlayerName}
            onSubmitEditing={handleAddPlayer}
          />
          <TouchableOpacity
            style={[styles.addButton, newPlayerName.trim() === '' && styles.addButtonDisabled]}
            onPress={handleAddPlayer}
            disabled={newPlayerName.trim() === ''}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1 }}>
        <DraggableFlatList 
          data={players}
          keyExtractor={(item) => item.id.toString()}
          onDragEnd={({ data }) => {
            setPlayers(data);
          }}
          renderItem={({ item, drag, isActive }: RenderItemParams<Player>) => (
            <PlayerListItem
              item={item}
              drag={drag}
              isActive={isActive}
              onRemove={handleRemovePlayer}
            />
          )}
        />
        </View>

        <Text style={styles.dragHintText}>
          <Text style={{ fontStyle: 'italic', color: '#CCCCCC', fontSize: 14 }}>
            Maintenir un joueur pour le déplacer dans la liste
          </Text>
        </Text>

        <TouchableOpacity
          style={[styles.startButton, players.length < 2 && styles.startButtonDisabled]}
          onPress={handleStartGame}
          disabled={players.length < 2}
        >
          <Text style={styles.startButtonText}>Commencer la partie</Text>
        </TouchableOpacity>
      </View>

      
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
    padding: 8,
    position: 'absolute',
    left: 16,
    top: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
  },
  rulesButton: {
    padding: 8,
    position: 'absolute',
    right: 16,
    top: 16,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  input: {
    flex: 1,
    height: 48,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    paddingHorizontal: 16,
    color: '#FFFFFF',
    marginRight: 8,
  },
  addButton: {
    width: 48,
    height: 48,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#666666',
  },
  playerList: {
    flex: 1,
  },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2B2E',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  playerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  removeButton: {
    backgroundColor: '#F44336',
    borderRadius: 8,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  startButtonDisabled: {
    backgroundColor: '#666666',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  dragHintText: {
    textAlign: 'center',
    marginBottom: 8,
  },
});

export default MayaPlayerSelectionScreen; 