import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface MemoryRulesModalProps {
  visible: boolean;
  onClose: () => void;
}

const MemoryRules: React.FC<MemoryRulesModalProps> = ({ visible, onClose }) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Règles du Memory</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.rulesContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🎯 Objectif</Text>
              <Text style={styles.ruleText}>
                Deviner toutes les 10 cartes d'affilée en mémorisant leur ordre. À chaque erreur, vous recommencez depuis le début !
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🎮 Déroulement</Text>
              <Text style={styles.ruleText}>
                • 10 cartes sont disposées face cachée sur 2 lignes de 5{'\n'}
                • Vous devez les deviner une par une dans l'ordre{'\n'}
                • À chaque erreur, toutes les cartes se remettent face cachée
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🃏 Première carte</Text>
              <Text style={styles.ruleText}>
                Devinez simplement si la carte est ROUGE (♥️♦️) ou NOIRE (♠️♣️)
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>➕➖ Cartes suivantes</Text>
              <Text style={styles.ruleText}>
                Pour chaque carte suivante, devinez par rapport à la carte précédente :{'\n'}
                • + : La carte est plus forte{'\n'}
                • - : La carte est plus faible{'\n'}
                • POTEAU : La carte a la même valeur
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🍺 Gorgées</Text>
              <Text style={styles.ruleText}>
                À chaque erreur, vous buvez autant de gorgées que la position de la carte :{'\n'}
                • 1ère carte = 1 gorgée{'\n'}
                • 2ème carte = 2 gorgées{'\n'}
                • 3ème carte = 3 gorgées{'\n'}
                • Et ainsi de suite...
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🎲 Règles spéciales</Text>
              
              <Text style={styles.subsectionTitle}>POTEAU</Text>
              <Text style={styles.ruleText}>
                Si vous dites POTEAU et qu'il n'y a pas d'égalité → CUL SEC !{'\n'}
                Si vous dites + ou - et qu'il y a égalité → CUL SEC !
              </Text>

              <Text style={styles.subsectionTitle}>L'AS</Text>
              <Text style={styles.ruleText}>
                L'As est une carte spéciale où l'on perd automatiquement la 1ère fois quelle apparaît :{'\n'}
                • La valeur de la carte (maximum ou minimum) est définie en prenant l'inverse de votre choix{'\n'}

              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🏆 Victoire</Text>
              <Text style={styles.ruleText}>
                Vous gagnez quand vous avez deviné les 10 cartes d'affilée !{'\n'}
                Le nombre d'essais est affiché à la fin.
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>💡 Conseils</Text>
              <Text style={styles.ruleText}>
                • Mémorisez bien l'ordre des cartes{'\n'}
                • Attention aux As qui peuvent changer de valeur{'\n'}
                • Les poteaux sont rares, utilisez-les avec précaution{'\n'}
                • Plus vous avancez, plus les erreurs coûtent cher !
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    width: '90%',
    height: '80%',
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  closeButton: {
    padding: 8,
  },
  rulesContainer: {
    flex: 1,
  },
  ruleSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#C70505',
    marginBottom: 8,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 12,
    marginBottom: 4,
  },
  ruleText: {
    fontSize: 14,
    color: '#ffffff',
    lineHeight: 20,
  },
});

export default MemoryRules; 