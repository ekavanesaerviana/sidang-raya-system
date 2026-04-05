import pb from "./pb";
import AsyncStorage from '@react-native-async-storage/async-storage';

export const register = async (email, password, name) => {
    try {
        const user = await pb.collection('users').create({
            email,
            password,
            passwordConfirm: password,
            name,
        });
        return user;
    } catch (error) {
        throw new Error(error?.message || 'Gagal registrasi');
    }
};

export const login = async (email, password) => {
    try {
        console.log('Attempting login for:', email);
        const authData = await pb.collection('users').authWithPassword(email, password);
        console.log('Login successful:', authData);
        return authData;
    } catch (error) {
        console.error('Login error details:', error);
        console.error('Error response:', error?.response);
        console.error('Error data:', error?.data);
        
        // More specific error messages
        if (error?.status === 400) {
            throw new Error('Email atau password tidak valid');
        } else if (error?.status === 401) {
            throw new Error('Email atau password salah');
        } else if (error?.status === 429) {
            throw new Error('Terlalu banyak percobaan login. Coba lagi nanti');
        } else if (error?.message?.includes('fetch')) {
            throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda');
        } else {
            throw new Error(error?.message || error?.data?.message || 'Terjadi kesalahan saat login');
        }
    }
};

export const initializeAuth = async () => {
    try {
        const storedAuth = await AsyncStorage.getItem('pocketbase_auth');
        if (storedAuth) {
            const { token, model } = JSON.parse(storedAuth);
            pb.authStore.save(token, model);
            
            // Verify token is still valid
            if (pb.authStore.isValid) {
                return true;
            }
        }
        return false;
    } catch (error) {
        console.error('Failed to initialize auth:', error);
        return false;
    }
};

export const currentUser = () => pb.authStore.model;

export const isAuthenticated = () => pb.authStore.isValid;

export const logout = async () => {
    pb.authStore.clear();
    await AsyncStorage.removeItem('pocketbase_auth');
};

export const testConnection = async () => {
    try {
        const health = await pb.health.check();
        console.log('Server health check:', health);
        return true;
    } catch (error) {
        // Don't log connection errors as they're expected when offline
        return false;
    }
};
