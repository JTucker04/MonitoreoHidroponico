import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { auth } from '../constants/firebaseConfig';
import { useMonitoringData } from '../context/MonitoringContext';
import { useNotifications } from '../context/NotificationContext';
import { useSettings } from '../context/SettingsContext'; // Importar hook de configuración
import { COLORS, SIZES } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

// Importar componentes
import WaterLevelBar from '../components/WaterLevelBar'; // NUEVO COMPONENTE
import PHIndicator from '../components/PHIndicator';
import CEIndicator from '../components/CEIndicator';
import TempIndicator from '../components/TempIndicator';
import HumidityIndicator from '../components/HumidityIndicator'; // NUEVO
// GradientCard eliminado de esta vista para limpieza

import { useTheme } from '../context/ThemeContext';

const DashboardScreen = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { colors } = useTheme(); // Hook de tema
    
    // ... logic ...
    const { 
        currentData, 
        chartData, 
        loading, 
        connectionStatus, 
        triggerSimulation 
    } = useMonitoringData();
    
const { unreadCount } = useNotifications();
    const { settings } = useSettings(); // Acceder a configuración

    // Calcular litros dinámicamente basado en la capacidad configurada
    const tankCapacity = parseInt(settings?.tankCapacity) || 50; // Default 50L
    const calculatedLiters = Math.floor(((currentData.waterPercent || 0) / 100) * tankCapacity);

    const handleLogout = () => {
        Alert.alert("Cerrar Sesión", "¿Estás seguro?", [
            { text: "Cancelar", style: "cancel" },
            { 
                text: "Salir", 
                style: "destructive", 
                onPress: async () => {
                    try {
                        await auth.signOut();
                    } catch (error) {
                        console.error("Error al cerrar sesión:", error);
                        Alert.alert("Error", "No se pudo cerrar la sesión.");
                    }
                }
            }
        ]);
    };

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={{marginTop: 10, color: colors.textSecondary}}>Conectando con el ecosistema...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={[styles.dashboard, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { paddingTop: insets.top + 20, backgroundColor: colors.cardBg, shadowColor: colors.textPrimary }]}>
                <View style={styles.headerContent}>
                    <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Monitoreo Hidropónico</Text>
                    <Text style={styles.headerSubtitle}>Estado: {connectionStatus}</Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.mode === 'dark' ? '#333' : 'rgba(0,0,0,0.1)' }]} onPress={() => navigation.navigate('Notifications')}>
                        <Ionicons name="notifications-outline" size={24} color={colors.mode === 'dark' ? 'white' : COLORS.secondary} />
                        {unreadCount > 0 && (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{unreadCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.mode === 'dark' ? '#333' : 'rgba(0,0,0,0.1)' }]} onPress={() => navigation.navigate('Settings')}>
                        <Ionicons name="settings-outline" size={24} color={colors.mode === 'dark' ? 'white' : COLORS.secondary} />
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={[styles.iconButton, {backgroundColor: 'rgba(255, 82, 82, 0.2)'}]} onPress={handleLogout}>
                        <Ionicons name="log-out-outline" size={24} color="#FF5252" />
                    </TouchableOpacity>
                </View>
            </View>
            
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Estado Actual</Text>
            
            {/* NUEVO DISEÑO: Barra de Agua arriba */}
            <TouchableOpacity 
                style={{ marginHorizontal: 15, marginBottom: 15 }}
                onPress={() => navigation.navigate('MetricDetail', {
                    title: 'Nivel de Agua',
                    currentValue: currentData.waterPercent,
                    unit: '%',
                    data: chartData.water,
                    metricKey: 'water',
                    color: COLORS.info,
                    gradientColors: COLORS.gradWater,
                    icon: 'water',
                    minMax: [0, 100] // Rango Fijo 0-100%
                })}
            >
                <WaterLevelBar percentage={currentData.waterPercent || 0} liters={calculatedLiters} />
            </TouchableOpacity>

            <View style={styles.indicatorsGrid}>
                {/* pH */}
                <TouchableOpacity 
                    style={styles.cardContainer}
                    onPress={() => navigation.navigate('MetricDetail', {
                        title: 'pH del Agua',
                        currentValue: currentData.phValue,
                        unit: 'pH',
                        data: chartData.ph,
                        metricKey: 'ph',
                        color: COLORS.success,
                        gradientColors: COLORS.gradPh,
                        icon: 'flask',
                        minMax: [4, 9] // Rango Fijo para estabilidad visual
                    })}
                >
                    <PHIndicator phValue={currentData.phValue || 0} />
                </TouchableOpacity>

                {/* CE */}
                <TouchableOpacity 
                    style={styles.cardContainer}
                    onPress={() => navigation.navigate('MetricDetail', {
                        title: 'Conductividad Eléctrica',
                        currentValue: currentData.ceValue,
                        unit: 'mS/cm',
                        data: chartData.ce,
                        metricKey: 'ce',
                        color: COLORS.warning,
                        gradientColors: COLORS.gradCe,
                        icon: 'flash'
                    })}
                >
                    <CEIndicator ceValue={currentData.ceValue || 0} />
                </TouchableOpacity>

                {/* TEMP */}
                <TouchableOpacity 
                    style={styles.cardContainer}
                    onPress={() => navigation.navigate('MetricDetail', {
                        title: 'Temperatura',
                        currentValue: currentData.tempValue,
                        unit: 'ºC',
                        data: chartData.temp,
                        metricKey: 'temp',
                        color: COLORS.danger,
                        gradientColors: COLORS.gradTemp,
                        icon: 'thermometer'
                    })}
                >
                    <TempIndicator tempValue={currentData.tempValue || 0} />
                </TouchableOpacity>

                {/* NUEVO: HUMEDAD */}
                <TouchableOpacity 
                    style={styles.cardContainer}
                    onPress={() => navigation.navigate('MetricDetail', {
                        title: 'Humedad Relativa',
                        currentValue: currentData?.humidityValue || 0,
                        unit: '%',
                        data: chartData?.humidity || { labels: [], data: [] },
                        metricKey: 'humidity',
                        color: '#673AB7', // Purple
                        gradientColors: ['#673AB7', '#9575CD'],
                        icon: 'cloudy'
                    })}
                >
                    <HumidityIndicator humidityValue={currentData?.humidityValue || 0} />
                </TouchableOpacity>

            </View>

