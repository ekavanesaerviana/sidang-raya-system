import pb from './pb';
import { LocalStorageService } from './localStorageService';
import NetInfo from '@react-native-community/netinfo';

export const OfflineAbsenService = {
    // Fetch QR data from PocketBase and store locally
    async syncQRData() {
        try {
            console.log('Syncing QR data from server...');
            const qrRecords = await pb.collection('absen_qr').getFullList({
                sort: '-created',
            });

            const qrData = qrRecords.map(record => ({
                id: record.id,
                lokasi: record.lokasi,
                jam: record.jam,
                created: record.created,
                updated: record.updated
            }));

            await LocalStorageService.saveQRData(qrData);
            await LocalStorageService.setLastSyncTime(Date.now());

            console.log(`Synced ${qrData.length} QR records`);
            return { success: true, count: qrData.length };
        } catch (error) {
            console.error('Error syncing QR data:', error);
            return { success: false, error: error.message };
        }
    },

    // Check if we need to sync QR data (always sync when online to get latest data)
    async shouldSyncQRData(forceSync = false) {
        // Always sync when online to ensure latest QR data
        if (forceSync) {
            return true;
        }

        const qrData = await LocalStorageService.getQRData();

        // If no local data exists, definitely need to sync
        if (qrData.length === 0) {
            return true;
        }

        // For manual checks or when specifically requested, sync
        return true;
    },

    // Validate QR code and time
    async validateQRCode(qrId) {
        try {
            const qrData = await LocalStorageService.findQRById(qrId);

            if (!qrData) {
                return {
                    valid: false,
                    message: 'QR Code tidak valid atau tidak ditemukan'
                };
            }

            // Check time validation
            const now = new Date();
            const currentTime = now.getHours() * 60 + now.getMinutes(); // Convert to minutes

            // Parse jam field (assuming format like "08:00-17:00" or "08:00")
            const timeValid = this.validateTimeRange(qrData.jam, currentTime);

            if (!timeValid.valid) {
                return {
                    valid: false,
                    message: timeValid.message,
                    qrData
                };
            }

            return {
                valid: true,
                message: 'QR Code valid',
                qrData
            };
        } catch (error) {
            console.error('Error validating QR code:', error);
            return {
                valid: false,
                message: 'Terjadi kesalahan saat validasi QR code'
            };
        }
    },

    // Validate time range
    validateTimeRange(jamField, currentTimeInMinutes) {
        try {
            // Handle different time formats
            if (jamField.includes('-')) {
                // Range format: "08:00-17:00"
                const [startTime, endTime] = jamField.split('-');
                const startMinutes = this.timeToMinutes(startTime.trim());
                const endMinutes = this.timeToMinutes(endTime.trim());

                // Check if it's an overnight shift (e.g., 22:00-08:00)
                if (endMinutes < startMinutes) {
                    // Overnight shift: valid if current time is after start time OR before end time
                    if (currentTimeInMinutes >= startMinutes || currentTimeInMinutes <= endMinutes) {
                        return { valid: true };
                    } else {
                        return {
                            valid: false,
                            message: `Absensi hanya dapat dilakukan antara ${startTime} - ${endTime}`
                        };
                    }
                } else {
                    // Normal shift: valid if current time is between start and end time
                    if (currentTimeInMinutes >= startMinutes && currentTimeInMinutes <= endMinutes) {
                        return { valid: true };
                    } else {
                        return {
                            valid: false,
                            message: `Absensi hanya dapat dilakukan antara ${startTime} - ${endTime}`
                        };
                    }
                }
            } else {
                // Single time format: "08:00" (assuming 1 hour window)
                const targetMinutes = this.timeToMinutes(jamField.trim());
                const windowMinutes = 60; // 1 hour window

                if (Math.abs(currentTimeInMinutes - targetMinutes) <= windowMinutes) {
                    return { valid: true };
                } else {
                    return {
                        valid: false,
                        message: `Absensi hanya dapat dilakukan sekitar jam ${jamField}`
                    };
                }
            }
        } catch (error) {
            console.error('Error validating time range:', error);
            return {
                valid: false,
                message: 'Format waktu tidak valid'
            };
        }
    },

    // Convert time string to minutes
    timeToMinutes(timeString) {
        const [hours, minutes] = timeString.split(':').map(Number);
        return hours * 60 + minutes;
    },

    // Save attendance locally
    async saveAttendanceOffline(userId, name, qrData) {
        try {
            console.log(userId, name, qrData)
            const attendanceData = {
                user: userId,
                name: name,
                qr_data: qrData.id,
                lokasi: qrData.lokasi,
                timestamp: new Date().toISOString(),
                jam_absen: new Date().toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit'
                })
            };

            const saved = await LocalStorageService.saveOfflineAttendance(attendanceData);

            if (saved) {
                console.log('Attendance saved offline:', attendanceData);
                return { success: true, data: attendanceData };
            } else {
                return { success: false, message: 'Gagal menyimpan absensi offline' };
            }
        } catch (error) {
            console.error('Error saving attendance offline:', error);
            return { success: false, message: 'Terjadi kesalahan saat menyimpan absensi' };
        }
    },

    // Check network connectivity
    async isOnline() {
        try {
            const netInfo = await NetInfo.fetch();
            return netInfo.isConnected && netInfo.isInternetReachable;
        } catch (error) {
            console.error('Error checking network:', error);
            return false;
        }
    },

    // Sync offline attendance to server
    async syncOfflineAttendance() {
        try {
            const isOnline = await this.isOnline();
            if (!isOnline) {
                return { success: false, message: 'Tidak ada koneksi internet' };
            }

            const unsyncedAttendance = await LocalStorageService.getUnsyncedAttendance();
            console.log(`Found ${unsyncedAttendance.length} unsynced attendance records`);

            if (unsyncedAttendance.length === 0) {
                return { success: true, message: 'Semua data sudah tersinkronisasi' };
            }

            let syncedCount = 0;
            const errors = [];

            for (const attendance of unsyncedAttendance) {
                try {
                    // Create attendance record in PocketBase
                    await pb.collection('absen').create({
                        user: attendance.user, // Relation field expects array
                        name: attendance.name,
                        qr_data: attendance.qr_data,
                        timestamp: attendance.timestamp,
                        lokasi: attendance.lokasi,
                        jam_absen: attendance.jam_absen
                    });

                    // Mark as synced
                    await LocalStorageService.markAttendanceAsSynced(attendance.id);
                    syncedCount++;

                    console.log(`Synced attendance record: ${attendance.id}`);
                } catch (error) {
                    console.error(`Error syncing attendance ${attendance.id}:`, error);
                    errors.push({ id: attendance.id, error: error.message });
                }
            }

            return {
                success: true,
                syncedCount,
                errors,
                message: `Berhasil sinkronisasi ${syncedCount} dari ${unsyncedAttendance.length} data absensi`
            };
        } catch (error) {
            console.error('Error syncing offline attendance:', error);
            return { success: false, message: 'Terjadi kesalahan saat sinkronisasi' };
        }
    },

    // Get attendance statistics
    async getAttendanceStats() {
        try {
            const allAttendance = await LocalStorageService.getOfflineAttendance();
            const unsynced = allAttendance.filter(item => !item.synced);

            return {
                total: allAttendance.length,
                synced: allAttendance.length - unsynced.length,
                unsynced: unsynced.length
            };
        } catch (error) {
            console.error('Error getting attendance stats:', error);
            return { total: 0, synced: 0, unsynced: 0 };
        }
    }
};