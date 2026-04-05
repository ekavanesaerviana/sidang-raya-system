import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    QR_DATA: 'absen_qr_data',
    OFFLINE_ATTENDANCE: 'offline_attendance',
    LAST_SYNC: 'last_sync_timestamp'
};

export const LocalStorageService = {
    // QR Data methods
    async saveQRData(qrDataArray) {
        try {
            await AsyncStorage.setItem(KEYS.QR_DATA, JSON.stringify(qrDataArray));
            return true;
        } catch (error) {
            console.error('Error saving QR data:', error);
            return false;
        }
    },

    async getQRData() {
        try {
            const data = await AsyncStorage.getItem(KEYS.QR_DATA);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting QR data:', error);
            return [];
        }
    },

    async findQRById(qrId) {
        try {
            const qrData = await this.getQRData();
            return qrData.find(item => item.id === qrId) || null;
        } catch (error) {
            console.error('Error finding QR by ID:', error);
            return null;
        }
    },

    // Offline attendance methods
    async saveOfflineAttendance(attendanceData) {
        try {
            const existingData = await this.getOfflineAttendance();
            const newData = [...existingData, {
                ...attendanceData,
                id: Date.now().toString(), // Generate local ID
                synced: false,
                createdAt: new Date().toISOString()
            }];
            await AsyncStorage.setItem(KEYS.OFFLINE_ATTENDANCE, JSON.stringify(newData));
            return true;
        } catch (error) {
            console.error('Error saving offline attendance:', error);
            return false;
        }
    },

    async getOfflineAttendance() {
        try {
            const data = await AsyncStorage.getItem(KEYS.OFFLINE_ATTENDANCE);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error getting offline attendance:', error);
            return [];
        }
    },

    async getUnsyncedAttendance() {
        try {
            const allAttendance = await this.getOfflineAttendance();
            return allAttendance.filter(item => !item.synced);
        } catch (error) {
            console.error('Error getting unsynced attendance:', error);
            return [];
        }
    },

    async markAttendanceAsSynced(localId) {
        try {
            const allAttendance = await this.getOfflineAttendance();
            const updatedAttendance = allAttendance.map(item => 
                item.id === localId ? { ...item, synced: true } : item
            );
            await AsyncStorage.setItem(KEYS.OFFLINE_ATTENDANCE, JSON.stringify(updatedAttendance));
            return true;
        } catch (error) {
            console.error('Error marking attendance as synced:', error);
            return false;
        }
    },

    // Sync timestamp methods
    async setLastSyncTime(timestamp) {
        try {
            await AsyncStorage.setItem(KEYS.LAST_SYNC, timestamp.toString());
            return true;
        } catch (error) {
            console.error('Error setting last sync time:', error);
            return false;
        }
    },

    async getLastSyncTime() {
        try {
            const timestamp = await AsyncStorage.getItem(KEYS.LAST_SYNC);
            return timestamp ? parseInt(timestamp) : null;
        } catch (error) {
            console.error('Error getting last sync time:', error);
            return null;
        }
    },

    // Clear all data
    async clearAllData() {
        try {
            await AsyncStorage.multiRemove([KEYS.QR_DATA, KEYS.OFFLINE_ATTENDANCE, KEYS.LAST_SYNC]);
            return true;
        } catch (error) {
            console.error('Error clearing all data:', error);
            return false;
        }
    }
};