import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';
import PurpleRulesModal from '../../components/games/Purple/PurplesRulesModal';

interface BasePlayer {
  id: string;
  name: string;
}

interface PurpleSelectionScreenProps {
  onStartGame: (players: BasePlayer[], sipsToPass: number) => void;
  onBack: () => void;
}

const STORAGE_KEY = 'PURPLE_PLAYERS';
const SIPS_KEY = 'PURPLE_SIPS';
const PURPLE_GRADIENT = ['#510557', '#000', '#e62200'] as const;
const PURPLE_GRADIENT_START = { x: 0.85, y: 0.85 };
const PURPLE_GRADIENT_END = { x: 0.15, y: 0.15 };

const PurpleSelectionScreen: React.FC<PurpleSelectionScreenProps> = ({ onStartGame, onBack }) => {
  const [pseudo, setPseudo] = useState('');
  const [players, setPlayers] = useState<BasePlayer[]>([]);
  const [sipsToPass, setSipsToPass] = useState(1);
  const [showRules, setShowRules] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load from AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const data = await AsyncStorage.getItem(STORAGE_KEY);
        if (data) setPlayers(JSON.parse(data));
        const sips = await AsyncStorage.getItem(SIPS_KEY);
        if (sips) setSipsToPass(Number(sips));
      } catch {}
      setLoading(false);
    })();
  }, []);

  // Save to AsyncStorage
  useEffect(() => {
    if (!loading) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  }, [players, loading]);
  useEffect(() => {
    if (!loading) AsyncStorage.setItem(SIPS_KEY, String(sipsToPass));
  }, [sipsToPass, loading]);

  const handleAddPlayer = () => {
    if (pseudo.trim().length === 0) return;
    setPlayers(prev => [...prev, { id: Date.now().toString(), name: pseudo.trim() }]);
    setPseudo('');
  };

  const handleRemovePlayer = (id: string) => {
    setPlayers(prev => prev.filter(p => p.id !== id));
  };

  const handleStart = () => {
    if (players.length >= 2) {
      onStartGame(players, sipsToPass);
    } else {
      Alert.alert('Erreur', 'Ajoutez au moins 2 joueurs');
    }
  };

  // DraggableFlatList render
  const renderItem = useCallback(({ item, drag, isActive }: RenderItemParams<BasePlayer>) => (
    <TouchableOpacity
      style={[
        styles.playerCard,
        isActive && { backgroundColor: '#3a1a3a', elevation: 6 },
      ]}
      onLongPress={drag}
      delayLongPress={100}
      activeOpacity={0.9}
    >
      <View style={styles.playerCardRow}>
        <Text style={styles.playerName}>{item.name}</Text>
        <TouchableOpacity onPress={() => handleRemovePlayer(item.id)}>
          <Ionicons name="trash" size={26} color="#e62200" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  ), [players]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#1a1a1a' }}>
      <LinearGradient
        colors={PURPLE_GRADIENT}
        start={PURPLE_GRADIENT_START}
        end={PURPLE_GRADIENT_END}
        style={styles.header}
      >
        <PurpleRulesModal visible={showRules} onClose={() => setShowRules(false)} />
        <TouchableOpacity style={styles.headerBackButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Purple</Text>
        <Text style={styles.subtitle}>Sélection des joueurs</Text>
        <TouchableOpacity onPress={() => setShowRules(true)} style={styles.headerRulesButton}>
          <Ionicons name="information-circle-outline" size={36} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          {/* Input pseudo + bouton ajouter */}
          <View style={styles.addPlayerContainer}>
            <TextInput
              style={styles.input}
              placeholder="Pseudo du joueur"
              placeholderTextColor="#aaa"
              value={pseudo}
              onChangeText={setPseudo}
              onSubmitEditing={handleAddPlayer}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addButton} onPress={handleAddPlayer}>
              <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Sélecteur de gorgées */}
          <View style={styles.sipsCard}>
            <Text style={styles.sipsLabel}>Nombre de gorgées pour passer :</Text>
            <View style={styles.sipsStepperRow}>
              <TouchableOpacity
                onPress={() => setSipsToPass(s => Math.max(1, s - 1))}
                style={styles.sipsStepperBtn}
                disabled={sipsToPass === 1}
              >
                <Ionicons name="remove-circle" size={28} color={sipsToPass === 1 ? '#555' : '#e62200'} />
              </TouchableOpacity>
              <LinearGradient
                colors={PURPLE_GRADIENT}
                start={PURPLE_GRADIENT_START}
                end={PURPLE_GRADIENT_END}
                style={styles.sipsValueCard}
              >
                <Text style={styles.sipsValue}>{sipsToPass}</Text>
              </LinearGradient>
              <TouchableOpacity
                onPress={() => setSipsToPass(s => Math.min(5, s + 1))}
                style={styles.sipsStepperBtn}
                disabled={sipsToPass === 5}
              >
                <Ionicons name="add-circle" size={28} color={sipsToPass === 5 ? '#555' : '#e62200'} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Liste des joueurs draggable */}
          <View style={{ flex: 1, marginTop: 8 }}>
            <DraggableFlatList
              data={players}
              keyExtractor={item => item.id}
              renderItem={renderItem}
              onDragEnd={({ data }) => setPlayers(data)}
              contentContainerStyle={{ paddingBottom: 24 }}
            />
          </View>
        </View>
        {/* Bouton commencer */}
        <View style={styles.startBtnContainer}>
          <TouchableOpacity
            onPress={handleStart}
            disabled={players.length < 2}
            style={[styles.startBtn, players.length < 2 && { opacity: 0.5 }]}
          >
            <Text style={styles.startBtnText}>Commencer la partie</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    padding: 16,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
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
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#CCCCCC',
    marginTop: 4,
    textAlign: 'center',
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
    backgroundColor: '#510557',
    borderRadius: 12,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerCard: {
    backgroundColor: '#222',
    borderRadius: 20,
    marginHorizontal: 8,
    marginBottom: 16,
    padding: 22,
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
  playerName: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
  },
  sipsCard: {
    backgroundColor: '#18141c',
    borderRadius: 16,
    padding: 18,
    marginBottom: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  sipsLabel: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 10,
  },
  sipsStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sipsStepperBtn: {
    padding: 8,
  },
  sipsValueCard: {
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 48,
  },
  sipsValue: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 22,
  },
  startBtnContainer: {
    padding: 24,
    paddingBottom: 32,
    backgroundColor: 'transparent',
  },
  startBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    backgroundColor: '#510557',
  },
  startBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    letterSpacing: 1,
  },
});

export default PurpleSelectionScreen;
