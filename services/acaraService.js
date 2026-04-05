import pb from "./pb";

export const getKeberangkatanByUserAndDate = async (userId, date) => {
    try {
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);
        
        const records = await pb.collection('keberangkatan').getList(1, 50, {
            filter: `user = "${userId}" && tanggal_waktu >= "${startDate.toISOString()}" && tanggal_waktu <= "${endDate.toISOString()}"`,
            sort: 'tanggal_waktu',
        });
        return records.items;
    } catch (error) {
        console.error('Error fetching keberangkatan:', error);
        throw new Error(error?.message || 'Gagal mengambil data keberangkatan');
    }
};

export const getKepulanganByUserAndDate = async (userId, date) => {
    try {
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);
        
        const records = await pb.collection('kepulangan').getList(1, 50, {
            filter: `user = "${userId}" && tanggal_waktu >= "${startDate.toISOString()}" && tanggal_waktu <= "${endDate.toISOString()}"`,
            sort: 'tanggal_waktu',
        });
        return records.items;
    } catch (error) {
        console.error('Error fetching kepulangan:', error);
        throw new Error(error?.message || 'Gagal mengambil data kepulangan');
    }
};

export const getAllKeberangkatanByUser = async (userId) => {
    try {
        const records = await pb.collection('keberangkatan').getList(1, 50, {
            filter: `user = "${userId}"`,
            sort: '-tanggal_waktu',
        });
        return records.items;
    } catch (error) {
        console.error('Error fetching all keberangkatan:', error);
        throw new Error(error?.message || 'Gagal mengambil semua data keberangkatan');
    }
};

export const getAllKepulanganByUser = async (userId) => {
    try {
        const records = await pb.collection('kepulangan').getList(1, 50, {
            filter: `user = "${userId}"`,
            sort: '-tanggal_waktu',
        });
        return records.items;
    } catch (error) {
        console.error('Error fetching all kepulangan:', error);
        throw new Error(error?.message || 'Gagal mengambil semua data kepulangan');
    }
};

export const getCombinedDataByUserAndDateRange = async (userId, startDate, endDate) => {
    try {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        
        console.log('Fetching combined data for user:', userId);
        console.log('Date range:', start.toISOString(), 'to', end.toISOString());

        // Fetch data from all three collections in parallel
        const [keberangkatanData, kepulanganData, tugasData] = await Promise.all([
            pb.collection('keberangkatan').getList(1, 100, {
                filter: `user = "${userId}" && tanggal_waktu >= "${start.toISOString()}" && tanggal_waktu <= "${end.toISOString()}"`,
                sort: 'tanggal_waktu',
            }),
            pb.collection('kepulangan').getList(1, 100, {
                filter: `user = "${userId}" && tanggal_waktu >= "${start.toISOString()}" && tanggal_waktu <= "${end.toISOString()}"`,
                sort: 'tanggal_waktu',
            }),
            pb.collection('tugas').getList(1, 100, {
                filter: `user_id = "${userId}" && due_date >= "${start.toISOString()}" && due_date <= "${end.toISOString()}"`,
                sort: 'due_date',
            })
        ]);

        // Transform and combine data
        const combinedData = [
            ...keberangkatanData.items.map(item => ({
                id: `keberangkatan_${item.id}`,
                type: 'keberangkatan',
                title: `Keberangkatan - ${item.keberangkatan}`,
                subtitle: `Transportasi: ${item.transportasi}`,
                date: item.tanggal_waktu,
                originalData: item
            })),
            ...kepulanganData.items.map(item => ({
                id: `kepulangan_${item.id}`,
                type: 'kepulangan',
                title: `Kepulangan - ${item.kepulangan}`,
                subtitle: `Transportasi: ${item.transportasi}`,
                date: item.tanggal_waktu,
                originalData: item
            })),
            ...tugasData.items.map(item => ({
                id: `tugas_${item.id}`,
                type: 'tugas',
                title: item.title,
                subtitle: `Deadline: ${new Date(item.due_date).toLocaleDateString('id-ID')}`,
                date: item.due_date,
                originalData: item
            }))
        ];

        // Sort by date
        combinedData.sort((a, b) => new Date(a.date) - new Date(b.date));

        console.log('Combined data:', combinedData.length, 'items');
        return combinedData;

    } catch (error) {
        console.error('Error fetching combined data:', error);
        throw new Error(error?.message || 'Gagal mengambil data kombinasi');
    }
};