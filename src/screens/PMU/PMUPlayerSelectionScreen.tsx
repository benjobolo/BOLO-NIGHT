import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';
import PMURules from '../../components/games/PMU/PMURules';

const STORAGE_KEY = 'PMU_PLAYERS';

const COLORS = [
  { label: 'Trèfle', value: 'clubs', symbol: '♣', color: '#000000' },
  { label: 'Carreau', value: 'diamonds', symbol: '♦', color: '#ff4136' },
  { label: 'Pique', value: 'spades', symbol: '♠', color: '#000000' },
  { label: 'Cœur', value: 'hearts', symbol: '♥', color: '#ff0066' },
];

function getColorStyle(colorValue: string) {
  const colorObj = COLORS.find(c => c.value === colorValue);
  return colorObj ? { color: colorObj.color } : {};
}

export interface PMUPlayer {
  id: string;
  name: string;
  color: string | null;
  bet: number | null;
}

interface PMUPlayerSelectionScreenProps {
  onStartGame: (players: PMUPlayer[]) => void;
  onBack: () => void;
}

const PMUPlayerSelectionScreen: React.FC<PMUPlayerSelectionScreenProps> = ({ onStartGame, onBack }) => {
  const [players, setPlayers] = useState<PMUPlayer[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedBet, setSelectedBet] = useState<number>(5);
  const [showRules, setShowRules] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load from AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const data = await AsyncStorage.getItem(STORAGE_KEY);
        if (data) setPlayers(JSON.parse(data));
      } catch {}
      setLoading(false);
    })();
  }, []);

  // Save to AsyncStorage
  useEffect(() => {
    if (!loading) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  }, [players, loading]);

  const addPlayer = () => {
    if (newPlayerName.trim() === '') {
      Alert.alert('Erreur', 'Veuillez entrer un nom de joueur');
      return;
    }
    setPlayers([
      ...players,
      { id: Date.now().toString(), name: newPlayerName.trim(), color: null, bet: 3 },
    ]);
    setNewPlayerName('');
  };

  const removePlayer = (id: string) => {
    setPlayers(players.filter(p => p.id !== id));
    if (editingPlayerId === id) {
      setEditingPlayerId(null);
      setSelectedColor(null);
      setSelectedBet(5);
    }
  };

  const startEditPlayer = (id: string) => {
    setEditingPlayerId(id);
    const player = players.find(p => p.id === id);
    setSelectedColor(player?.color || null);
    setSelectedBet(player?.bet ?? 5);
  };

  const savePlayerEdit = () => {
    if (!editingPlayerId) return;
    setPlayers(players.map(p =>
      p.id === editingPlayerId ? { ...p, color: selectedColor, bet: selectedBet } : p
    ));
    setEditingPlayerId(null);
    setSelectedColor(null);
    setSelectedBet(5);
  };

  const canStart = players.length >= 2 && players.every(p => p.color && p.bet);

  // Stepper for bet
  const incrementBet = () => setSelectedBet(b => Math.min(10, b + 1));
  const decrementBet = () => setSelectedBet(b => Math.max(1, b - 1));

  // DraggableFlatList render
  const renderItem = useCallback(({ item, drag, isActive }: RenderItemParams<PMUPlayer>) => (
    <TouchableOpacity
      style={[styles.playerCard, isActive && { opacity: 0.8 }]}
      onLongPress={drag}
      activeOpacity={0.9}
      onPress={() => startEditPlayer(item.id)}
    >
      <View style={styles.playerCardRow}>
        <Text style={styles.playerName}>{item.name}</Text>
        <View style={styles.playerInfoRow}>
          {item.color ? (
            <Text
              style={[
                styles.playerColor,
                getColorStyle(item.color || '')
              ]}
            >
              {COLORS.find(c => c.value === item.color)?.symbol}
            </Text>
          ) : (
            <Ionicons name="help-circle-outline" size={28} color="#888" style={{ marginHorizontal: 8 }} />
          )}
          <Text style={styles.playerBet}>{item.bet ? `${item.bet} 🍻` : '—'}</Text>
        </View>
      </View>
      <View style={styles.playerCardActions}>
        <TouchableOpacity style={styles.editButton} onPress={() => startEditPlayer(item.id)}>
          <Ionicons name="color-palette-outline" size={22} color="#82423A" />
          <Text style={styles.editButtonText}>Choisir</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => removePlayer(item.id)}>
          <Ionicons name="trash" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  ), [players]);

  return (
    <SafeAreaView style={styles.container}>

     
        <LinearGradient colors={["#82423A", "#82423A"]}
        style={styles.header}>

          <PMURules visible={showRules} onClose={() => setShowRules(false)} />
          <TouchableOpacity style={styles.headerBackButton} onPress={onBack}>
            <Ionicons name="arrow-back" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>PMU</Text>
          <Text style={styles.subtitle}>Sélection des joueurs</Text>
          <TouchableOpacity onPress={() => setShowRules(true)} style={styles.headerRulesButton}>
            <Ionicons name="information-circle-outline" size={26} color="#fff" />
          </TouchableOpacity>
          
        </LinearGradient>
        <View style={styles.content}>
        <View style={styles.addPlayerContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nom du joueur"
            value={newPlayerName}
            onChangeText={setNewPlayerName}
            placeholderTextColor="#888"
            returnKeyType="done"
            onSubmitEditing={addPlayer}
          />
          <TouchableOpacity style={styles.addButton} onPress={addPlayer}>
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1, marginTop: 8 }}>
          <DraggableFlatList
            data={players}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            onDragEnd={({ data }) => setPlayers(data)}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        </View>

        {editingPlayerId && (
          <View style={styles.editPanel}>
            <Text style={styles.editTitle}>Choix de la couleur et de la mise</Text>
            <View style={styles.colorsRow}>
              {COLORS.map(c => (
                <TouchableOpacity
                  key={c.value}
                  style={[styles.colorButton, selectedColor === c.value && { borderColor: c.color, borderWidth: 3, backgroundColor: '#fff1' }]}
                  onPress={() => setSelectedColor(c.value)}
                >
                  <Text style={[styles.colorSymbol, { color: c.color }]}>{c.symbol}</Text>
                  <Text style={styles.colorLabel}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.betStepperRow}>
              <TouchableOpacity style={styles.stepperButton} onPress={decrementBet}>
                <Ionicons name="remove-circle" size={32} color="#82423A" />
              </TouchableOpacity>
              <Text style={styles.betValue}>{selectedBet} 🍻</Text>
              <TouchableOpacity style={styles.stepperButton} onPress={incrementBet}>
                <Ionicons name="add-circle" size={32} color="#82423A" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.saveButton, (!selectedColor) && styles.disabledButton]}
              onPress={savePlayerEdit}
              disabled={!selectedColor}
            >
              <Text style={styles.saveButtonText}>Valider</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[styles.startButton, !canStart && styles.disabledButton]}
          onPress={() => onStartGame(players)}
          disabled={!canStart}
        >
          <Text style={styles.startButtonText}>Démarrer la course</Text>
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
  headerBackButton: {
    position: 'absolute',
    left: 16,
    top: 16,
  },
  headerRulesButton: {
    padding: 8,
    position: 'absolute',
    right: 16,
    top: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#CCCCCC',
    marginTop: 4,
  },
    content: {
    flex: 1,
    padding: 16,
  },
  addPlayerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: '#2A2B2E',
    color: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  addButton: {
    backgroundColor: '#82423A',
    borderRadius: 12,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerCard: {
    backgroundColor: '#222',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 14,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
  },
  playerCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playerInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playerName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
  },
  playerColor: {
    fontSize: 28,
    textAlign: 'center',
    marginHorizontal: 8,
    minWidth: 32,
  },
  playerBet: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 18,
    marginLeft: 8,
    minWidth: 48,
  },
  playerCardActions: {
    flexDirection: 'row',
    marginTop: 14,
    justifyContent: 'space-between',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginRight: 8,
  },
  editButtonText: {
    color: '#82423A',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 6,
  },
  deleteButton: {
    backgroundColor: '#ff4136',
    borderRadius: 8,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editPanel: {
    backgroundColor: '#222',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
  },
  editTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 20,
    marginBottom: 12,
    textAlign: 'center',
  },
  colorsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 18,
  },
  colorButton: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#333',
    minWidth: 60,
  },
  colorSymbol: {
    fontSize: 32,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  colorLabel: {
    color: '#fff',
    fontSize: 14,
    marginTop: 2,
  },
  betStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  stepperButton: {
    padding: 6,
  },
  betValue: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginHorizontal: 18,
    minWidth: 60,
    textAlign: 'center',
  },
  saveButton: {
    backgroundColor: '#82423A',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
  disabledButton: {
    opacity: 0.5,
  },
  startButton: {
    backgroundColor: '#82423A',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  startButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default PMUPlayerSelectionScreen;
