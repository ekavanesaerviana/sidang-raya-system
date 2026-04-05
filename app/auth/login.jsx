import React, { useState } from 'react';
import {
    StyleSheet, Text, View, TextInput, TouchableOpacity,
    ImageBackground, KeyboardAvoidingView, Platform,
    SafeAreaView, Alert
} from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { login, testConnection } from '../../services/authService';
import { useAuth } from '../../contexts/AuthContext';

const Login = () => {
    const { updateAuthState } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [secureText, setSecureText] = useState(true);
    const [rememberMe, setRememberMe] = useState(false);

    const toggleRememberMe = () => setRememberMe(!rememberMe);

    const onForgotPasswordPress = () => {
        Alert.alert('Fitur belum tersedia', 'Silakan hubungi admin untuk reset password.');
    };

    const onLoginPress = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Email dan password tidak boleh kosong.');
            return;
        }

        try {
            await login(email, password);
            updateAuthState(); // Update auth context after successful login
            router.replace('/dashboard');
        } catch (err) {
            console.error("Login Gagal:", err);
            
            // Test connection if login fails
            const isConnected = await testConnection();
            if (!isConnected) {
                Alert.alert(
                    "Koneksi Bermasalah", 
                    "Tidak dapat terhubung ke server. Pastikan:\n" +
                    "1. Koneksi internet aktif\n" +
                    "2. Server sedang berjalan\n" +
                    "3. URL server benar"
                );
            } else {
                Alert.alert("Login Gagal", err.message || "Terjadi kesalahan saat login.");
            }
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
                        <Text style={styles.title}>Masuk</Text>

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

                        <View style={styles.optionsRow}>
                            <TouchableOpacity
                                style={styles.checkboxContainer}
                                onPress={toggleRememberMe}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                                    {rememberMe && <Text style={styles.checkmark}>✓</Text>}
                                </View>
                                <Text style={styles.checkboxLabel}>Ingat saya</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={onForgotPasswordPress}>
                                <Text style={styles.forgotPassword}>Lupa password?</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity style={styles.loginButton} onPress={onLoginPress} activeOpacity={0.8}>
                            <Text style={styles.loginButtonText}>Masuk</Text>
                        </TouchableOpacity>
                    </View>
                </ImageBackground>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default Login;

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
    optionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    checkbox: {
        width: 22,
        height: 22,
        borderWidth: 1.5,
        borderColor: '#003366',
        borderRadius: 4,
        marginRight: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxChecked: { backgroundColor: '#003366' },
    checkmark: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
        lineHeight: 16,
    },
    checkboxLabel: { color: '#003366', fontSize: 16 },
    forgotPassword: {
        color: '#003366',
        fontSize: 16,
        textDecorationLine: 'underline',
    },
    loginButton: {
        backgroundColor: '#003366',
        paddingVertical: 14,
        borderRadius: 8,
    },
    loginButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});
