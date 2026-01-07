import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';

// Importar pantallas
import AuthScreen from '../screens/AuthScreen';
import DashboardScreen from '../screens/DashboardScreen';
import MetricDetailScreen from '../screens/MetricDetailScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import VerificationScreen from '../screens/VerificationScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AlertSettingsScreen from '../screens/AlertSettingsScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const { user, loading, reloadUser } = useAuth();

    if (loading) {
        return (
            <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                <ActivityIndicator size="large" color="#1a4d2e" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {user ? (
                    user.emailVerified ? (
                        <>
                            <Stack.Screen name="Dashboard" component={DashboardScreen} />
                            <Stack.Screen name="MetricDetail" component={MetricDetailScreen} />
                            <Stack.Screen name="Notifications" component={NotificationsScreen} />
                            <Stack.Screen name="Settings" component={SettingsScreen} />
                            <Stack.Screen name="AlertSettings" component={AlertSettingsScreen} />
                            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
                        </>
                    ) : (
                        <Stack.Screen name="Verification">
                            {(props) => <VerificationScreen {...props} onVerified={reloadUser} />}
                        </Stack.Screen>
                    )
                ) : (
                    <Stack.Screen name="Auth" component={AuthScreen} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
