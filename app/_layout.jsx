import { Stack, useRouter, useSegments } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import Navbar from '../components/navbar';
import { AuthProvider, useAuth } from '../contexts/AuthContext';

const ProtectedLayout = () => {
    const { user, isLoading, isAuthenticated } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    const inAuthGroup = segments[0] === 'auth';

    useEffect(() => {
        if (isLoading) return;

        // Only redirect to dashboard if user is authenticated and on index page
        if (isAuthenticated() && segments.length === 0) {
            router.replace('/dashboard');
        }
    }, [user, segments, isLoading]);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#003366" />
            </View>
        );
    }

    const isAuthRoute = segments[0] === 'auth';

    return (
        <View style={{ flex: 1 }}>
            {!isAuthRoute && <Navbar />}
            <Stack screenOptions={{ headerShown: false }} />
        </View>
    );
};

const Layout = () => {
    return (
        <AuthProvider>
            <ProtectedLayout />
        </AuthProvider>
    );
};

export default Layout;
