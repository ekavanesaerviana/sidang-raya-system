import PocketBase from 'pocketbase';
import AsyncStorage from '@react-native-async-storage/async-storage';

// in production: put the URL in .env and read it with expo-constants
const pb = new PocketBase('https://sidangraya.work.gd/'); // Ganti IP ke `10.0.2.2` jika pakai Android Emulator

// Enable persistent auth storage using AsyncStorage
pb.authStore.onChange((token, model) => {
    AsyncStorage.setItem('pocketbase_auth', JSON.stringify({
        token,
        model
    }));
});

export default pb;
