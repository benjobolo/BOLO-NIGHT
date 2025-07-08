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

interface PMURulesModalProps {
  visible: boolean;
  onClose: () => void;
}

const PMURules: React.FC<PMURulesModalProps> = ({ visible, onClose }) => {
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
            <Text style={styles.modalTitle}>Règles du PMU</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.rulesContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🏇 Objectif</Text>
              <Text style={styles.ruleText}>
                Pariez sur le cheval (couleur) qui arrivera en premier et faites avancer votre favori dans une course effrénée !
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🎲 Mise en place</Text>
              <Text style={styles.ruleText}>
                • Chaque joueur choisit (ou se voit attribuer) une couleur de cheval (pique, cœur, carreau, trèfle){'\n'}
                • Les cartes sont disposées en ligne pour former la piste de course
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🏁 Déroulement d'une course</Text>
              <Text style={styles.ruleText}>
                1. À chaque tour, une carte est tirée du paquet.{"\n"}
                2. Le cheval correspondant à la couleur de la carte avance d'une case.{"\n"}
                3. Des obstacles (cartes spéciales) peuvent ralentir certains chevaux.
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>💸 Pari et gages</Text>
              <Text style={styles.ruleText}>
                • Avant la course, chaque joueur parie sur le cheval qui, selon lui, va gagner.{"\n"}
                • Si votre cheval gagne, vous pouvez distribuer des gorgées.{"\n"}
                • Si votre cheval perd, vous buvez le nombre de gorgées indiqué par la règle ou le groupe.
              </Text>
            </View>

            <View style={styles.ruleSection}>
              <Text style={styles.sectionTitle}>🏆 Fin de la course</Text>
              <Text style={styles.ruleText}>
                • Le premier cheval à franchir la ligne d'arrivée remporte la course.{"\n"}
                • On peut enchaîner plusieurs courses pour plus de fun !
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
    color: '#e6c200',
    marginBottom: 8,
  },
  ruleText: {
    fontSize: 14,
    color: '#ffffff',
    lineHeight: 20,
  },
});

export default PMURules; 