import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const PURPLE_GRADIENT = ['#510557', '#000', '#e62200'] as const;
const PURPLE_GRADIENT_START = { x: 0.85, y: 0.85 };
const PURPLE_GRADIENT_END = { x: 0.15, y: 0.15 };

interface PurpleRulesModalProps {
  visible: boolean;
  onClose: () => void;
}

const PurpleRulesModal: React.FC<PurpleRulesModalProps> = ({ visible, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <LinearGradient
          colors={PURPLE_GRADIENT}
          start={PURPLE_GRADIENT_START}
          end={PURPLE_GRADIENT_END}
          style={styles.modalContainer}
        >
          <ScrollView contentContainerStyle={{paddingBottom: 16}}>
            <Text style={styles.title}>Règles du Purple</Text>
            <Text style={styles.sectionTitle}>But du jeu</Text>
            <Text style={styles.text}>
              Accumulez des gorgées en devinant la couleur des cartes, et passez la "bombe" au bon moment pour éviter de tout perdre !
            </Text>
            <Text style={styles.sectionTitle}>Déroulement d'un tour</Text>
            <Text style={styles.text}>
              1. À votre tour, choisissez :
            </Text>
            <Text style={styles.bullet}>• <Text style={styles.boldBlack}>Noir</Text> : devinez que la prochaine carte sera noire (pique ou trèfle).</Text>
            <Text style={styles.bullet}>• <Text style={styles.boldRed}>Rouge</Text> : devinez que la prochaine carte sera rouge (cœur ou carreau).</Text>
            <Text style={styles.bullet}>• <Text style={styles.boldPurple}>Purple</Text> : tentez le risque ! Deux cartes sont tirées : il faut qu'elles soient de couleurs différentes.</Text>
            <Text style={styles.sectionTitle}>Résultat</Text>
            <Text style={styles.text}>
              • Si vous avez raison, vous accumulez 1 gorgée (2 si Purple) et pouvez continuer ou passer au joueur suivant (si le seuil est atteint).
              {'\n'}• Si vous vous trompez, vous buvez toutes les gorgées accumulées et vous devez recommencer.
            </Text>
            <Text style={styles.sectionTitle}>Passage de tour</Text>
            <Text style={styles.text}>
              • Vous ne pouvez passer que si vous avez accumulé au moins le nombre de gorgées défini en début de partie.
              {'\n'}• Les gorgées continuent de s'accumuler d'un joueur à l'autre tant qu'il n'y a pas d'erreur !
            </Text>
            <Text style={styles.sectionTitle}>Conseils</Text>
            <Text style={styles.text}>
              • Plus vous prenez de risques, plus la "bombe" grossit... mais attention à ne pas exploser !
              {'\n'}• Le Purple est le choix le plus risqué, mais il rapporte plus !
            </Text>
          </ScrollView>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Fermer</Text>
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
    maxHeight: '85%',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    color: '#e62200',
    fontWeight: 'bold',
    marginTop: 14,
    marginBottom: 4,
  },
  text: {
    color: '#fff',
    fontSize: 15,
    marginBottom: 6,
    textAlign: 'left',
  },
  bullet: {
    color: '#fff',
    fontSize: 15,
    marginLeft: 8,
    marginBottom: 2,
  },
  
  bold: {
    fontWeight: 'bold',
    color: '#e62200',
  },
  boldBlack: {
    fontWeight: 'bold',
    color: '#000',
  },
  boldRed: {
    fontWeight: 'bold',
    color: '#e62200',
  },
  boldPurple: {
    fontWeight: 'bold',
    color: '#510557',
  },
  closeBtn: {
    backgroundColor: '#e62200',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginTop: 18,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  closeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default PurpleRulesModal; 