import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Image,
  ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';
import ChooseNumberRules from '../../components/games/ChooseNumber/ChooseNumberRules';

interface Player {
  id: string;
  name: string;
  number: number | null;
}

interface ChooseNumberPlayerSelectionScreenProps {
  onStartGame: (players: Player[], maxRolls: number) => void;
  onBack: () => void;
}

const STORAGE_KEY = '@ChooseNumber_LastPlayers';
const MAX_ROLLS_STORAGE_KEY = '@ChooseNumber_MaxRolls';

type DiceImageMap = { [key in 1 | 2 | 3 | 4 | 5 | 6]: ImageSourcePropType };

const diceImages: DiceImageMap = {
  1: require('../../assets/dice/ChooseDice/ChooseDice1.png'),
  2: require('../../assets/dice/ChooseDice/ChooseDice2.png'),
  3: require('../../assets/dice/ChooseDice/ChooseDice3.png'),
  4: require('../../assets/dice/ChooseDice/ChooseDice4.png'),
  5: require('../../assets/dice/ChooseDice/ChooseDice5.png'),
  6: require('../../assets/dice/ChooseDice/ChooseDice6.png'),
};

type PlayerListItemProps = {
  item: Player;
  drag: () => void;
  isActive: boolean;
  onRemove: (id: string) => void;
  onSelect: (player: Player) => void;
};

const PlayerListItem = React.memo(function PlayerListItem({ item, drag, isActive, onRemove, onSelect }: PlayerListItemProps) {
  return (
    <TouchableOpacity
      onLongPress={drag}
      delayLongPress={100}
      activeOpacity={0.8}
      style={{ flex: 1 }}
    >
      <View style={[styles.playerCard, isActive && { backgroundColor: '#444', elevation: 4 }]}> 
        <View style={styles.playerInfo}>
          <Text style={styles.playerName}>{item.name}</Text>
          <Text style={styles.playerNumber}>
            {item.number ? `Nombre: ${item.number}` : 'Pas de nombre'}
          </Text>
        </View>
        <View style={styles.playerActions}>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => onSelect(item)}
          >
            <Ionicons name="dice" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => onRemove(item.id)}
          >
            <Ionicons name="trash" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
});

