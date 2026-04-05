import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import pb from '../services/pb';
import { useAuth } from '../contexts/AuthContext';

export default function GenerateQR() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [lokasi, setLokasi] = useState('');
  const [jam, setJam] = useState('');
  const [loading, setLoading] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [generatedId, setGeneratedId] = useState(null);

  useEffect(() => {
    if (!user) {
      Alert.alert('Error', 'Anda belum login.');
      navigation.goBack();
    }
  }, [user]);

  const validateInput = () => {
    if (!lokasi.trim()) {
      Alert.alert('Error', 'Lokasi tidak boleh kosong');
      return false;
    }
    if (!jam.trim()) {
      Alert.alert('Error', 'Jam tidak boleh kosong');
      return false;
    }
    
    // Validate time format
    const timeRegex = /^(\d{1,2}):(\d{2})(-\d{1,2}:\d{2})?$/;
    if (!timeRegex.test(jam.trim())) {
      Alert.alert(
        'Format Jam Salah', 
        'Format jam harus seperti:\n• 08:00 (jam tunggal)\n• 08:00-17:00 (rentang waktu)'
      );
      return false;
    }

    return true;
  };

  const generateQR = async () => {
    if (!validateInput()) return;

    setLoading(true);
    try {
      // Create new absen_qr record
      const record = await pb.collection('absen_qr').create({
        lokasi: lokasi.trim(),
        jam: jam.trim(),
      });

      // Set the generated data
      setGeneratedId(record.id);
      setQrData({
        id: record.id,
        lokasi: lokasi.trim(),
        jam: jam.trim(),
        created: record.created,
      });

      Alert.alert(
        'QR Code Berhasil Dibuat!',
        `Lokasi: ${lokasi.trim()}\nJam: ${jam.trim()}\nID: ${record.id}`
      );
    } catch (error) {
      console.error('Error generating QR:', error);
      Alert.alert('Error', 'Gagal membuat QR Code. Pastikan koneksi internet stabil.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setLokasi('');
    setJam('');
    setQrData(null);
    setGeneratedId(null);
  };

  const generateAnother = () => {
    Alert.alert(
      'Buat QR Baru',
      'Apakah Anda ingin membuat QR code baru?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Ya', onPress: resetForm }
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Feather name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.title}>Generate QR Code</Text>
          <View style={styles.placeholder} />
        </View>

        {!qrData ? (
          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Lokasi Absensi</Text>
              <TextInput
                style={styles.input}
                value={lokasi}
                onChangeText={setLokasi}
                placeholder="Masukkan lokasi (contoh: Kantor Pusat)"
                placeholderTextColor="#999"
                multiline
                numberOfLines={2}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Jam Absensi</Text>
              <TextInput
                style={styles.input}
                value={jam}
                onChangeText={setJam}
                placeholder="Contoh: 08:00 atau 08:00-17:00"
                placeholderTextColor="#999"
              />
              <Text style={styles.helpText}>
                Format: 08:00 (jam tunggal) atau 08:00-17:00 (rentang waktu)
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.generateButton, loading && styles.buttonDisabled]}
              onPress={generateQR}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <Feather name="settings" size={20} color="#FFF" />
                  <Text style={styles.buttonText}>Generate QR Code</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.qrContainer}>
            <View style={styles.qrCodeWrapper}>
              <QRCode
                value={generatedId}
                size={200}
                color="#003366"
                backgroundColor="white"
              />
            </View>
            
            <View style={styles.infoContainer}>
              <Text style={styles.infoTitle}>Informasi QR Code</Text>
              <View style={styles.infoRow}>
                <Feather name="map-pin" size={16} color="#666" />
                <Text style={styles.infoText}>{qrData.lokasi}</Text>
              </View>
              <View style={styles.infoRow}>
                <Feather name="clock" size={16} color="#666" />
                <Text style={styles.infoText}>{qrData.jam}</Text>
              </View>
              <View style={styles.infoRow}>
                <Feather name="hash" size={16} color="#666" />
                <Text style={styles.infoText}>{qrData.id}</Text>
              </View>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.newQrButton]}
                onPress={generateAnother}
              >
                <Feather name="plus" size={20} color="#FFF" />
                <Text style={styles.buttonText}>Buat QR Baru</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.doneButton]}
                onPress={() => navigation.goBack()}
              >
                <Feather name="check" size={20} color="#FFF" />
                <Text style={styles.buttonText}>Selesai</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: Platform.OS === 'android' ? 50 : 80,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  formContainer: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E1E5E9',
    minHeight: 56,
  },
  helpText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  generateButton: {
    backgroundColor: '#003366',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  buttonDisabled: {
    backgroundColor: '#B0B0B0',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  qrContainer: {
    flex: 1,
    alignItems: 'center',
  },
  qrCodeWrapper: {
    backgroundColor: '#FFF',
    padding: 24,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginBottom: 24,
  },
  infoContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  actionButtons: {
    width: '100%',
    gap: 12,
  },
  actionButton: {
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  newQrButton: {
    backgroundColor: '#2563EB',
  },
  doneButton: {
    backgroundColor: '#22C55E',
  },
});