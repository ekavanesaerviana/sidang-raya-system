import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import pb from '../services/pb';
import { OfflineAbsenService } from '../services/offlineAbsenService';
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get('window');
const SCAN_AREA_SIZE = width * 0.7;

export default function Absen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');

  useEffect(() => {
    initializeAbsen();
  }, []);

  const initializeAbsen = async () => {
    try {
      // Request camera permission
      const { status } = await Camera.requestCameraPermissionsAsync();
      console.log("Status Kamera: ", status === 'granted');
      setHasPermission(status === 'granted');

      // Check online status
      const online = await OfflineAbsenService.isOnline();
      setIsOnline(online);

      // Always sync QR data when online to get latest data
      if (online) {
        setSyncStatus('Memperbarui data QR...');
        const syncResult = await OfflineAbsenService.syncQRData();
        if (syncResult.success) {
          setSyncStatus(`Data QR diperbarui (${syncResult.count} item)`);
        } else {
          setSyncStatus('Gagal memperbarui data QR');
          console.error('Failed to sync QR data:', syncResult.error);
        }

        // Try to sync offline attendance
        const syncAttendanceResult = await OfflineAbsenService.syncOfflineAttendance();
        if (syncAttendanceResult.success && syncAttendanceResult.syncedCount > 0) {
          setSyncStatus(prev => prev + ` | ${syncAttendanceResult.message}`);
        }
      } else {
        setSyncStatus('Mode offline - menggunakan data lokal');
      }
    } catch (error) {
      console.error('Error initializing absen:', error);
      setSyncStatus('Terjadi kesalahan saat inisialisasi');
    } finally {
      setLoading(false);
      // Clear sync status after 3 seconds
      setTimeout(() => setSyncStatus(''), 3000);
    }
  };

  const onSuccess = async ({ data }) => {
    setScanned(true);

    if (!user) {
      Alert.alert('Error', 'Anda belum login.');
      return;
    }

    try {
      console.log('QR Code scanned:', data);

      // Validate QR code offline
      const validation = await OfflineAbsenService.validateQRCode(data);

      if (!validation.valid) {
        Alert.alert('QR Code Tidak Valid', validation.message);
        return;
      }

      // Save attendance offline
      const saveResult = await OfflineAbsenService.saveAttendanceOffline(user.id, user.name, validation.qrData);

      if (saveResult.success) {
        Alert.alert(
          'Absensi Berhasil!',
          `Lokasi: ${validation.qrData.lokasi}\n` +
          `Waktu: ${saveResult.data.jam_absen}\n` +
          `${isOnline ? 'Data tersimpan online' : 'Data tersimpan offline (akan disinkronisasi saat online)'}`
        );

        // Try to sync immediately if online
        if (isOnline) {
          try {
            await OfflineAbsenService.syncOfflineAttendance();
          } catch (syncError) {
            console.log('Sync error (non-critical):', syncError);
          }
        }
      } else {
        Alert.alert('Error', saveResult.message || 'Gagal menyimpan absensi');
      }
    } catch (error) {
      console.error('Error processing QR code:', error);
      Alert.alert('Error', 'Terjadi kesalahan saat memproses QR code');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#003366" />
        <Text style={styles.loadingText}>Mempersiapkan absensi...</Text>
        {syncStatus ? <Text style={styles.syncStatus}>{syncStatus}</Text> : null}
      </View>
    );
  }

  if (hasPermission === null) {
    return <Text style={styles.status}>Meminta izin kamera…</Text>;
  }
  if (hasPermission === false) {
    return <Text style={styles.status}>Tidak ada akses kamera.</Text>;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Absensi QR</Text>
        <View style={styles.statusIndicator}>
          <Feather
            name={isOnline ? 'wifi' : 'wifi-off'}
            size={16}
            color={isOnline ? '#22c55e' : '#ef4444'}
          />
          <Text style={[styles.statusText, { color: isOnline ? '#22c55e' : '#ef4444' }]}>
            {isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>
      <Text style={styles.instruction}>Arahkan QR code ke area kotak di bawah</Text>
      {syncStatus ? <Text style={styles.syncStatus}>{syncStatus}</Text> : null}

      <View style={styles.cameraContainer}>
        <CameraView
          onBarcodeScanned={scanned ? undefined : onSuccess}
          style={StyleSheet.absoluteFillObject}
          barCodeScannerSettings={{
            barCodeTypes: [
              'aztec',
              'ean13',
              'ean8',
              'qr',
              'pdf417',
              'upc_e',
              'datamatrix',
              'code39',
              'code93',
              'itf14',
              'codabar',
              'code128',
              'upc_a',
            ],
          }}
        />
      </View>

      {scanned ? (
        <TouchableOpacity
          style={[styles.button, styles.rescan]}
          onPress={() => setScanned(false)}
        >
          <Text style={styles.buttonText}>Scan Lagi</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.button, styles.cancel]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Batal</Text>
        </TouchableOpacity>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingTop: Platform.OS === 'android' ? 50 : 80,
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  syncStatus: {
    fontSize: 14,
    color: '#22c55e',
    marginTop: 8,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 32,
    marginBottom: 8,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  instruction: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  cameraContainer: {
    width: SCAN_AREA_SIZE,
    height: SCAN_AREA_SIZE,
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  scanArea: {
    width: SCAN_AREA_SIZE * 0.8,
    height: SCAN_AREA_SIZE * 0.8,
    borderWidth: 2,
    borderColor: '#0f0',
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  button: {
    width: width * 0.6,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  rescan: {
    backgroundColor: '#2563EB',
  },
  cancel: {
    backgroundColor: '#B0B0B0',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  status: {
    flex: 1,
    textAlign: 'center',
    marginTop: 50,
    fontSize: 18,
  },
});
