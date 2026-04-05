import pb from "./pb";

export const getTugasByUserId = async (userId) => {
    try {
        // Check if PocketBase is authenticated
        if (!pb.authStore.isValid) {
            console.error('PocketBase auth store is not valid');
            throw new Error('User tidak terautentikasi');
        }
        
        console.log('Fetching tugas for user:', userId);
        console.log('Auth store valid:', pb.authStore.isValid);
        console.log('PocketBase URL:', pb.baseUrl);
        console.log('Current auth model:', pb.authStore.model);
        
        // First, let's try to get all tugas records without filter to see if collection exists
        console.log('Testing collection access...');
        const testRecords = await pb.collection('tugas').getList(1, 5);
        console.log('Test records from tugas collection:', testRecords);
        
        const records = await pb.collection('tugas').getList(1, 50, {
            filter: `user_id = "${userId}"`,
            sort: '-created',
        });
        console.log('Filtered records for user:', records);
        return records.items;
    } catch (error) {
        console.error('Error fetching tugas:', error);
        console.error('Error details:', {
            status: error?.status,
            message: error?.message,
            data: error?.data,
            isAbort: error?.isAbort
        });
        
        if (error?.status === 0) {
            throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet.');
        } else if (error?.status === 401) {
            throw new Error('Sesi telah berakhir. Silakan login kembali.');
        } else if (error?.status === 404) {
            throw new Error('Data tugas tidak ditemukan.');
        } else {
            throw new Error(error?.message || 'Gagal mengambil data tugas');
        }
    }
};

export const getTugasByUserIdAndDate = async (userId, date) => {
    try {
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);
        
        const records = await pb.collection('tugas').getList(1, 50, {
            filter: `user_id = "${userId}" && due_date >= "${startDate.toISOString()}" && due_date <= "${endDate.toISOString()}"`,
            sort: 'due_date',
        });
        return records.items;
    } catch (error) {
        console.error('Error fetching tugas by date:', error);
        throw new Error(error?.message || 'Gagal mengambil data tugas hari ini');
    }
};

export const getAllTugasByUserId = async (userId) => {
    try {
        const records = await pb.collection('tugas').getFullList({
            filter: `user_id = "${userId}"`,
            sort: '-created',
        });
        return records;
    } catch (error) {
        console.error('Error fetching all tugas:', error);
        throw new Error(error?.message || 'Gagal mengambil semua data tugas');
    }
};