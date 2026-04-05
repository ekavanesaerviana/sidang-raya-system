import React, { useState, useEffect } from 'react'
import {
  SafeAreaView,
  View,
  Text,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { format, addWeeks, startOfWeek, addDays } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import pb from '../services/pb'  // your PocketBase client
import { getCombinedDataByUserAndDateRange } from '../services/acaraService'
import { useAuth } from '../contexts/AuthContext'

const { width } = Dimensions.get('window')
const DAY_WIDTH = (width - 32) / 7

const WEEK_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export default function TaskListScreen() {
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 0 }))
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [combinedData, setCombinedData] = useState([])
  const [loading, setLoading] = useState(true)
  const { user, isAuthenticated } = useAuth()

  // Get combined data for the current week
  useEffect(() => {
    const loadCombinedData = async () => {
      if (!isAuthenticated() || !user) {
        console.log('User not authenticated');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const userId = user.id;
        const weekEnd = addDays(weekStart, 6);
        
        console.log('Loading combined data for user:', userId);
        console.log('Week range:', format(weekStart, 'yyyy-MM-dd'), 'to', format(weekEnd, 'yyyy-MM-dd'));
        
        const data = await getCombinedDataByUserAndDateRange(
          userId,
          weekStart,
          weekEnd
        );
        
        console.log('Loaded combined data:', data);
        setCombinedData(data);
      } catch (err) {
        console.error('Error loading combined data:', err);
        Alert.alert('Error', 'Gagal memuat data');
      } finally {
        setLoading(false);
      }
    };

    loadCombinedData();
  }, [weekStart, user])

  // Calculate the 7 days of the current week
  const weekDates = [...Array(7)].map((_, i) => addDays(weekStart, i))

  const prevWeek = () => setWeekStart((d) => addWeeks(d, -1))
  const nextWeek = () => setWeekStart((d) => addWeeks(d, 1))

  // Filter data by selected date
  const selectedDateString = format(selectedDate, 'yyyy-MM-dd');
  const filteredData = combinedData.filter((item) => {
    const itemDate = format(new Date(item.date), 'yyyy-MM-dd');
    return itemDate === selectedDateString;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tugas</Text>
      </View>

      {/* Month + Weekday + arrows */}
      <View style={styles.calendarHeader}>
        <View>
          <Text style={styles.monthText}>
            {format(selectedDate, 'LLLL yyyy', { locale: localeId })}
          </Text>
          <Text style={styles.weekdayText}>
            {format(selectedDate, 'EEEE', { locale: localeId })}
          </Text>
        </View>
        <View style={styles.arrows}>
          <TouchableOpacity onPress={prevWeek} style={styles.arrowBtn}>
            <Ionicons name="chevron-back" size={24} color="#3B82F6" />
          </TouchableOpacity>
          <TouchableOpacity onPress={nextWeek} style={styles.arrowBtn}>
            <Ionicons name="chevron-forward" size={24} color="#3B82F6" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Week strip */}
      <View style={styles.weekStrip}>
        {weekDates.map((d, i) => {
          const isSel =
            format(d, 'yyyy-MM-dd') ===
            format(selectedDate, 'yyyy-MM-dd')
          return (
            <TouchableOpacity
              key={i}
              style={[styles.dayContainer, isSel && styles.dayContainerSel]}
              onPress={() => setSelectedDate(d)}
            >
              <Text style={[styles.dayNumber, isSel && styles.dayNumberSel]}>
                {format(d, 'd')}
              </Text>
              <Text style={[styles.dayLabel, isSel && styles.dayLabelSel]}>
                {WEEK_DAYS[i]}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Info Section */}
      <View style={styles.infoSection}>
        <Text style={styles.infoText}>
          Menampilkan data untuk: {format(selectedDate, 'dd MMMM yyyy', { locale: localeId })}
        </Text>
        <Text style={styles.countText}>
          Total item: {filteredData.length}
        </Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Memuat data...</Text>
          </View>
        ) : filteredData.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={48} color="#6B7280" />
            <Text style={styles.emptyText}>Tidak ada data untuk tanggal ini</Text>
          </View>
        ) : (
          filteredData.map((item) => (
            <View key={item.id} style={[styles.taskItem, styles[`${item.type}Item`]]}>
              <View style={styles.itemHeader}>
                <View style={[styles.typeIndicator, styles[`${item.type}Indicator`]]} />
                <View style={styles.itemContent}>
                  <Text style={styles.taskTitle}>{item.title}</Text>
                  <Text style={styles.taskSubtitle}>{item.subtitle}</Text>
                  <Text style={styles.taskDate}>
                    {format(new Date(item.date), 'dd MMM yyyy HH:mm', { locale: localeId })}
                  </Text>
                  <Text style={[styles.typeLabel, styles[`${item.type}Label`]]}>
                    {item.type === 'keberangkatan' ? 'Keberangkatan' : 
                     item.type === 'kepulangan' ? 'Kepulangan' : 'Tugas'}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 8,
  },
  monthText: {
    fontSize: 14,
    color: '#F8FAFC',
  },
  weekdayText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginTop: 4,
  },
  arrows: {
    flexDirection: 'row',
  },
  arrowBtn: {
    marginHorizontal: 4,
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 12,
  },
  dayContainer: {
    width: DAY_WIDTH,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  dayContainerSel: {
    backgroundColor: '#2563EB',
  },
  dayNumber: {
    fontSize: 14,
    color: '#F8FAFC',
    fontWeight: '600',
  },
  dayNumberSel: {
    color: '#FFFFFF',
  },
  dayLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  dayLabelSel: {
    color: '#FFFFFF',
  },
  infoSection: {
    backgroundColor: '#1E293B',
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  infoText: {
    fontSize: 14,
    color: '#F8FAFC',
    textAlign: 'center',
  },
  countText: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6B7280',
  },
  emptyState: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#1F2937',
  },
  taskItem: {
    backgroundColor: '#F9FAFB',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  itemHeader: {
    flexDirection: 'row',
    padding: 16,
  },
  typeIndicator: {
    width: 4,
    borderRadius: 2,
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  taskSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  taskDate: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  keberangkatanItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  kepulanganItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  tugasItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  keberangkatanIndicator: {
    backgroundColor: '#10B981',
  },
  kepulanganIndicator: {
    backgroundColor: '#F59E0B',
  },
  tugasIndicator: {
    backgroundColor: '#3B82F6',
  },
  keberangkatanLabel: {
    color: '#10B981',
  },
  kepulanganLabel: {
    color: '#F59E0B',
  },
  tugasLabel: {
    color: '#3B82F6',
  },
})
