import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface MayaRulesModalProps {
  visible: boolean;
  onClose: () => void;
}

const MayaRulesModal: React.FC<MayaRulesModalProps> = ({ visible, onClose }) => {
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
            <Text style={styles.modalTitle}>Règles du Maya</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.rulesContainer}>
            <View style={styles.ruleSection}>
            <Text style={styles.ruleText}>
                1. Chaque joueur lance 2 dés de 1 à 3 fois{'\n'}
                2. Le but est d'obtenir le meilleur score possible{'\n'}
                3. Le perdant boit le nombre de gorgées correspondant aux scores des autres joueurs{'\n'}
                4. 10 gorgées = 1 cul sec
            </Text>
            </View>

            <View style={styles.ruleSection}>
            <Text style={styles.ruleText}>
                Ordre des scores :{'\n'}
                • 21 = Meilleur score (cul sec){'\n'}
                • Les doubles (deux dés identiques) :{'\n'}
              - Double 6 = 6 gorgées{'\n'}
              - Double 5 = 5 gorgées{'\n'}
              - Double 4 = 4 gorgées{'\n'}
              - Double 3 = 3 gorgées{'\n'}
              - Double 2 = 2 gorgées{'\n'}
              - Double 1 = 1 gorgée{'\n'}
                • Les autres scores :{'\n'}
                - 65 {'>'} 53 {'>'} 31 etc.
            </Text>
            </View>

            <View style={styles.ruleSection}>
            <Text style={styles.ruleText}>
                En cas d'égalité :{'\n'}
                • Les joueurs à égalité relancent un dé chacun{'\n'}
                • Le plus petit score boit{'\n'}
                • Si égalité à nouveau, on relance jusqu'à avoir un perdant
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
  },
  modalTitle: {
    fontSize: 20,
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
    padding: 8,
    marginBottom: 16,
  },
  ruleText: {
    fontSize: 16,
    color: '#ffffff',
    lineHeight: 24,
  },
});

export default MayaRulesModal; 