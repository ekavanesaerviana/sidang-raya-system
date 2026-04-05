import React, { createContext, useContext, useEffect, useState } from 'react';
import { initializeAuth, isAuthenticated, currentUser } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        try {
            console.log('Checking auth status...');
            const isLoggedIn = await initializeAuth();
            console.log('Auth initialized:', isLoggedIn);
            console.log('Is authenticated:', isAuthenticated());
            
            if (isLoggedIn && isAuthenticated()) {
                const currentUserData = currentUser();
                console.log('Current user:', currentUserData);
                setUser(currentUserData);
            } else {
                console.log('No valid authentication found');
                setUser(null);
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            setUser(null);
        } finally {
            setIsLoading(false);
            console.log('Auth check completed');
        }
    };

    const updateAuthState = () => {
        if (isAuthenticated()) {
            setUser(currentUser());
        } else {
            setUser(null);
        }
    };

    const value = {
        user,
        isLoading,
        isAuthenticated: () => isAuthenticated(),
        updateAuthState,
        checkAuthStatus
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};