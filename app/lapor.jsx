// pages/lapor.jsx

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Dimensions,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/core'
import pb from '../services/pb';

const windowWidth = Dimensions.get('window').width;

const Lapor = () => {
    const [judul, setJudul] = useState('');
    const [isi, setIsi] = useState('');
    const navigation = useNavigation();

    const getFormattedDate = () => {
        const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        const now = new Date();
        const dayName = days[now.getDay()];
        const date = now.getDate();
        const monthName = months[now.getMonth()];
        const year = now.getFullYear();

        return `${dayName}, ${date} ${monthName} ${year}`;
    };

    const handleSubmit = async () => {
        if (!judul.trim() || !isi.trim()) {
            Alert.alert('Peringatan', 'Semua bidang harus diisi!');
            return;
        }

        const user = pb.authStore.isValid ? pb.authStore.model : null;
        
        if (!user) {
            return Alert.alert('Error', 'Anda belum login.');
        }

        try {
            // Build FormData for multipart upload
            const formData = new FormData();
            formData.append('judul', judul);
            formData.append('isi', isi);
        
            // Send FormData to your PocketBase collection
            await pb.collection('laporan').create(formData);

            Alert.alert('Sukses', 'Data laporan berhasil disimpan.');
            
        } catch (err) {
            console.error('PocketBase create error:', err);
            Alert.alert('Error', `Gagal menyimpan data: ${err.message}`);
        }

        // Kirim data ke backend (contoh: PocketBase)
        console.log('Judul:', judul);
        console.log('Isi:', isi);

        Alert.alert('Sukses', 'Laporan berhasil dibuat!');
        setJudul('');
        setIsi('');
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <View style={styles.header}>
                <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.backBtn}
                >
                <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
                </TouchableOpacity>
                <Text style={styles.title}>Form Laporan</Text>
            </View>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.dateText}>{getFormattedDate()}</Text>

                <Text style={styles.label}>Judul Laporan</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Masukkan judul laporan"
                    value={judul}
                    onChangeText={setJudul}
                />

                <Text style={styles.label}>Isi Laporan</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Tulis isi laporan Anda di sini"
                    value={isi}
                    onChangeText={setIsi}
                    multiline
                    numberOfLines={6}
                />

                <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                    <Text style={styles.buttonText}>Kirim Laporan</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default Lapor;

const styles = StyleSheet.create({
    header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0F172A',
  },
  backBtn: {
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
  },
    container: {
        flexGrow: 1,
        padding: 20,
        paddingTop: Platform.OS === 'android' ? 50 : 20,
        backgroundColor: '#fff',
    },
    dateText: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 20,
        color: '#333',
        textAlign: 'center',
    },
    label: {
        fontSize: 16,
        marginBottom: 8,
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
        marginBottom: 16,
    },
    textArea: {
        height: 120,
        textAlignVertical: 'top',
    },
    button: {
        backgroundColor: '#0077b6',
        paddingVertical: 14,
        alignItems: 'center',
        borderRadius: 6,
        marginTop: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
