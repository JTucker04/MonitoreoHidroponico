import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { auth } from '../constants/firebaseConfig';
import { useTheme } from '../context/ThemeContext';

import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { Platform, StatusBar } from 'react-native';

const SettingsScreen = ({ navigation }) => {
    const { settings, updateSettings } = useSettings();
    const { user, logout } = useAuth();
    const { colors, isDarkMode, toggleTheme } = useTheme(); 
    
    const [notificationsEnabled, setNotificationsEnabled] = useState(settings.notificationsEnabled);
    const [tankCapacity, setTankCapacity] = useState(settings.tankCapacity);

    // ... (logic remains same) ...

    React.useEffect(() => {
        setNotificationsEnabled(settings.notificationsEnabled);
        setTankCapacity(settings.tankCapacity);
    }, [settings]);

    const performAutoSave = async (updates) => {
        await updateSettings({ 
            notificationsEnabled, 
            tankCapacity, 
            ...updates 
        });
    };

    const toggleNotifications = (value) => {
        setNotificationsEnabled(value);
        performAutoSave({ notificationsEnabled: value });
    };

    const handleTankCapacityBlur = () => {
        if (tankCapacity != settings.tankCapacity) {
            performAutoSave({ tankCapacity });
        }
    };

    // Helper para estilos dinámicos
    const dynamicRows = { backgroundColor: colors.cardBg };
    const dynamicText = { color: colors.textPrimary };
    const dynamicSubText = { color: colors.textSecondary };
    // Ajuste para títulos de sección: En dark mode usar color primario (verde brillante) o texto claro
    const sectionTitleStyle = { color: isDarkMode ? colors.textPrimary : COLORS.secondary };

    return (
        <SafeAreaView style={{flex: 1, backgroundColor: colors.background}} edges={['top', 'left', 'right']}>
            <ScrollView style={{flex: 1, backgroundColor: colors.background}}>
                <View style={[styles.header, { backgroundColor: colors.cardBg, paddingTop: SIZES.padding }]}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={isDarkMode ? 'white' : COLORS.primary} />
                    </TouchableOpacity>
                    <Text style={[styles.title, dynamicText]}>Configuración</Text>
                </View>

                {/* --- SECCIÓN PREFERENCIAS VISUALES (NUEVA) --- */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, sectionTitleStyle]}>Apariencia</Text>
                    <View style={[styles.row, dynamicRows]}>
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <View style={[styles.iconBox, {backgroundColor: isDarkMode ? '#333' : '#eee'}]}>
                                <Ionicons name={isDarkMode ? "moon" : "sunny"} size={20} color={isDarkMode ? "#FFD700" : "orange"} />
                            </View>
                            <View>
                                <Text style={[styles.label, dynamicText]}>Modo Oscuro</Text>
                                <Text style={[styles.subLabel, dynamicSubText]}>{isDarkMode ? 'Activado' : 'Desactivado'}</Text>
                            </View>
                        </View>
                        <Switch 
                            value={isDarkMode}
                            onValueChange={toggleTheme}
                            trackColor={{ false: "#767577", true: COLORS.primary }}
                        />
                    </View>
                </View>

                {/* ... existing sections ... */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, sectionTitleStyle]}>Sistema Hidropónico</Text>
                    
                    <View style={[styles.row, dynamicRows]}>
                        <View>
                            <Text style={[styles.label, dynamicText]}>Capacidad del Tanque</Text>
                            <Text style={[styles.subLabel, dynamicSubText]}>Para calcular % de llenado</Text>
                        </View>
                        <View style={[styles.inputContainer, { borderBottomColor: colors.borderColor }]}>
                            <TextInput 
                                style={[styles.input, { color: colors.primary }]} 
                                value={tankCapacity}
                                onChangeText={setTankCapacity}
                                onEndEditing={handleTankCapacityBlur} 
                                keyboardType="numeric"
                                placeholderTextColor={colors.textSecondary}
                            />
                            <Text style={[styles.unit, dynamicSubText]}>L</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, sectionTitleStyle]}>Cuenta</Text>
                    
                    <View style={[styles.row, dynamicRows]}>
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <View style={[styles.iconBox, {backgroundColor: isDarkMode ? '#333' : '#e8f5e9', borderWidth: isDarkMode ? 1 : 0, borderColor: 'white' }]}>
                                <Ionicons name="person" size={20} color={isDarkMode ? 'white' : COLORS.primary} />
                            </View>
                            <View>
                                <Text style={[styles.label, dynamicText]}>{user?.email || 'Usuario'}</Text>
                                <Text style={[styles.subLabel, dynamicSubText]}>Sesión iniciada</Text>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity 
                        style={[styles.navRow, dynamicRows, isDarkMode && { borderWidth: 1, borderColor: '#333' }]} 
                        onPress={() => navigation.navigate('ChangePassword')}
                    >
                        <Text style={[styles.label, {color: colors.primary}]}>Cambiar Contraseña</Text>
                        <Ionicons name="key-outline" size={20} color={colors.primary} />
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.navRow, dynamicRows, { marginTop: 5, borderLeftWidth: 3, borderLeftColor: COLORS.danger }, isDarkMode && { borderWidth: 1, borderColor: '#333', borderLeftWidth: 3 }]} 
                        onPress={() => {
                            Alert.alert("Cerrar Sesión", "¿Estás seguro?", [
                                { text: "Cancelar", style: "cancel" },
                                { text: "Salir", style: "destructive", onPress: logout }
                            ]);
                        }}
                    >
                        <Text style={[styles.label, {color: COLORS.danger}]}>Cerrar Sesión</Text>
                        <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, sectionTitleStyle]}>Notificaciones</Text>
                    
                    <View style={[styles.row, dynamicRows]}>
                        <View>
                            <Text style={[styles.label, dynamicText]}>Notificaciones Push</Text>
                            <Text style={[styles.subLabel, dynamicSubText]}>Recibir alertas en el móvil</Text>
                        </View>
                        <Switch 
                            value={notificationsEnabled}
                            onValueChange={toggleNotifications}
                            trackColor={{ false: "#767577", true: COLORS.success }}
                        />
                    </View>

                    <TouchableOpacity 
                        style={[styles.navRow, dynamicRows, isDarkMode && { borderWidth: 1, borderColor: '#333' }]} 
                        onPress={() => navigation.navigate('AlertSettings')}
                    >
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <View style={[styles.iconBox, {backgroundColor: isDarkMode ? '#333' : '#e3f2fd', borderWidth: isDarkMode ? 1 : 0, borderColor: 'white' }]}>
                                <Ionicons name="options" size={20} color={isDarkMode ? 'white' : COLORS.primary} />
                            </View>
                            <View>
                                <Text style={[styles.label, dynamicText]}>Personalizar Alertas</Text>
                                <Text style={[styles.subLabel, dynamicSubText]}>Definir umbrales...</Text>
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>

                    {notificationsEnabled && (
                        <View style={[styles.noteContainer, { backgroundColor: isDarkMode ? '#222' : '#f0f0f0' }]}>
                            <Text style={[styles.noteText, { color: isDarkMode ? '#aaa' : '#666' }]}>
                                El sistema alertará automáticamente basado en los parámetros definidos.
                            </Text>
                        </View>
                    )}
                </View>

                <View style={{height: 50}} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row', alignItems: 'center', padding: SIZES.padding, paddingTop: SIZES.padding * 2, backgroundColor: 'white'
    },
    backButton: { marginRight: 15 },
    title: { fontSize: SIZES.h2, fontWeight: 'bold', color: COLORS.primary },
    section: { marginTop: SIZES.padding, paddingHorizontal: SIZES.padding },
    sectionTitle: { fontSize: SIZES.h3, fontWeight: 'bold', color: COLORS.secondary, marginBottom: 15 },
    row: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: 'white', padding: 15, borderRadius: SIZES.radius, marginBottom: 10
    },
    navRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: 'white', padding: 15, borderRadius: SIZES.radius, marginBottom: 10,
        elevation: 1 // Pequeña sombra para destacar que es clicable
    },
    iconBox: { width: 35, height: 35, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    label: { fontSize: 16, color: COLORS.textPrimary, fontWeight: '500' },
    subLabel: { fontSize: 12, color: COLORS.textSecondary },
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: COLORS.secondary },
    input: { fontSize: 16, padding: 5, minWidth: 40, textAlign: 'center', color: COLORS.primary, fontWeight: 'bold' },
    unit: { fontSize: 16, color: COLORS.textSecondary },
    noteContainer: { padding: 15, backgroundColor: '#f0f0f0', borderRadius: SIZES.radius, marginTop: 5 },
    noteText: { color: '#666', fontSize: 13, lineHeight: 20 },
    saveButton: { margin: SIZES.padding, backgroundColor: COLORS.primary, padding: 15, borderRadius: SIZES.radius, alignItems: 'center', marginTop: 30 },
    saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
    toastContainer: {
        position: 'absolute',
        bottom: 50,
        left: 20,
        right: 20,
        backgroundColor: COLORS.success,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        justifyContent: 'center',
    },
    toastText: {
        color: 'white',
        fontWeight: 'bold',
        marginLeft: 10,
        fontSize: 16
    }
});

export default SettingsScreen;
