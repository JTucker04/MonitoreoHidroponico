import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';

const SettingsScreen = ({ navigation }) => {
    const { settings, updateSettings } = useSettings();
    const [notificationsEnabled, setNotificationsEnabled] = useState(settings.notificationsEnabled);
    const [tankCapacity, setTankCapacity] = useState(settings.tankCapacity);

    // Sincronizar si cambia el contexto externamente
    React.useEffect(() => {
        setNotificationsEnabled(settings.notificationsEnabled);
        setTankCapacity(settings.tankCapacity);
    }, [settings]);

    const handleSave = async () => {
        await updateSettings({ notificationsEnabled, tankCapacity });
        // Feedback visual simple
        alert("Configuración guardada");
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={styles.title}>Configuración</Text>
            </View>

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
                            keyboardType="numeric"
                        />
                        <Text style={styles.unit}>L</Text>
                    </View>
                </View>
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
                        onValueChange={setNotificationsEnabled}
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

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Guardar</Text>
            </TouchableOpacity>

        </ScrollView>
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
    saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});

export default SettingsScreen;
