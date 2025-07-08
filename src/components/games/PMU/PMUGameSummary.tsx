import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Redéfinition locale du type PMUPlayer (copié depuis PMUPlayerSelectionScreen)
export interface PMUPlayer {
  id: string;
  name: string;
  color: string | null;
  bet: number | null;
}

export type ProgressKey = 'clubs' | 'diamonds' | 'spades' | 'hearts';

const COLORS = [
  { label: 'Trèfle', value: 'clubs', symbol: '♣', color: '#000000', asset: require('../../../assets/cards/ace_of_clubs.png') },
  { label: 'Carreau', value: 'diamonds', symbol: '♦', color: '#ff4136', asset: require('../../../assets/cards/ace_of_diamonds.png') },
  { label: 'Pique', value: 'spades', symbol: '♠', color: '#000000', asset: require('../../../assets/cards/ace_of_spades.png') },
  { label: 'Cœur', value: 'hearts', symbol: '♥', color: '#ff0066', asset: require('../../../assets/cards/ace_of_hearts.png') },
];

function getColorData(value: string | null) {
  return COLORS.find(c => c.value === value);
}

function getPlayerResult(player: PMUPlayer, finishedOrder: string[]): { action: string; amount: number } {
  const idx = finishedOrder.indexOf(player.color || '');
  if (idx === 0) return { action: 'Distribue', amount: (player.bet ?? 0) * 2 };
  if (idx === 1) return { action: 'Distribue', amount: player.bet ?? 0 };
  if (idx === 2) return { action: 'Bois', amount: player.bet ?? 0 };
  if (idx === 3) return { action: 'Bois', amount: (player.bet ?? 0) * 2 };
  return { action: 'Bois', amount: player.bet ?? 0 };
}

interface PMUGameSummaryProps {
  visible: boolean;
  onClose: () => void;
  onReplay: () => void;
  finishedOrder: string[]; // ProgressKey[]
  players: PMUPlayer[];
}

const PMUGameSummary: React.FC<PMUGameSummaryProps> = ({ visible, onClose, onReplay, finishedOrder, players }) => {
  // Compléter finishedOrder pour toujours avoir 4 couleurs (ordre d'origine)
  const allSuits = COLORS.map(c => c.value);
  const fullOrder = [...finishedOrder];
  allSuits.forEach(suit => {
    if (!fullOrder.includes(suit)) fullOrder.push(suit);
  });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Résultat de la course</Text>
          {/* Podium */}
          <View style={styles.podiumRow}>
            {fullOrder.slice(0, 4).map((suit: string, idx: number) => {
              const color = getColorData(suit);
              if (!color) return null;
              return (
                <View key={suit} style={[styles.podiumCard, { borderColor: color.color }]}> 
                  <Image source={color.asset} style={styles.podiumImage} />
                  <Text style={[styles.podiumSymbol, { color: color.color }]}>{color.symbol}</Text>
                  <Text style={styles.podiumRank}>{idx + 1}e</Text>
                </View>
              );
            })}
          </View>
          {/* Liste des joueurs */}
          <Text style={styles.subtitle}>Récapitulatif des paris</Text>
          <FlatList
            data={players}
            keyExtractor={p => p.id}
            renderItem={({ item }) => {
              const color = getColorData(item.color);
              const result = getPlayerResult(item, fullOrder);
              return (
                <View style={styles.playerCard}>
                  <View style={styles.playerInfo}>
                    {color && <Image source={color.asset} style={styles.playerSymbol} />}
                    <Text style={styles.playerName}>{item.name}</Text>
                  </View>
                  <Text style={styles.playerAction}>
                    {result.action} <Text style={styles.playerAmount}>{result.amount} 🍻</Text>
                  </Text>
                </View>
              );
            }}
            style={{ marginTop: 8 }}
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.replayButton} onPress={onReplay}>
              <Ionicons name="refresh" size={24} color="#fff" />
              <Text style={styles.replayButtonText}>Rejouer</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="arrow-back" size={24} color="#82423A" />
              <Text style={styles.closeButtonText}>Retour au menu</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    width: '98%',
    maxHeight: '90%',
    alignItems: 'center',
    elevation: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#82423A',
    marginBottom: 12,
    textAlign: 'center',
  },
  podiumRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 18,
    marginTop: 8,
    gap: 6,
  },
  podiumCard: {
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 16,
    padding: 12,
    backgroundColor: '#fff',
    width: 70,
    marginHorizontal: 2,
    elevation: 2,
  },
  podiumImage: {
    width: 36,
    height: 52,
    marginBottom: 2,
  },
  podiumSymbol: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  podiumRank: {
    fontSize: 16,
    color: '#82423A',
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 18,
    color: '#82423A',
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f7f3f2',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    width: 260,
    justifyContent: 'space-between',
    elevation: 1,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playerSymbol: {
    width: 28,
    height: 40,
    marginRight: 8,
  },
  playerName: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#333',
  },
  playerAction: {
    fontSize: 16,
    color: '#82423A',
    fontWeight: 'bold',
  },
  playerAmount: {
    color: '#C70505',
    fontWeight: 'bold',
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
    gap: 8,
  },
  replayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#82423A',
    borderRadius: 20,
    paddingHorizontal: 32,
    paddingVertical: 16,
    elevation: 2,
    minWidth: 140,
    justifyContent: 'center',
  },
  replayButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 22,
    marginLeft: 10,
  },
  closeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    backgroundColor: '#f7f3f2',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    elevation: 2,
    marginLeft: 8,
    minWidth: 110,
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#82423A',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
});

export default PMUGameSummary;
