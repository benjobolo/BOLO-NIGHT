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

interface ChooseNumberRulesModalProps {
  visible: boolean;
  onClose: () => void;
}

const ChooseNumberRulesModal: React.FC<ChooseNumberRulesModalProps> = ({ visible, onClose }) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Règles du "Choisis ton nombre"</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.rulesContainer}>
            <View style={styles.ruleSection}>
            <Text style={styles.ruleText}>
                1. Chaque joueur choisi un nombre entre 31 et 65{'\n'}
                {'\n'}
                2. On ne peut pas choisir un double ou le nombre d'un autre joueur{'\n'}
                {'\n'}
                3. Si un joueur fait son propre nombre :{'\n'}
                    -Tout le monde boit 5 gorgées{'\n'}
                 {'\n'}
                4. Si un joueur fait le nombre d'un autre joueur :{'\n'}
                    -Il boit 3 gorgées{'\n'}
                 {'\n'}
                5. Si un joueur fait un double :{'\n'}
                    -Il distribue à qui il veut le nombre de gorgées du double correspondant{'\n'}
            </Text>
            </View>

            <View style={styles.ruleSection}>
            <Text style={styles.ruleText}>
                Calcul des scores :{'\n'}
                • Les doubles (deux dés identiques) :{'\n'}
              - Double 6 = 6 gorgées{'\n'}
              - Double 5 = 5 gorgées{'\n'}
              - Double 4 = 4 gorgées{'\n'}
              - Double 3 = 3 gorgées{'\n'}
              - Double 2 = 2 gorgées{'\n'}
              - Double 1 = 1 gorgée{'\n'}
                • Les autres scores :{'\n'}
                - Un dé sur 4 et un dé sur 6 = 64{'\n'}
                - Un dé sur 3 et un dé sur 1 = 31{'\n'}
                - Un dé sur 2 et un dé sur 5 = 52{'\n'}
                etc...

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

export default ChooseNumberRulesModal; 