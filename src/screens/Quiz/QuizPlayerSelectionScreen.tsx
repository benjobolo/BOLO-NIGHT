import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import QuizRulesModal from '../../components/games/Quiz/QuizRulesModal';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';

interface Player {
  id: string;
  name: string;
  drinks: number;
  score: number;
}

interface QuizPlayerSelectionScreenProps {
  onStartGame: (playersOrTeams: Player[] | Team[], questionsPerPlayer: number) => void;
  onBack: () => void;
}

const STORAGE_KEY = '@quiz_players';
const QUESTIONS_PER_PLAYER_KEY = '@quiz_questions_per_player';

type PlayerListItemProps = {
  item: Player;
  drag: () => void;
  isActive: boolean;
  onRemove: (id: string) => void;
};

const PlayerListItem = React.memo(function PlayerListItem({ item, drag, isActive, onRemove }: PlayerListItemProps) {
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

// Palette de couleurs fun pour les équipes
const TEAM_COLORS = [
  '#FF9800', // orange
  '#4CAF50', // vert
  '#2196F3', // bleu
  '#E53935', // rouge
  '#9C27B0', // violet
  '#FBC02D', // jaune
  '#00BCD4', // turquoise
  '#FF4081', // rose
];

function getRandomColor(usedColors: string[]) {
  const available = TEAM_COLORS.filter(c => !usedColors.includes(c));
  if (available.length === 0) return TEAM_COLORS[0];
  return available[Math.floor(Math.random() * available.length)];
}

interface Team {
  id: string;
  name: string;
  color: string;
  players: Player[];
  editingName?: boolean;
}

const QuizPlayerSelectionScreen: React.FC<QuizPlayerSelectionScreenProps> = ({
  onStartGame,
  onBack,
}) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [showRules, setShowRules] = useState(false);
  const [questionsPerPlayer, setQuestionsPerPlayer] = useState(5);
  const [teamMode, setTeamMode] = useState(false);
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamNameInputs, setTeamNameInputs] = useState<{ [teamId: string]: string }>({});
  const [movePlayerModal, setMovePlayerModal] = useState<{ player: Player; fromTeamId: string } | null>(null);

  useEffect(() => {
    loadPlayers();
    loadQuestionsPerPlayer();
  }, []);

  useEffect(() => {
    if (players.length > 0) {
      savePlayers(players);
    }
  }, [players]);

  useEffect(() => {
    saveQuestionsPerPlayer(questionsPerPlayer);
  }, [questionsPerPlayer]);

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

  const loadQuestionsPerPlayer = async () => {
    try {
      const saved = await AsyncStorage.getItem(QUESTIONS_PER_PLAYER_KEY);
      if (saved) {
        setQuestionsPerPlayer(Number(saved));
      }
    } catch (error) {
      console.error('Error loading questions per player:', error);
    }
  };

  const savePlayers = async (updatedPlayers: Player[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPlayers));
    } catch (error) {
      console.error('Error saving players:', error);
    }
  };

  const saveQuestionsPerPlayer = async (value: number) => {
    try {
      await AsyncStorage.setItem(QUESTIONS_PER_PLAYER_KEY, value.toString());
    } catch (error) {
      console.error('Error saving questions per player:', error);
    }
  };

  // Active/désactive le mode équipe
  const handleToggleTeamMode = () => {
    if (!teamMode) {
      // Activation : créer 2 équipes, répartir les joueurs
      const usedColors: string[] = [];
      const team1Color = getRandomColor(usedColors);
      usedColors.push(team1Color);
      const team2Color = getRandomColor(usedColors);
      usedColors.push(team2Color);
      // Répartition équitable
      const shuffled = [...players].sort(() => Math.random() - 0.5);
      const mid = Math.ceil(shuffled.length / 2);
      const t1 = shuffled.slice(0, mid);
      const t2 = shuffled.slice(mid);
      setTeams([
        { id: '1', name: 'Équipe 1', color: team1Color, players: t1 },
        { id: '2', name: 'Équipe 2', color: team2Color, players: t2 },
      ]);
      setTeamMode(true);
    } else {
      // Désactivation : repasser en mode solo, fusionner tous les joueurs
      const allPlayers = teams.flatMap(t => t.players);
      setPlayers(allPlayers);
      setTeams([]);
      setTeamMode(false);
    }
  };

  // Ajout d'une équipe
  const handleAddTeam = () => {
    if (teams.length >= 4) return;
    // Couleur unique
    const usedColors = teams.map(t => t.color);
    const color = getRandomColor(usedColors);
    // Répartir un joueur de la plus grosse équipe dans la nouvelle
    let newTeams = [...teams];
    let movedPlayer: Player | undefined;
    if (players.length > 0) {
      // Prendre un joueur de l'équipe la plus nombreuse
      let maxTeam = newTeams.reduce((a, b) => (a.players.length > b.players.length ? a : b));
      if (maxTeam.players.length > 1) {
        movedPlayer = maxTeam.players[0];
        maxTeam.players = maxTeam.players.slice(1);
      }
    }
    newTeams.push({
      id: (Date.now() + Math.random()).toString(),
      name: `Équipe ${newTeams.length + 1}`,
      color,
      players: movedPlayer ? [movedPlayer] : [],
    });
    setTeams(newTeams);
  };

  // Ajout d'un joueur en mode équipe
  const addPlayerToTeams = (player: Player) => {
    // Trouver l'équipe la moins remplie
    let minCount = Math.min(...teams.map(t => t.players.length));
    let targetTeam = teams.find(t => t.players.length === minCount) || teams[0];
    setTeams(teams => teams.map(t => t.id === targetTeam.id ? { ...t, players: [...t.players, player] } : t));
  };

  // Suppression d'un joueur en mode équipe
  const handleRemovePlayer = (id: string, fromTeamId?: string) => {
    if (teamMode && fromTeamId) {
      setTeams(teams => {
        // Supprime le joueur de l'équipe
        const newTeams = teams.map(t => t.id === fromTeamId ? { ...t, players: t.players.filter(p => p.id !== id) } : t);
        // Supprime le joueur de toutes les équipes (sécurité)
        return newTeams.map(t => ({ ...t, players: t.players.filter(p => p.id !== id) }));
      });
    } else {
      const updatedPlayers = players.filter(player => player.id !== id);
      setPlayers(updatedPlayers);
      savePlayers(updatedPlayers);
    }
  };

  // Drag & drop entre équipes
  const handleDragEnd = (teamId: string, data: Player[]) => {
    setTeams(teams => teams.map(t => t.id === teamId ? { ...t, players: data } : t));
  };

  // Drag & drop d'un joueur d'une équipe à une autre
  const handlePlayerDrop = (fromTeamId: string, toTeamId: string, player: Player) => {
    if (fromTeamId === toTeamId) return;
    setTeams(teams => teams.map(t => {
      if (t.id === fromTeamId) return { ...t, players: t.players.filter(p => p.id !== player.id) };
      if (t.id === toTeamId) return { ...t, players: [...t.players, player] };
      return t;
    }));
  };

  // Renommage d'équipe
  const handleEditTeamName = (teamId: string) => {
    setTeams(teams => teams.map(t => t.id === teamId ? { ...t, editingName: true } : t));
    setTeamNameInputs(inputs => ({ ...inputs, [teamId]: teams.find(t => t.id === teamId)?.name || '' }));
  };
  const handleChangeTeamName = (teamId: string, name: string) => {
    setTeamNameInputs(inputs => ({ ...inputs, [teamId]: name }));
  };
  const handleSubmitTeamName = (teamId: string) => {
    setTeams(teams => teams.map(t => t.id === teamId ? { ...t, name: teamNameInputs[teamId] || t.name, editingName: false } : t));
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
      id: Date.now().toString(),
      name: newPlayerName.trim(),
      drinks: 0,
      score: 0
    };

    if (teamMode) {
      addPlayerToTeams(newPlayer);
    } else {
      const updatedPlayers = [...players, newPlayer];
      setPlayers(updatedPlayers);
      savePlayers(updatedPlayers);
    }
    setNewPlayerName('');
  };

  // Ouvre le modal pour déplacer un joueur
  const handleMovePlayer = (player: Player, fromTeamId: string) => {
    setMovePlayerModal({ player, fromTeamId });
  };

  // Déplace le joueur dans la nouvelle équipe
  const movePlayerToTeam = (player: Player, fromTeamId: string, toTeamId: string) => {
    setTeams(teams => teams.map(t => {
      if (t.id === fromTeamId) return { ...t, players: t.players.filter(p => p.id !== player.id) };
      if (t.id === toTeamId) return { ...t, players: [...t.players, player] };
      return t;
    }));
    setMovePlayerModal(null);
  };

  // Vérifie si on peut lancer la partie (en solo : au moins 2 joueurs, en équipe : aucune équipe vide et au moins 2 équipes avec au moins 1 joueur)
  const canStartGame = teamMode
    ? teams.length >= 2 && teams.every(t => t.players.length > 0)
    : players.length >= 2;

  const handleStartGame = () => {
    if (!canStartGame) {
      Alert.alert('Erreur', 'Minimum 2 joueurs requis');
      return;
    }
    if (teamMode) {
      onStartGame(teams, questionsPerPlayer);
    } else {
      onStartGame(players, questionsPerPlayer);
    }
  };
  const navigation = useNavigation();
  const handleBack = () => {
   
    navigation.goBack();
  };
 
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#23272f', '#23272f']}
        style={[styles.header, { backgroundColor: teamMode ? '#23272f' : '#FF9800' }] }
      >
        <QuizRulesModal visible={showRules} onClose={() => setShowRules(false)} />
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Quiz de Culture Générale</Text>
        <Text style={styles.subtitle}>Sélection des joueurs</Text>
        <TouchableOpacity onPress={() => setShowRules(true)} style={styles.rulesButton}>
          <Ionicons name="information-circle-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </LinearGradient>

      <View style={styles.content}>
        {teamMode ? (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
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
            {/* Bouton mode équipe */}
            <TouchableOpacity
              style={[styles.teamModeButton, teamMode ? styles.teamModeButtonActive : null]}
              onPress={handleToggleTeamMode}
            >
              <Ionicons name={teamMode ? 'people' : 'people-outline'} size={22} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.teamModeButtonText}>{teamMode ? 'Repasser en mode solo' : 'Jouer en équipe'}</Text>
            </TouchableOpacity>
            {/* Sélecteur de questions par joueur amélioré */}
            <View style={styles.questionsSelectorCard}>
              <Text style={styles.questionsSelectorLabel}>{teamMode ? 'Questions par équipe' : 'Questions par joueur'}</Text>
              <View style={styles.qppRow}>
                <TouchableOpacity
                  style={styles.qppButtonLarge}
                  onPress={() => setQuestionsPerPlayer(q => Math.max(1, q - 1))}
                >
                  <Ionicons name="remove-circle" size={36} color="#FF9800" />
                </TouchableOpacity>
                <Text style={styles.questionsPerPlayerValueLarge}>{questionsPerPlayer}</Text>
                <TouchableOpacity
                  style={styles.qppButtonLarge}
                  onPress={() => setQuestionsPerPlayer(q => q + 1)}
                >
                  <Ionicons name="add-circle" size={36} color="#FF9800" />
                </TouchableOpacity>
              </View>
              <Text style={styles.questionsTotalLarge}>
                Total : {questionsPerPlayer * (teamMode ? teams.length : players.length)} question{questionsPerPlayer * (teamMode ? teams.length : players.length) > 1 ? 's' : ''}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              {teams.map((team) => (
                <View key={team.id} style={[styles.teamCard, { backgroundColor: team.color + 'ee' }]}> 
                  <View style={styles.teamHeader}>
                    {team.editingName ? (
                      <TextInput
                        style={styles.teamNameInput}
                        value={teamNameInputs[team.id] || ''}
                        onChangeText={text => handleChangeTeamName(team.id, text)}
                        onBlur={() => handleSubmitTeamName(team.id)}
                        onSubmitEditing={() => handleSubmitTeamName(team.id)}
                        autoFocus
                      />
                    ) : (
                      <>
                        <Text style={styles.teamName}>{team.name}</Text>
                        <TouchableOpacity onPress={() => handleEditTeamName(team.id)}>
                          <Ionicons name="pencil" size={20} color="#fff" style={{ marginLeft: 8 }} />
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                  <View>
                    {team.players.map((item) => (
                      <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <PlayerListItem
                          item={item}
                          drag={() => {}}
                          isActive={false}
                          onRemove={() => handleRemovePlayer(item.id, team.id)}
                        />
                        <TouchableOpacity style={styles.moveButton} onPress={() => handleMovePlayer(item, team.id)}>
                          <Ionicons name="swap-horizontal" size={22} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
              {teams.length < 4 && (
                <TouchableOpacity style={styles.addTeamButton} onPress={handleAddTeam}>
                  <Ionicons name="add-circle" size={28} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.addTeamButtonText}>Ajouter une équipe</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        ) : (
          <DraggableFlatList
            data={players}
            keyExtractor={item => item.id}
            onDragEnd={({ data }) => setPlayers(data)}
            renderItem={({ item, drag, isActive }: RenderItemParams<Player>) => (
              <PlayerListItem
                item={item}
                drag={drag}
                isActive={isActive}
                onRemove={() => handleRemovePlayer(item.id)}
              />
            )}
            ListHeaderComponent={
              <>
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
                {/* Bouton mode équipe */}
                <TouchableOpacity
                  style={[styles.teamModeButton, teamMode ? styles.teamModeButtonActive : null]}
                  onPress={handleToggleTeamMode}
                >
                  <Ionicons name={teamMode ? 'people' : 'people-outline'} size={22} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.teamModeButtonText}>{teamMode ? 'Repasser en mode solo' : 'Jouer en équipe'}</Text>
                </TouchableOpacity>
                {/* Sélecteur de questions par joueur amélioré */}
                <View style={styles.questionsSelectorCard}>
                  <Text style={styles.questionsSelectorLabel}>{teamMode ? 'Questions par équipe' : 'Questions par joueur'}</Text>
                  <View style={styles.qppRow}>
                    <TouchableOpacity
                      style={styles.qppButtonLarge}
                      onPress={() => setQuestionsPerPlayer(q => Math.max(1, q - 1))}
                    >
                      <Ionicons name="remove-circle" size={36} color="#FF9800" />
                    </TouchableOpacity>
                    <Text style={styles.questionsPerPlayerValueLarge}>{questionsPerPlayer}</Text>
                    <TouchableOpacity
                      style={styles.qppButtonLarge}
                      onPress={() => setQuestionsPerPlayer(q => q + 1)}
                    >
                      <Ionicons name="add-circle" size={36} color="#FF9800" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.questionsTotalLarge}>
                    Total : {questionsPerPlayer * players.length} question{questionsPerPlayer * players.length > 1 ? 's' : ''}
                  </Text>
                </View>
              </>
            }
            contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
          />
        )}

        <TouchableOpacity
          style={[
            styles.startButton,
            teamMode && styles.startButtonNeutral,
            !canStartGame && styles.startButtonDisabled
          ]}
          onPress={handleStartGame}
          disabled={!canStartGame}
        >
          <Text style={styles.startButtonText}>Commencer la partie</Text>
        </TouchableOpacity>
      </View>

      {/* Modal pour déplacer un joueur entre équipes */}
      <Modal
        visible={!!movePlayerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setMovePlayerModal(null)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: '#23272f', borderRadius: 16, padding: 24, minWidth: 260, maxWidth: 340 }}>
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 18, marginBottom: 16, textAlign: 'center' }}>
              Déplacer {movePlayerModal?.player.name} vers :
            </Text>
            {teams.filter(t => t.id !== movePlayerModal?.fromTeamId).map(team => (
              <TouchableOpacity
                key={team.id}
                style={{ backgroundColor: team.color, borderRadius: 8, padding: 12, marginBottom: 10, alignItems: 'center' }}
                onPress={() => movePlayerToTeam(movePlayerModal!.player, movePlayerModal!.fromTeamId, team.id)}
              >
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>{team.name}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => setMovePlayerModal(null)} style={{ marginTop: 8, alignSelf: 'center' }}>
              <Text style={{ color: '#aaa', fontSize: 15 }}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  headerNeutral: {
    backgroundColor: '#23272f',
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
    backgroundColor: '#FF9800',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#666666',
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
    backgroundColor: '#FF9800',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    zIndex: 10,
  },
  startButtonDisabled: {
    backgroundColor: '#666666',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  rulesButton: {
    padding: 8,
    position: 'absolute',
    right: 16,
    top: 16,
  },
  questionsSelectorCard: {
    backgroundColor: '#23272f',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  questionsSelectorLabel: {
    color: '#fff',
    fontSize: 16,
    marginRight: 8,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  qppRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    gap: 16,
  },
  qppButton: {
    padding: 4,
  },
  qppButtonLarge: {
    padding: 8,
  },
  questionsPerPlayerValue: {
    color: '#FF9800',
    fontWeight: 'bold',
    fontSize: 18,
    marginHorizontal: 8,
    minWidth: 24,
    textAlign: 'center',
  },
  questionsPerPlayerValueLarge: {
    color: '#FF9800',
    fontWeight: 'bold',
    fontSize: 28,
    marginHorizontal: 16,
    minWidth: 36,
    textAlign: 'center',
  },
  questionsTotal: {
    color: '#aaa',
    fontSize: 14,
    marginLeft: 12,
  },
  questionsTotalLarge: {
    color: '#aaa',
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  teamModeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#444',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginBottom: 16,
    alignSelf: 'center',
    marginTop: 4,
  },
  teamModeButtonActive: {
    backgroundColor: '#2196F3',
  },
  teamModeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  teamCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  teamName: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 20,
    marginRight: 8,
  },
  teamNameInput: {
    backgroundColor: '#fff',
    color: '#222',
    fontWeight: 'bold',
    fontSize: 20,
    borderRadius: 8,
    paddingHorizontal: 8,
    minWidth: 80,
  },
  addTeamButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#888',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
    alignSelf: 'center',
    marginBottom: 10,
  },
  addTeamButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  moveButton: {
    marginLeft: 8,
    backgroundColor: '#888',
    borderRadius: 8,
    padding: 6,
  },
  startButtonNeutral: {
    backgroundColor: '#23272f',
  },
});

export default QuizPlayerSelectionScreen;
