import React, { useState } from 'react'
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform
} from 'react-native'
import { useNavigation } from '@react-navigation/core'
import { Ionicons } from '@expo/vector-icons'
import pb from '../services/pb'  // your PocketBase client

export default function KritikInputScreen() {
  const navigation = useNavigation();
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(false)

  // Handle feedback submission
  const handleSubmit = async () => {
    if (!feedback.trim()) {
      return Alert.alert('Error', 'Mohon masukkan kritik atau saran Anda.')
    }

    setLoading(true)

    try {
      // Submit feedback to PocketBase (assuming a collection named 'kritik')
      await pb.collection('kritik').create({
        feedback: feedback,
        created_at: new Date(),
      })
      Alert.alert('Sukses', 'Kritik Anda telah berhasil dikirim.')
      setFeedback('') // Clear feedback field after submission
    } catch (err) {
      console.error(err)
      Alert.alert('Error', 'Gagal mengirim kritik. Coba lagi nanti.')
    } finally {
      setLoading(false)
    }
  }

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
        <Text style={styles.title}>Kirim Kritik/Saran</Text>
      </View>

      {/* Input Form */}
      <View style={styles.content}>
        <Text style={styles.instructionText}>
          Mohon masukkan kritik atau saran Anda di bawah ini:
        </Text>
        <TextInput
          style={styles.textInput}
          placeholder="Masukkan kritik atau saran"
          multiline
          value={feedback}
          onChangeText={setFeedback}
        />

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>Kirim Kritik</Text>
          )}
        </TouchableOpacity>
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
  instructionText: {
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    padding: 12,
    height: 150,
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  submitText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
})
