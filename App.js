import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { SettingsProvider } from './context/SettingsContext';
import { MonitoringProvider } from './context/MonitoringContext';
import AppNavigator from './navigation/AppNavigator';

import { ThemeProvider } from './context/ThemeContext';

export default function App() {
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <ThemeProvider>
                    <SettingsProvider>
                        <NotificationProvider>
                            <MonitoringProvider>
                                <AppNavigator />
                                <StatusBar style="auto" />
                            </MonitoringProvider>
                        </NotificationProvider>
                    </SettingsProvider>
                </ThemeProvider>
            </AuthProvider>
        </SafeAreaProvider>
    );
}