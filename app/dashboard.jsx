import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { format } from 'date-fns'; // Import date-fns to format the date
import { id as localeId } from 'date-fns/locale'; // Indonesian locale
import Navbar from '../components/navbar';
import { useAuth } from '../contexts/AuthContext';
import { getTugasByUserId, getTugasByUserIdAndDate } from '../services/tugasService';
import { getKeberangkatanByUserAndDate, getKepulanganByUserAndDate } from '../services/acaraService';
import { logout, testConnection } from '../services/authService';

const Dashboard = () => {
  const navigation = useNavigation();
  const router = useRouter();
  const route = useRoute();
  const currentRoute = route?.name || 'dashboard';
  const currentDate = format(new Date(), 'dd MMMM yyyy', { locale: localeId });
  const { user, updateAuthState, isAuthenticated, isLoading: authLoading } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [todayTasks, setTodayTasks] = useState([]);
  const [todayKeberangkatan, setTodayKeberangkatan] = useState([]);
  const [todayKepulangan, setTodayKepulangan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [isOffline, setIsOffline] = useState(false);
  const participants = [];

  // Refresh data every time the screen is focused
  useFocusEffect(
    useCallback(() => {
      // Don't fetch data if auth is still loading
      if (authLoading) {
        console.log('Auth still loading, skipping data fetch');
        return;
      }
      
      if (user?.id && isAuthenticated()) {
        console.log('Fetching data for authenticated user:', user.id);
        // Try to fetch data but don't fail if connection issues
        fetchTasks().catch((error) => {
          // Don't log expected connection errors
          setError(error.message);
          setLoading(false);
        });
      } else {
        console.log('No authenticated user, clearing data');
        // Clear data when no user
        setTasks([]);
        setTodayTasks([]);
        setTodayKeberangkatan([]);
        setTodayKepulangan([]);
        setLoading(false);
      }
    }, [user, authLoading])
  );

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Double check authentication before fetching
      if (!user?.id || !isAuthenticated()) {
        console.log('User not authenticated, skipping data fetch');
        setLoading(false);
        return;
      }
      
      // Test connection first
      const isConnected = await testConnection();
      if (!isConnected) {
        setIsOffline(true);
        throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet atau status server.');
      }
      setIsOffline(false);
      
      const today = new Date();
      
      // Fetch all tasks for the user
      const allTasks = await getTugasByUserId(user.id);
      setTasks(allTasks);
      
      // Fetch today's tasks
      const todayTasksData = await getTugasByUserIdAndDate(user.id, today);
      setTodayTasks(todayTasksData);
      
      // Fetch today's keberangkatan data
      const todayKeberangkatanData = await getKeberangkatanByUserAndDate(user.id, today);
      setTodayKeberangkatan(todayKeberangkatanData);
      
      // Fetch today's kepulangan data
      const todayKepulanganData = await getKepulanganByUserAndDate(user.id, today);
      setTodayKepulangan(todayKepulanganData);
      
    } catch (err) {
      // Only log unexpected errors, not connection issues
      if (!err.message.includes('terhubung ke server')) {
        console.error('Error fetching data:', err);
      }
      setError(err.message);
      
      // If authentication error, logout and redirect
      if (err.message.includes('terautentikasi') || err.message.includes('login')) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  // Pull-to-refresh function
  const onRefresh = useCallback(async () => {
    if (user?.id) {
      setRefreshing(true);
      try {
        await fetchTasks();
      } finally {
        setRefreshing(false);
      }
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      updateAuthState();
      router.replace('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Menunggu';
      case 'in_progress':
        return 'Dalam Proses';
      case 'completed':
        return 'Selesai';
      case 'overdue':
        return 'Terlambat';
      default:
        return 'Tidak Diketahui';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#FFA500';
      case 'in_progress':
        return '#0077b6';
      case 'completed':
        return '#28a745';
      case 'overdue':
        return '#dc3545';
      default:
        return '#666';
    }
  };

  // Show loading while auth is initializing
  if (authLoading) {
    return (
      <View style={[styles.wrapper, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#003366" />
        <Text style={{ marginTop: 10, color: '#666' }}>Memuat...</Text>
      </View>
    );
  }

  // Redirect to index if not authenticated
  if (!isAuthenticated() || !user) {
    router.replace('/');
    return null;
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView 
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#0077b6']}
            tintColor="#0077b6"
          />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{user?.name || 'Satgas Pandu'}</Text>
          <View style={styles.headerIcons}>
            {isOffline && <Text style={styles.offlineIndicator}>📶</Text>}
            <Text style={styles.icon}>🔔</Text>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
              <Text style={styles.logoutText}>Keluar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* OFFLINE WARNING */}
        {isOffline && (
          <View style={styles.offlineWarning}>
            <Text style={styles.offlineText}>
              ⚠️ Tidak dapat terhubung ke server. Beberapa fitur mungkin tidak tersedia.
            </Text>
          </View>
        )}

        {/* TUGAS ANDA */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tugas Anda</Text>
            <TouchableOpacity onPress={() => navigation.navigate('tugas')}>
              <Text style={styles.linkText}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionDesc}>Berikut adalah tugas yang perlu Anda kerjakan hari ini</Text>
          {loading ? (
            <ActivityIndicator size="small" color="#0077b6" style={styles.loader} />
          ) : error ? (
            <Text style={styles.errorText}>Error: {error}</Text>
          ) : tasks.length === 0 ? (
            <Text style={styles.emptyText}>Tidak ada tugas tersedia</Text>
          ) : (
            tasks.slice(0, 3).map((task) => (
              <TouchableOpacity key={task.id} onPress={() => navigation.navigate('tugas', { taskId: task.id })} style={styles.taskItem}>
                <View style={styles.taskContent}>
                  <Text style={styles.taskTitle}>{task.title}</Text>
                  <View style={styles.taskMeta}>
                    <Text style={[styles.taskStatus, { color: getStatusColor(task.status) }]}>
                      {getStatusText(task.status)}
                    </Text>
                    {task.due_date && (
                      <Text style={styles.taskDueDate}>
                        {format(new Date(task.due_date), 'dd MMM yyyy', { locale: localeId })}
                      </Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* DAFTAR PESERTA */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daftar Peserta</Text>
            <TouchableOpacity onPress={() => navigation.navigate('daftaranggota')}>
              <Text style={styles.linkText}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionDesc}>Tidak ada data</Text>
        </View>

        {/* ACARA HARI INI */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Acara Hari ini</Text>
            <TouchableOpacity onPress={() => navigation.navigate('daftartugas')}>
              <Text style={styles.linkText}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionDesc}>
            {/* Use the formatted current date here */}
            Berikut adalah aktivitas Anda pada tanggal {currentDate}
          </Text>
          {loading ? (
            <ActivityIndicator size="small" color="#0077b6" style={styles.loader} />
          ) : error ? (
            <Text style={styles.errorText}>Error: {error}</Text>
          ) : (todayTasks.length === 0 && todayKeberangkatan.length === 0 && todayKepulangan.length === 0) ? (
            <Text style={styles.emptyText}>Tidak ada aktivitas untuk hari ini</Text>
          ) : (
            <>
              {/* Display today's tasks */}
              {todayTasks.map((task) => (
                <TouchableOpacity key={`task-${task.id}`} onPress={() => navigation.navigate('tugas', { taskId: task.id })} style={styles.taskItem}>
                  <View style={styles.taskContent}>
                    <Text style={styles.taskTitle}>📋 {task.title}</Text>
                    <View style={styles.taskMeta}>
                      <Text style={[styles.taskStatus, { color: getStatusColor(task.status) }]}>
                        {getStatusText(task.status)}
                      </Text>
                      <Text style={styles.taskDueDate}>
                        {format(new Date(task.due_date), 'HH:mm', { locale: localeId })}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
              
              {/* Display today's keberangkatan */}
              {todayKeberangkatan.map((item) => (
                <TouchableOpacity key={`keberangkatan-${item.id}`} onPress={() => navigation.navigate('keberangkatan')} style={[styles.taskItem, styles.keberangkatanItem]}>
                  <View style={styles.taskContent}>
                    <Text style={styles.taskTitle}>🚗 Keberangkatan - {item.keberangkatan}</Text>
                    <View style={styles.taskMeta}>
                      <Text style={styles.transportasiText}>Transportasi: {item.transportasi}</Text>
                      <Text style={styles.taskDueDate}>
                        {format(new Date(item.tanggal_waktu), 'HH:mm', { locale: localeId })}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
              
              {/* Display today's kepulangan */}
              {todayKepulangan.map((item) => (
                <TouchableOpacity key={`kepulangan-${item.id}`} onPress={() => navigation.navigate('kepulangan')} style={[styles.taskItem, styles.kepulanganItem]}>
                  <View style={styles.taskContent}>
                    <Text style={styles.taskTitle}>🏠 Kepulangan - {item.kepulangan}</Text>
                    <View style={styles.taskMeta}>
                      <Text style={styles.transportasiText}>Transportasi: {item.transportasi}</Text>
                      <Text style={styles.taskDueDate}>
                        {format(new Date(item.tanggal_waktu), 'HH:mm', { locale: localeId })}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>

        {/* Generate QR Code section */}
        {/* <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Generate QR Absensi</Text>
            <TouchableOpacity onPress={() => navigation.navigate('generate-qr')}>
              <Text style={styles.linkText}>Buat QR</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionDesc}>Buat QR code untuk absensi dengan lokasi dan jam yang ditentukan.</Text>
        </View> */}

        {/* Add link to Kritik page */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Kirim Kritik/Saran</Text>
            <TouchableOpacity onPress={() => navigation.navigate('kritik')}>
              <Text style={styles.linkText}>Kirim Kritik</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionDesc}>Berikan feedback atau saran untuk meningkatkan kualitas layanan kami.</Text>
        </View>
      </ScrollView>

      <Navbar currentRoute={currentRoute} />
    </View>
  );
};

export default Dashboard;

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003366',
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  icon: {
    fontSize: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#003366',
  },
  linkText: {
    fontSize: 14,
    color: '#0077b6',
  },
  sectionDesc: {
    fontSize: 13,
    color: '#666',
    marginVertical: 5,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#999',
    marginTop: 5,
  },
  itemText: {
    fontSize: 14,
    color: '#333',
    marginTop: 5,
  },
  loader: {
    marginTop: 10,
  },
  errorText: {
    fontSize: 14,
    color: '#dc3545',
    marginTop: 5,
    fontStyle: 'italic',
  },
  taskItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#0077b6',
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  taskMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskStatus: {
    fontSize: 12,
    fontWeight: '500',
  },
  taskDueDate: {
    fontSize: 12,
    color: '#666',
  },
  keberangkatanItem: {
    borderLeftColor: '#28a745',
  },
  kepulanganItem: {
    borderLeftColor: '#dc3545',
  },
  transportasiText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  offlineIndicator: {
    fontSize: 18,
    opacity: 0.5,
  },
  offlineWarning: {
    backgroundColor: '#fff3cd',
    borderColor: '#ffeaa7',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  offlineText: {
    color: '#856404',
    fontSize: 14,
    textAlign: 'center',
  },
});