const ChooseNumberPlayerSelectionScreen: React.FC<ChooseNumberPlayerSelectionScreenProps> = ({
  onStartGame,
  onBack,
}) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [dice1, setDice1] = useState(1);
  const [dice2, setDice2] = useState(1);
  const [maxRolls, setMaxRolls] = useState(1);
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    loadLastPlayers();
    loadMaxRolls();
  }, []);

  useEffect(() => {
    if (selectedPlayer) {
      if (selectedPlayer.number === null) {
        setDice1(1);
        setDice2(1);
      } else {
        const number = selectedPlayer.number.toString();
        setDice1(parseInt(number[0]));
        setDice2(parseInt(number[1]));
      }
    }
  }, [selectedPlayer]);

  const loadLastPlayers = async () => {
    try {
      const savedPlayers = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedPlayers) {
        setPlayers(JSON.parse(savedPlayers));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des joueurs:', error);
    }
  };

  const loadMaxRolls = async () => {
    try {
      const savedMaxRolls = await AsyncStorage.getItem(MAX_ROLLS_STORAGE_KEY);
      if (savedMaxRolls) {
        setMaxRolls(parseInt(savedMaxRolls));
      }
    } catch (error) {
      console.error('Erreur lors du chargement du nombre de lancers:', error);
    }
  };

  const savePlayers = async (updatedPlayers: Player[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPlayers));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des joueurs:', error);
    }
  };

  const saveMaxRolls = async (rolls: number) => {
    try {
      await AsyncStorage.setItem(MAX_ROLLS_STORAGE_KEY, rolls.toString());
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du nombre de lancers:', error);
    }
  };

  const updateMaxRolls = (newValue: number) => {
    setMaxRolls(newValue);
    saveMaxRolls(newValue);
  };

  const addPlayer = () => {
    if (newPlayerName.trim() === '') {
      Alert.alert('Erreur', 'Veuillez entrer un nom de joueur');
      return;
    }

    if (players.length >= 8) {
      Alert.alert('Erreur', 'Maximum 8 joueurs');
      return;
    }

    const newPlayer: Player = {
      id: Date.now().toString(),
      name: newPlayerName.trim(),
      number: null,
    };

    const updatedPlayers = [...players, newPlayer];
    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);
    setNewPlayerName('');
  };

  const removePlayer = (id: string) => {
    const updatedPlayers = players.filter(player => player.id !== id);
    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);
  };

  const updatePlayerNumber = (player: Player) => {
    if (dice1 === dice2) {
      Alert.alert('Erreur', 'Vous ne pouvez pas choisir un double');
      return;
    }

    const number = dice1 > dice2 ? dice1 * 10 + dice2 : dice2 * 10 + dice1;

    const isNumberTaken = players.some(p => p.id !== player.id && p.number === number);
    if (isNumberTaken) {
      Alert.alert('Erreur', 'Ce nombre est déjà pris par un autre joueur');
      return;
    }

    const updatedPlayers = players.map(p => 
      p.id === player.id ? { ...p, number } : p
    );
    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);
    setSelectedPlayer(null);
  };

  const startGame = () => {
    if (players.length < 2) {
      Alert.alert('Erreur', 'Minimum 2 joueurs');
      return;
    }

    const playersWithoutNumber = players.filter(p => p.number === null);
    if (playersWithoutNumber.length > 0) {
      Alert.alert('Erreur', 'Tous les joueurs doivent avoir un nombre');
      return;
    }

    onStartGame(players, maxRolls);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#2196F3', '#1976D2']}
        style={styles.header}
      >
        <ChooseNumberRules visible={showRules} onClose={() => setShowRules(false)} />
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Choisis ton nombre</Text>
        <Text style={styles.subtitle}>Sélection des joueurs</Text>
        <TouchableOpacity onPress={() => setShowRules(true)} style={styles.rulesButton}>
          <Ionicons name="information-circle-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </LinearGradient>
      

      <View style={styles.content}>
        <View style={styles.maxRollsContainer}>
          <Text style={styles.maxRollsLabel}>Nombre de lancers par tour :</Text>
          <View style={styles.maxRollsControls}>
            <TouchableOpacity
              style={[styles.maxRollsButton, maxRolls === 1 && styles.disabledButton]}
              onPress={() => updateMaxRolls(Math.max(1, maxRolls - 1))}
              disabled={maxRolls === 1}
            >
              <Ionicons name="remove" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.maxRollsValue}>{maxRolls}</Text>
            <TouchableOpacity
              style={[styles.maxRollsButton, maxRolls === 3 && styles.disabledButton]}
              onPress={() => updateMaxRolls(Math.min(3, maxRolls + 1))}
              disabled={maxRolls === 3}
            >
              <Ionicons name="add" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.addPlayerContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nom du joueur"
            placeholderTextColor="#666"
            value={newPlayerName}
            onChangeText={setNewPlayerName}
          />
          <TouchableOpacity style={styles.addButton} onPress={addPlayer}>
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1 }}>
          <DraggableFlatList
            data={players}
            keyExtractor={(item) => item.id}
            onDragEnd={({ data }) => setPlayers(data)}
            renderItem={({ item, drag, isActive }: RenderItemParams<Player>) => (
              <PlayerListItem
                item={item}
                drag={drag}
                isActive={isActive}
                onRemove={removePlayer}
                onSelect={setSelectedPlayer}
              />
            )}
            contentContainerStyle={{ paddingBottom: 8 }}
          />
        </View>

        {selectedPlayer && (
          <View style={styles.diceSelector}>
            <Text style={styles.diceTitle}>Choisissez votre nombre</Text>
            <View style={styles.diceContainer}>
              <TouchableOpacity
                style={styles.dice}
                onPress={() => setDice1(dice1 === 6 ? 1 : dice1 + 1)}
                activeOpacity={1}
              >
                <Image source={diceImages[dice1 as keyof DiceImageMap]} style={styles.diceImage} fadeDuration={0} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dice}
                onPress={() => setDice2(dice2 === 6 ? 1 : dice2 + 1)}
                activeOpacity={1}
              >
                <Image source={diceImages[dice2 as keyof DiceImageMap]} style={styles.diceImage} fadeDuration={0} />
              </TouchableOpacity>
            </View>
            <Text style={styles.numberPreview}>
              Nombre: {dice1 === dice2 ? 'Double invalide' : 
                dice1 > dice2 ? `${dice1}${dice2}` : `${dice2}${dice1}`}
              {dice1 !== dice2 && players.some(p => p.id !== selectedPlayer?.id && p.number === (dice1 > dice2 ? dice1 * 10 + dice2 : dice2 * 10 + dice1)) && (
                <Text style={styles.errorText}> Déjà pris</Text>
              )}
            </Text>
            <TouchableOpacity
              style={[
                styles.confirmButton, 
                (dice1 === dice2 || players.some(p => p.id !== selectedPlayer?.id && p.number === (dice1 > dice2 ? dice1 * 10 + dice2 : dice2 * 10 + dice1))) && 
                styles.disabledButton
              ]}
              onPress={() => updatePlayerNumber(selectedPlayer!)}
              disabled={dice1 === dice2 || players.some(p => p.id !== selectedPlayer?.id && p.number === (dice1 > dice2 ? dice1 * 10 + dice2 : dice2 * 10 + dice1))}
            >
              <Text style={styles.confirmButtonText}>Confirmer</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.dragHintText}>
          <Text style={{ fontStyle: 'italic', color: '#CCCCCC', fontSize: 14 }}>
            Maintenir un joueur pour le déplacer dans la liste
          </Text>
        </Text>

        <TouchableOpacity
          style={[styles.startButton, players.length < 2 && styles.disabledButton]}
          onPress={startGame}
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
    position: 'absolute',
    left: 16,
    top: 16,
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
  content: {
    flex: 1,
    padding: 16,
  },
  maxRollsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2A2B2E',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  maxRollsLabel: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  maxRollsControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  maxRollsButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maxRollsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginHorizontal: 16,
    minWidth: 24,
    textAlign: 'center',
  },
  addPlayerContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: '#2A2B2E',
    borderRadius: 8,
    padding: 12,
    color: '#FFFFFF',
    marginRight: 8,
  },
  addButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playersList: {
    flex: 1,
  },
  playerCard: {
    flexDirection: 'row',
    backgroundColor: '#2A2B2E',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    alignItems: 'center',
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  playerNumber: {
    fontSize: 14,
    color: '#CCCCCC',
  },
  playerActions: {
    flexDirection: 'row',
  },
  selectButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  removeButton: {
    backgroundColor: '#F44336',
    borderRadius: 8,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diceSelector: {
    backgroundColor: '#2A2B2E',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
  },
  diceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  diceContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  dice: {
    width: 60,
    height: 60,
    marginHorizontal: 8,
  },
  diceImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  numberPreview: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  confirmButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  startButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  disabledButton: {
    opacity: 0.5,
  },
  errorText: {
    color: '#FF4444',
    fontSize: 14,
  },
  dragHintText: {
    textAlign: 'center',
    marginBottom: 8,
  },
  rulesButton: {
    padding: 8,
    position: 'absolute',
    right: 16,
    top: 16,
  },
});

export default ChooseNumberPlayerSelectionScreen; 
 