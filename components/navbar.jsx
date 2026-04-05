import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

const Navbar = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const currentRoute = route.name;

    const isActive = (name) => currentRoute === name;

    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={() => navigation.navigate('dashboard')}>
                <Text style={isActive('dashboard') ? styles.active : styles.inactive}>
                    Beranda
                </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('absen')}>
                <Text style={isActive('absensi') ? styles.active : styles.inactive}>
                    Absensi
                </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('tugas')}>
                <Text style={isActive('tugas') ? styles.active : styles.inactive}>
                    Tugas
                </Text>
            </TouchableOpacity>

            {/* <TouchableOpacity onPress={() => navigation.navigate('generate-qr')}>
                <Text style={isActive('generate-qr') ? styles.active : styles.inactive}>
                    QR Gen
                </Text>
            </TouchableOpacity> */}

            <TouchableOpacity onPress={() => navigation.navigate('lapor')}>
                <Text style={isActive('lapor') ? styles.active : styles.inactive}>
                    Lapor
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export default Navbar;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 12,
        paddingBottom: 30, // Tambahan jarak dari bawah
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#ddd',
        position: 'absolute',
        bottom: 10, // Ganti dari 0 ke 10 untuk memberi jarak dari bawah layar
        width: '100%',
    },
    active: {
        color: '#007acc',
        fontWeight: 'bold',
        fontSize: 12,
        textAlign: 'center',
    },
    inactive: {
        color: '#777',
        fontSize: 12,
        textAlign: 'center',
    },
});
