import React, { useState, useEffect } from 'react'
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import pb from '../services/pb'   // your PocketBase client

export default function MembersListScreen() {
  const navigation = useNavigation()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Fetch current user data
    const loadUserData = async () => {
      try {
        const userData = pb.authStore.model // This assumes you're using PocketBase auth store
        setUser(userData)

        if (userData) {
          loadMembers(userData.id) // Use user ID to fetch members related to the user
        }
      } catch (err) {
        console.error(err)
        Alert.alert('Error', 'Gagal memuat data pengguna')
      }
    }

    const loadMembers = async (userId) => {
      try {
        // Fetch members based on user ID or related information
        const list = await pb.collection('anggota')
          .getFullList() // Modify based on your schema
        setMembers(list)
      } catch (err) {
        console.error(err)
        Alert.alert('Error', 'Gagal memuat data anggota')
      } finally {
        setLoading(false)
      }
    }
    
    loadUserData()
  }, [])

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
        </TouchableOpacity>
        <Text style={styles.title}>Daftar Anggota</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : members.length === 0 ? (
          <Text style={styles.infoText}>Tidak ada anggota yang tersedia.</Text>
        ) : (
          <Text style={styles.infoText}>
            Total anggota Anda adalah {members.length} orang
          </Text>
        )}

        {/* Member list with improved layout */}
        {members.length > 0 && (
          <View style={styles.membersList}>
            {members.map((member) => (
              <View key={member.id} style={styles.memberCard}>
                <Text style={styles.memberName}>{member.Name}</Text>
                {/* You can add more fields like email, role, etc., if necessary */}
                <Text style={styles.memberDetails}>Detail Anggota</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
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
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  infoText: {
    fontSize: 16,
    color: '#1F2937',
    textAlign: 'center',
  },
  membersList: {
    marginTop: 20,
  },
  memberCard: {
    backgroundColor: '#F9FAFB',
    marginBottom: 15,
    borderRadius: 8,
    padding: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  memberDetails: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 5,
  },
})