{/* BOTÓN SECRETO ELIMINADO PARA EVITAR CONFLICTOS CON SENSORES REALES */}

            <View style={{height: 40}} /> 
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    dashboard: { flex: 1, backgroundColor: COLORS.background },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        backgroundColor: COLORS.secondary,
        paddingHorizontal: SIZES.padding,
        paddingBottom: 20,
        // paddingTop se maneja dinámicamente con insets
        borderBottomLeftRadius: SIZES.radius * 2,
        borderBottomRightRadius: SIZES.radius * 2,
        flexDirection: 'row', 
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
    headerContent: { flexGrow: 1, paddingRight: 10 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
    headerSubtitle: { color: COLORS.success, fontWeight: 'bold', fontSize: 12 },
    sectionTitle: { fontSize: SIZES.h3, fontWeight: 'bold', color: COLORS.textSecondary, marginVertical: 15, paddingLeft: 10 },
    indicatorsGrid: { 
        flexDirection: 'row', 
        flexWrap: 'wrap', 
        justifyContent: 'space-between', // Volvemos a space-between para asegurar 2 columnas
        paddingHorizontal: 15, // Padding lateral del grid
    },
    cardContainer: {
        width: '48%', // Ancho fijo para 2 columnas
        marginBottom: 15, // Espaciado vertical explícito
    },
    chartWrapper: { paddingHorizontal: 10, paddingBottom: 10 },
    iconButton: {
        padding: 8,
        marginLeft: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 8,
        position: 'relative',
    },
    // styles.logoutButton eliminado en favor de estilo inline consistente
    badge: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: COLORS.danger,
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: COLORS.secondary
    },
    badgeText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
    },
    simButton: {
        backgroundColor: COLORS.secondary,
        marginHorizontal: 20,
        marginVertical: 10,
        padding: 15,
        borderRadius: SIZES.radius,
        alignItems: 'center',
        elevation: 3
    },
    simButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});

export default DashboardScreen;