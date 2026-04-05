import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ScrollView, Platform, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { getTugasByUserId } from '../services/tugasService';

const windowWidth = Dimensions.get('window').width;

const Tugas = () => {
    const navigation = useNavigation();
    const { user, isAuthenticated } = useAuth();
    const [tugasList, setTugasList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const getToday = () => {
        const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const bulan = [
            'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ];
        const today = new Date();
        const namaHari = hari[today.getDay()];
        const tanggal = today.getDate();
        const namaBulan = bulan[today.getMonth()];
        const tahun = today.getFullYear();

        return `${namaHari}, ${tanggal} ${namaBulan} ${tahun}`;
    };

    const fitur = [
        { label: 'Info Keberangkatan', icon: 'airplane-outline', screen: 'keberangkatan' },
        { label: 'Info Kepulangan', icon: 'return-down-back-outline', screen: 'kepulangan' },
        { label: 'Kredensi Peserta', icon: 'person-circle-outline', screen: 'kredensi' },
    ];

    useEffect(() => {
        console.log('useEffect triggered, user:', user);
        console.log('isAuthenticated:', isAuthenticated());
        loadTugas();
    }, [user]);

    const loadTugas = async () => {
        console.log('loadTugas called');
        console.log('User object:', user);
        console.log('isAuthenticated result:', isAuthenticated());
        
        if (!isAuthenticated() || !user) {
            console.log('User not authenticated or user is null');
            setError('User tidak terautentikasi');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            console.log('Fetching tugas for user ID:', user.id);
            const tugas = await getTugasByUserId(user.id);
            console.log('Fetched tugas data:', tugas);
            console.log('Tugas array length:', tugas?.length);
            setTugasList(tugas);
        } catch (err) {
            console.error('Error loading tugas:', err);
            setError(err.message);
            Alert.alert('Error', err.message);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Tidak ada tanggal';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return '#28a745';
            case 'in_progress':
                return '#ffc107';
            case 'pending':
                return '#6c757d';
            default:
                return '#007bff';
        }
    };

    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return 'checkmark-circle';
            case 'in_progress':
                return 'time';
            case 'pending':
                return 'ellipse';
            default:
                return 'document';
        }
    };

    const renderTugasItem = (tugas, index) => (
        <View key={index} style={styles.tugasItem}>
            <View style={styles.tugasHeader}>
                <Ionicons 
                    name={getStatusIcon(tugas.status)} 
                    size={24} 
                    color={getStatusColor(tugas.status)} 
                    style={styles.statusIcon} 
                />
                <View style={styles.tugasContent}>
                    <Text style={styles.tugasTitle}>{tugas.title}</Text>
                    <Text style={styles.tugasStatus}>Status: {tugas.status || 'Tidak diketahui'}</Text>
                    <Text style={styles.tugasDueDate}>Deadline: {formatDate(tugas.due_date)}</Text>
                </View>
            </View>
        </View>
    );

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.dateText}>{getToday()}</Text>

            <Text style={styles.sectionTitle}>Tugas</Text>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#0077b6" />
                    <Text style={styles.loadingText}>Memuat tugas...</Text>
                </View>
            ) : error ? (
                <View style={styles.errorContainer}>
                    <Ionicons name="warning" size={48} color="#dc3545" />
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity style={styles.retryButton} onPress={loadTugas}>
                        <Text style={styles.retryButtonText}>Coba Lagi</Text>
                    </TouchableOpacity>
                </View>
            ) : tugasList.length > 0 ? (
                tugasList.map((tugas, index) => renderTugasItem(tugas, index))
            ) : (
                <View style={styles.emptyContainer}>
                    <Ionicons name="document-outline" size={48} color="#6c757d" />
                    <Text style={styles.emptyText}>Tidak ada tugas tersedia</Text>
                    <Text style={styles.debugText}>Debug Info:</Text>
                    <Text style={styles.debugText}>User: {user ? user.id : 'null'}</Text>
                    <Text style={styles.debugText}>Authenticated: {isAuthenticated() ? 'Yes' : 'No'}</Text>
                    <Text style={styles.debugText}>Tugas Length: {tugasList?.length || 0}</Text>
                </View>
            )}

            <Text style={styles.sectionTitle}>Menu</Text>
            {fitur.map((item, index) => (
                <TouchableOpacity
                    key={index}
                    style={styles.taskItem}
                    onPress={() => navigation.navigate(item.screen)}
                >
                    <Ionicons name={item.icon} size={24} color="#0077b6" style={{ marginRight: 10 }} />
                    <Text style={styles.taskText}>{item.label}</Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    );
};

export default Tugas;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        paddingTop: Platform.OS === 'android' ? 50 : 20,
        backgroundColor: '#fff',
    },
    dateText: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 20,
        textAlign: 'center',
        color: '#333',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#0077b6',
    },
    taskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 8,
        backgroundColor: '#f1f9ff',
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#d0e8f2',
    },
    taskText: {
        fontSize: 16,
        color: '#333',
    },
    loadingContainer: {
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
    errorContainer: {
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        marginTop: 10,
        fontSize: 16,
        color: '#dc3545',
        textAlign: 'center',
    },
    retryButton: {
        marginTop: 15,
        backgroundColor: '#0077b6',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        padding: 20,
    },
    emptyText: {
        marginTop: 10,
        fontSize: 16,
        color: '#6c757d',
        textAlign: 'center',
    },
    tugasItem: {
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        marginBottom: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    tugasHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    statusIcon: {
        marginRight: 12,
        marginTop: 2,
    },
    tugasContent: {
        flex: 1,
    },
    tugasTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 5,
    },
    tugasStatus: {
        fontSize: 14,
        color: '#666',
        marginBottom: 3,
        textTransform: 'capitalize',
    },
    tugasDueDate: {
        fontSize: 14,
        color: '#666',
    },
    debugText: {
        fontSize: 12,
        color: '#999',
        marginTop: 5,
        textAlign: 'center',
    },
});
