import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Modal, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const PURPLE_GRADIENT = ['#510557', '#000', '#e62200'] as const;
const PURPLE_GRADIENT_START = { x: 0.85, y: 0.85 };
const PURPLE_GRADIENT_END = { x: 0.15, y: 0.15 };

interface PlayerSummary {
  id: string;
  name: string;
  sipsDrunk: number;
  errors?: number;
  draws?: number;
}

interface PurpleGameSummaryProps {
  summary: {
    players: PlayerSummary[];
    totalRounds: number;
  };
  onRestart: () => void;
  onBack: () => void;
}

const PurpleGameSummary: React.FC<PurpleGameSummaryProps> = ({ summary, onRestart, onBack }) => {
  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.overlay}>
        <LinearGradient
          colors={PURPLE_GRADIENT}
          start={PURPLE_GRADIENT_START}
          end={PURPLE_GRADIENT_END}
          style={styles.modalContainer}
        >
          <Text style={styles.title}>Fin de la partie</Text>
          <Text style={styles.rounds}>Nombre de tours : <Text style={{color:'#e62200'}}>{summary.totalRounds}</Text></Text>
          <ScrollView style={{maxHeight: 300, width: '100%'}} contentContainerStyle={{alignItems: 'center', paddingBottom: 16}}>
            {summary.players.map((item) => (
              <View style={styles.playerCard} key={item.id}>
                <Text style={styles.playerNameLine}>
                  {item.name} : <Text style={styles.gorgees}>{item.sipsDrunk} gorgées bues</Text>
                </Text>
                <Text style={styles.playerStatCompact}>
                  Erreurs : <Text style={{color:'#e62200'}}>{item.errors ?? 0}</Text> {'  |  '} Cartes tirées : <Text style={{color:'#e62200'}}>{item.draws ?? 0}</Text>
                </Text>
              </View>
            ))}
          </ScrollView>
          <TouchableOpacity style={styles.restartBtn} onPress={onRestart}>
            <Text style={styles.restartText}>Recommencer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuBtn} onPress={onBack}>
            <Text style={styles.menuText}>Menu Joueurs</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  rounds: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  playerCard: {
    backgroundColor: 'rgba(30,0,40,0.85)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    width: 250,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#e62200',
  },
  playerNameLine: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  gorgees: {
    color: '#e62200',
    fontWeight: 'bold',
  },
  playerStatCompact: {
    fontSize: 15,
    color: '#fff',
    marginBottom: 0,
  },
  restartBtn: {
    backgroundColor: '#e62200',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginTop: 18,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  restartText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  menuBtn: {
    backgroundColor: '#510557',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 40,
    marginTop: 12,
    alignItems: 'center',
    alignSelf: 'stretch',
    borderWidth: 1,
    borderColor: '#fff',
  },
  menuText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PurpleGameSummary;
