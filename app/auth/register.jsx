import React, { useState } from 'react';
import {
    StyleSheet, Text, View, TextInput, TouchableOpacity,
    ImageBackground, KeyboardAvoidingView, Platform,
    SafeAreaView, Alert
} from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { register } from '../../services/authService';

const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [secureText, setSecureText] = useState(true);
    const [secureConfirmText, setSecureConfirmText] = useState(true);

    const onRegisterPress = async () => {
        if (!name || !email || !password || !confirmPassword) {
            Alert.alert("Error", "Semua kolom wajib diisi.");
            return;
        }

        if (!isValidEmail(email)) {
            Alert.alert("Error", "Format email tidak valid.");
            return;
        }

        if (password.length < 6) {
            Alert.alert("Error", "Password minimal 6 karakter.");
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert("Error", "Password dan konfirmasi tidak cocok.");
            return;
        }

        try {
            await register(email, password, name);
            Alert.alert("Sukses", "Registrasi berhasil! Silakan login.");
            router.replace('/auth/login');
        } catch (error) {
            console.error("Registrasi Gagal:", error);
            Alert.alert("Registrasi gagal", error.message || "Terjadi kesalahan saat registrasi.");
        }
    };

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                <ImageBackground
                    source={require('../../assets/img/Tedong.jpg')}
                    style={styles.background}
                    resizeMode="cover"
                >
                    <View style={styles.overlay} />
                    <View style={styles.container}>
                        <Text style={styles.title}>Daftar</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Nama Lengkap"
                            placeholderTextColor="#ccc"
                            value={name}
                            onChangeText={setName}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor="#ccc"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={setEmail}
                        />

                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Kata Sandi"
                                placeholderTextColor="#ccc"
                                secureTextEntry={secureText}
                                value={password}
                                onChangeText={setPassword}
                            />
                            <TouchableOpacity onPress={() => setSecureText(!secureText)}>
                                <Feather name={secureText ? 'eye-off' : 'eye'} size={20} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Konfirmasi Kata Sandi"
                                placeholderTextColor="#ccc"
                                secureTextEntry={secureConfirmText}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                            />
                            <TouchableOpacity onPress={() => setSecureConfirmText(!secureConfirmText)}>
                                <Feather name={secureConfirmText ? 'eye-off' : 'eye'} size={20} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity style={styles.registerButton} onPress={onRegisterPress} activeOpacity={0.8}>
                            <Text style={styles.registerButtonText}>Daftar</Text>
                        </TouchableOpacity>
                    </View>
                </ImageBackground>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default Register;

const styles = StyleSheet.create({
    background: { flex: 1, justifyContent: 'center' },
    overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
    container: {
        marginHorizontal: 30,
        backgroundColor: 'rgba(255,255,255,0.85)',
        borderRadius: 12,
        padding: 25,
        elevation: 5,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 25,
        color: '#003366',
        textAlign: 'center',
    },
    input: {
        height: 48,
        borderColor: '#003366',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 15,
        marginBottom: 15,
        color: '#003366',
        backgroundColor: '#fff',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderColor: '#003366',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 15,
        marginBottom: 15,
        backgroundColor: '#fff',
        height: 48,
    },
    passwordInput: {
        flex: 1,
        color: '#003366',
    },
    registerButton: {
        backgroundColor: '#003366',
        paddingVertical: 14,
        borderRadius: 8,
    },
    registerButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});
