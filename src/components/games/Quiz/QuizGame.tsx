import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput, Alert, Modal, TouchableWithoutFeedback, Animated, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import questionsData from '../../../data/questions.json';
import { getDrinksText } from './drinksText';

interface Player {
  id: string;
  name: string;
  drinks: number;
  score: number;
}

interface Question {
  theme: string;
  question: string;
  answer: string;
  drinks: string;
  special?: string | null;
}

interface Team {
  id: string;
  name: string;
  color: string;
  players: Player[];
  score?: number;
}

interface QuizGameProps {
  players: Player[];
  questionsPerPlayer: number;
  onBack: () => void;
  onGameEnd: (result: Player[] | Team[]) => void;
  teams?: Team[];
}

// Pool global pour la session
let questionPool: Question[] = [];

const QuizGame: React.FC<QuizGameProps> = ({ players, questionsPerPlayer, onBack, onGameEnd, teams }) => {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [currentTeamIndex, setCurrentTeamIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [gameQuestions, setGameQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [showAnswerModal, setShowAnswerModal] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [modalAnim] = useState(new Animated.Value(0));
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [teamScores, setTeamScores] = useState<Team[]>(teams ? teams.map(t => ({ ...t, score: 0 })) : []);

  // Load questions on mount
  useEffect(() => {
    // Initialise le pool si vide
    if (questionPool.length === 0) {
      questionPool = [...questionsData];
      const themes = questionPool.map(q => q.theme.trim().toLowerCase());
      const themeCounts: { [key: string]: number } = {};
      themes.forEach(theme => {
        themeCounts[theme] = (themeCounts[theme] || 0) + 1;
      });
      const uniqueThemes = Object.keys(themeCounts).sort();
      console.log("Liste des thèmes avec le nombre de questions :\n");
      uniqueThemes.forEach(theme => {
        console.log(`- ${theme} : ${themeCounts[theme]} question(s)`);
      });
      console.log([...questionsData].length);
    }
    setQuestions([...questionPool]);
  }, []);

  // Start game once questions are loaded
  useEffect(() => {
    if (questions.length > 0) {
      startGame();
    }
  }, [questions, players, questionsPerPlayer, teams]);

  const startGame = () => {
    // Réinitialise le pool si vide ou si on relance la partie
    if (questionPool.length === 0) {
      questionPool = [...questionsData];
    }
    let needed = teams && teams.length > 0 ? questionsPerPlayer * teams.length : questionsPerPlayer * players.length;
    let selected: Question[] = [];
    let pool = questionPool;
    while (selected.length < needed) {
      if (pool.length === 0) {
        pool = [...questionsData];
      }
      const idx = Math.floor(Math.random() * pool.length);
      selected.push(pool[idx]);
      pool.splice(idx, 1);
    }
    questionPool = pool;
    setGameQuestions([...selected]);
    setTotalQuestions(selected.length);
    setQuestionsAsked(0);
    setGameEnded(false);
    
    if (teams && teams.length > 0) {
      setCurrentTeamIndex(0);
      setTeamScores(teams.map(t => ({ ...t, score: 0 })));
      if (selected.length > 0) {
        setCurrentQuestion(selected[0]);
        setGameQuestions(prev => prev.slice(1));
      }
    } else {
      setCurrentPlayerIndex(0);
      if (selected.length > 0) {
        setCurrentQuestion(selected[0]);
        setGameQuestions(prev => prev.slice(1));
      }
    }
  };

  const nextTurn = () => {
    setShowAnswerModal(false);
    if (gameQuestions.length === 0) {
      setGameEnded(true);
      if (teams && teams.length > 0) {
        onGameEnd(teamScores);
      } else {
        onGameEnd(players);
      }
      return;
    }
    // Tire une nouvelle question aléatoire
    const nextQ = gameQuestions[0];
    setCurrentQuestion(nextQ);
    setGameQuestions(prev => prev.slice(1));
    // Retire la question du pool global (par question + réponse)
    if (nextQ) {
      questionPool = questionPool.filter(q => q.question !== nextQ.question || q.answer !== nextQ.answer);
    }
    
    if (teams && teams.length > 0) {
      setCurrentTeamIndex((currentTeamIndex + 1) % teams.length);
    } else {
      setCurrentPlayerIndex((currentPlayerIndex + 1) % players.length);
    }
    setQuestionsAsked(q => q + 1);
  };

  const handleScore = (isCorrect: boolean) => {
    if (teams && teams.length > 0) {
      const teamIdx = currentTeamIndex; // capture l'index courant
      const isLastQuestion = gameQuestions.length === 0;
      if (isLastQuestion) {
        // Dernière question : calcule le score final localement
        let finalScores = teamScores;
        if (isCorrect) {
          finalScores = teamScores.map((t, idx) => idx === teamIdx ? { ...t, score: (t.score || 0) + 1 } : t);
        }
        
        setGameEnded(true);
        onGameEnd(finalScores);
        return;
      }
      if (isCorrect) {
        setTeamScores(scores => {
          const newScores = scores.map((t, idx) => idx === teamIdx ? { ...t, score: (t.score || 0) + 1 } : t);
          
          return newScores;
        });
      } else {
        
      }
      nextTurn();
    } else {
      const playerIdx = currentPlayerIndex;
      const isLastQuestion = gameQuestions.length === 0;
      if (isLastQuestion) {
        let finalPlayers = players;
        if (isCorrect) {
          finalPlayers = players.map((p, idx) => idx === playerIdx ? { ...p, score: (p.score || 0) + 1 } : p);
        }
        
        setGameEnded(true);
        onGameEnd(finalPlayers);
        return;
      }
      if (isCorrect) {
        const updatedPlayers = players.map((p, idx) => 
          idx === playerIdx ? { ...p, score: (p.score || 0) + 1 } : p
        );
        // Update players state
        Object.assign(players, updatedPlayers);
        
      } else {
       
      }
      nextTurn();
    }
  };

  // Animation for modal
  const openModal = () => {
    setShowAnswerModal(true);
    Animated.timing(modalAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };
  
  const closeModal = () => {
    Animated.timing(modalAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => setShowAnswerModal(false));
  };

  // Header with back button
  const renderHeader = (title: string) => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.headerBack}
        onPress={onBack}
      >
        <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={{ width: 36 }} />
    </View>
  );

  const currentPlayer = players[currentPlayerIndex];
  const currentTeam = teams && teams.length > 0 ? teamScores[currentTeamIndex] : undefined;

  // UI du gameplay
  const isTeamMode = teams && teams.length > 0;
  const accentColor = isTeamMode ? '#23272f' : '#FF9800';
  return (
    <View style={[styles.gameContainer, currentTeam ? { backgroundColor: currentTeam.color} : null]}>
      {renderHeader('Quiz de Culture Générale')}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${((questionsAsked) / (questionsAsked + gameQuestions.length)) * 100}%` }]} />
      </View>
      {isTeamMode && currentTeam ? (
        <View style={[styles.playerBanner, { backgroundColor: "#23272f" }] }>
          <Ionicons name="people" size={36} color={"white"} style={{ marginRight: 8 }} />
          <View>
            <Text style={[styles.playerBannerText, { color: "white" }]}>Tour de <Text style={{ fontWeight: 'bold', color: '#fff' }}>{currentTeam.name}</Text></Text>
            <Text style={{ color: '#fff', fontStyle: 'italic', fontSize: 13 }}>
              {currentTeam.players.map(p => p.name).join(', ')}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.playerBanner}>
          <Ionicons name="person-circle" size={36} color="#FF9800" style={{ marginRight: 8 }} />
          <Text style={styles.playerBannerText}>Tour de <Text style={{ fontWeight: 'bold', color: '#fff' }}>{currentPlayer.name}</Text></Text>
        </View>
      )}
      <TouchableWithoutFeedback onPress={openModal}>
        <View style={styles.questionArea}>
          <Text style={[styles.theme, { color: accentColor }]}>{currentQuestion?.theme}</Text>
          <Text style={styles.question}>{currentQuestion?.question}</Text>
          {currentQuestion?.special ? (
            <Text style={styles.special}>{currentQuestion.special}</Text>
          ) : (
            <Text style={[styles.drinks, { color: accentColor }]}>{getDrinksText(String(currentQuestion?.drinks ?? ''))}</Text>
          )}
          <Text style={[styles.tapHint, { color: accentColor }]}>Appuie n'importe où pour voir la réponse</Text>
        </View>
      </TouchableWithoutFeedback>
      <Text style={[styles.progress, { color: accentColor }]}>{questionsAsked + 1} / {totalQuestions} questions</Text>
      <Modal
        visible={showAnswerModal}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <Animated.View style={[styles.modalContent, { transform: [{ scale: modalAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }] }] }>
                <Text style={styles.answerTitle}>Réponse :</Text>
                <Text style={styles.answerText}>{currentQuestion?.answer}</Text>
                {currentQuestion?.special ? (
                  <Text style={styles.special}>{currentQuestion.special}</Text>
                ) : null}
                <View style={styles.scoreButtonsRow}>
                  <TouchableOpacity style={[styles.scoreButton, styles.correctButton]} onPress={() => handleScore(true)}>
                    <Ionicons name="checkmark-circle" size={28} color="#fff" />
                    <Text style={styles.scoreButtonText}>Correct</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.scoreButton, styles.incorrectButton]} onPress={() => handleScore(false)}>
                    <Ionicons name="close-circle" size={28} color="#fff" />
                    <Text style={styles.scoreButtonText}>Incorrect</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  gameContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBarContainer: {
    height: 8,
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 8,
    marginTop: 24,
    marginBottom: 16,
    alignSelf: 'center',
    overflow: 'hidden',
    
  },
  progressBar: {
    height: 8,
    backgroundColor: '#23272f',
    borderRadius: 8,
  },
  playerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a2a',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  playerBannerText: {
    color: '#FF9800',
    fontSize: 18,
  },
  questionArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: 180,
    marginHorizontal: 16,
  },
  theme: {
    color: '#23272f',
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  question: {
    color: '#fff',
    fontSize: 22,
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: 'bold',
    lineHeight: 30,
  },
  tapHint: {
    color: '#23272f',
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  progress: {
    color: '#23272f',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#23272f',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    minWidth: 260,
    maxWidth: 340,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  answerTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 8,
  },
  answerText: {
    color: '#fff',
    fontSize: 20,
    marginBottom: 12,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  drinks: {
    color: '#23272f',
    fontSize: 16,
    marginBottom: 8,
  },
  special: {
    color: '#E53935',
    fontSize: 16,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  scoreButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    width: '100%',
    gap: 16,
  },
  scoreButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#444',
    borderRadius: 10,
    paddingVertical: 12,
    marginHorizontal: 4,
    gap: 8,
  },
  correctButton: {
    backgroundColor: '#4CAF50',
  },
  incorrectButton: {
    backgroundColor: '#E53935',
  },
  scoreButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    padding: 40,
    backgroundColor: "#23272f",
  },
  headerBack: {
    padding: 8,
    borderRadius: 8,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 16,
  },
});

export default QuizGame;
