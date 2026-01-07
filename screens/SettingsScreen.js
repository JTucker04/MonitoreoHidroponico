import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { auth } from '../constants/firebaseConfig';

const SettingsScreen = ({ navigation }) => {
    const { settings, updateSettings } = useSettings();
    const { user, logout } = useAuth();
    const [notificationsEnabled, setNotificationsEnabled] = useState(settings.notificationsEnabled);
    const [tankCapacity, setTankCapacity] = useState(settings.tankCapacity);

    // Sincronizar si cambia el contexto externamente
    React.useEffect(() => {
        setNotificationsEnabled(settings.notificationsEnabled);
        setTankCapacity(settings.tankCapacity);
    }, [settings]);

    // Función genérica de autoguardado (Silencioso)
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
        // Solo guardar si cambió respecto al contexto original
        if (tankCapacity != settings.tankCapacity) {
            performAutoSave({ tankCapacity });
        }
    };

    return (
        <View style={{flex: 1}}>
            <ScrollView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                    </TouchableOpacity>
                    <Text style={styles.title}>Configuración</Text>
                </View>

                {/* ... existing sections ... */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Sistema Hidropónico</Text>
                    
                    <View style={styles.row}>
                        <View>
                            <Text style={styles.label}>Capacidad del Tanque</Text>
                            <Text style={styles.subLabel}>Para calcular % de llenado</Text>
                        </View>
                        <View style={styles.inputContainer}>
                            <TextInput 
                                style={styles.input} 
                                value={tankCapacity}
                                onChangeText={setTankCapacity}
                                onEndEditing={handleTankCapacityBlur} // Autoguardar al finalizar
                                keyboardType="numeric"
                            />
                            <Text style={styles.unit}>L</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Cuenta</Text>
                    
                    <View style={styles.row}>
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <View style={[styles.iconBox, {backgroundColor: '#e8f5e9'}]}>
                                <Ionicons name="person" size={20} color={COLORS.primary} />
                            </View>
                            <View>
                                <Text style={styles.label}>{user?.email || 'Usuario'}</Text>
                                <Text style={styles.subLabel}>Sesión iniciada</Text>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity 
                        style={styles.navRow} 
                        onPress={() => {
                            auth.sendPasswordResetEmail(user.email)
                                .then(() => Alert.alert("Correo enviado", "Revisa tu bandeja de entrada para cambiar tu contraseña."))
                                .catch(e => Alert.alert("Error", e.message));
                        }}
                    >
                        <Text style={[styles.label, {color: COLORS.primary}]}>Cambiar Contraseña</Text>
                        <Ionicons name="mail-outline" size={20} color={COLORS.primary} />
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.navRow, { marginTop: 5, borderLeftWidth: 3, borderLeftColor: COLORS.danger }]} 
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
                    <Text style={styles.sectionTitle}>Preferencias</Text>
                    
                    <View style={styles.row}>
                        <View>
                            <Text style={styles.label}>Notificaciones Push</Text>
                            <Text style={styles.subLabel}>Recibir alertas en el móvil</Text>
                        </View>
                        <Switch 
                            value={notificationsEnabled}
                            onValueChange={toggleNotifications} // Autoguardar al cambiar
                            trackColor={{ false: "#767577", true: COLORS.success }}
                        />
                    </View>

                    {/* Botón para Configuración Avanzada de Alertas */}
                    <TouchableOpacity 
                        style={styles.navRow} 
                        onPress={() => navigation.navigate('AlertSettings')}
                    >
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <View style={[styles.iconBox, {backgroundColor: '#e3f2fd'}]}>
                                <Ionicons name="options" size={20} color={COLORS.primary} />
                            </View>
                            <View>
                                <Text style={styles.label}>Personalizar Alertas</Text>
                                <Text style={styles.subLabel}>Definir umbrales de pH, CE, Temp...</Text>
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>

                    {notificationsEnabled && (
                        <View style={styles.noteContainer}>
                            <Text style={styles.noteText}>
                                El sistema alertará automáticamente basado en los parámetros definidos en "Personalizar Alertas".
                            </Text>
                        </View>
                    )}
                </View>

                <View style={{height: 50}} />
            </ScrollView>
        </View>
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
