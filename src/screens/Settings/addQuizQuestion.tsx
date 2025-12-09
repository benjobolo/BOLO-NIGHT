import React, { useState } from 'react';
import { Modal, View, Text, TextInput, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, FlatList, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import questionsData from '../../data/questions.json';
// Retirer l'import du Picker natif
// import { Picker } from '@react-native-picker/picker';

interface QuizFormProps {
  visible: boolean;
  onClose: () => void;
}

const QuizForm: React.FC<QuizFormProps> = ({ visible, onClose }) => {
  const [theme, setTheme] = useState('');
  const [question, setQuestion] = useState('');
  const [email, setEmail] = useState('');
  const [answer, setAnswer] = useState('');
  const [drinks, setDrinks] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [loading, setLoading] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);

  // Fonction pour extraire les thèmes uniques (casse conservée)
  const getUniqueThemes = () => {
    const themes = questionsData.map(q => q.theme && q.theme.trim()).filter(Boolean);
    const unique = Array.from(new Set(themes)).sort();
    return [...unique, 'Autre'];
  };
  const uniqueThemes = getUniqueThemes();

  const isSendDisabled = question.trim() === '' || answer.trim() === '' || theme.trim() === '';


  const sendEmail = async () => {
    setLoading(true);
    setStatus('idle');
    const endpoint = 'https://formcarry.com/s/M9mV8oS0rc_'; // Mets ton endpoint ici
  
    const data = {
      type: 'quiz',
      subject: 'Proposition de question - ' + theme,
      theme,
      question,
      answer,
      drinks,
      email,
    };
  
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
  
      const resJson = await response.json();
      console.log('Formcarry response:', response.status, resJson);
  
      if (response.ok) {
        setStatus('success');
        setTheme('');
        setQuestion('');
        setAnswer('');
        setAnswer('');
        setEmail('');
        setTimeout(() => setStatus('idle'), 2000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
    }
    setLoading(false);
  };
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.centeredView}
        >
          <View style={styles.modalView}>
            <View style={styles.header}>
              <Text style={styles.title}>Proposez-nous une question à ajouter pour le jeu de quiz</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            {/* Dropdown custom pour le thème, version superposée et scrollable */}
            <View style={{ zIndex: 100 }}>
              <TouchableOpacity
                style={styles.dropdownButton}
                onPress={() => setThemeDropdownOpen(!themeDropdownOpen)}
                activeOpacity={0.8}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: theme ? '#fff' : '#888' }}>
                    {theme ? theme : 'Choisissez un thème'}
                  </Text>
                  <Ionicons
                    name={themeDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#888"
                    style={{ marginLeft: 8 }}
                  />
                </View>
              </TouchableOpacity>
              {themeDropdownOpen && (
                <View style={styles.dropdownAbsolute}>
                  <ScrollView
                    style={styles.dropdownList}
                    contentContainerStyle={{ flexGrow: 1 }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={true}
                  >
                    {uniqueThemes.map((t) => (
                      <TouchableOpacity
                        key={t}
                        style={[
                          styles.dropdownItem,
                          theme === t && styles.dropdownItemSelected
                        ]}
                        onPress={() => {
                          setTheme(t);
                          setThemeDropdownOpen(false);
                        }}
                      >
                        <Text style={{ color: theme === t ? '#fff' : '#FF9800' }}>{t}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
            <Text style={styles.label}>Question *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Posez votre question ici"
              placeholderTextColor="#888"
              value={question}
              onChangeText={setQuestion}
              multiline
              numberOfLines={4}
              maxLength={500}
            />

            <Text style={styles.label}>Réponse *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Mettez la réponse ici"
              placeholderTextColor="#888"
              value={answer}
              onChangeText={setAnswer}
              multiline
              numberOfLines={4}
              maxLength={500}
            />
            <Text style={styles.label}>Nombre de gorgées en jeu (optionnel)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Nombres de gorgées que vaut la question (selon vous)"
              placeholderTextColor="#888"
              value={drinks}
              onChangeText={setDrinks}
              multiline
              numberOfLines={0}
              maxLength={500}
            />
            <Text style={styles.label}>Adresse mail (optionnel)</Text>
            <TextInput
              style={styles.input}
              placeholder="Votre adresse mail (pour une réponse)"
              placeholderTextColor="#888"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {status === 'success' && (
              <Text style={{ color: 'green', textAlign: 'center', marginBottom: 10 }}>
                Message bien envoyé !
              </Text>
            )}
            {status === 'error' && (
              <Text style={{ color: 'red', textAlign: 'center', marginBottom: 10 }}>
                Une erreur est survenue, réessayez plus tard
              </Text>
            )}
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sendButton, (isSendDisabled || loading) && styles.sendButtonDisabled]}
                disabled={isSendDisabled || loading}
                onPress={sendEmail}
              >
                <Text style={styles.sendButtonText}>
                  {loading ? 'Envoi...' : 'Envoyer'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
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
    width: 400,
    
  },
  centeredView: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  modalView: {
    width: '90%',
    backgroundColor: '#232336',
    borderRadius: 18,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    padding: 4,
    position:'absolute',
    right:-15
  },
  label: {
    color: '#FF9800',
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 4,
    fontSize: 14,
  },
  input: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#333',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 18,
  },
  cancelButton: {
    backgroundColor: '#444',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  sendButton: {
    backgroundColor: '#e62200',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 22,
  },
  sendButtonDisabled: {
    backgroundColor: '#FF9800',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  // Retirer l'import du Picker natif
  // pickerContainer: {
  //   backgroundColor: '#1a1a1a',
  //   borderRadius: 8,
  //   borderWidth: 1,
  //   borderColor: '#333',
  //   marginBottom: 6,
  // },
  // picker: {
  //   color: '#fff',
  //   height: 44,
  //   width: '100%',
  // },
  themeButton: {
    borderWidth: 1,
    borderColor: '#FF9800',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    margin: 4,
    backgroundColor: '#232336',
  },
  themeButtonSelected: {
    backgroundColor: '#FF9800',
    borderColor: '#FF9800',
  },
  dropdownButton: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  dropdownAbsolute: {
    
    top: 48, // Ajuste selon la taille de ton bouton
    left: 0,
    right: 0,
    backgroundColor: '#232336',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    zIndex: 100,
    elevation: 10,
    maxHeight: 200,
    minWidth: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  dropdownList: {
    maxHeight: 200,
    minWidth: 120,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  dropdownItemSelected: {
    backgroundColor: '#FF9800',
  },
});

export default QuizForm;

