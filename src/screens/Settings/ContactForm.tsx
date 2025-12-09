import React, { useState } from 'react';
import { Modal, View, Text, TextInput, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ContactFormProps {
  visible: boolean;
  onClose: () => void;
}

const ContactForm: React.FC<ContactFormProps> = ({ visible, onClose }) => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [loading, setLoading] = useState(false);

  const isSendDisabled = subject.trim() === '' || message.trim() === '';


  const sendEmail = async () => {
    setLoading(true);
    setStatus('idle');
    const endpoint = 'https://formcarry.com/s/M9mV8oS0rc_'; // Mets ton endpoint ici
  
    const data = {
      type: 'contact',
      subject: 'Contactez nous : ' + subject,
      message,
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
        setSubject('');
        setMessage('');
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
              <Text style={styles.title}>Contactez-nous</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>Sujet *</Text>
            <TextInput
              style={styles.input}
              placeholder="Sujet du message"
              placeholderTextColor="#888"
              value={subject}
              onChangeText={setSubject}
              maxLength={60}
            />
            <Text style={styles.label}>Message *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Votre message..."
              placeholderTextColor="#888"
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={4}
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
  },
  label: {
    color: '#e62200',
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
    backgroundColor: '#a13a2a',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default ContactForm;
