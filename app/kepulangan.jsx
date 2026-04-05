import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Image,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { WebView } from 'react-native-webview';
import * as IntentLauncher from 'expo-intent-launcher';
import pb from '../services/pb';
// import * as Linking from 'expo-linking';

const buildPdfHtml = (base64) => `
<!doctype html><html><head>
  <meta name=viewport content="width=device-width,initial-scale=1" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  <style>html,body{margin:0;height:100%}canvas{width:100%;height:auto}</style>
</head><body>
  <canvas id="cv"></canvas>
  <script>
    const raw = atob("${base64}");
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    pdfjsLib.getDocument({data: raw}).promise
      .then(pdf => pdf.getPage(1))
      .then(page => {
        const vp = page.getViewport({scale:1.2});
        const cv = document.getElementById('cv');
        cv.width  = vp.width;
        cv.height = vp.height;
        return page.render({canvasContext:cv.getContext('2d'), viewport:vp}).promise;
      });
  </script>
</body></html>`;

const Kepulangan = () => {
    const navigation = useNavigation();  
    const [kepulangan, setKepulangan] = useState('');
    const [transportasi, setTransportasi] = useState('');
    const [tanggalWaktu, setTanggalWaktu] = useState('');
    const [preview, setPreview]             = useState(null);
    const [loading, setLoading]             = useState(false);

    const handleUpload = async () => {
        try {
        const res = await DocumentPicker.getDocumentAsync({
            type: ['image/*', 'application/pdf'],
            copyToCacheDirectory: true,
        });
        if (res.canceled) return;

        const asset    = res.assets[0];
        const mimeType = asset.mimeType ?? '';

        /* ---------- IMAGES (always OK) */
        if (mimeType.startsWith('image/')) {
            setPreview({ uri: asset.uri,  mime: mimeType });
            return;
        }

        /* ---------- PDF on iOS (WebView can handle file://) */
        if (mimeType === 'application/pdf' && Platform.OS === 'ios') {
            setPreview({ uri: asset.uri,  mime: mimeType });
            return;
        }

        /* ---------- PDF on Android – inline with pdf.js */
        if (mimeType === 'application/pdf' && Platform.OS === 'android') {
            setLoading(true);
            const b64 = await FileSystem.readAsStringAsync(asset.uri, {
            encoding: FileSystem.EncodingType.Base64,
            });
            setPreview({ uri: asset.uri, html: buildPdfHtml(b64), mime: mimeType });
            setLoading(false);
            return;
        }

        /* ---------- fallback – open externally */
        const contentUri = await FileSystem.getContentUriAsync(asset.uri);
        await IntentLauncher.startActivityAsync(
            'android.intent.action.VIEW',
            { data: contentUri, flags: 1, type: mimeType }   // FLAG_GRANT_READ_URI_PERMISSION
        );
        } catch (err) {
        console.warn('Upload failed', err);
        Alert.alert('Oops', 'Gagal memuat file');
        setLoading(false);
        }
    };

    const handleBack = () => {
        navigation.goBack();
    };

    const renderPreview = () => {
        if (loading) return <ActivityIndicator style={styles.spinner} />;

        if (!preview) return null;

        /* images */
        if (preview.mime.startsWith('image/')) {
        return (
            <Image
            source={{ uri: preview.uri }}
            style={styles.imagePreview}
            resizeMode="contain"
            />
        );
        }

        /* iOS-PDF (file://) or Android inline html */
        if (preview.mime === 'application/pdf') {
        const source = preview.html
            ? { html: preview.html }
            : { uri: preview.uri };

        return (
            <View style={styles.pdfPreview}>
            <WebView
                originWhitelist={['*']}
                source={source}
                javaScriptEnabled
                scalesPageToFit
            />
            </View>
        );
        }

        /* unknown */
        return (
        <Text style={styles.unsupported}>
            Format&nbsp;file&nbsp;tidak&nbsp;didukung
        </Text>
        );
    };

    // Function to format datetime string to ISO format
    const formatDateTimeForPocketBase = (dateTimeString) => {
        try {
            // Parse the input format "YYYY-MM-DD HH:MM" or "YYYY-MM-DD HH:MM:SS"
            const [datePart, timePart] = dateTimeString.split(' ');
            if (!datePart || !timePart) {
                throw new Error('Invalid date format');
            }
            
            // Create a Date object
            const dateTime = new Date(`${datePart}T${timePart}`);
            
            // Check if the date is valid
            if (isNaN(dateTime.getTime())) {
                throw new Error('Invalid date');
            }
            
            // Return ISO string
            return dateTime.toISOString();
        } catch (error) {
            console.error('Date formatting error:', error);
            return null;
        }
    };

    const handleSubmit = async () => {
        if (!kepulangan || !transportasi || !tanggalWaktu || !preview) {
            return Alert.alert('Error', 'Harap lengkapi semua data kepulangan peserta.');
        }
        
        // Ensure user is logged in
        const user = pb.authStore.isValid ? pb.authStore.model : null;
        
        if (!user) {
            return Alert.alert('Error', 'Anda belum login.');
        }

        // Format the datetime for PocketBase
        const formattedDateTime = formatDateTimeForPocketBase(tanggalWaktu);
        if (!formattedDateTime) {
            return Alert.alert('Error', 'Format tanggal dan waktu tidak valid. Gunakan format: YYYY-MM-DD HH:MM');
        }
        
        try {
            // Build FormData for multipart upload
            const formData = new FormData();
            formData.append('user', user.id);
            formData.append('kepulangan', kepulangan);
            formData.append('tanggal_waktu', formattedDateTime);
            formData.append('transportasi', transportasi);
            
            // If a ticket file was selected, attach it under the field name 'ticket'
            if (preview?.uri) {
            let uri  = preview.uri;
            if (!uri.startsWith('file://')) {
                uri = 'file://' + uri;
            }
            const name = uri.split('/').pop();
            formData.append('ticket', {
                uri,
                name,
                type: preview.mime,      // e.g. 'image/jpeg' or 'application/pdf'
            });
            }

            


            // Send FormData to your PocketBase collection
            await pb.collection('kepulangan').create(formData);

            Alert.alert('Sukses', 'Data kepulangan berhasil disimpan.');
            
        } catch (err) {
            console.error('PocketBase create error:', err);
            Alert.alert('Error', `Gagal menyimpan data: ${err.message}`);
        }
    };


    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
        >
            <ScrollView contentContainerStyle={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#333" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>INFO KEPULANGAN</Text>
                </View>

                {/* Input Field */}
                <View style={styles.card}>
                    <Text style={styles.label}>Kepulangan</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Contoh: Makassar"
                        value={kepulangan}
                        onChangeText={setKepulangan}
                    />

                    <Text style={styles.label}>Jenis Transportasi</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Contoh: Pesawat, Kapal, Kereta"
                        value={transportasi}
                        onChangeText={setTransportasi}
                    />

                    <Text style={styles.label}>Tanggal & Waktu</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Format: YYYY-MM-DD HH:MM (contoh: 2025-06-12 14:00)"
                        value={tanggalWaktu}
                        onChangeText={setTanggalWaktu}
                    />
                </View>

                {/* Upload Ticket */}
                <Text style={styles.uploadLabel}>UPLOAD TIKET KEPULANGAN</Text>
                <TouchableOpacity style={styles.uploadCard} onPress={handleUpload}>
                    <Ionicons name="cloud-upload-outline" size={36} color="#007AFF" />
                    <Text style={styles.uploadText}>Pilih File Tiket</Text>
                </TouchableOpacity>

                {renderPreview()}

                {/* Simpan */}
                <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                    <Text style={styles.buttonText}>Simpan</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default Kepulangan;

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: '#F3F4F6',
        flexGrow: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
    },
    backButton: {
        marginRight: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        backgroundColor: '#E5E7EB',
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 10,
        flex: 1,
        textAlign: 'center',
        color: '#111827',
    },
    card: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 15,
        marginBottom: 30,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
        elevation: 4,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 6,
        color: '#374151',
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 16,
        fontSize: 15,
        color: '#111827',
    },
    button: {
        backgroundColor: '#007BFF',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 6,
        elevation: 3,
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    uploadLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 12,
    },
    uploadCard: {
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        paddingVertical: 20,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 8,
        elevation: 2,
    },
    uploadText: {
        marginTop: 10,
        color: '#007AFF',
        fontWeight: '600',
        fontSize: 14,
    },
    imagePreview: { width: '100%', height: 260, marginTop: 20, borderRadius: 8 },
    pdfPreview:   { height: 400, marginTop: 20, borderRadius: 8, overflow: 'hidden' },
    unsupported:  { marginTop: 20, textAlign: 'center', color: '#EF4444' },
    spinner:      { marginTop: 20 },
});
